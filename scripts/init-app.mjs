#!/usr/bin/env node
// Renames the template's placeholders for a new app. Run it once, right after creating the repo:
//
//   yarn init-app --name "Acme Notes" --slug acme-notes [--bundle-id com.acme.notes]
//
// --name       display name (app name in Expo, preview names, Storybook site title)
// --slug       lowercase kebab-case id (Expo slug and URL scheme, root package name, AWS tags)
// --bundle-id  iOS bundle identifier and Android package (default: com.example.<slug without dashes>)
//
// It rewrites only the files listed below and prints each one. The `@app/*` workspace scope stays:
// it's internal and never published. See docs/template-setup.md for the rest of the setup.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const name = arg('name');
const slug = arg('slug');
if (!name || !slug) {
  console.error(
    'usage: yarn init-app --name "<Display Name>" --slug <kebab-slug> [--bundle-id <id>]',
  );
  process.exit(1);
}
if (!/^[a-z][a-z0-9-]*$/.test(slug)) {
  console.error('--slug must be lowercase letters, digits, and dashes, starting with a letter.');
  process.exit(1);
}
const bundleId = arg('bundle-id') ?? `com.example.${slug.replace(/-/g, '')}`;
if (!/^[A-Za-z][\w]*(\.[A-Za-z][\w]*)+$/.test(bundleId)) {
  console.error('--bundle-id must look like com.company.app.');
  process.exit(1);
}

let repo = 'OWNER/REPO';
try {
  repo = execFileSync('bash', [path.join(root, 'scripts/repo.sh')], { encoding: 'utf8' }).trim();
} catch {
  console.warn('Could not read owner/repo from the origin remote; leaving OWNER/REPO in place.');
}

const changed = [];
function update(file, transform) {
  const abs = path.join(root, file);
  const before = fs.readFileSync(abs, 'utf8');
  const after = transform(before);
  if (after !== before) {
    fs.writeFileSync(abs, after);
    changed.push(file);
    console.log(`updated ${file}`);
  }
}

const json = (fn) => (text) => `${JSON.stringify(fn(JSON.parse(text)), null, 2)}\n`;

update(
  'apps/mobile/app.json',
  json((config) => {
    const expo = config.expo;
    expo.name = name;
    expo.slug = slug;
    expo.scheme = slug;
    expo.ios = { ...expo.ios, bundleIdentifier: bundleId };
    expo.android = { ...expo.android, package: bundleId };
    return config;
  }),
);
update(
  'package.json',
  json((pkg) => ({ ...pkg, name: slug })),
);
// The per-app ids belong to the template repo (if it has any), never to a copy: a copy that kept
// them would post to the template's board, Amplify app, and Storybook site.
update('scripts/repo-config.sh', (text) =>
  text
    .replace(/^APP_DISPLAY_NAME=.*$/m, `APP_DISPLAY_NAME="${name.replace(/[^\w .#-]/g, '')}"`)
    .replace(/^(PROJECT_OWNER|PROJECT_NUMBER|AMPLIFY_APP_ID|STORYBOOK_URL)=.*$/gm, '$1='),
);
update('packages/backend/amplify/cdk/tags.ts', (text) =>
  text
    .replace(/Application: '[^']*'/, `Application: '${slug}'`)
    .replace(/Repository: '[^']*'/, `Repository: '${repo.split('/')[1] ?? slug}'`),
);
update('packages/backend/README.md', (text) =>
  text
    .replace(/`Application=[^`]*`/, `\`Application=${slug}\``)
    .replace(/`Repository=[^`]*`/, `\`Repository=${repo.split('/')[1] ?? slug}\``),
);
update('.github/ISSUE_TEMPLATE/config.yml', (text) =>
  text.replace(/https:\/\/github\.com\/[^/\s]+\/[^/\s]+\//, `https://github.com/${repo}/`),
);
update('README.md', (text) => text.replace(/^# .*$/m, `# ${name}`));

const prettier = path.join(root, 'node_modules/.bin/prettier');
const formattable = changed.filter((file) => !file.endsWith('.sh'));
if (formattable.length && fs.existsSync(prettier)) {
  execFileSync(prettier, ['--write', ...formattable], { cwd: root, stdio: 'ignore' });
}

// yarn.lock records the root workspace by name, so renaming package.json would make CI's and
// Amplify's `yarn install --immutable` fail until the lockfile is regenerated.
try {
  execFileSync('yarn', ['install', '--mode=update-lockfile'], { cwd: root, stdio: 'inherit' });
  console.log('updated yarn.lock');
} catch {
  console.error('\n`yarn install` failed; run it yourself and commit yarn.lock before pushing.');
  process.exitCode = 1;
}

console.log('\nDone. Commit these changes (including yarn.lock), then continue with');
console.log('docs/template-setup.md (AWS, Expo, GitHub).');

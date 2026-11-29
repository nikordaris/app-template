#!/usr/bin/env node
/**
 * Merges workspace Storybook static builds into a single static site.
 * Expects packages/ui/storybook-static and apps/mobile/storybook-static.
 *
 * Usage: node scripts/storybook-site.mjs [outDir]
 * outDir is resolved against the current working directory and defaults to
 * `site` at the repo root. Amplify builds pass `dist` from `storybook/`.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve inputs from this script's location so the build works from any cwd.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = process.argv[2] ? resolve(process.cwd(), process.argv[2]) : join(root, 'site');
const uiStatic = join(root, 'packages/ui/storybook-static');
const mobileStatic = join(root, 'apps/mobile/storybook-static');
const appName =
  readFileSync(join(root, 'scripts/repo-config.sh'), 'utf8').match(
    /^APP_DISPLAY_NAME="?([^"\n]*)"?$/m,
  )?.[1] || 'App';

if (!existsSync(uiStatic)) {
  console.error('Missing packages/ui/storybook-static — run build-storybook first.');
  process.exit(1);
}
if (!existsSync(mobileStatic)) {
  console.error('Missing apps/mobile/storybook-static — run build-storybook first.');
  process.exit(1);
}

rmSync(siteDir, { recursive: true, force: true });
mkdirSync(siteDir, { recursive: true });

cpSync(uiStatic, join(siteDir, 'ui'), { recursive: true });
cpSync(mobileStatic, join(siteDir, 'mobile'), { recursive: true });

writeFileSync(
  join(siteDir, 'index.html'),
  `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${appName} UI</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; }
    h1 { font-size: 1.5rem; }
    ul { line-height: 1.8; }
    a { color: #2563eb; }
  </style>
</head>
<body>
  <h1>${appName} UI preview</h1>
  <ul>
    <li><a href="ui/">Design system (@app/ui)</a></li>
    <li><a href="mobile/">Mobile screen bodies (@app/mobile)</a></li>
  </ul>
</body>
</html>
`,
);

// Previews are publicly readable (PR comments embed their screenshots), so keep them out of
// search engines. The X-Robots-Tag header in .github/amplify-storybook-http.yml does the same.
writeFileSync(join(siteDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

console.log(`Wrote ${siteDir}`);

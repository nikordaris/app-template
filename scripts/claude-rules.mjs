#!/usr/bin/env node
// Generates `.claude/rules/<name>.md` from `.cursor/rules/<name>.mdc` (the source of truth).
//
// Each generated rule is the `.mdc` body with Cursor's `globs` rewritten as Claude Code's
// `paths` frontmatter, so path-scoped rules load only when Claude reads a matching file.
// The body is copied rather than `@`-imported: Claude Code skips `.mdc` imports, and it
// expands a rule's imports at session start even when the rule itself is path-scoped.
//
//   node scripts/claude-rules.mjs          check; exits 1 on drift (runs under `yarn turbo run lint`)
//   node scripts/claude-rules.mjs --write  regenerate
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cursorDir = path.join(root, '.cursor/rules');
const rulesDir = path.join(root, '.claude/rules');

// Hand-written files in `.claude/rules/` that don't mirror a Cursor rule.
const HAND_WRITTEN = new Set(['claude.md']);

const write = process.argv.includes('--write');

function parse(mdc) {
  const match = mdc.match(/^---\n([\s\S]*?)\n---\n/);
  const fields = {};
  for (const line of match ? match[1].split('\n') : []) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].trim();
  }
  const always = fields.alwaysApply === 'true';
  const globs = (fields.globs ?? '')
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);
  const body = (match ? mdc.slice(match[0].length) : mdc).replace(/^\n+/, '');
  // Neither always-on nor glob-scoped: Cursor applies it agent-decides. Claude would load it in
  // every session, so skip it; `.claude/rules/claude.md` says when to read it.
  return { onDemand: !always && globs.length === 0, paths: always ? [] : globs, body };
}

function generate(name, { paths, body }) {
  const header = paths.length
    ? `---\npaths:\n${paths.map((p) => `  - "${p}"`).join('\n')}\n---\n\n`
    : '';
  return (
    header +
    `<!-- Generated from .cursor/rules/${name}.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->\n\n` +
    // Sibling links like `[x](other.mdc)` would resolve inside `.claude/rules/`.
    body.replace(/\]\(([\w-]+\.mdc)\)/g, '](../../.cursor/rules/$1)')
  );
}

const problems = [];
const rules = fs
  .readdirSync(cursorDir)
  .filter((f) => f.endsWith('.mdc'))
  .sort()
  .map((f) => ({
    name: f.slice(0, -'.mdc'.length),
    ...parse(fs.readFileSync(path.join(cursorDir, f), 'utf8')),
  }))
  .filter((rule) => !rule.onDemand);
const names = rules.map((rule) => rule.name);

for (const rule of rules) {
  const { name } = rule;
  const rulePath = path.join(rulesDir, `${name}.md`);
  const expected = generate(name, rule);
  const actual = fs.existsSync(rulePath) ? fs.readFileSync(rulePath, 'utf8') : null;
  if (actual === expected) continue;
  if (write) {
    fs.mkdirSync(rulesDir, { recursive: true });
    fs.writeFileSync(rulePath, expected);
  } else {
    problems.push(`.claude/rules/${name}.md is ${actual === null ? 'missing' : 'out of date'}`);
  }
}

const wanted = new Set(names.map((name) => `${name}.md`));
for (const file of fs.existsSync(rulesDir) ? fs.readdirSync(rulesDir) : []) {
  if (HAND_WRITTEN.has(file) || wanted.has(file)) continue;
  if (write) fs.rmSync(path.join(rulesDir, file));
  else problems.push(`.claude/rules/${file} has no matching .cursor/rules/*.mdc`);
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  console.error('\nRun `node scripts/claude-rules.mjs --write` to regenerate.');
  process.exit(1);
}
if (write) console.log(`Synced ${names.length} rules into .claude/rules/.`);

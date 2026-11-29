---
name: new-issue
description: Turn a rough idea into a well-specified GitHub issue — acceptance criteria, likely files, docs to respect, out of scope, and device QA steps — with labels, milestone, and project board.
argument-hint: <rough idea>
disable-model-invocation: true
---

# New issue: $ARGUMENTS

The issue body is the prompt a later `/work-issue` run will get, so make it complete enough
to implement without asking.

## 1. Research

- Find the code involved (`rg`, `fd`), and name real files and packages rather than guessing.
- Check `docs/as-built-mvp.md` and the deferred list in `.cursor/rules/mvp-as-built.mdc`. If
  the idea needs something deferred, say so and ask whether to file it anyway.
- Check `.cursor/rules/product-context.mdc` for product constraints it could violate.
- Look for duplicates: `gh issue list --state all --search "<keywords>"`.

## 2. Draft

Pick the type (feature, bug, chore, or spike) and the area(s). Estimate the work in days
(0.5, 1, 2, 3, or 5). If it's over 3, propose splitting it into separate issues instead.

If `.github/ISSUE_TEMPLATE/<type>.yml` exists, read it and write the body using its field labels
as `### ` headings, which is how GitHub renders issue forms. Otherwise use these sections:

- **User-visible outcome:** what changes for the person using the app.
- **Acceptance criteria:** a checklist of testable statements.
- **Packages/files likely involved**
- **Docs or decisions to respect:** e.g. `docs/decisions.md` D-017, and the rules that apply.
- **Out of scope**
- **How to QA on device:** steps on a phone, with the expected result for each.

For a bug, add reproduction steps plus expected vs actual behavior.

Decide here whether the work needs its own backend, since `/work-issue` names the branch from
the `backend-preview` label (see "PR previews" in `.claude/rules/claude.md`). Add the label when
the change will touch anything under `packages/backend/amplify/` (schema, resolvers, functions,
cdk, auth, `backend.ts`), judged from the files your research found. Without it, the PR preview
runs against `main`'s backend, which lacks those changes. Changes elsewhere in
`packages/backend/` (README, scripts) or only to `packages/api/src/generated/` don't need it.
Also add it when QA needs data isolated from `main`. Say which applies when you confirm.

## 3. Confirm

Show the title, body, labels, milestone, and estimate. Ask only the questions whose answers would change
the acceptance criteria. Don't create anything until the user confirms.

## 4. Create

- Only use labels and milestones that exist (`gh label list`,
  `gh api repos/{owner}/{repo}/milestones --jq '.[].title'`). Mention any that are missing
  instead of creating them.
- New issues land in **Backlog**. If the acceptance criteria are complete and no questions are
  open, say it's ready to hand to an agent; moving it to **Agent Ready** is the user's call.
- `gh issue create --title "<title>" --body-file <file> --label <a> --label <b> --milestone "<m>"`.
  In a cloud session, create it with the session's built-in GitHub tools instead (see "Cloud
  sessions" in `.claude/rules/claude.md`).
- Set the **Estimate** board field, using the commands in `.claude/rules/claude.md` (Issues and
  board). Adding the item also puts the issue on the board if auto-add hasn't yet. Leave Status
  alone; moving issues to Ready is the user's grooming decision. In a cloud session the board is
  unreachable, so put the estimate in your reply for the user to set.

Report the issue URL.

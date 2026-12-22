# Photocrypt: Agent Instructions

## Git push rule (must follow)

After every change, commit and push to GitHub.

- Remote: `origin` → https://github.com/zakisheriff/Photocrypt.git
- Branch: `main`
- Use a proper Conventional Commits message: `feat:`, `fix:`, `style:`, `docs:`, `refactor:`, `chore:`, etc., followed by a short, specific description.
- Never add a co-author. No `Co-Authored-By` trailer, and no mention of Claude or any other AI tool in the commit message.

```bash
git add <changed files>
git commit -m "feat: describe the change"
git push origin main
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

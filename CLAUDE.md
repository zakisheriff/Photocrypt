# Photocrypt: Claude Instructions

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

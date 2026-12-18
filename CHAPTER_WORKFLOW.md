# Parallel Chapter Rebuild Workflow

Each branched chat owns **exactly one chapter folder** under `src/lessons/` and must never modify files outside it.

## Rules for Every Branched Chat
1. **Scope**: Only create/edit files inside `src/lessons/<NN-chapter-name>/`.
2. **No shared edits**: Do **not** edit `src/engine/*`, `src/styles/*`, `src/ui/*`, `src/main.js`, or `src/lessons/index.js`. Put any chapter-specific scene helpers in `src/lessons/<NN-chapter-name>/_scene.js`.
3. **Reference**: Read the exact original animation & step `state` from `C:\Users\HP\.gemini\antigravity\brain\9a1a7a6e-5c75-475e-aad4-fc7b99f83a47\scratch\formatted-index.js` and `formatted-later.js`.
4. **Verify**: Run `npm run build` and verify the rendered lesson with `rea capture-browser-scenario` against `vite preview`.
5. **Commit & Push**: After each lesson (or chapter), run:
   - `git add src/lessons/<NN-chapter-name>/`
   - `git commit -m "Rebuild <lesson> (<NN-chapter-name>/<lesson>)"`
   - `git push origin main` (if rejected due to another chat pushing first, run `git pull --rebase origin main` then `git push origin main` — since chapters are in separate folders, there will be zero conflicts).

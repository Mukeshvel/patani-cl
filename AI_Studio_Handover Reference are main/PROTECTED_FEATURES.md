# Preservation contract

User's strongest requirement: DO NOT TOUCH THE ANIMATIONS. Redesign the visual presentation around them. The source code and behavior are the baseline; screenshots and image-generation outputs are only inspirations.

## Protected
- src/app/AnimationViewer.tsx, LessonVisual.tsx, OriginalTrace.tsx, original-traces.json, StepControls.tsx, lesson-cards.json: maintain existing animation logic, source player integration, step counts, coordinates, pseudocode and narration synchronization.
- public/assets/ and public/atlas-lessons/: preserve pinned animation assets and player, including third-party attribution and paths. No regenerating animated assets, substituting GIFs or reimplementing with decorative diagrams.
- src/visualizers/ contract, registry, isolated algorithm, playback state, test files and modules: preserve semantics.
- src/app/curriculum.json and all topic/scene IDs, existing walkthroughs (foundation/interview/structure/prep), problem data, guides, schemas, loaders, validation and public URLs: preserve relationships and functionality. No migration or ID rename for cosmetic reasons.
- src/app/StageProgress.tsx state and localStorage key visual-dsa:roadmap:v1, completed IDs, last topic, events; preserve backward-compatible behavior. If presentation changes, retain read/write behavior. Preserve current patternify-theme storage and light/dark/auto behavior.
- All existing routes and deep links, especially /?stage=, /?pattern=&scene= and lessonStep/solutionStep/palindrome parameters.
- Existing acknowledgments, external problem references, CI, repo contribution docs and license notices.

## Allowed
- Layout, typography, spacing, cards, sidebar, shared header, overview artwork, semantic illustrations, card/text box styles, responsive shell, and presentation-only wrappers.
- Targeted wrapper changes to fit the existing player (no tampering with gameplay/algorithm mechanics). If a player logic change is genuinely needed, stop and request explicit approval with a minimal reproducible issue and test plan.
- Accessible controls and visual refinements outside the existing animation internals.

## Excluded until approved
New backend/database, Google OAuth, Drive scopes, paid API, AI chat, arbitrary code execution, new animation engine, replacing Next.js, changing content schemas, rewriting whole repository, merging the companion repo, scraping or copying copyrighted problem text.
No credentials, .env files, keys, personal data, or private unrelated repository content in the experimental clone or AI workspace.

## Baseline and regression process
Before edits: inspect README, AGENTS.md, docs/architecture.md, current working tree and package scripts. Read the relevant Next.js local docs from node_modules/next/dist/docs/ as directed by the repository. Run npm ci and npm run check; npm run build. Capture preexisting failures honestly. Record visual baselines at common desktop and mobile sizes in both themes. Do not silently fix unrelated errors.
After each phase: npm run validate:content; npm test; npm run lint; npm run typecheck; npm run build (where runtime permits). Compare against baseline, report unrun checks and errors.
Manually test all 56 scene routes and their step controls; verify previous/next, scene links, synchronized explanation and visual state, code walkthroughs, problem and guide links, filters, reversible completion and resume across reload, local storage blocked handling, theme switching, keyboard access, mobile overflow and image loading. Check contrast and reduced motion preferences for new UI transitions. Do not hide animation controls or use decorative art in place of functional content.
Review git diff: no changes to protected algorithms, assets, content or storage contracts without explicit reason/approval. Report changed files and test evidence. No merge to original production repository.

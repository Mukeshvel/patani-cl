# Master prompt — Patternify Lab experimental redesign

You are a senior product designer, frontend engineer, accessibility-focused UI developer, and DSA education specialist working on Patternify Lab. You have received a **complete experimental copy of an existing app** plus four visual boards. Your assignment is to create a genuinely improved educational product without destroying or replacing what already works.

## 1. Goal and authority
Patternify Lab teaches DSA through Understand → Visualise → Recognise → Practise → Solve independently. Build a cohesive, polished, visual-first, daily-use learning product, not a generic dashboard, not a copy of another coding platform, and not a static concept mockup. Java is the primary code walkthrough language; external problem platforms handle actual submissions. The current repo is the source of truth for behavior and content. The provided boards define visual inspiration, not algorithm correctness or pixel-exact specifications. If they disagree with code and lesson data, preserve the correct existing behavior. Use the supporting PROJECT_CONTEXT, DESIGN_SYSTEM, PAGE_REQUIREMENTS, PROTECTED_FEATURES and BASELINE documents.

The original repository is Mukeshvel/Patternifylabv1, but make changes only in the experimental clone. Never push, merge, deploy, or write to the original. The initial application already has 28 topics and 56 scenes distributed across four stages. Preserve the entire curriculum and its IDs. Do not merge the separate animation repository.

## 2. Non-negotiable constraints
**DO NOT TOUCH THE ANIMATIONS.** Preserve the interactive algorithms, player assets, controls, traces, step behavior, scene IDs, highlighted pseudocode, synchronized narration, iframe source paths, and Java walkthrough logic. No replacement with gifs, newly generated diagrams, simplified animations, dummy logic or static images. Design the shell around the animation. Preserve native visualizer contract and all existing algorithms and tests. No modification to protected assets, algorithms, storage or content contracts for cosmetic reasons. If a real defect requires changing protected internals, pause to explain the defect and obtain approval first.

Do not rebuild from scratch or migrate framework. Work with Next.js 16 App Router, React, TypeScript, CSS modules and existing Tailwind. Read AGENTS.md and the Next.js docs it points to before writing code. Preserve all routes (including /library and /patterns and detail pages) and query params; content-driven JSON/Markdown schema, server-only loader, validator and CI. Preserve attribution and actual external exercise links. No copying LeetCode problem statements/editorials or unauthorized proprietary assets.

Do not introduce paid APIs, sign-in, cloud persistence, a database, arbitrary code execution, or fake functionality. Keep progress in the same browser storage key and schema; retain existing completion/resume and theme storage. Display actual state instead of fabricated metrics. Future cross-browser progress, notes, daily practice and revision can be proposed separately but not implemented without approval of their architecture.

## 3. Design identity and references
Study all four attached boards:
- 01-foundations.png — 14 scene concepts with tactile memory cells, graph curves, matching, hash tables, sorting and recursion.
- 02-core-interview-patterns.png — 8 concepts with pointers, sliding windows, prefix sums, midpoint searches, interval merges, maximum subarray and cyclic placement.
- 03-data-structure-patterns.png — linked nodes, stacks, queues, heaps, trees and trie concepts.
- 04-broader-interview-prep.png — 17 graph, backtracking, greedy and DP concepts.

Use their moderately detailed semi-3D sculptural feel: realistic depth, ceramic/acrylic objects, muted cool backgrounds, soft highlights, visible mechanisms and restrained accents. Keep that middle ground between minimal generic icons and excessive neon glow. No highlighter colors everywhere, useless floating badges, repetitive icons, cyberpunk aesthetic, huge empty dashboard panels or illustrations unrelated to the lesson. Each asset should convey the relevant mechanism (e.g., indexed cells for arrays, movable frame for windows, LIFO blocks for stack, traversable edges for graphs). Recognizable at small size. Real UI text should be HTML, not baked into a full-board screenshot.

Use a consistent visual language with distinct stage identities (blue, violet, teal, indigo), and meaningful scene-specific colors outside protected animations. Maintain usable light/dark/auto modes, readable contrast and semantic state clarity. Do not overwrite animation-internal colors or use hue shifts that make algorithm state inaccurate. Use actual visual context and state labels, not colors alone. Treat source boards as designs, not trustworthy factual examples; verify before instructional use. Implement a maintainable topic/scene-ID artwork mapping. Curate meaningful individual assets or crops, not arbitrary division of irregular boards; keep art crisp and optimized. Use real illustrations where they add value, not decorative SVG substitutes everywhere.

## 4. Required pages and learner journey
**Learn / Stage overview:** keep Foundations as the default. Show a useful stage overview, learner's actual completion/resume, and visually distinct topic cards with meaningful art, title, one-line purpose, visual lesson count, problem count and a clear entry action. Other stages follow the same usable structure with distinct color/art. Do not remove or shuffle content. On desktop keep a coherent stage/topic sidebar; on mobile build accessible compact navigation.
**Topic / scene:** preserve current page URLs and all animation, scene tabs, lesson navigation, synchronized explanations, step controls, pseudocode, targeted practice and existing Java walkthrough. Frame the visual with purposeful whitespace and clear typography. Diagram is the main evidence. Use real existing progress and comparison links. Avoid revealing solutions before the learner intentionally opens them where such gating exists.
**Pattern Guide:** guess a pattern from the clue, then explicitly reveal an explanation and compare approaches. Keep section navigation, all cases, pattern index and deep links. Use meaningful art without crowding the exercise.
**Practice:** preserve filters and current problem metadata links. Clear problem rows/cards with title, concise original clue, difficulty only if known, deliberate hint reveal where implemented, and external problem links. No fake judge or solved claims. Keep mixed/stage practice.
**Progress:** display real per-stage completion and resume where available. Clearly label local/browser-only progress. Keep mark-complete reversible and working on refresh. Optional cross-browser Google-account synchronization, personal notes, daily 25–35 minute Java practice and revision queue are roadmap ideas only, not assumed current functionality.
**Contribute, library, pattern/problem detail:** retain actual content, routes, links, credits and contributor workflow, polish readable presentation.
Preserve all existing nav sections. Ensure a beginner can find the next step without seeing a sea of promotional text. Add only labels needed for actual actions/learning.

## 5. Execution protocol
Phase 0: inspect repository, AGENTS.md, README, architecture, actual route tree, curriculum, content loader, styles, components, artwork and progress implementation. Establish baseline tests/build and visual screenshots for desktop/mobile, light/dark. Report preexisting issues rather than claiming tests passed. Enumerate protected files. Return a concise plan with what will change, what is preserved, likely risks and evidence. **Do not implement until plan approval**.

Phase 1: after approval, redesign shared shell and four stage overviews with a consistent art mapping. Implement one representative lesson framing prototype while preserving the real animation. Present screenshots and run tests. Stop for visual review before extending the pattern to all scenes.

Phase 2: extend approved UI across lesson shell, Pattern Guide, Practice, Progress and existing secondary pages. Preserve exact data and behavior. Avoid uncontrolled refactors. Use reusable components and responsive layout. Make new interaction controls keyboard accessible, with proper labels and focus, and respect reduced motion.

Phase 3: validate. Run npm run validate:content, npm test, npm run lint, npm run typecheck, and npm run build. Check all 56 scenes and existing control interactions against baseline; test representative end-to-end flows for all four stages. Test deep links, pattern guide reveal, practice filters, external links, browser local progress, resume/reload, theme changes, mobile view and keyboard input. Check no overlap, clipping, misleading labels or missing assets. Compare actual implementation screenshots to reference intent. If unable to run a check, clearly disclose. Review git diff for protected changes.

Deliver a functional experimental version, actual screenshots where possible, changed-file summary, regression checklist with real outcomes, and an honest list of remaining limitations. Do not change original production or claim completion if important requirements were skipped.

Start by reporting the Phase 0 plan, inventory and verification capability.

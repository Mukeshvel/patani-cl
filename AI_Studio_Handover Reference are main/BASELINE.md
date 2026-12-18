# Verified repository baseline
Inspected on 18 December 2026 through GitHub repository access.

- Repository: https://github.com/Mukeshvel/Patternifylabv1
- Default branch: main
- Inspected main commit: f19d1a9ab229ca48b973af46d38f3ced0d85c319 ("dark theme")
- Companion repository: https://github.com/Mukeshvel/Patternify-animations

The baseline may change; use actual experimental clone as runtime source of truth. This was a repository inspection, not a local test run.

- Next.js 16, React 19, TypeScript, Tailwind CSS 4 and CSS modules/global styles.
- Node >=20.19 per README; lockfile-based installation.
- Main UI: src/app/page.tsx, globals.css, studio.css, stage-overview.module.css, LearnSidebar.tsx, src/components/site-header.tsx and topic-artwork.tsx.
- Routes: /, /pattern-guide, /practice, /progress, /about, /library, /patterns, /patterns/[slug], /problems/[slug].
- Content: src/app/curriculum.json, lesson-cards.json, original-traces.json, walkthrough modules, content/roadmap/, content/patterns/, content/problems/, content/schemas/, src/lib/content/.
- Animations: LessonVisual chooses OriginalTrace or AnimationViewer; AnimationViewer connects to a local iframe player and synchronizes existing controls with scene steps. Native visualizer modules are isolated under src/visualizers/.
- Progress: StageProgress.tsx accesses localStorage visual-dsa:roadmap:v1; completed topic IDs and last visited topic per stage. Progress is browser-specific; no account system.
- Theme: src/lib/theme.ts and theme controls; patternify-theme localStorage, auto light beginning 06:00, dark beginning 18:00. Keep compatibility.
- Existing artwork: TopicArtwork maps topic IDs to sprite sheets in foundations and roadmap asset directories. Practice and Pattern Guide already have dashboard art. The reference boards are new design inspirations.
- CI: npm run check plus npm run build; package scripts include content validation, tests, lint and typecheck.
- Source README requires original content and links instead of copying LeetCode statements/editorials. It notes that project licensing remains to be selected.

Not verified at runtime: actual render, deployment availability, every route, performance, licenses, source history secret scan, or whether Google AI Studio presently supports this repository import workflow.

# Project context

Patternify Lab is a visual-first, free DSA learning platform that helps students understand what an algorithm does, recognize the appropriate problem-solving pattern, practise, and eventually solve independently. It is not intended as a copy of LeetCode or a replacement for a coding judge.

Learning sequence: **Understand → Visualise → Recognise → Practise → Solve independently.**

The four learning stages are Foundations, Core interview patterns, Data structure patterns, and Broader interview prep. The inspected main curriculum defines 28 topics and 56 individual animation scenes. The application already presents lesson explanations, synchronized pseudocode and visualizers, Java walkthroughs, practice links, pattern recognition exercises, topic completion and resume progress.

## Direction confirmed in our discussions
- Make the interface a polished educational product with a distinct Patternify identity; not a generic admin dashboard.
- Retain meaningful, moderately detailed 3D illustration and restrained glow. No bland monochrome icons, no neon overload, no irrelevant decorative icons.
- Improve overall page design, card illustrations, text boxes, navigation and lists. Preserve the interactive animations themselves.
- Design for actual day-to-day learning, not just thumbnail screenshots.
- Improve pattern recognition and the transition from visual understanding to writing code.
- Use original explanations and link to external coding exercises. Java is the primary walkthrough language.
- The learner should arrive at useful content, with Foundations as the current default rather than a forced marketing splash.
- Prior discussions included possible learner notes and same-Google-account progress across browsers. These are future product decisions, not requirements to introduce accounts/database immediately.
- Keep the free, lightweight architecture and avoid adding paid LLM APIs or unnecessary services.

## Proposed scope for experiment
Prioritize stage overviews, visual identity, shared shell, problem-list design and lesson framing, then the Pattern Guide, Practice, Progress and contribution pages. Preserve all existing learning data and runtime logic. A future optional compact landing screen may be prototyped but cannot replace the default learning view without approval. A daily practice/revision module, notes and sign-in sync may be explored separately once the visual baseline is approved; no fake persistence.

## Source provenance
Original: https://github.com/Mukeshvel/Patternifylabv1 (main). Companion: https://github.com/Mukeshvel/Patternify-animations — protect; do not merge, rewrite, or assume dependency without inspection. Source README credits Striver's learning sequence and pattern resources and Algo Lab by Dilum Sanjaya for source animation assets. Preserve attribution; review any third-party licenses and project release licensing before redistribution. The README notes that a project license should be selected before public release.

# Design system — a tactile visual learning lab

## Visual reference boards
- 01-foundations.png: tactile number blocks, memory rows, graph curves, pattern matching, hash buckets, sorting and recursion.
- 02-core-interview-patterns.png: pointers, windows, sum ranges, interval overlays, search midpoints and cyclic placement.
- 03-data-structure-patterns.png: connected nodes, stacks, queues, heaps, binary trees and tries.
- 04-broader-interview-prep.png: graph traversal, shortest paths, dependencies, backtracking trees, greedy choices and DP tables.

Treat these as visual directions. Do not paste full boards as webpages, reproduce their text inside cards, or claim they animate. Individual examples may contain AI-generated visual or textual errors: validate against repository lesson data before using them as instructional material. Separate artwork assets from accessible HTML labels.

## Character
- Refined, semi-realistic 3D educational objects: ceramic/acrylic blocks, raised layers, soft shadows, tactile depth, subtle transparency and controlled accent highlights.
- Meaningful motifs rather than abstract brand decorations: an array looks like indexed cells, sliding window like an actual movable frame, stack like vertical LIFO layers, heap like a branching hierarchy, graph like connected vertices, DP like a filled table.
- Reuse semantic artwork as a predictable asset system across the site. Build an explicit mapping by existing topic and scene IDs. Use consistent camera angle, lighting and visual scale. No generic illustration copied to unrelated cards.
- Reference board typography is not an instruction to bake words into images. Titles, details and accessible descriptions belong in the interface. Avoid dense tiny labels within cards.
- Main lesson animation remains the true interactive learning visual. Concept art is for selection, overview and modest supporting context.

## Proposed palette (adapt to existing CSS tokens, test contrast)
Light surfaces: cool near-white (#F7F9FC), soft white (#FFFFFF), deep ink (#202B43), muted ink (#55627A), borders (#DCE4EF). Use subtle cool/lavender/teal shading instead of white emptiness.
Dark surfaces: restrained deep navy (#101725), elevated slate (#192336), near-white text (#EDF2FA), muted text (#A7B4C9), borders (#34435B). Preserve existing light/dark/auto theme behavior.
Stage identities: Foundations blue (#2670C9), Core Patterns violet (#7654CC), Data Structures teal (#087F80), Broader Prep indigo (#535AC8). These are recommendations, not exact mandatory final values. Use a different semantic accent per algorithm where it improves recognition.
Semantic states: current step, comparison, accepted/matched, removed/rejected, candidate, visited, completed and inactive must remain distinguishable in both themes. Use labels, shapes or outlines in addition to color, not only red/green.
Never apply global hue or recoloring rules to animation assets/steps if they change their meaning. Preserve the current animation styling and scene-specific filter behavior unless an explicitly approved and tested outer-wrapper fix is needed.

## Layout and UI
- Responsive shared navigation; recognizable Patternify mark; clear active state; readable desktop sidebar with stage groups and current topic highlighted; compact mobile navigation.
- Spacious but purposeful grid, consistent type hierarchy, calm shadows, modest radius, natural depth. Avoid card borders on every line of text, huge empty areas, decorative badge overload, shiny dark glass everywhere, or constant glowing gradients.
- Let actual visual assets earn the space. Overview cards must display title, what is learned, useful scene/problem count and an unambiguous action. Reserve large illustrations for high-value topic choice.
- Use compact status labels (e.g. In progress, Completed, To revisit) only when backed by real data. Replace vague labels like "mind focus" or "learned pattern" with helpful language only where the existing data supports it: "Continue learning", "Practise this topic", "Pattern recognition", "Review completed topics".
- Problem rows should prioritize the name, brief original clue/description, difficulty if valid, and open-original-problem link; avoid repeating details.
- Use substantial readable typography, no decorative pseudo-code in headers, no motivational text filling the page.

## Asset implementation
The existing TopicArtwork maps atlas sprites to topic IDs. Inspect it and the assets before changes. The four new boards are not necessarily evenly divided grids; do not guess crop coordinates or indiscriminately use CSS sprite positions. Curate correct individual crops or generate consistent standalone original artwork as needed, check no text gets cut, and optimize image sizes (WebP/AVIF as appropriate). Use responsive image dimensions, lazy loading for below-fold imagery, appropriate alt text or decorative empty alt. No external hotlinks or unapproved paid image services.

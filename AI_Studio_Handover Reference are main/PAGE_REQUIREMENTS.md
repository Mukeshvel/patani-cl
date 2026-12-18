# Page requirements

## Shared shell
Retain Learn, Pattern Guide, Practice, My Progress, and Contribute navigation. Preserve legacy library/pattern/problem routes. Keep usable mobile layout and active navigation. Preserve existing theme switching and accessibility. Make the app feel coherent, not a collection of disconnected dashboard templates.

## Learn (default /)
Default remains Foundations. Give a learner a useful entry point immediately: clear stage title, one-line purpose, real completion count, resume action if available, and visual topic cards. Other stages use the same hierarchy with distinct semantic artwork and accent palettes. Preserve stage/topic/scene IDs and query routes. No mandatory marketing landing page.

### Current curriculum (topic → scenes)
**Foundations (6 topics, 14 scenes):** Arrays & complexity → Arrays, Big O, Dynamic arrays; Linear search → Linear search; Strings & matching → Pattern matching, KMP; Hash maps & sets → Hash tables, Sets and maps, Collision handling; Sorting → Simple sorts, Bubble sort, Merge sort, Quick sort; Recursion → Recursion.

**Core interview patterns (7 topics, 8 scenes):** Two pointers; Sliding window; Prefix sums; Binary search → Binary search, Binary search on answer; Merge intervals; Maximum subarray; Cyclic sort.

**Data structure patterns (8 topics, 17 scenes):** Linked lists → Linked lists, Reversing a list, Merge sorted lists; Fast & slow pointers; Stacks & queues → Stacks, Balanced brackets, Queues; Monotonic structures → Monotonic stack, Monotonic queue; Heaps & top K → Binary heaps, Priority queues, Top K; Two heaps → Median of a stream; Tree traversal → Binary trees, Tree traversals, Binary search trees; Trie → Tries.

**Broader interview prep (7 topics, 17 scenes):** Graph traversal → BFS, DFS, Connected components; Union-Find; Weighted shortest paths → Shortest paths; Graph dependencies → Cycle detection, Topological sort; Backtracking → Subsets, Permutations, N-Queens; Greedy choices → Interval scheduling, When greedy fails; Dynamic programming → Memoization, Tabulation, Grid paths, Knapsack, Coin change.

For multi-scene topics do not turn scenes into unrelated topics. Order and exact IDs in src/app/curriculum.json are authoritative.

## Individual lesson (/?pattern=ID&scene=ID)
Intent: understand the mechanism. Maintain current visual player and control behavior.
Order: context and stage/topic breadcrumb; scene navigation; step explanation and pseudocode alongside the existing large animation; existing previous/next lesson links; targeted practice problems with short original descriptions; Java code walkthrough where available; mark completion and compare approaches. The active line, current step and diagram must remain synchronized. On mobile, prioritize a readable diagram and uninterrupted step controls, then text and practice. No static substitute for an animation. No early solution reveal where currently gated.

## Pattern Guide (/pattern-guide)
Intent: learn how to recognize an approach from the problem. Keep prompt → make a guess → reveal explanation → compare with alternatives → visit relevant lesson, plus the full pattern index. Make cases visually distinct through meaningful topic illustrations and concise clues. Keep the reveal an intentional action, not an always-visible answer. Preserve section anchors and relationships.

## Practice (/practice)
Intent: transfer learning to a real problem. Retain mixed/stage filtering and existing question links, hint and completion affordances where implemented. Improve scanning: familiar title, accurate difficulty, brief original clue, link to external original problem, and clear action. Preserve all questions and do not invent unsupported problem metadata.
Do not add a fake runner, auto-graded results or claim solved problems without recorded evidence.

## My Progress (/progress)
Intent: see where you are and continue. Show actual per-stage topic completion and resume links; make progress counts readable and accessible. Preserve reversible mark-complete behavior and browser storage. Indicate that progress is stored in this browser. Do not falsely imply a login or cloud synchronization.
Future proposal (not part of first implementation): optional export/import, notes ("what I understood"/"what I struggled with"), revision queue and daily Java session. Real same-account progress requires an approved storage/auth approach (possible Drive integration with proper user consent/scopes or backend; not solved by Google sign-in alone).

## Contribute (/about), library, pattern and problem details
Preserve routes, repository links, contributor instructions, original content and source credits. Improve layout and reading flow rather than alter meanings or remove existing navigation. Pattern/problem details must retain content loading, any native visualizer, examples, guided stages and code reference links.

## Acceptance
One complete path: open Foundations → Arrays → Big O (or another scene) → navigate steps → open practice → finish topic → verify progress/resume. Repeat on each stage using one representative topic, then exercise every scene with a baseline comparison; include Pattern Guide reveal, filter navigation, theme switching and both desktop/mobile.

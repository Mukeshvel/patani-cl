import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL'];
const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9].map((v) => [`n${v}`, String(v)]));
const treeOf = (...vals) => Object.fromEntries(vals.map((v, i) => [`n${v}`, PATHS[i]]));

const PSEUDOCODE = `
build_heap(a):
    for i from the last parent back to the root:
        sift a[i] down

sift_down(i):
    while a[i] is bigger than a child:
        swap it with its smaller child
`;

const makeFacts = (arr, swaps, note) => ({
  rows: [
    {
      label: 'The array',
      chips: arr.map((v, i) => ({ text: v, tone: i === 0 ? 'best' : '' })),
      active: true,
    },
    { label: 'Swaps so far', value: swaps },
  ],
  note,
});

export const buildingAHeapLesson = {
  id: 'building-a-heap',
  title: 'Building a Heap',
  createScene: (container) =>
    createTreeScene(container, { labels: LABELS, spread: [192.5, 96.25], headroom: 112 }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The array')],
  steps: [
    {
      label: 'Any array is a tree',
      kind: 'Problem',
      body: [
        'Read level by level, any array is a complete binary tree. This one, 9 7 8 3 5 4, is just not a heap yet: parents are bigger than their children all over the place.',
        'It could be fixed by inserting the items one at a time, at O(n log n). There is a faster way.',
      ],
      state: { tree: treeOf(9, 7, 8, 3, 5, 4) },
      facts: makeFacts([9, 7, 8, 3, 5, 4], 0),
    },
    {
      label: 'Start at the last parent',
      kind: 'Step',
      body: [
        'The leaves need no work: a node with no children cannot break the rule. So begin with the last node that <em>has</em> a child, 8, and sift it down.',
        '8 is bigger than its child 4. Swap them.',
      ],
      state: {
        tree: treeOf(9, 7, 4, 3, 5, 8),
        lit: ['n4', 'n8'],
        say: { at: 'n4', text: '8 > 4: swapped' },
      },
      facts: makeFacts([9, 7, 4, 3, 5, 8], 1),
      lines: [2, 3],
    },
    {
      label: 'Work backwards',
      kind: 'Step',
      body: [
        'The parent before that is 7. Its children are 3 and 5; swap with the smaller, 3.',
        'Each small subtree is made into a heap before the node above it is looked at.',
      ],
      state: {
        tree: treeOf(9, 3, 4, 7, 5, 8),
        lit: ['n3', 'n7'],
        say: { at: 'n3', text: '7 > 3: swapped' },
      },
      facts: makeFacts([9, 3, 4, 7, 5, 8], 2),
      lines: [6, 7],
    },
    {
      label: 'The root sinks',
      kind: 'Step',
      body: [
        'Last, the root. 9 is bigger than both children, 3 and 4. It swaps with the smaller, 3.',
        'Both subtrees were already heaps, so this is an ordinary sift-down.',
      ],
      state: {
        tree: treeOf(3, 9, 4, 7, 5, 8),
        lit: ['n9'],
        found: ['n3'],
        say: { at: 'n9', text: 'still too big' },
      },
      facts: makeFacts([3, 9, 4, 7, 5, 8], 3),
      lines: [6, 7],
    },
    {
      label: 'As far as it needs to',
      kind: 'Step',
      body: [
        '9 is still bigger than its new children, 7 and 5. Swap with 5, and it reaches the bottom.',
        'Every parent is now smaller than its children. It is a heap.',
      ],
      state: { tree: treeOf(3, 5, 4, 7, 9, 8), found: ['n3'], lit: ['n9'] },
      facts: makeFacts([3, 5, 4, 7, 9, 8], 4),
      lines: [6, 7],
    },
    {
      label: 'Cheaper than it looks',
      kind: 'Result',
      body: [
        'Four swaps for six items. The reason it is fast: half the nodes are leaves and do nothing, a quarter can sink at most one level, an eighth at most two.',
        'Only the root can travel the whole height. Added up, the work is proportional to n, not n log n.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) to build a heap from an array. Heap sort begins with exactly this.',
      },
      state: { tree: treeOf(3, 5, 4, 7, 9, 8), found: ['n3'] },
      facts: makeFacts([3, 5, 4, 7, 9, 8], 4),
    },
  ],
};

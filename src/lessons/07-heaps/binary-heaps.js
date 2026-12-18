import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [192.5, 96.25];
const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL', 'RR'];
const LABELS = Object.fromEntries([3, 4, 5, 7, 8, 9, 12].map((v) => [`n${v}`, String(v)]));
const treeOf = (...vals) => Object.fromEntries(vals.map((v, i) => [`n${v}`, PATHS[i]]));

const PSEUDOCODE = `
insert(x):
    put x in the next free place
    while x is smaller than its parent:
        swap them                // sift up

take_smallest():
    keep the root to hand back
    move the last item to the root
    while it is bigger than a child:
        swap it with its smaller child   // sift down
    return what was kept
`;

const makeFacts = (arr, note) => ({
  rows: [
    {
      label: 'As an array',
      chips: arr.map((v, i) => ({ text: v, tone: i === 0 ? 'best' : '' })),
    },
    { label: 'Smallest', value: arr[0], active: true },
    { label: 'Items', value: arr.length },
  ],
  note,
});

export const binaryHeapsLesson = {
  id: 'binary-heaps',
  title: 'Binary Heaps',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The heap')],
  steps: [
    {
      label: 'Smallest on top',
      kind: 'Concept',
      body: [
        'A <strong>heap</strong> is a binary tree with one rule: every node is smaller than its children. So the smallest value of all is always at the root.',
        'That is the only promise. 9 is on the left and 8 on the right; a heap is not sorted, and it is not a search tree. It is just enough order to find the minimum instantly.',
      ],
      note: {
        title: 'Two kinds',
        text: 'This is a min-heap. Turn the rule round, parents bigger than children, and it is a max-heap.',
      },
      state: {
        tree: treeOf(3, 5, 8, 9, 7, 12),
        found: ['n3'],
        say: { at: 'n3', text: 'the smallest' },
      },
      facts: makeFacts([3, 5, 8, 9, 7, 12]),
    },
    {
      label: 'Really an array',
      kind: 'Storage',
      body: [
        'A heap is always filled level by level, left to right, with no gaps. Number the nodes in that order and the tree fits in a plain array: no pointers at all.',
        'The node at index i has its children at 2i + 1 and 2i + 2, and its parent at (i − 1) ÷ 2, rounded down. Index 1 holds 5; its children are at 3 and 4: 9 and 7.',
      ],
      state: {
        tree: treeOf(3, 5, 8, 9, 7, 12),
        marks: { n3: '0', n5: '1', n8: '2', n9: '3', n7: '4', n12: '5' },
      },
      facts: makeFacts([3, 5, 8, 9, 7, 12], 'Read the tree level by level.'),
    },
    {
      label: 'Insert at the end',
      kind: 'Insert',
      body: [
        'To add 4, put it in the next free place: the end of the array, the next gap in the bottom row.',
        'The shape is right, but the rule is broken. 4 is smaller than its parent, 8.',
      ],
      state: {
        tree: treeOf(3, 5, 8, 9, 7, 12, 4),
        lit: ['n4', 'n8'],
        say: { at: 'n4', text: '4 < 8: out of order' },
      },
      facts: makeFacts([3, 5, 8, 9, 7, 12, 4]),
      lines: [1, 2],
    },
    {
      label: 'Sift up',
      kind: 'Insert',
      body: [
        'Swap 4 with its parent. Now compare again, one level up: 4 is bigger than 3, so it stops there.',
        'A new item only ever climbs its own path towards the root. The rest of the heap is never touched.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'At most one swap per level: O(log n).',
      },
      state: {
        tree: treeOf(3, 5, 4, 9, 7, 12, 8),
        lit: ['n4'],
        say: { at: 'n4', text: '4 > 3: stop' },
      },
      facts: makeFacts([3, 5, 4, 9, 7, 12, 8]),
      lines: [3, 4],
    },
    {
      label: 'Take the smallest',
      kind: 'Remove',
      body: [
        'The smallest is the root, so taking it is easy. But that leaves a hole at the top.',
        'Fill it with the last item, 8. That keeps the shape complete, and breaks the rule again: 8 is bigger than both its children.',
      ],
      state: {
        tree: treeOf(8, 5, 4, 9, 7, 12),
        lit: ['n8', 'n5', 'n4'],
        say: { at: 'n8', text: 'too big for the top' },
      },
      facts: makeFacts([8, 5, 4, 9, 7, 12], 'Handed back: 3.'),
      lines: [7, 8],
    },
    {
      label: 'Sift down',
      kind: 'Remove',
      body: [
        'Swap 8 with its <em>smaller</em> child, 4, so that the new parent is smaller than both. Then look again: 8 is smaller than 12, so it stops.',
        'The next smallest value is now on top, ready to be taken.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(log n) to insert or remove, O(1) to look at the smallest.',
      },
      state: {
        tree: treeOf(4, 5, 8, 9, 7, 12),
        found: ['n4'],
        lit: ['n8'],
        say: { at: 'n8', text: '8 < 12: stop' },
      },
      facts: makeFacts([4, 5, 8, 9, 7, 12]),
      lines: [9, 10],
    },
  ],
};

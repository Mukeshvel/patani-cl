import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const LABELS = {
  top: '12',
  left: '7',
  right: '5',
  v0: '2',
  v1: '5',
  v2: '1',
  v3: '4',
  v1b: '6',
  leftb: '8',
  topb: '13',
};

const LEAVES = { v0: 'LL', v1: 'LR', v2: 'RL', v3: 'RR' };
const FULL_TREE = { top: '', left: 'L', right: 'R', ...LEAVES };

const PSEUDOCODE = `
build(node, range):
    if range is one cell: node ← that value
    else: node ← build(left half) + build(right half)

query(node, range):
    if the node's range is inside range: return node
    if it is outside: return 0
    return query(left child) + query(right child)

update(cell, value):
    change that leaf
    recompute every node on the way up to the root
`;

const makeFacts = (arr, touched, note) => ({
  rows: [
    { label: 'The array', chips: arr.map((v) => ({ text: v })) },
    { label: 'Nodes touched', value: touched, active: true },
  ],
  note,
});

export const segmentTreesLesson = {
  id: 'segment-trees',
  title: 'Segment Trees',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: [192.5, 96.25] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Work done')],
  steps: [
    {
      label: 'Range sums that keep changing',
      kind: 'Problem',
      body: [
        'Prefix sums answer “what do cells i to j add up to?” instantly. But change one value and every total after it is wrong: an update costs O(n).',
        'When the data keeps changing, something else is needed. Start with the array itself: 2, 5, 1, 4.',
      ],
      state: { tree: LEAVES },
      facts: makeFacts([2, 5, 1, 4], '–'),
    },
    {
      label: 'Sums of pairs, then pairs of pairs',
      kind: 'Build',
      body: [
        'Above each pair of cells put their sum: 7 and 5. Above those, their sum: 12.',
        'Every node holds the total of the stretch of the array beneath it. This is a <strong>segment tree</strong>.',
      ],
      state: { tree: FULL_TREE },
      facts: makeFacts([2, 5, 1, 4], 7, 'Built once, in O(n).'),
      lines: [1, 2, 3],
    },
    {
      label: 'A query takes whole nodes',
      kind: 'Query',
      body: [
        'What do cells 0 to 2 add up to? Cells 0 and 1 are covered exactly by the node 7, so take it whole. Cell 2 is the leaf 1.',
        '7 + 1 = 8, from two nodes instead of three cells. On a big array a query never needs more than about two nodes per level.',
      ],
      state: {
        tree: FULL_TREE,
        found: ['left', 'v2'],
        dim: ['v0', 'v1', 'right', 'v3'],
        say: { at: 'left', text: '7 + 1 = 8' },
      },
      facts: makeFacts([2, 5, 1, 4], 2),
      lines: [5, 6, 7, 8],
    },
    {
      label: 'An update starts at a leaf',
      kind: 'Update',
      body: ['Change cell 1 from 5 to 6. Only one leaf holds that value.'],
      state: {
        tree: { ...FULL_TREE, v1: undefined, v1b: 'LR' },
        lit: ['v1b'],
        say: { at: 'v1b', text: 'was 5' },
      },
      facts: makeFacts([2, 6, 1, 4], 1),
      lines: [10, 11],
    },
    {
      label: 'Then fixes the path above it',
      kind: 'Update',
      body: [
        'The nodes that include cell 1 are the ones on the way up to the root: 7 becomes 8, and 12 becomes 13.',
        'Nothing else in the tree covers that cell, so nothing else changes.',
      ],
      state: {
        tree: {
          top: undefined,
          left: undefined,
          topb: '',
          leftb: 'L',
          right: 'R',
          v0: 'LL',
          v1b: 'LR',
          v2: 'RL',
          v3: 'RR',
        },
        lit: ['v1b', 'leftb', 'topb'],
      },
      facts: makeFacts([2, 6, 1, 4], 3),
      lines: [12],
    },
    {
      label: 'Quick both ways',
      kind: 'Result',
      body: [
        'A query and an update each touch a handful of nodes per level, and there are about log n levels.',
        'Swap the + for “smaller of” or “bigger of” and the same tree answers range minimum or range maximum.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(log n) to query and to update. Prefix sums are O(1) and O(n).',
      },
      state: {
        tree: {
          topb: '',
          leftb: 'L',
          right: 'R',
          v0: 'LL',
          v1b: 'LR',
          v2: 'RL',
          v3: 'RR',
        },
        found: ['topb'],
      },
      facts: makeFacts([2, 6, 1, 4], '–'),
    },
  ],
};

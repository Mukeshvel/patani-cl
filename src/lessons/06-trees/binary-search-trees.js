import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [220, 110, 68.75];
const LABELS = {
  n50: '50',
  n30: '30',
  n70: '70',
  n20: '20',
  n40: '40',
  n60: '60',
  n80: '80',
  n45: '45',
  k10: '10',
  k20: '20',
  k30: '30',
  k40: '40',
};
const BASE_TREE = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR' };
const WITH_45 = { ...BASE_TREE, n45: 'LRR' };

const PSEUDOCODE = `
search(node, x):
    if node is nothing: return not found
    if x = node.value: return node
    if x < node.value: return search(node.left, x)
    return search(node.right, x)

insert(node, x):
    if node is nothing: return a new node holding x
    if x < node.value: node.left ← insert(node.left, x)
    else: node.right ← insert(node.right, x)
    return node
`;

const makeFacts = (looked, total, note) => ({
  rows: [
    { label: 'Nodes in the tree', value: total },
    { label: 'Nodes looked at', value: looked, active: looked !== '–' },
  ],
  note,
});

export const binarySearchTreesLesson = {
  id: 'binary-search-trees',
  title: 'Binary Search Trees',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Work done')],
  steps: [
    {
      label: 'Smaller left, bigger right',
      kind: 'Concept',
      body: [
        'A <strong>binary search tree</strong> is a binary tree with one rule. At every node, everything in its left subtree is smaller and everything in its right subtree is bigger.',
        'Check it: left of 50 are 20, 30, 40. Right of it are 60, 70, 80. The same holds at 30 and at 70.',
      ],
      note: {
        title: 'Notice',
        text: 'The rule covers whole subtrees, not just the two children.',
      },
      state: { tree: BASE_TREE },
      facts: makeFacts('–', 7),
    },
    {
      label: 'Search',
      kind: 'Operation',
      body: [
        'To find 60, start at the root and compare. 60 is bigger than 50, so it can only be on the right: the entire left half is ruled out at once.',
        '60 is smaller than 70, so go left. There it is. Three nodes looked at, out of seven.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'One comparison per level: O(height). In a well-shaped tree that is O(log n).',
      },
      state: {
        tree: BASE_TREE,
        walk: ['n50', 'n70', 'n60'],
        notes: ['60 > 50: go right', '60 < 70: go left', 'found 60'],
        found: ['n60'],
      },
      facts: makeFacts(3, 7, 'It is binary search, with the halving built into the shape.'),
      lines: [3, 4, 5],
    },
    {
      label: 'A miss',
      kind: 'Operation',
      body: [
        'Look for 45. Left at 50, right at 30, right at 40, and there is no node there.',
        'That empty place is the only one 45 could have been in, so it is not in the tree. No need to look anywhere else.',
      ],
      state: {
        tree: BASE_TREE,
        walk: ['n50', 'n30', 'n40'],
        notes: ['45 < 50: go left', '45 > 30: go right', '45 > 40: go right', 'nothing here'],
        ghost: 'LRR',
      },
      facts: makeFacts(3, 7),
      lines: [2, 4, 5],
    },
    {
      label: 'Insert',
      kind: 'Operation',
      body: [
        'Inserting is searching, then filling the gap. The search for 45 ended at an empty place below 40: that is exactly where 45 belongs.',
        'A new node always goes in as a leaf. Nothing else has to move.',
      ],
      state: {
        tree: WITH_45,
        walk: ['n50', 'n30', 'n40'],
        notes: ['45 < 50', '45 > 30', '45 > 40'],
        say: null,
        lit: ['n45'],
      },
      facts: makeFacts(3, 8),
      lines: [8, 9, 10],
    },
    {
      label: 'In order means sorted',
      kind: 'Property',
      body: [
        'Walk the tree in-order: left subtree, node, right subtree. Because smaller is always left, the values come out from smallest to largest.',
        'So a binary search tree is a sorted collection that is also quick to search and to add to.',
      ],
      state: { tree: WITH_45, tour: 'in' },
      facts: makeFacts('–', 8, '20 30 40 45 50 60 70 80'),
    },
    {
      label: 'It depends on the shape',
      kind: 'Watch out',
      body: [
        'Now build a tree by inserting 10, 20, 30, 40 in that order. Each is bigger than everything before it, so each goes to the right of the last.',
        'It obeys the rule, and it is useless: a linked list with extra pointers. Searching it is O(n).',
      ],
      note: {
        title: 'Next',
        text: 'Keeping a tree short however the values arrive is what balanced trees are for.',
      },
      state: { tree: { k10: '', k20: 'R', k30: 'RR', k40: 'RRR' }, levels: true },
      facts: makeFacts(4, 4, 'Finding 40 looks at every node.'),
    },
  ],
};

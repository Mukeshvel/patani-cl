import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [220, 110, 68.75];
const LABELS = { n10: '10', n20: '20', n30: '30', n40: '40', n50: '50', n60: '60' };

const PSEUDOCODE = `
insert(x):
    insert x as in any search tree
    on the way back up, at each node:
        if one side is two taller than the other:
            rotate the node towards the short side

rotate_left(node):
    child ← node.right
    node.right ← child.left      // the middle subtree changes sides
    child.left ← node
    return child                 // it takes the node's place
`;

const makeFacts = (nodes, height, shortest, note) => ({
  rows: [
    { label: 'Nodes', value: nodes },
    { label: 'Height', value: height, active: true },
    { label: 'Shortest possible', value: shortest },
  ],
  note,
});

export const balancedTreesLesson = {
  id: 'balanced-trees',
  title: 'Balanced Trees',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('How tall')],
  steps: [
    {
      label: 'A lopsided tree',
      kind: 'Problem',
      body: [
        'Insert 10, 20, 30 into a search tree and it comes out as a chain. It is as tall as it could possibly be.',
        'Everything a search tree does costs its height, so this is the shape to avoid. A <strong>balanced</strong> tree fixes its own shape as it grows.',
      ],
      state: {
        tree: { n10: '', n20: 'R', n30: 'RR' },
        marks: { n10: '+2' },
        say: { at: 'n10', text: 'right side is 2 taller' },
      },
      facts: makeFacts(3, 2, 1),
    },
    {
      label: 'A rotation',
      kind: 'Repair',
      body: [
        'The fix is a <strong>rotation</strong>. 20 moves up to become the root, and 10 comes down to be its left child.',
        'The order is untouched: 10 is still left of 20, and 30 is still right of it. It is the same search tree, one level shorter.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'A rotation rewrites a few pointers. It is O(1), whatever the size of the tree.',
      },
      state: { tree: { n20: '', n10: 'L', n30: 'R' }, found: ['n20'] },
      facts: makeFacts(3, 1, 1),
      lines: [7, 8, 9, 10, 11],
    },
    {
      label: 'Insert, then check',
      kind: 'Insert',
      body: [
        'Carry on: insert 40, then 50. Each goes in at the bottom right, as usual.',
        'After 50, look at 30. Its right side is two levels tall and its left side is empty: out of balance.',
      ],
      state: {
        tree: { n20: '', n10: 'L', n30: 'R', n40: 'RR', n50: 'RRR' },
        marks: { n30: '+2' },
        say: { at: 'n30', text: 'right side is 2 taller' },
      },
      facts: makeFacts(5, 3, 2),
      lines: [1, 2, 3, 4],
    },
    {
      label: 'Repair where it broke',
      kind: 'Repair',
      body: [
        'Rotate at 30, the lowest node that is out of balance. 40 moves up into its place, with 30 and 50 either side.',
        'Only that corner of the tree changed. Everything above it is as it was.',
      ],
      state: {
        tree: { n20: '', n10: 'L', n40: 'R', n30: 'RL', n50: 'RR' },
        found: ['n40'],
      },
      facts: makeFacts(5, 2, 2),
      lines: [4, 5],
    },
    {
      label: 'A subtree changes sides',
      kind: 'Repair',
      body: [
        'Insert 60, and now the root itself is lopsided: one level on its left, three on its right. Rotate at 20.',
        '40 becomes the root. It already had a left child, 30, and that place is now needed for 20. So 30 moves across to hang under 20, which is where a value between 20 and 40 belongs.',
      ],
      state: {
        tree: { n40: '', n20: 'L', n50: 'R', n10: 'LL', n30: 'LR', n60: 'RR' },
        found: ['n40'],
        lit: ['n30'],
      },
      facts: makeFacts(6, 2, 2),
      lines: [8, 9, 10],
    },
    {
      label: 'Short, whatever arrives',
      kind: 'Result',
      body: [
        'Six values went in already sorted, the worst case for a plain search tree, and the result is as short as a tree of six can be.',
        'With the repair built into insert and delete, the height stays near log₂ n. A million values: about 20 levels.',
      ],
      note: {
        title: 'In real life',
        text: 'AVL trees and red-black trees work this way. They are behind most sorted maps and sets.',
      },
      state: {
        tree: { n40: '', n20: 'L', n50: 'R', n10: 'LL', n30: 'LR', n60: 'RR' },
        levels: true,
      },
      facts: makeFacts(6, 2, 2, 'Unrepaired, this would be a chain of height 5.'),
    },
  ],
};

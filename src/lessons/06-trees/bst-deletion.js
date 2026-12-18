import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SPREAD = [220, 110, 68.75];
const LABELS = Object.fromEntries([20, 30, 40, 50, 60, 65, 70, 80].map((v) => [`n${v}`, String(v)]));

const TREE_INITIAL = { n50: '', n30: 'L', n70: 'R', n20: 'LL', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
const TREE_NO_20 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n60: 'RL', n80: 'RR', n65: 'RLR' };
const TREE_NO_60 = { n50: '', n30: 'L', n70: 'R', n40: 'LR', n65: 'RL', n80: 'RR' };
const TREE_NO_50 = { n65: '', n30: 'L', n70: 'R', n40: 'LR', n80: 'RR' };

const PSEUDOCODE = `
delete(node):
    if it has no children:
        unhook it
    else if it has one child:
        put that child in its place
    else:
        next ← the smallest node in its right subtree
        copy next's value into the node
        delete next              // which has at most one child
`;

const makeFacts = (nodes, thisCase, note) => ({
  rows: [
    { label: 'Nodes', value: nodes },
    { label: 'This case', value: thisCase, active: true },
  ],
  note,
});

export const bstDeletionLesson = {
  id: 'bst-deletion',
  title: 'BST Deletion',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Removing a node')],
  steps: [
    {
      label: 'Three cases',
      kind: 'Problem',
      body: [
        'Taking a value out of a binary search tree is harder than putting one in, because the hole has to be filled without breaking the order.',
        'What to do depends on how many children the node has: none, one or two.',
      ],
      state: { tree: TREE_INITIAL },
      facts: makeFacts(8, '–'),
    },
    {
      label: 'No children',
      kind: 'Case one',
      body: [
        '20 is a leaf. Nothing hangs below it, so nothing can be disturbed: unhook it from its parent and it is gone.',
      ],
      state: { tree: TREE_NO_20, say: { at: 'n30', text: '20 unhooked' } },
      facts: makeFacts(7, 'a leaf'),
      lines: [2, 3],
    },
    {
      label: 'One child',
      kind: 'Case two',
      body: [
        '60 has a single child, 65. Everything under 60 already belongs on that side of 70, so the child can simply move up into its place.',
      ],
      state: { tree: TREE_NO_60, lit: ['n65'], say: { at: 'n65', text: 'takes 60’s place' } },
      facts: makeFacts(6, 'one child'),
      lines: [4, 5],
    },
    {
      label: 'Two children: find a stand-in',
      kind: 'Case three',
      body: [
        'Now delete 50, the root. It has two subtrees and only one place for them to hang.',
        'So the node is kept and its <em>value</em> replaced, with the next value up in order: go right once, then left as far as possible. That is 65. It is bigger than everything on the left and smaller than everything else on the right.',
      ],
      state: {
        tree: TREE_NO_60,
        lit: ['n50'],
        walk: ['n70', 'n65'],
        notes: ['right once', 'then left to the end'],
        found: ['n65'],
      },
      facts: makeFacts(6, 'two children'),
      lines: [7],
    },
    {
      label: 'Swap it in',
      kind: 'Case three',
      body: [
        '65 takes the root’s place. The stand-in was itself easy to remove: being the leftmost of its subtree, it had no left child, so it was one of the first two cases.',
      ],
      state: { tree: TREE_NO_50, found: ['n65'] },
      facts: makeFacts(5, 'two children'),
      lines: [8, 9],
    },
    {
      label: 'Still in order',
      kind: 'Result',
      body: [
        'Walk what is left in order: 30, 40, 65, 70, 80. Still sorted, so it is still a search tree.',
        'Each case walked at most one path down the tree.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(height), like search and insert.',
      },
      state: { tree: TREE_NO_50, tour: 'in' },
      facts: makeFacts(5, '–', 'Three removed, order intact.'),
    },
  ],
};

import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const TREE = { a: '', b: 'L', c: 'R', d: 'LL', e: 'LR', f: 'RL', g: 'RR' };
const LABELS = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'G' };

const PSEUDOCODE = `
lca(node, p, q):
    if node is nothing, or is p, or is q:
        return node
    left ← lca(node.left, p, q)
    right ← lca(node.right, p, q)
    if both found something:
        return node            // p and q are on different sides
    return whichever one did
`;

const makeFacts = (pair, lca, note) => ({
  rows: [
    { label: 'The two nodes', value: pair },
    { label: 'Lowest common ancestor', value: lca, active: true },
  ],
  note,
});

export const lowestCommonAncestorLesson = {
  id: 'lowest-common-ancestor',
  title: 'Lowest Common Ancestor',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: [192.5, 96.25] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The question')],
  steps: [
    {
      label: 'Where two paths join',
      kind: 'Problem',
      body: [
        'In a family tree, who is the closest ancestor two people share? In a folder tree, what is the smallest folder that contains two files?',
        'Both are the same question: the <strong>lowest common ancestor</strong> of two nodes.',
      ],
      state: { tree: TREE },
      facts: makeFacts('–', '–'),
    },
    {
      label: 'Ancestors',
      kind: 'Concept',
      body: [
        'A node’s ancestors are everything on the way from it up to the root. For D that is B, then A.',
        'Every node counts as an ancestor of itself.',
      ],
      state: {
        tree: TREE,
        lit: ['d', 'b', 'a'],
        dim: ['c', 'e', 'f', 'g'],
        say: { at: 'd', text: 'D, B, A' },
      },
      facts: makeFacts('–', '–', 'D’s ancestors: D, B, A.'),
    },
    {
      label: 'The first one they share',
      kind: 'Answer',
      body: [
        'Take D and G. D’s ancestors are D, B, A. G’s are G, C, A. Going up from each, the first node on both lists is A.',
        'D is in A’s left subtree and G in its right. That is the test: the lowest common ancestor is where the two nodes fall on <em>different sides</em>.',
      ],
      state: {
        tree: TREE,
        lit: ['d', 'b', 'g', 'c'],
        found: ['a'],
        dim: ['e', 'f'],
        say: { at: 'a', text: 'they split here' },
      },
      facts: makeFacts('D and G', 'A'),
      lines: [6, 7],
    },
    {
      label: 'Lower down',
      kind: 'Answer',
      body: [
        'Now D and E. Both are under B, one on each side of it. So B is their lowest common ancestor. A is also a common ancestor, but it is not the lowest.',
      ],
      state: {
        tree: TREE,
        lit: ['d', 'e'],
        found: ['b'],
        dim: ['a', 'c', 'f', 'g'],
        say: { at: 'b', text: 'they split here' },
      },
      facts: makeFacts('D and E', 'B'),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'One above the other',
      kind: 'Edge case',
      body: [
        'What about B and E? E is underneath B, so B is an ancestor of both, itself included. The answer is B.',
        'The search stops as soon as it reaches either node: whatever is below it cannot change the answer.',
      ],
      state: {
        tree: TREE,
        lit: ['e'],
        found: ['b'],
        dim: ['a', 'c', 'd', 'f', 'g'],
        say: { at: 'b', text: 'its own ancestor' },
      },
      facts: makeFacts('B and E', 'B'),
      lines: [2, 3],
    },
    {
      label: 'One walk of the tree',
      kind: 'Result',
      body: [
        'A single depth-first walk answers it: each node reports upward whether one of the two was found beneath it, and the first node to hear from both sides is the answer.',
        'In a binary search tree it is easier still: walk down from the root until the two values fall on opposite sides.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) in any tree, O(height) in a search tree.',
      },
      state: { tree: TREE, found: ['a'], lit: ['d', 'g'] },
      facts: makeFacts('D and G', 'A'),
    },
  ],
};

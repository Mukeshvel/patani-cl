import { createTreeScene } from '../../engine/tree.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const PATHS = ['', 'L', 'R', 'LL', 'LR', 'RL', 'RR', 'LLL', 'LLR', 'LRL', 'LRR', 'RLL', 'RLR', 'RRL', 'RRR'];
const LABELS = Object.fromEntries(PATHS.map((_, i) => [String.fromCharCode(97 + i), String.fromCharCode(65 + i)]));
const sliceTree = (count) =>
  Object.fromEntries(PATHS.slice(0, count).map((p, i) => [String.fromCharCode(97 + i), p]));

const SPREAD_HALF = [192.5, 96.25];
const SPREAD_FULL = [220, 110, 68.75];

const PSEUDOCODE = `
node:
    value
    left       // another node, or nothing
    right      // another node, or nothing

tree:
    root       // the one node with no parent
`;

const makeFacts = (nodes, leaves, height, note) => ({
  rows: [
    { label: 'Nodes', value: nodes },
    { label: 'Leaves', detail: 'no children', value: leaves },
    { label: 'Height', detail: 'longest way down', value: height },
  ],
  note,
});

export const binaryTreesLesson = {
  id: 'binary-trees',
  title: 'Binary Trees',
  createScene: (container) =>
    createTreeScene(container, { labels: LABELS, spread: SPREAD_HALF, room: SPREAD_FULL }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('This tree')],
  steps: [
    {
      label: 'One node, two children',
      kind: 'Concept',
      body: [
        'A linked-list node points at one other node. Give a node <strong>two</strong> pointers, <em>left</em> and <em>right</em>, and the list becomes a tree.',
        'A is the <strong>root</strong>: the one node nothing points at. B and C are its <strong>children</strong>, and A is their <strong>parent</strong>.',
      ],
      note: {
        title: 'Picture it',
        text: 'A family tree drawn with the oldest ancestor at the top.',
      },
      state: { tree: sliceTree(3), say: { at: 'a', text: 'the root' } },
      facts: makeFacts(3, 2, 1),
      lines: [1, 2, 3, 4],
    },
    {
      label: 'It keeps branching',
      kind: 'Concept',
      body: [
        'Each child can have two children of its own, and so on down.',
        'A node with no children is a <strong>leaf</strong>. D, E, F and G are the leaves here: every way down from the root ends at one.',
      ],
      state: {
        tree: sliceTree(7),
        lit: ['d', 'e', 'f', 'g'],
        say: { at: 'd', text: 'a leaf' },
      },
      facts: makeFacts(7, 4, 2),
    },
    {
      label: 'Depth and height',
      kind: 'Measure',
      body: [
        'A node’s <strong>depth</strong> is how many branches lie between it and the root. The root is at depth 0, its children at depth 1.',
        'The tree’s <strong>height</strong> is the depth of its deepest leaf: here, 2. Most of what a tree costs to use depends on its height.',
      ],
      state: { tree: sliceTree(7), levels: true },
      facts: makeFacts(7, 4, 2),
    },
    {
      label: 'Trees inside trees',
      kind: 'Concept',
      body: [
        'Look only at B and everything below it. That is a tree too, with B as its root: a <strong>subtree</strong>.',
        'Every node is the root of its own subtree. This is why so much tree code is recursive: do the job for a node, then for its left subtree, then its right.',
      ],
      state: {
        tree: sliceTree(7),
        lit: ['b', 'd', 'e'],
        dim: ['a', 'c', 'f', 'g'],
        say: { at: 'b', text: 'a subtree' },
      },
      facts: makeFacts(3, 2, 1, 'Counting only the subtree under B.'),
    },
    {
      label: 'How much fits',
      kind: 'Growth',
      body: [
        'Every level can hold twice as many nodes as the one above: 1, 2, 4, 8. One more level roughly doubles the whole tree.',
        'So a full tree of height 3 holds 15 nodes, and one of height 20 holds over two million. A lot of data is only a few steps from the root.',
      ],
      note: {
        title: 'Remember',
        icon: 'bolt',
        text: 'n nodes can fit in a height of about log₂ n. That is where tree speed comes from.',
      },
      state: { tree: sliceTree(15), spread: SPREAD_FULL, levels: true },
      facts: makeFacts(15, 8, 3),
    },
    {
      label: 'Not always tidy',
      kind: 'Watch out',
      body: [
        'Nothing says a binary tree must be full. “Binary” only promises <em>at most</em> two children.',
        'This one has five nodes and is as tall as the fifteen-node tree was. Taken to the extreme, with one child everywhere, a tree is just a linked list.',
      ],
      state: {
        tree: { a: '', b: 'L', c: 'R', g: 'RR', o: 'RRR' },
        spread: SPREAD_FULL,
        levels: true,
      },
      facts: makeFacts(5, 2, 3, 'Same height, a third of the nodes.'),
    },
  ],
};

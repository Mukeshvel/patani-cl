import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [4, 0] },
  b: { label: 'B', at: [0, 12] },
  c: { label: 'C', at: [13, 5] },
  d: { label: 'D', at: [13, 17] },
  e: { label: 'E', at: [23, 1] },
  f: { label: 'F', at: [23, 13] },
};

const EDGES = [
  ['b', 'a'],
  ['d', 'c'],
  ['f', 'e'],
  ['c', 'a'],
  ['d', 'a'],
];

const INITIAL_EDGES = ['b-a', 'd-c', 'f-e'];

const PSEUDOCODE = `
find(x):
    while x has a parent:
        x ← its parent
    return x                 // the root names the group

union(x, y):
    a ← find(x)
    b ← find(y)
    if a ≠ b: make a the parent of b

find, with path compression(x):
    root ← find(x)
    point everything on the way straight at root
    return root
`;

const makeFacts = (groups, note) => ({
  rows: [
    { label: 'Groups', chips: groups.map((g) => ({ text: g })), active: true },
    { label: 'How many', value: groups.length },
  ],
  note,
});

export const unionFindLesson = {
  id: 'union-find',
  title: 'Union-Find',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES, directed: true }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Who is with whom')],
  steps: [
    {
      label: 'Are these two connected?',
      kind: 'Problem',
      body: [
        'Connections arrive one at a time: A with B, C with D… At any moment you may be asked whether two items are connected, directly or through others.',
        'Searching the graph for every question is too slow. <strong>Union-find</strong> keeps track of the groups themselves. To begin with, every item is a group of one.',
      ],
      state: { edges: [], found: ['a', 'b', 'c', 'd', 'e', 'f'] },
      facts: makeFacts(['A', 'B', 'C', 'D', 'E', 'F'], 'Each item is its own group.'),
    },
    {
      label: 'Union',
      kind: 'Union',
      body: [
        'To join two groups, point one item at the other. B now points at A; D at C; F at E.',
        'An item that points at nothing is a <strong>root</strong>, and the root is the name of its group. Three roots, so three groups.',
      ],
      state: { edges: INITIAL_EDGES, found: ['a', 'c', 'e'] },
      facts: makeFacts(['A B', 'C D', 'E F']),
      lines: [6, 7, 8, 9],
    },
    {
      label: 'Find',
      kind: 'Find',
      body: [
        'Which group is D in? Follow its arrow until there are no more: D leads to C, and C is a root. D’s group is C.',
        'B’s arrow leads to A. Different roots, so B and D are <strong>not</strong> connected. That is the whole test.',
      ],
      state: {
        edges: INITIAL_EDGES,
        found: ['a', 'c', 'e'],
        lit: ['d'],
        hot: ['d-c'],
        tour: [{ to: 'd' }, { to: 'c' }],
        say: { at: 'c', text: 'D is in group C' },
      },
      facts: makeFacts(['A B', 'C D', 'E F']),
      lines: [1, 2, 3, 4],
    },
    {
      label: 'Join two groups',
      kind: 'Union',
      body: [
        'Now connect B and D. Find both roots, A and C, and point one at the other.',
        'One arrow moved four items into the same group. Nobody was relabelled: B and D never pointed at each other, and they are connected all the same.',
      ],
      state: { edges: [...INITIAL_EDGES, 'c-a'], found: ['a', 'e'], hot: ['c-a'] },
      facts: makeFacts(['A B C D', 'E F']),
      lines: [6, 7, 8, 9],
    },
    {
      label: 'The chains grow',
      kind: 'Find',
      body: [
        'Ask about D again. Its path to the root is now two arrows long: D, C, A.',
        'Every union can make some paths longer. Left alone, a group can become one long chain, and find slows to a walk.',
      ],
      state: {
        edges: [...INITIAL_EDGES, 'c-a'],
        found: ['a', 'e'],
        lit: ['d', 'c'],
        hot: ['d-c', 'c-a'],
        tour: [{ to: 'd' }, { to: 'c' }, { to: 'a' }],
        say: { at: 'a', text: 'D is in group A' },
      },
      facts: makeFacts(['A B C D', 'E F']),
      lines: [1, 2, 3],
    },
    {
      label: 'Path compression',
      kind: 'Speed-up',
      body: [
        'The fix costs almost nothing. Having walked from D to the root, point D <em>straight at it</em>. Next time, D is one step from the answer.',
        'Each find flattens the path it used, so the trees stay shallow by themselves.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'With this and one more small trick, find and union are as good as O(1) each.',
      },
      state: {
        edges: ['b-a', 'f-e', 'c-a', 'd-a'],
        found: ['a', 'e'],
        lit: ['d'],
        hot: ['d-a'],
        say: { at: 'd', text: 'one step from its root' },
      },
      facts: makeFacts(['A B C D', 'E F'], 'Used for networks, clustering, and building spanning trees.'),
      lines: [11, 12, 13, 14],
    },
  ],
};

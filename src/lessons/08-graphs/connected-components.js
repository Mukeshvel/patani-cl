import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [0, 5] },
  b: { label: 'B', at: [7, 0] },
  c: { label: 'C', at: [7, 10] },
  d: { label: 'D', at: [15, 1] },
  e: { label: 'E', at: [15, 11] },
  f: { label: 'F', at: [23, 6] },
};

const EDGES = [
  ['a', 'b'],
  ['a', 'c'],
  ['b', 'c'],
  ['d', 'e'],
];

const PSEUDOCODE = `
components(graph):
    count ← 0
    for each node:
        if it has no label yet:
            count ← count + 1
            spread out from it, labelling
                everything reached with count
    return count
`;

const makeFacts = (groups, note) => ({
  rows: [
    {
      label: 'Groups found',
      chips: groups.length ? groups.map((g) => ({ text: g })) : [{ text: 'none yet', tone: 'quiet' }],
      active: true,
    },
    { label: 'How many', value: groups.length },
  ],
  note,
});

export const connectedComponentsLesson = {
  id: 'connected-components',
  title: 'Connected Components',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The pieces')],
  steps: [
    {
      label: 'How many pieces?',
      kind: 'Problem',
      body: [
        'A graph need not be all in one piece. This one clearly is not, but a program cannot see that at a glance: it has only a list of edges.',
        'Each piece, in which every node can reach every other, is a <strong>connected component</strong>.',
      ],
      state: {},
      facts: makeFacts([]),
    },
    {
      label: 'Spread from any node',
      kind: 'Step',
      body: [
        'Pick a node that has no label, A, and search outwards from it: breadth-first or depth-first, either will do. Everything reached gets the label 1.',
        'The search stops by itself when the piece runs out.',
      ],
      state: {
        found: ['a', 'b', 'c'],
        marks: { a: 1, b: 1, c: 1 },
        hot: ['a-b', 'a-c'],
        tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'a' }],
      },
      facts: makeFacts(['A B C']),
      lines: [3, 4, 5, 6, 7],
    },
    {
      label: 'Find the next unlabelled one',
      kind: 'Step',
      body: [
        'Carry on down the list of nodes. B and C are already labelled, so skip them. D is not: it starts piece 2, and the search from it finds E.',
      ],
      state: {
        found: ['a', 'b', 'c'],
        lit: ['d', 'e'],
        marks: { a: 1, b: 1, c: 1, d: 2, e: 2 },
        hot: ['a-b', 'a-c', 'd-e'],
        tour: [{ to: 'd' }, { to: 'e' }],
      },
      facts: makeFacts(['A B C', 'D E']),
      lines: [3, 4, 5],
    },
    {
      label: 'A piece of one',
      kind: 'Step',
      body: ['F has no label and no edges. It is a component all by itself: piece 3.'],
      state: {
        found: ['a', 'b', 'c', 'd', 'e'],
        lit: ['f'],
        marks: { a: 1, b: 1, c: 1, d: 2, e: 2, f: 3 },
        hot: ['a-b', 'a-c', 'd-e'],
        say: { at: 'f', text: 'on its own' },
      },
      facts: makeFacts(['A B C', 'D E', 'F']),
      lines: [5],
    },
    {
      label: 'The paint bucket',
      kind: 'Result',
      body: [
        'Three pieces. Every node was labelled once and every edge looked at twice.',
        'On a grid, where a cell’s neighbours are the cells beside it, this is <strong>flood fill</strong>: the paint-bucket tool, counting islands on a map, finding the rooms in a floor plan.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(V + E). Union-find answers the same question when edges arrive one at a time.',
      },
      state: {
        found: ['a', 'b', 'c', 'd', 'e', 'f'],
        marks: { a: 1, b: 1, c: 1, d: 2, e: 2, f: 3 },
        hot: ['a-b', 'a-c', 'd-e'],
      },
      facts: makeFacts(['A B C', 'D E', 'F']),
      lines: [8],
    },
  ],
};

import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [0, 8] },
  b: { label: 'B', at: [9, 2] },
  c: { label: 'C', at: [9, 14] },
  d: { label: 'D', at: [18, -2] },
  e: { label: 'E', at: [18, 6] },
  f: { label: 'F', at: [18, 14] },
};

const EDGES = [
  ['a', 'b'],
  ['a', 'c'],
  ['b', 'd'],
  ['b', 'e'],
  ['c', 'f'],
  ['e', 'f'],
];

const PSEUDOCODE = `
bfs(start):
    mark start as seen, put it in a queue
    while the queue is not empty:
        node ← take the front of the queue
        for each neighbour of node:
            if it has not been seen:
                mark it as seen
                put it at the back of the queue
`;

const makeFacts = (queue, finished, note) => ({
  rows: [
    {
      label: 'Queue',
      detail: 'front first',
      chips: queue.length
        ? queue.map((q, i) => ({ text: q, tone: i === 0 ? 'best' : '' }))
        : [{ text: 'empty', tone: 'quiet' }],
      active: true,
    },
    {
      label: 'Finished',
      chips: finished.length ? finished.map((f) => ({ text: f })) : [{ text: 'none yet', tone: 'quiet' }],
    },
  ],
  note,
});

export const breadthFirstSearchLesson = {
  id: 'breadth-first-search',
  title: 'Breadth-First Search',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Waiting their turn')],
  steps: [
    {
      label: 'Nearest first',
      kind: 'Problem',
      body: [
        'Starting from A, visit every node that can be reached. A graph has no order of its own, so the search has to choose one.',
        '<strong>Breadth-first search</strong> goes outwards in rings: everything one edge away, then everything two away, and so on. It is how a ripple spreads.',
      ],
      state: { lit: ['a'], say: { at: 'a', text: 'start here' } },
      facts: makeFacts([], []),
    },
    {
      label: 'The first ring',
      kind: 'Step',
      body: [
        'A is at distance 0. Look at each of its neighbours: B and C have not been seen, so mark them and put them in a <strong>queue</strong>.',
        'The number on a node is how many edges it is from A.',
      ],
      state: {
        found: ['a'],
        lit: ['b', 'c'],
        marks: { a: 0, b: 1, c: 1 },
        hot: ['a-b', 'a-c'],
        tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'a' }],
      },
      facts: makeFacts(['B', 'C'], ['A']),
      lines: [2, 5, 6, 7, 8],
    },
    {
      label: 'The queue keeps the order',
      kind: 'Step',
      body: [
        'B is at the front, so B goes next. Its unseen neighbours, D and E, are two edges from A. They join the <em>back</em> of the queue, behind C.',
        'Because it is a queue, everything at distance 1 is dealt with before anything at distance 2.',
      ],
      state: {
        found: ['a', 'b'],
        lit: ['c', 'd', 'e'],
        marks: { a: 0, b: 1, c: 1, d: 2, e: 2 },
        hot: ['a-b', 'a-c', 'b-d', 'b-e'],
        tour: [{ to: 'b' }, { to: 'd', from: 'b' }, { to: 'e', from: 'b' }],
      },
      facts: makeFacts(['C', 'D', 'E'], ['A', 'B']),
      lines: [3, 4, 5],
    },
    {
      label: 'Seen means skip',
      kind: 'Step',
      body: [
        'C’s turn. One neighbour, A, is already seen, so it is skipped. The other, F, is new.',
        'Marking nodes as seen is what stops the search going round in circles, and what makes sure each node is handled once.',
      ],
      state: {
        found: ['a', 'b', 'c'],
        lit: ['d', 'e', 'f'],
        marks: { a: 0, b: 1, c: 1, d: 2, e: 2, f: 2 },
        hot: ['a-b', 'a-c', 'b-d', 'b-e', 'c-f'],
        tour: [{ to: 'c' }, { to: 'f', from: 'c' }],
      },
      facts: makeFacts(['D', 'E', 'F'], ['A', 'B', 'C']),
      lines: [6],
    },
    {
      label: 'Fewest edges',
      kind: 'Result',
      body: [
        'D, E and F have no unseen neighbours, so the queue empties and the search is over. The edge between E and F was never needed.',
        'Every node now carries its distance from A, and the coloured edges are the shortest routes. In a graph without weights, breadth-first search <em>is</em> the shortest-path algorithm.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(V + E): each node enters the queue once, and each edge is looked at twice.',
      },
      state: {
        found: ['a', 'b', 'c', 'd', 'e', 'f'],
        marks: { a: 0, b: 1, c: 1, d: 2, e: 2, f: 2 },
        hot: ['a-b', 'a-c', 'b-d', 'b-e', 'c-f'],
        cold: ['e-f'],
        say: { at: 'd', text: '2 edges from A' },
      },
      facts: makeFacts([], ['A', 'B', 'C', 'D', 'E', 'F'], 'Visited in order of distance.'),
    },
  ],
};

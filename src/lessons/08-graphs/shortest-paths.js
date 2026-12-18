import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [0, 8] },
  b: { label: 'B', at: [9, 1] },
  c: { label: 'C', at: [9, 15] },
  d: { label: 'D', at: [19, 1] },
  e: { label: 'E', at: [19, 15] },
};

const EDGES = [
  ['a', 'b', 4],
  ['a', 'c', 1],
  ['c', 'b', 2],
  ['b', 'd', 3],
  ['c', 'e', 7],
  ['d', 'e', 1],
];

const PSEUDOCODE = `
shortest_paths(start):
    best[start] ← 0, all the others ← ∞
    while some node is not settled:
        node ← the nearest unsettled node
        settle it
        for each neighbour, by an edge w:
            if best[node] + w < best[neighbour]:
                best[neighbour] ← best[node] + w
`;

const LABELS = ['A', 'B', 'C', 'D', 'E'];
const makeFacts = (vals, settled, note) => ({
  rows: LABELS.map((name, i) => ({
    label: name,
    detail: settled.includes(name) ? 'settled' : '',
    value: vals[i],
    active: settled[settled.length - 1] === name,
  })),
  note,
});

export const shortestPathsLesson = {
  id: 'shortest-paths',
  title: 'Shortest Paths',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Best known distance from A')],
  steps: [
    {
      label: 'Not all edges are equal',
      kind: 'Problem',
      body: [
        'When edges have weights, the fewest edges is no longer the shortest way. A to B direct costs 4. A to C to B is two edges, and costs 3.',
        '<strong>Dijkstra’s algorithm</strong> finds the cheapest route from one node to every other. It is breadth-first search that pays attention to cost.',
      ],
      state: { lit: ['a'], say: { at: 'a', text: 'start here' } },
      facts: makeFacts(['–', '–', '–', '–', '–'], []),
    },
    {
      label: 'Best guesses',
      kind: 'Setup',
      body: [
        'Give every node a best known distance from A. A itself is 0. Nothing else has been reached, so everything else starts at infinity.',
        'These are guesses that can only get better. The work is improving them until they are right.',
      ],
      state: { lit: ['a'], marks: { a: 0, b: '∞', c: '∞', d: '∞', e: '∞' } },
      facts: makeFacts([0, '∞', '∞', '∞', '∞'], []),
      lines: [2],
    },
    {
      label: 'Settle the nearest',
      kind: 'Step',
      body: [
        'The unsettled node with the smallest distance is A, at 0. Nothing can be closer, so 0 is final: A is <strong>settled</strong>.',
        'Now try each edge out of A. B can be reached for 4 and C for 1, both better than infinity.',
      ],
      state: {
        found: ['a'],
        lit: ['c'],
        marks: { a: 0, b: 4, c: 1, d: '∞', e: '∞' },
        hot: ['a-b', 'a-c'],
        tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'a' }],
      },
      facts: makeFacts([0, 4, 1, '∞', '∞'], ['A']),
      lines: [4, 5, 6, 7, 8],
    },
    {
      label: 'A better way round',
      kind: 'Step',
      body: [
        'The nearest unsettled node is now C, at 1, so settle it. From C, B costs 1 + 2 = 3. That beats the 4 it had, so B’s guess improves and its route changes.',
        'E is reached for the first time: 1 + 7 = 8.',
      ],
      note: {
        title: 'Why settle the nearest',
        text: 'Every other route to it would go through something farther away first, so none can be shorter.',
      },
      state: {
        found: ['a', 'c'],
        lit: ['b'],
        marks: { a: 0, b: 3, c: 1, d: '∞', e: 8 },
        hot: ['a-c', 'c-b', 'c-e'],
        tour: [{ to: 'c' }, { to: 'b', from: 'c' }, { to: 'e', from: 'c' }],
      },
      facts: makeFacts([0, 3, 1, '∞', 8], ['A', 'C']),
      lines: [7, 8],
    },
    {
      label: 'Outwards by cost',
      kind: 'Step',
      body: [
        'B is next, at 3. Through B, D can be reached for 3 + 3 = 6.',
        'The settled nodes spread outwards from A in order of distance: 0, 1, 3. Next will be whichever of D and E is closer.',
      ],
      state: {
        found: ['a', 'c', 'b'],
        lit: ['d'],
        marks: { a: 0, b: 3, c: 1, d: 6, e: 8 },
        hot: ['a-c', 'c-b', 'c-e', 'b-d'],
        tour: [{ to: 'b' }, { to: 'd', from: 'b' }],
      },
      facts: makeFacts([0, 3, 1, 6, 8], ['A', 'C', 'B']),
      lines: [4, 5],
    },
    {
      label: 'Every distance final',
      kind: 'Result',
      body: [
        'D settles at 6, and through it E improves once more: 6 + 1 = 7, beating the direct road from C. E settles last.',
        'The coloured edges are the cheapest route to every town. The best way to E uses four roads, and two of the six roads are not used at all.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O((V + E) log V) with a priority queue to find the nearest. Weights must not be negative.',
      },
      state: {
        found: ['a', 'b', 'c', 'd', 'e'],
        marks: { a: 0, b: 3, c: 1, d: 6, e: 7 },
        hot: ['a-c', 'c-b', 'b-d', 'd-e'],
        cold: ['a-b', 'c-e'],
        tour: [{ to: 'd' }, { to: 'e', from: 'd' }],
      },
      facts: makeFacts([0, 3, 1, 6, 7], ['A', 'C', 'B', 'D', 'E'], 'Settled nearest first.'),
    },
  ],
};

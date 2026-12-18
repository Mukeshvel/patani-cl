import { createGridScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const INF = '∞';
const M0 = [
  [0, 3, 7, INF],
  [INF, 0, 1, INF],
  [INF, INF, 0, 2],
  [2, INF, INF, 0],
];
const M1 = [
  [0, 3, 7, INF],
  [INF, 0, 1, INF],
  [INF, INF, 0, 2],
  [2, 5, 9, 0],
];
const M2 = [
  [0, 3, 4, INF],
  [INF, 0, 1, INF],
  [INF, INF, 0, 2],
  [2, 5, 6, 0],
];
const M3 = [
  [0, 3, 4, 6],
  [INF, 0, 1, 3],
  [INF, INF, 0, 2],
  [2, 5, 6, 0],
];
const M4 = [
  [0, 3, 4, 6],
  [5, 0, 1, 3],
  [4, 7, 0, 2],
  [2, 5, 6, 0],
];

const toCellMap = (mat) => Object.fromEntries(mat.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v])));
const DIAGONAL = ['0,0', '1,1', '2,2', '3,3'];
const reachableCount = (mat) => mat.flat().filter((v) => v !== INF).length - 4;

const PSEUDOCODE = `
all_pairs(graph):
    dist[i][j] ← the road from i to j, or ∞
    dist[i][i] ← 0
    for each node k:              // one more stopover allowed
        for each node i:
            for each node j:
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] ← dist[i][k] + dist[k][j]
`;

const makeFacts = (stopovers, mat, note) => ({
  rows: [
    {
      label: 'Roads',
      chips: ['A→B 3', 'A→C 7', 'B→C 1', 'C→D 2', 'D→A 2'].map((t) => ({ text: t })),
    },
    {
      label: 'Stopovers allowed',
      chips: stopovers.length ? stopovers.map((s) => ({ text: s })) : [{ text: 'none', tone: 'quiet' }],
      active: true,
    },
    {
      label: 'Pairs with a route',
      detail: 'of 12',
      value: reachableCount(mat),
      meter: reachableCount(mat) / 12,
    },
  ],
  note,
});

export const floydWarshallLesson = {
  id: 'floyd-warshall',
  title: 'Floyd–Warshall',
  createScene: (container) =>
    createGridScene(container, {
      rows: 4,
      cols: 4,
      across: ['A', 'B', 'C', 'D'],
      down: ['from A', 'from B', 'from C', 'from D'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'Every pair at once',
      kind: 'Problem',
      body: [
        'Dijkstra and Bellman–Ford give the distances from <em>one</em> start. A route planner wants the whole table: from every town to every other.',
        'Start with what is certain: the direct roads. Each row is where a journey starts and each column where it ends. No road means infinity.',
      ],
      state: { values: toCellMap(M0), dim: DIAGONAL, say: { at: '0,1', text: 'A to B: 3' } },
      facts: makeFacts([], M0),
      lines: [2, 3],
    },
    {
      label: 'Allow one stopover',
      kind: 'Step',
      body: [
        'Now let journeys pass through A. For each pair, compare what is in the table with going to A and on from there.',
        'Only D has a road into A. D to A is 2 and A to B is 3, so D to B is 5. The same way, D to C is 2 + 7 = 9.',
      ],
      state: {
        values: toCellMap(M1),
        dim: DIAGONAL,
        lit: ['3,0', '0,1'],
        found: ['3,1', '3,2'],
        say: { at: '3,1', text: '2 + 3 = 5' },
      },
      facts: makeFacts(['A'], M1),
      lines: [4, 5, 6, 7, 8],
    },
    {
      label: 'Then a second',
      kind: 'Step',
      body: [
        'Allow B as well. A to C was 7 by the direct road. Through B it is 3 + 1 = 4, so the 7 is replaced.',
        'D to C improves too, from 9 to 6. That route goes D, A, B, C: it uses the stopover at A found a moment ago.',
      ],
      state: {
        values: toCellMap(M2),
        dim: DIAGONAL,
        lit: ['0,1', '1,2'],
        found: ['0,2', '3,2'],
        say: { at: '0,2', text: '3 + 1 beats 7' },
      },
      facts: makeFacts(['A', 'B'], M2),
      lines: [7, 8],
    },
    {
      label: 'And a third',
      kind: 'Step',
      body: [
        'Allow C. A to C is 4 and C to D is 2, so A can reach D at last, for 6. B reaches D for 1 + 2 = 3.',
        'Each round only ever asks one question of each pair: is it better to go through the new town?',
      ],
      state: {
        values: toCellMap(M3),
        dim: DIAGONAL,
        lit: ['0,2', '2,3'],
        found: ['0,3', '1,3'],
        say: { at: '0,3', text: '4 + 2 = 6' },
      },
      facts: makeFacts(['A', 'B', 'C'], M3),
      lines: [7, 8],
    },
    {
      label: 'The last town fills the table',
      kind: 'Step',
      body: [
        'Allow D, the town with the road back to A. B to D is 3 and D to A is 2: B to A is 5. C gets to A for 4, and to B for 7.',
        'Every town may now be a stopover, so every entry is a true shortest distance.',
      ],
      state: {
        values: toCellMap(M4),
        dim: DIAGONAL,
        lit: ['1,3', '3,0'],
        found: ['1,0', '2,0', '2,1'],
        say: { at: '1,0', text: '3 + 2 = 5' },
      },
      facts: makeFacts(['A', 'B', 'C', 'D'], M4),
      lines: [7, 8],
    },
    {
      label: 'Three loops',
      kind: 'Result',
      body: [
        'That is the whole algorithm: for each stopover, for each start, for each end, one comparison. It is dynamic programming, and the table after round k holds the best routes that use only the first k towns in between.',
        'Negative roads are fine, as long as no loop has a negative total.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(V³) time, O(V²) memory. Good up to a few hundred nodes; beyond that, run Dijkstra from each one.',
      },
      state: { values: toCellMap(M4), dim: DIAGONAL },
      facts: makeFacts(['A', 'B', 'C', 'D'], M4),
    },
  ],
};

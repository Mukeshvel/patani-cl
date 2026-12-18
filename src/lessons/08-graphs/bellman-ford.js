import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [0, 8] },
  b: { label: 'B', at: [10, 1] },
  c: { label: 'C', at: [10, 15] },
  d: { label: 'D', at: [20, 8] },
};

const EDGES = [
  ['b', 'd', 2],
  ['c', 'b', '−3'],
  ['a', 'b', 4],
  ['a', 'c', 5],
];

const PSEUDOCODE = `
bellman_ford(start):
    best[start] ← 0, all the others ← ∞
    repeat (number of nodes − 1) times:
        for each edge u → v, of weight w:
            if best[u] + w < best[v]:
                best[v] ← best[u] + w
    if any edge could still improve something:
        there is a negative cycle
`;

const LABELS = ['A', 'B', 'C', 'D'];
const makeFacts = (pass, vals, activeList, note) => ({
  rows: [
    { label: 'Pass', value: pass },
    ...LABELS.map((name, i) => ({ label: name, value: vals[i], active: activeList.includes(name) })),
  ],
  note,
});

export const bellmanFordLesson = {
  id: 'bellman-ford',
  title: 'Bellman–Ford',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES, directed: true }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Best known distance from A')],
  steps: [
    {
      label: 'A road that pays you',
      kind: 'Problem',
      body: [
        'Dijkstra’s algorithm settles the nearest node and never looks at it again. Here it would settle B at 4, by the direct road.',
        'But C to B costs −3. Going round by C costs 5 − 3 = 2. With a negative edge, a longer way round can turn out cheaper, and settling early is wrong.',
      ],
      state: { lit: ['a'], say: { at: 'b', text: '4, or 2?' } },
      facts: makeFacts('–', ['–', '–', '–', '–'], []),
    },
    {
      label: 'Settle nothing',
      kind: 'Setup',
      body: [
        '<strong>Bellman–Ford</strong> makes no early decisions. Start the same way: A is 0, everything else infinity.',
        'Then go through <em>every edge</em>, asking one question each time: does this edge give its far end a better distance? And do that whole pass again and again.',
      ],
      state: { lit: ['a'], marks: { a: 0, b: '∞', c: '∞', d: '∞' } },
      facts: makeFacts(0, [0, '∞', '∞', '∞'], ['A']),
      lines: [2],
    },
    {
      label: 'Pass one',
      kind: 'Pass',
      body: [
        'B to D and C to B do nothing yet: B and C are still at infinity. A to B gives B a distance of 4. A to C gives C 5.',
        'One pass, and everything one edge from A is known.',
      ],
      state: {
        found: ['a'],
        lit: ['b', 'c'],
        marks: { a: 0, b: 4, c: 5, d: '∞' },
        hot: ['a-b', 'a-c'],
      },
      facts: makeFacts(1, [0, 4, 5, '∞'], ['B', 'C']),
      lines: [4, 5, 6],
    },
    {
      label: 'Pass two',
      kind: 'Pass',
      body: [
        'B to D: 4 + 2 gives D a distance of 6. Then C to B: 5 − 3 = 2, which beats 4. B improves.',
        'D’s 6 was worked out from B’s old distance, so it is now out of date. Nobody goes back to fix it. The next pass will.',
      ],
      state: {
        found: ['a'],
        lit: ['b', 'd'],
        marks: { a: 0, b: 2, c: 5, d: 6 },
        hot: ['c-b', 'b-d'],
      },
      facts: makeFacts(2, [0, 2, 5, 6], ['B', 'D']),
      lines: [4, 5, 6],
    },
    {
      label: 'Pass three',
      kind: 'Pass',
      body: [
        'B to D again: 2 + 2 = 4, better than 6. Nothing else changes.',
        'Each pass pushes correct distances one edge further out. The cheapest way to D is three edges long, so it took three passes.',
      ],
      state: {
        found: ['a'],
        lit: ['d'],
        marks: { a: 0, b: 2, c: 5, d: 4 },
        hot: ['a-c', 'c-b', 'b-d'],
      },
      facts: makeFacts(3, [0, 2, 5, 4], ['D']),
      lines: [4, 5, 6],
    },
    {
      label: 'Slow, but never fooled',
      kind: 'Result',
      body: [
        'A cheapest route never needs more than (nodes − 1) edges, so that many passes is always enough.',
        'Run one extra pass. If something <em>still</em> improves, there is a loop whose total is negative: go round it for ever and the cost keeps falling. Bellman–Ford is how you find that out.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(V × E). Dijkstra is much faster, so use this only when an edge can be negative.',
      },
      state: {
        found: ['a', 'b', 'c', 'd'],
        marks: { a: 0, b: 2, c: 5, d: 4 },
        hot: ['a-c', 'c-b', 'b-d'],
        cold: ['a-b'],
      },
      facts: makeFacts(3, [0, 2, 5, 4], []),
      lines: [7, 8],
    },
  ],
};

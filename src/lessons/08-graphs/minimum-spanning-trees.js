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

const SORTED_EDGES = ['A–C 1', 'D–E 1', 'C–B 2', 'B–D 3', 'A–B 4', 'C–E 7'];

const PSEUDOCODE = `
spanning_tree(graph):
    sort the edges, cheapest first
    for each edge, in that order:
        if its two ends are not yet connected:
            keep the edge          // union
        // otherwise it would close a loop: skip it
    stop when every node is connected
`;

const makeFacts = (keptCount, skippedIndices, totalCost, note) => ({
  rows: [
    {
      label: 'Edges, cheapest first',
      chips: SORTED_EDGES.map((text, idx) => ({
        text,
        tone: idx < keptCount ? 'best' : skippedIndices.includes(idx) ? 'quiet' : '',
      })),
    },
    { label: 'Cable laid', value: totalCost, active: true },
  ],
  note,
});

export const minimumSpanningTreesLesson = {
  id: 'minimum-spanning-trees',
  title: 'Minimum Spanning Trees',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Kruskal’s algorithm')],
  steps: [
    {
      label: 'Connect everything, cheaply',
      kind: 'Problem',
      body: [
        'Five towns need joining to one network. Cable can be laid along any road, at the cost shown. Which roads should be used so that every town is connected and the total is as small as possible?',
        'The answer never contains a loop, since a loop always has one cable too many. So it is a tree that reaches every node: a <strong>minimum spanning tree</strong>.',
      ],
      state: {},
      facts: makeFacts(0, [], 0),
    },
    {
      label: 'Cheapest edge first',
      kind: 'Step',
      body: [
        'Sort the roads by cost and take them in order. The two cheapest cost 1 each: A to C, and D to E. Neither closes a loop, so both are kept.',
        'There are now two separate groups, and B on its own.',
      ],
      state: { hot: ['a-c', 'd-e'], found: ['a', 'c', 'd', 'e'] },
      facts: makeFacts(2, [], 2),
      lines: [2, 3, 4, 5],
    },
    {
      label: 'Keep taking the cheapest',
      kind: 'Step',
      body: [
        'Next is C to B, at 2. B was not connected to anything, so the edge is kept. Then B to D, at 3: its ends are in different groups, so it joins them.',
        'Every town can now reach every other.',
      ],
      state: { hot: ['a-c', 'd-e', 'c-b', 'b-d'], found: ['a', 'b', 'c', 'd', 'e'] },
      facts: makeFacts(4, [], 7),
      lines: [4, 5],
    },
    {
      label: 'Skip anything that closes a loop',
      kind: 'Step',
      body: [
        'A to B costs 4, but A and B are already connected through C. Adding it would only make a loop. Skip it. The same goes for C to E.',
        '“Are these two already connected?” is exactly what union-find answers, which is why the two are used together.',
      ],
      state: {
        hot: ['a-c', 'd-e', 'c-b', 'b-d'],
        cold: ['a-b', 'c-e'],
        found: ['a', 'b', 'c', 'd', 'e'],
        say: { at: 'b', text: 'A–B would close a loop' },
      },
      facts: makeFacts(4, [4, 5], 7),
      lines: [6],
    },
    {
      label: 'The cheapest network',
      kind: 'Result',
      body: [
        'Four edges join five towns, for a total of 7. No other choice of roads connects everything for less.',
        'Always taking the cheapest safe edge is a <strong>greedy</strong> method, and here greed is provably right.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(E log E), nearly all of it the sorting.',
      },
      state: {
        hot: ['a-c', 'd-e', 'c-b', 'b-d'],
        cold: ['a-b', 'c-e'],
        found: ['a', 'b', 'c', 'd', 'e'],
      },
      facts: makeFacts(4, [4, 5], 7, 'n towns always need n − 1 cables.'),
      lines: [7],
    },
  ],
};

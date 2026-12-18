import { createGraphScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const NODES = {
  a: { label: 'A', at: [0, 8] },
  b: { label: 'B', at: [8, 2] },
  c: { label: 'C', at: [16, 8] },
  d: { label: 'D', at: [8, 14] },
  e: { label: 'E', at: [23, 2] },
};

const EDGES = [
  ['a', 'b'],
  ['b', 'c'],
  ['c', 'e'],
  ['c', 'd'],
  ['d', 'b'],
];

const PSEUDOCODE = `
has_cycle(node):
    put node on the path
    for each arrow node → next:
        if next is on the path: return yes
        if next is new and has_cycle(next): return yes
    take node off the path, mark it finished
    return no
`;

const makeChips = (items) =>
  items.length ? items.map((t) => ({ text: t })) : [{ text: 'none', tone: 'quiet' }];

const makeFacts = (onPath, finished, cycle, note) => ({
  rows: [
    { label: 'On the path', chips: makeChips(onPath), active: true },
    { label: 'Finished', chips: makeChips(finished) },
    { label: 'Cycle', value: cycle },
  ],
  note,
});

export const cycleDetectionLesson = {
  id: 'cycle-detection',
  title: 'Cycle Detection',
  createScene: (container) => createGraphScene(container, { nodes: NODES, edges: EDGES, directed: true }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'Going round in circles',
      kind: 'Problem',
      body: [
        'If job B waits for D, D waits for C, and C waits for B, none of them can ever start. A loop like that is a <strong>cycle</strong>.',
        'A build system has to refuse it, a spreadsheet has to report a circular reference, and a topological sort has no answer. So: does this graph have one?',
      ],
      state: {},
      facts: makeFacts([], [], '–'),
    },
    {
      label: 'Remember the way you came',
      kind: 'Step',
      body: [
        'Search depth-first from A, and keep a note of the <strong>path</strong>: the nodes between the start and where you are standing now.',
        'A, then B, then C. All three are on the path.',
      ],
      state: {
        lit: ['a', 'b', 'c'],
        hot: ['a-b', 'b-c'],
        tour: [{ to: 'a' }, { to: 'b', from: 'a' }, { to: 'c', from: 'b' }],
      },
      facts: makeFacts(['A', 'B', 'C'], [], '–'),
      lines: [2, 3],
    },
    {
      label: 'A dead end is fine',
      kind: 'Step',
      body: [
        'From C, try E. It has no arrows out, so there is nothing more to find beyond it. Mark it finished and step back to C.',
        'E comes off the path. A finished node can never be part of a loop through where you are now.',
      ],
      state: {
        lit: ['a', 'b', 'c'],
        dim: ['e'],
        hot: ['a-b', 'b-c'],
        cold: ['c-e'],
        tour: [
          { to: 'e', from: 'c' },
          { to: 'c', from: 'e' },
        ],
        say: { at: 'e', text: 'finished' },
      },
      facts: makeFacts(['A', 'B', 'C'], ['E'], '–'),
      lines: [6, 7],
    },
    {
      label: 'An arrow back onto the path',
      kind: 'Found',
      body: [
        'C’s other arrow goes to D, and D’s arrow goes to B. But B is <em>on the path</em>: it is one of the nodes that led here.',
        'So there is a way from B to D, and now an arrow from D back to B. That is a cycle: B, C, D, and round again.',
      ],
      state: {
        lit: ['a'],
        found: ['b', 'c', 'd'],
        dim: ['e'],
        hot: ['b-c', 'c-d', 'd-b'],
        cold: ['c-e'],
        tour: [
          { to: 'd', from: 'c' },
          { to: 'b', from: 'd' },
        ],
        say: { at: 'b', text: 'already on the path' },
      },
      facts: makeFacts(['A', 'B', 'C', 'D'], ['E'], 'B → C → D → B'),
      lines: [4],
    },
    {
      label: 'Visited is not enough',
      kind: 'Result',
      body: [
        'The rule needs three kinds of node: new, on the path, and finished. Meeting a finished node again is harmless: two routes to the same place, like a diamond. Only an arrow to a node still on the path closes a loop.',
        'With no arrows, just plain edges, it is simpler: any visited node other than the one you just came from means a cycle.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(V + E): one depth-first search.',
      },
      state: {
        found: ['b', 'c', 'd'],
        dim: ['a', 'e'],
        hot: ['b-c', 'c-d', 'd-b'],
        cold: ['a-b', 'c-e'],
      },
      facts: makeFacts([], [], 'B → C → D → B'),
    },
  ],
};

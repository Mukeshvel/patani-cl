import { createGridScene } from './_scene.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const REQUESTS = { A: [1, 3], B: [2, 4], C: [3, 5], D: [0, 6], E: [5, 8] };
const NAMES = Object.keys(REQUESTS);
const VALUES = Object.fromEntries(
  NAMES.flatMap((name, r) =>
    Array.from({ length: REQUESTS[name][1] - REQUESTS[name][0] }, (_, i) => [
      `${r},${REQUESTS[name][0] + i}`,
      name,
    ]),
  ),
);
const cellsFor = (...names) => Object.keys(VALUES).filter((k) => names.includes(VALUES[k]));

const PSEUDOCODE = `
most_meetings(requests):
    sort them by when they finish
    free_from ← the start of the day
    for each request, in that order:
        if it starts at or after free_from:
            take it
            free_from ← when it finishes
`;

const makeChips = (items) =>
  items.length ? items.map((t) => ({ text: t })) : [{ text: 'none', tone: 'quiet' }];

const makeFacts = (taken, turnedDown, freeFrom, note) => ({
  rows: [
    { label: 'Taken', chips: makeChips(taken), active: true },
    { label: 'Turned down', chips: makeChips(turnedDown) },
    { label: 'Room free from', value: freeFrom },
  ],
  note,
});

export const intervalSchedulingLesson = {
  id: 'interval-scheduling',
  title: 'Interval Scheduling',
  createScene: (container) =>
    createGridScene(container, {
      rows: 5,
      cols: 8,
      across: ['0', '1', '2', '3', '4', '5', '6', '7'],
      down: NAMES,
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The room')],
  steps: [
    {
      label: 'One room, five requests',
      kind: 'Problem',
      body: [
        'Five meetings want the same room. Each row is one request, and each block is an hour it needs. Two meetings cannot overlap.',
        'Which ones should be accepted to fit in <strong>as many meetings as possible</strong>?',
      ],
      state: { values: VALUES },
      facts: makeFacts([], [], 'hour 0'),
    },
    {
      label: 'A rule that sounds right',
      kind: 'Wrong turn',
      body: [
        'A <strong>greedy</strong> algorithm makes one simple choice after another and never takes one back. The whole question is which rule to choose by.',
        'Try “whichever starts first”. That is D, and D holds the room for six hours. Every other request overlaps it: one meeting.',
      ],
      state: {
        values: VALUES,
        found: cellsFor('D'),
        dim: cellsFor('A', 'B', 'C', 'E'),
        say: { at: '3,2', text: 'starts first, blocks four' },
      },
      facts: makeFacts(['D'], ['A', 'B', 'C', 'E'], 'hour 6'),
    },
    {
      label: 'Whichever finishes first',
      kind: 'Rule',
      body: [
        'The rule that works: take the meeting that <strong>finishes earliest</strong>. It hands the room back soonest, leaving the most time for everything else.',
        'The rows are already in that order. A finishes first, at hour 3. Take it.',
      ],
      state: {
        values: VALUES,
        found: cellsFor('A'),
        say: { at: '0,1', text: 'finishes first' },
      },
      facts: makeFacts(['A'], [], 'hour 3'),
      lines: [2, 3, 6, 7],
    },
    {
      label: 'Skip what overlaps',
      kind: 'Step',
      body: [
        'Go down the list. B starts at hour 2, while A still has the room. Turn it down.',
        'C starts at hour 3, exactly as A leaves. Take it. The room is now busy until hour 5.',
      ],
      state: {
        values: VALUES,
        found: cellsFor('A', 'C'),
        dim: cellsFor('B'),
        say: { at: '2,3', text: 'starts as A ends' },
      },
      facts: makeFacts(['A', 'C'], ['B'], 'hour 5'),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'One pass to the end',
      kind: 'Step',
      body: [
        'D started back at hour 0: turned down. E starts at hour 5, as C leaves: taken.',
        'Three meetings, A, C and E, and each request was looked at once.',
      ],
      state: {
        values: VALUES,
        found: cellsFor('A', 'C', 'E'),
        dim: cellsFor('B', 'D'),
        say: { at: '4,5', text: 'starts as C ends' },
      },
      facts: makeFacts(['A', 'C', 'E'], ['B', 'D'], 'hour 8'),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Why it cannot be beaten',
      kind: 'Result',
      body: [
        'Take any best possible schedule and look at its first meeting. Swap it for A. A finishes no later, so nothing after it is disturbed, and the schedule is just as long.',
        'So there is always a best schedule that starts with the greedy choice. The same argument then applies to whatever comes after A.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) to sort, then one pass.',
      },
      state: { values: VALUES, found: cellsFor('A', 'C', 'E'), dim: cellsFor('B', 'D') },
      facts: makeFacts(['A', 'C', 'E'], ['B', 'D'], 'hour 8', 'No schedule fits in four.'),
    },
  ],
};

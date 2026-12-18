import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createTableScene } from './_scene.js';

const spanKeys = (row, start, end) => Array.from({ length: end - start + 1 }, (_, i) => `${row},${start + i}`);
const fillSpan = (row, start, end, val) => Object.fromEntries(spanKeys(row, start, end).map((k) => [k, val]));

const BASE_VALUES = {
  ...fillSpan(0, 0, 2, 'A'),
  ...fillSpan(1, 1, 4, 'B'),
  ...fillSpan(2, 6, 7, 'C'),
};

const PSEUDOCODE = `
merge(intervals):
    sort them by where they start
    run ← the first interval
    for each of the others:
        if it starts before run ends:
            stretch run to cover it
        else:
            keep run, and start a new one here
    keep the last run
`;

const makeFacts = (merged, note) => ({
  rows: [
    {
      label: 'Intervals',
      chips: ['A 0–2', 'B 1–4', 'C 6–7'].map((text) => ({ text })),
    },
    {
      label: 'Merged',
      chips: merged.length
        ? merged.map((text) => ({ text, tone: 'best' }))
        : [{ text: 'nothing yet', tone: 'quiet' }],
      active: true,
    },
  ],
  note,
});

export const mergeIntervalsLesson = {
  id: 'merge-intervals',
  title: 'Merge Intervals',
  createScene: (container) =>
    createTableScene(container, {
      rows: 4,
      cols: 8,
      across: ['0', '1', '2', '3', '4', '5', '6', '7'],
      down: ['A', 'B', 'C', 'merged'],
    }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('On the timeline')],
  steps: [
    {
      label: 'Overlapping stretches',
      kind: 'Problem',
      body: [
        'Three bookings on a timeline. Each row is one booking; the blocks are the hours it covers. Some overlap.',
        'Combine any that overlap, so that what is left is a list of separate busy stretches. Calendars, memory allocators and genome tools all need this.',
      ],
      state: { values: BASE_VALUES },
      facts: makeFacts([]),
    },
    {
      label: 'Sort by start',
      kind: 'Setup',
      body: [
        'Put the intervals in order of where they begin. These already are: 0, 1, 6.',
        'Sorted this way, anything that overlaps an interval must come straight after it. One pass will be enough.',
      ],
      state: { values: BASE_VALUES, lit: ['0,0', '1,1', '2,6'] },
      facts: makeFacts([]),
      lines: [2],
    },
    {
      label: 'Start a run',
      kind: 'Step',
      body: ['Begin the result with the first interval: a run from 0 to 2.'],
      state: { values: { ...BASE_VALUES, ...fillSpan(3, 0, 2, '1') }, lit: spanKeys(0, 0, 2) },
      facts: makeFacts(['0–2']),
      lines: [3],
    },
    {
      label: 'It overlaps: stretch',
      kind: 'Step',
      body: [
        'B starts at 1. The run does not end until 2, so they overlap. Stretch the run to wherever B ends: 4.',
        'Only two numbers were compared: B’s start and the run’s end.',
      ],
      state: {
        values: { ...BASE_VALUES, ...fillSpan(3, 0, 4, '1') },
        lit: spanKeys(1, 1, 4),
        say: { at: '1,1', text: 'starts inside the run' },
      },
      facts: makeFacts(['0–4']),
      lines: [5, 6],
    },
    {
      label: 'A gap: start again',
      kind: 'Step',
      body: [
        'C starts at 6, after the run has ended at 4. There is a gap, so the run is finished. Keep it, and start a new one at C.',
      ],
      state: {
        values: { ...BASE_VALUES, ...fillSpan(3, 0, 4, '1'), ...fillSpan(3, 6, 7, '2') },
        lit: spanKeys(2, 6, 7),
        say: { at: '2,6', text: 'starts after it ended' },
      },
      facts: makeFacts(['0–4', '6–7']),
      lines: [7, 8],
    },
    {
      label: 'Two stretches',
      kind: 'Result',
      body: [
        'Three bookings became two busy stretches. Each interval was looked at once, after sorting.',
        'Sorting first is what makes it easy. Without it, every interval would have to be checked against every other.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n log n) for the sort, then O(n) for the pass.',
      },
      state: {
        values: { ...BASE_VALUES, ...fillSpan(3, 0, 4, '1'), ...fillSpan(3, 6, 7, '2') },
        found: [...spanKeys(3, 0, 4), ...spanKeys(3, 6, 7)],
      },
      facts: makeFacts(['0–4', '6–7']),
      lines: [9],
    },
  ],
};

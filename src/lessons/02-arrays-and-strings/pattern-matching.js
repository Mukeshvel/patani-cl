import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { createRowScene } from './_scene.js';

const TEXT = [...'ABABAC'];
const PATTERN = [...'ABAC'];
const VALUES = {
  ...Object.fromEntries(TEXT.map((ch, i) => [`t${i}`, ch])),
  ...Object.fromEntries(PATTERN.map((ch, i) => [`p${i}`, ch])),
};
const TEXT_PILES = TEXT.map((_, i) => [`t${i}`]);
const patternRow = (start) => TEXT.map((_, i) => (i >= start && i < start + PATTERN.length ? `p${i - start}` : null));
const SHIFT_ALL = [PATTERN.map((_, i) => ({ shift: `p${i}` }))];
const lookPair = (pIdx, tIdx, note) => ({ look: [`p${pIdx}`, `t${tIdx}`], note });

const PSEUDOCODE = `
find(text, pattern):
    for each place the pattern could start:
        compare it with the text, letter by letter
        if every letter matches: return this place
    return not found
`;

const makeFacts = (startAt, compared, note) => ({
  rows: [
    { label: 'Pattern starts at', value: startAt, active: true },
    { label: 'Letters compared', value: compared },
  ],
  note,
});

export const patternMatchingLesson = {
  id: 'pattern-matching',
  title: 'Pattern Matching',
  createScene: (container) => createRowScene(container, { values: VALUES, cells: 6, behind: { cells: 6 } }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'Find one string in another',
      kind: 'Problem',
      body: [
        'A string is an array of characters. The commonest thing to ask of one is whether it contains another: is ABAC somewhere in ABABAC?',
        'The text is the row behind. The pattern starts lined up with its beginning.',
      ],
      state: { key: 'p1', row: patternRow(0), piles: TEXT_PILES },
      facts: makeFacts(0, 0),
    },
    {
      label: 'Letter by letter',
      kind: 'Compare',
      body: ['Compare the pattern with the text beneath it, left to right. A and A, B and B, A and A: three matches.'],
      state: {
        key: 'p2',
        after: 'p1',
        row: patternRow(0),
        piles: TEXT_PILES,
        script: [lookPair(0, 0, 'A = A'), lookPair(1, 1, 'B = B'), lookPair(2, 2, 'A = A')],
        lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'],
      },
      facts: makeFacts(0, 3),
      lines: [3],
    },
    {
      label: 'A mismatch',
      kind: 'Compare',
      body: ['The fourth letter fails: the pattern wants C, and the text has B. The pattern is not here.'],
      state: {
        key: 'p3',
        after: 'p2',
        row: patternRow(0),
        piles: TEXT_PILES,
        script: [lookPair(3, 3, 'C ≠ B')],
        lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'],
        dim: ['p3', 't3'],
        say: { over: 3, text: 'C ≠ B' },
      },
      facts: makeFacts(0, 4),
      lines: [3],
    },
    {
      label: 'Slide along and start again',
      kind: 'Shift',
      body: [
        'The simple method moves the pattern one place to the right and begins again from its first letter. This time it fails at once: A against B.',
      ],
      state: {
        key: 'p4',
        after: 'p3',
        row: patternRow(1),
        piles: TEXT_PILES,
        script: [...SHIFT_ALL, lookPair(0, 1, 'A ≠ B')],
        dim: ['p0', 't1'],
        say: { over: 1, text: 'A ≠ B' },
      },
      facts: makeFacts(1, 5),
      lines: [2, 3],
    },
    {
      label: 'A match',
      kind: 'Result',
      body: ['One more place along, and all four letters agree. The pattern is in the text, starting at index 2.'],
      state: {
        key: 'p5',
        after: 'p4',
        row: patternRow(2),
        piles: TEXT_PILES,
        script: [
          ...SHIFT_ALL,
          lookPair(0, 2, 'A = A'),
          lookPair(1, 3, 'B = B'),
          lookPair(2, 4, 'A = A'),
          lookPair(3, 5, 'C = C'),
        ],
        found: ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'],
        say: { over: 3, text: 'found at 2' },
      },
      facts: makeFacts(2, 9),
      lines: [4],
    },
    {
      label: 'Do not look twice',
      kind: 'Faster',
      body: [
        'Nine comparisons, and some were wasted. When the first try failed, three letters had already matched, so the text there was known to be A B A. Starting at the next place could never have worked.',
        'Smarter methods use what has already matched to jump straight to the next place that could. The best known, KMP, never moves backwards in the text.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'Slide-and-retry is O(n × m) at worst. KMP is O(n + m).',
      },
      state: {
        key: 'p6',
        row: patternRow(2),
        piles: TEXT_PILES,
        found: ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'],
        bands: [[2, 5]],
        say: { over: 2, text: 'a jump of 2 would do' },
      },
      facts: makeFacts(2, 9, 'With the jump: 8 comparisons.'),
    },
  ],
};

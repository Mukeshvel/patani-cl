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
    table ← for each beginning of pattern, the length of
        its longest start, short of the whole, that is also its end
    m ← 0                          // letters matched so far
    for each letter c of text:
        while m > 0 and c ≠ pattern[m]:
            m ← table[m − 1]       // fall back, re-read nothing
        if c = pattern[m]: m ← m + 1
        if m = length of pattern: return found
    return not found
`;

const makeFacts = (startAt, compared, note) => ({
  rows: [
    { label: 'Pattern starts at', value: startAt, active: true },
    { label: 'Letters compared', value: compared },
    {
      label: 'Fallback table',
      detail: 'for A, AB, ABA, ABAC',
      chips: [0, 0, 1, 0].map((v) => ({ text: v, tone: v ? 'best' : '' })),
    },
  ],
  note,
});

export const kmpLesson = {
  id: 'kmp',
  title: 'KMP Search',
  createScene: (container) => createRowScene(container, { values: VALUES, cells: TEXT.length, behind: { cells: TEXT.length } }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The search')],
  steps: [
    {
      label: 'Never look twice',
      kind: 'Problem',
      body: [
        'The simple search found A B A C in this text with nine comparisons. Each time it failed it moved along one place and started the pattern again from its first letter, re-reading text it had already seen.',
        'The <strong>Knuth–Morris–Pratt</strong> search, KMP, reads each letter of the text once and never goes back.',
      ],
      state: { key: 'k1', row: patternRow(0), piles: TEXT_PILES },
      facts: makeFacts(0, 0),
    },
    {
      label: 'Three match, then a miss',
      kind: 'Step',
      body: [
        'It begins the same way. A, B, A all match. The fourth letter does not: the pattern wants C and the text has B.',
        'The simple search would now throw those three matches away.',
      ],
      state: {
        key: 'k2',
        after: 'k1',
        row: patternRow(0),
        piles: TEXT_PILES,
        script: [
          lookPair(0, 0, 'A = A'),
          lookPair(1, 1, 'B = B'),
          lookPair(2, 2, 'A = A'),
          lookPair(3, 3, 'C ≠ B'),
        ],
        lit: ['p0', 'p1', 'p2', 't0', 't1', 't2'],
        dim: ['p3', 't3'],
        say: { over: 3, text: 'C ≠ B' },
      },
      facts: makeFacts(0, 4),
      lines: [5, 6],
    },
    {
      label: 'What the matches already say',
      kind: 'Idea',
      body: [
        'Three letters matched, so the text there is known to be A B A, without looking at it again. Could a match start one place along? It would need B to equal A. No.',
        'Two places along? It would need A to equal A. Yes. That works because the matched part <strong>ends the way it begins</strong>: with an A.',
      ],
      state: {
        key: 'k3',
        row: patternRow(0),
        piles: TEXT_PILES,
        found: ['p0', 'p2'],
        lit: ['p1', 't0', 't1', 't2'],
        dim: ['p3', 't3'],
        say: { over: 1, text: 'starts and ends with A' },
      },
      facts: makeFacts(0, 4, 'ABA: its longest start that is also its end has length 1.'),
      lines: [2, 3],
    },
    {
      label: 'Slide so they line up',
      kind: 'Step',
      body: [
        'So slide the pattern two places, putting its first A under the A that ended the match. That letter is already known to match. It is not compared again.',
        'One of the pattern’s letters is accounted for before a single new comparison is made.',
      ],
      state: {
        key: 'k4',
        after: 'k3',
        row: patternRow(2),
        piles: TEXT_PILES,
        script: [...SHIFT_ALL],
        found: ['p0', 't2'],
        say: { over: 2, text: 'known: no need to look' },
      },
      facts: makeFacts(2, 4),
      lines: [6, 7],
    },
    {
      label: 'Carry on from where the text stopped',
      kind: 'Found',
      body: [
        'The text was at its fourth letter, and it stays there. Compare it with the pattern’s second letter: B = B. Then A = A, then C = C.',
        'Found at place 2 with seven comparisons instead of nine, and no letter of the text read twice.',
      ],
      state: {
        key: 'k5',
        after: 'k4',
        row: patternRow(2),
        piles: TEXT_PILES,
        script: [lookPair(1, 3, 'B = B'), lookPair(2, 4, 'A = A'), lookPair(3, 5, 'C = C')],
        found: ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'],
        say: { over: 3, text: 'found at 2' },
      },
      facts: makeFacts(2, 7),
      lines: [8, 9],
    },
    {
      label: 'The table that makes it work',
      kind: 'Result',
      body: [
        'How far to fall back depends only on the pattern, so it is worked out once, before the search. For every beginning of the pattern, note the length of its longest start that is also its end: A is 0, AB is 0, ABA is 1, ABAC is 0.',
        'After a miss with m letters matched, keep table[m − 1] of them and carry on.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n + m) for a text of n letters and a pattern of m. The simple search is O(n × m) at worst.',
      },
      state: {
        key: 'k6',
        row: patternRow(2),
        piles: TEXT_PILES,
        found: ['p0', 'p1', 'p2', 'p3', 't2', 't3', 't4', 't5'],
      },
      facts: makeFacts(2, 7),
      lines: [2, 3],
    },
  ],
};

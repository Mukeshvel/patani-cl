import { createArrayStripScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const VALUES = { b1: 1, b4: 1, b6: 1 };
const bitsRow = (...indices) => Array.from({ length: 8 }, (_, i) => (indices.includes(i) ? `b${i}` : null));

const PSEUDOCODE = `
add(key):
    for each hash function h:
        bits[h(key)] ← 1

might_contain(key):
    for each hash function h:
        if bits[h(key)] = 0: return no     // certain
    return maybe                           // probably
`;

const makeFacts = (added, asked, answer, note) => ({
  rows: [
    {
      label: 'Added',
      chips: added.length ? added.map((text) => ({ text })) : [{ text: 'nothing', tone: 'quiet' }],
    },
    { label: 'Asked about', value: asked },
    { label: 'Answer', value: answer, active: true },
  ],
  note,
});

export const bloomFiltersLesson = {
  id: 'bloom-filters',
  title: 'Bloom Filters',
  createScene: (container) => createArrayStripScene(container, { values: VALUES, cells: 8, markers: ['h1', 'h2'] }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The filter')],
  steps: [
    {
      label: 'A set that forgets the keys',
      kind: 'Concept',
      body: [
        'A hash set answers “is this in here?” exactly, but it has to store every key. A <strong>Bloom filter</strong> answers the same question in a sliver of the memory, by storing no keys at all: only a row of bits.',
        'The price is that it is sometimes wrong, in one direction only.',
      ],
      state: { key: 'f1', row: bitsRow() },
      facts: makeFacts([], '–', '–'),
    },
    {
      label: 'Adding sets a few bits',
      kind: 'Add',
      body: [
        'To add cat, run it through two different hash functions. They give 1 and 4. Set those two bits to 1.',
        'Nothing else about cat is kept.',
      ],
      state: {
        key: 'f2',
        row: bitsRow(1, 4),
        marks: { h1: 1, h2: 4 },
        lit: ['b1', 'b4'],
        say: { over: 1, text: 'add cat' },
      },
      facts: makeFacts(['cat'], '–', '–'),
      lines: [2, 3],
    },
    {
      label: 'Bits are shared',
      kind: 'Add',
      body: [
        'Add dog: its two hashes are 4 and 6. Bit 4 was already set by cat. That is fine: a bit only records that <em>something</em> set it.',
      ],
      state: {
        key: 'f3',
        row: bitsRow(1, 4, 6),
        marks: { h1: 4, h2: 6 },
        lit: ['b4', 'b6'],
        say: { over: 6, text: 'add dog' },
      },
      facts: makeFacts(['cat', 'dog'], '–', '–'),
      lines: [2, 3],
    },
    {
      label: 'A zero means no',
      kind: 'Query',
      body: [
        'Is bee in the set? Its hashes are 3 and 6. Bit 3 is 0. If bee had ever been added, that bit would be 1.',
        'So bee is <strong>definitely not</strong> there. A Bloom filter never says no by mistake.',
      ],
      state: {
        key: 'f4',
        row: bitsRow(1, 4, 6),
        marks: { h1: 3, h2: 6 },
        lit: ['b6'],
        say: { over: 3, text: '0: never added' },
      },
      facts: makeFacts(['cat', 'dog'], 'bee', 'no'),
      lines: [6, 7],
    },
    {
      label: 'All ones means maybe',
      kind: 'Query',
      body: [
        'Is owl in the set? Its hashes are 1 and 6. Both bits are 1, so the filter says yes. But owl was never added: cat set bit 1 and dog set bit 6.',
        'This is a <strong>false positive</strong>. A yes only ever means “maybe”.',
      ],
      state: {
        key: 'f5',
        row: bitsRow(1, 4, 6),
        marks: { h1: 1, h2: 6 },
        found: ['b1', 'b6'],
        say: { over: 1, text: 'both set: maybe' },
      },
      facts: makeFacts(['cat', 'dog'], 'owl', 'maybe', 'Wrong this time.'),
      lines: [8],
    },
    {
      label: 'A cheap first check',
      kind: 'Trade-off',
      body: [
        'That one-sided error is very useful. Put the filter in front of something slow, such as a disk or a network call. A “no” skips the slow step entirely; a “maybe” goes on to the real check.',
        'More bits and more hash functions make false positives rarer. Keys cannot be removed, since a bit may belong to several.',
      ],
      note: {
        title: 'Where you meet them',
        text: 'Databases checking whether a file could hold a key; browsers checking a URL against a list of unsafe sites.',
      },
      state: { key: 'f6', row: bitsRow(1, 4, 6) },
      facts: makeFacts(['cat', 'dog'], '–', '–', 'Three bits stand for two keys of any size.'),
    },
  ],
};

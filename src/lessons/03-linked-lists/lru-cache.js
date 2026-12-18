import { createLinkedListScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const VALUES = { a: 'A', b: 'B', c: 'C', d: 'D' };

const linksForRow = (row) => ({
  next: Object.fromEntries(row.map((id, i) => [id, row[i + 1] ?? null])),
  back: Object.fromEntries(row.map((id, i) => [id, row[i - 1] ?? null])),
});

const listState = (row, extra = {}) => ({
  row,
  ...linksForRow(row),
  head: row[0],
  tail: row[row.length - 1],
  ...extra,
});

const PSEUDOCODE = `
get(key):
    node ← map[key]          // straight to it
    unhook node, put it at the front
    return node.value

put(key, value):
    if the cache is full:
        remove the node at the back, and its key from the map
    put a new node at the front
    map[key] ← that node
`;

const makeFacts = (inMap, recent, note) => ({
  rows: [
    { label: 'In the map', chips: inMap.map((k) => ({ text: k })) },
    {
      label: 'Recently used',
      detail: 'newest first',
      chips: recent.map((k, i) => ({ text: k, tone: i === 0 ? 'best' : '' })),
      active: true,
    },
    { label: 'Room', value: `${inMap.length} of 3` },
  ],
  note,
});

export const lruCacheLesson = {
  id: 'lru-cache',
  title: 'LRU Cache',
  createScene: (container) => createLinkedListScene(container, VALUES, { double: true }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The cache')],
  steps: [
    {
      label: 'A cache with a limit',
      kind: 'Problem',
      body: [
        'A cache keeps recent answers to hand so they need not be worked out again. It has limited room, so when it is full something must go. A good rule: throw out whatever was used <strong>least recently</strong>.',
        'This list holds three entries in order of use. The head is the newest, the tail the one that has gone longest untouched.',
      ],
      state: listState(['c', 'b', 'a']),
      facts: makeFacts(['A', 'B', 'C'], ['C', 'B', 'A']),
    },
    {
      label: 'Find it at once',
      kind: 'Get',
      body: [
        'Ask for A. Walking the list to find it would be O(n). So beside the list there is a <strong>hash map</strong> from each key to its node, and the map goes straight there.',
      ],
      state: listState(['c', 'b', 'a'], { walk: ['a'] }),
      facts: makeFacts(['A', 'B', 'C'], ['C', 'B', 'A'], 'The map points at A’s node.'),
      lines: [2],
    },
    {
      label: 'Unhook it',
      kind: 'Get',
      body: [
        'A has just been used, so it is no longer the oldest. Take it out of its place: because the list is doubly linked, that is two pointer changes, with no searching.',
      ],
      state: {
        row: ['c', 'b'],
        off: { a: 275 },
        next: { c: 'b', b: null, a: null },
        back: { c: null, b: 'c', a: 'b' },
        head: 'c',
        tail: 'b',
        fresh: ['b'],
      },
      facts: makeFacts(['A', 'B', 'C'], ['C', 'B']),
      lines: [3],
    },
    {
      label: 'To the front',
      kind: 'Get',
      body: [
        'Put it back at the head. The list is in order of use again, and B is now the one at risk.',
      ],
      state: listState(['a', 'c', 'b'], { fresh: ['a'], freshBack: ['c'] }),
      facts: makeFacts(['A', 'B', 'C'], ['A', 'C', 'B']),
      lines: [3, 4],
    },
    {
      label: 'Full: evict the oldest',
      kind: 'Put',
      body: [
        'Now store D. There is no room, so the least recently used entry goes: whatever is at the tail. That is B. Its key is removed from the map too.',
      ],
      state: {
        row: ['a', 'c'],
        off: { b: 275 },
        next: { a: 'c', c: null, b: null },
        back: { a: null, c: 'a', b: 'c' },
        head: 'a',
        tail: 'c',
        dead: ['b'],
        fresh: ['c'],
      },
      facts: makeFacts(['A', 'C'], ['A', 'C'], 'B has been evicted.'),
      lines: [7, 8],
    },
    {
      label: 'Two structures, one job',
      kind: 'Result',
      body: [
        'D goes in at the head. Neither structure could do this alone: the map finds an entry instantly but has no order, and the list keeps the order but cannot find anything quickly.',
        'Together, every operation is a lookup and a few pointer changes.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(1) for get and for put, however big the cache is.',
      },
      state: listState(['d', 'a', 'c'], { fresh: ['d'], freshBack: ['a'] }),
      facts: makeFacts(['A', 'C', 'D'], ['D', 'A', 'C']),
      lines: [9, 10],
    },
  ],
};

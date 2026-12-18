import { createLinkedListScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const VALUES = { a1: '1', a4: '4', a6: '6', b2: '2', b3: '3', b5: '5' };

const PSEUDOCODE = `
merge(a, b):
    tail ← a dummy node before the result
    while both lists have nodes:
        take whichever front node is smaller
        tail.next ← that node
        tail ← that node
    tail.next ← whatever list is left
    return the node after the dummy
`;

const makeFacts = (merged, frontA, frontB, note) => ({
  rows: [
    {
      label: 'Merged so far',
      chips: merged.length ? merged.map((v) => ({ text: v, tone: 'best' })) : [{ text: 'nothing yet', tone: 'quiet' }],
      active: true,
    },
    { label: 'Front of list A', value: frontA },
    { label: 'Front of list B', value: frontB },
  ],
  note,
});

export const mergeSortedListsLesson = {
  id: 'merge-sorted-lists',
  title: 'Merging Sorted Lists',
  createScene: (container) => createLinkedListScene(container, VALUES),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The merge')],
  steps: [
    {
      label: 'Two lists into one',
      kind: 'Problem',
      body: [
        'Two linked lists, each already in order: 1, 4, 6 in front and 2, 3, 5 behind. Combine them into one sorted list.',
        'With arrays this needs a third array to copy into. With linked lists, no node is copied or moved in memory. Only pointers change.',
      ],
      state: {
        row: ['a1', 'a4', 'a6'],
        off: { b2: 68.75, b3: 206.25, b5: 343.75 },
        next: { a1: 'a4', a4: 'a6', a6: null, b2: 'b3', b3: 'b5', b5: null },
        head: 'a1',
      },
      facts: makeFacts([], 1, 2),
    },
    {
      label: 'Compare the fronts',
      kind: 'Step',
      body: [
        'Both lists are sorted, so the smallest node overall is at the front of one of them. 1 is smaller than 2: it becomes the head of the result.',
      ],
      state: {
        row: ['a1', 'a4', 'a6'],
        off: { b2: 68.75, b3: 206.25, b5: 343.75 },
        next: { a1: 'a4', a4: 'a6', a6: null, b2: 'b3', b3: 'b5', b5: null },
        head: 'a1',
        walk: ['a1'],
      },
      facts: makeFacts([1], 4, 2),
      lines: [3, 4],
    },
    {
      label: 'Splice the smaller one in',
      kind: 'Step',
      body: [
        'Now the fronts are 4 and 2. 2 is smaller, so it comes next: point 1 at 2, and 2 on to whatever follows.',
        'Two pointers were rewritten. The node itself is the same node it always was.',
      ],
      state: {
        row: ['a1', 'b2', 'a4', 'a6'],
        off: { b3: 206.25, b5: 343.75 },
        next: { a1: 'b2', b2: 'a4', a4: 'a6', a6: null, b3: 'b5', b5: null },
        head: 'a1',
        fresh: ['a1', 'b2'],
      },
      facts: makeFacts([1, 2], 4, 3),
      lines: [5, 6],
    },
    {
      label: 'Again',
      kind: 'Step',
      body: ['4 against 3: 3 is next. It goes in after 2.'],
      state: {
        row: ['a1', 'b2', 'b3', 'a4', 'a6'],
        off: { b5: 481.25 },
        next: { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'a6', a6: null, b5: null },
        head: 'a1',
        fresh: ['b2', 'b3'],
      },
      facts: makeFacts([1, 2, 3], 4, 5),
      lines: [4, 5, 6],
    },
    {
      label: 'Whichever is smaller',
      kind: 'Step',
      body: [
        '4 against 5: this time the node already in line wins, and nothing needs rewiring. Then 6 against 5: 5 goes in before 6.',
      ],
      state: {
        row: ['a1', 'b2', 'b3', 'a4', 'b5', 'a6'],
        next: { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'b5', b5: 'a6', a6: null },
        head: 'a1',
        fresh: ['a4', 'b5'],
      },
      facts: makeFacts([1, 2, 3, 4, 5], 6, '–'),
      lines: [4, 5, 6],
    },
    {
      label: 'One list',
      kind: 'Result',
      body: [
        'When one list runs out, the rest of the other is already in order and already linked: attach it and stop.',
        'Six nodes, one pass, and not one of them was copied. This is the merge step of merge sort, done on a linked list.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n + m) time and O(1) extra space.',
      },
      state: {
        row: ['a1', 'b2', 'b3', 'a4', 'b5', 'a6'],
        next: { a1: 'b2', b2: 'b3', b3: 'a4', a4: 'b5', b5: 'a6', a6: null },
        head: 'a1',
      },
      facts: makeFacts([1, 2, 3, 4, 5, 6], '–', '–'),
      lines: [7, 8],
    },
  ],
};

import { createPointerListScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const SCENE_CFG = {
  labels: { a: '3', b: '8', c: '12', d: '20', e: '27' },
  pitch: 110,
  cursors: {
    slow: { level: 0, pace: 1, runner: 'runner--quiet' },
    fast: { level: 1, pace: 2, runner: '', tone: 'tag--coral' },
  },
};

const LINE_NEXT = { a: 'b', b: 'c', c: 'd', d: 'e', e: null };
const LOOP_NEXT = { ...LINE_NEXT, e: 'b' };

const PSEUDOCODE = `
middle(head):
    slow ← head
    fast ← head
    while fast can make two more hops:
        slow ← slow.next
        fast ← fast.next.next
    return slow

has_loop(head):
    slow ← head
    fast ← head
    while fast can make two more hops:
        slow ← slow.next
        fast ← fast.next.next
        if slow = fast: return yes
    return no                // fast ran off the end
`;

const makeFacts = (slow, fast, note) => ({
  rows: [
    { label: 'slow is on', detail: `${slow[1]} hop${slow[1] === 1 ? '' : 's'}`, value: slow[0] },
    { label: 'fast is on', detail: `${fast[1]} hop${fast[1] === 1 ? '' : 's'}`, value: fast[0], active: true },
  ],
  note,
});

export const fastSlowLesson = {
  id: 'fast-slow',
  title: 'Fast & Slow Pointers',
  createScene: (container) => createPointerListScene(container, SCENE_CFG),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('The two cursors')],
  steps: [
    {
      label: 'Two cursors, two speeds',
      kind: 'Concept',
      body: [
        'A linked list has no indexes and does not know its own length. To find its middle you could walk it once to count, then again to the halfway point.',
        'Or send <strong>two cursors</strong> down it together: <em>slow</em> takes one hop at a time, <em>fast</em> takes two.',
      ],
      note: { title: 'Also known as', text: 'The tortoise and the hare.' },
      state: { next: LINE_NEXT, head: 'a', cursors: { slow: 'a', fast: 'a' } },
      facts: makeFacts([3, 0], [3, 0], 'Both start at the head.'),
      lines: [2, 3],
    },
    {
      label: 'One round',
      kind: 'Step',
      body: [
        'In each round slow follows one pointer and fast follows two.',
        'After one round slow is on 8 and fast is on 12. Fast is always twice as far from the head as slow.',
      ],
      state: {
        next: LINE_NEXT,
        head: 'a',
        cursors: { slow: 'b', fast: 'c' },
        hops: { slow: ['a', 'b'], fast: ['a', 'b', 'c'] },
      },
      facts: makeFacts([8, 1], [12, 2]),
      lines: [5, 6],
    },
    {
      label: 'The middle',
      kind: 'Result',
      body: [
        'Another round, and fast is on the last node: it cannot make two more hops, so the walk stops.',
        'Fast has covered the whole list. Slow has covered half of it, so slow is standing on the <strong>middle</strong>.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'One pass, no counting, and only two cursors of extra memory.',
      },
      state: {
        next: LINE_NEXT,
        head: 'a',
        cursors: { slow: 'c', fast: 'e' },
        hops: { slow: ['b', 'c'], fast: ['c', 'd', 'e'] },
        found: 'c',
        say: { at: 'c', text: 'the middle' },
      },
      facts: makeFacts([12, 2], [27, 4], 'Fast went twice as far.'),
      lines: [4, 7],
    },
    {
      label: 'A list with a loop',
      kind: 'Problem',
      body: [
        'Now a bug: the last node points back into the list instead of at nothing. There is no end any more.',
        'Anything that walks this list “until null” will go round for ever. How can a program tell, without remembering every node it has seen?',
      ],
      state: {
        next: LOOP_NEXT,
        head: 'a',
        cursors: { slow: 'a', fast: 'a' },
        flow: true,
      },
      facts: makeFacts([3, 0], [3, 0], 'Back at the head, ready to try.'),
    },
    {
      label: 'Send them round',
      kind: 'Step',
      body: [
        'Use the same two cursors. After two rounds slow is on 12 and fast is on 27, just as before.',
        'Last time the walk ended here. This time fast still has somewhere to go.',
      ],
      state: {
        next: LOOP_NEXT,
        head: 'a',
        cursors: { slow: 'c', fast: 'e' },
        hops: { slow: ['a', 'b', 'c'], fast: ['a', 'b', 'c', 'd', 'e'] },
      },
      facts: makeFacts([12, 2], [27, 4]),
      lines: [12, 13, 14],
    },
    {
      label: 'Fast comes up behind',
      kind: 'Step',
      body: [
        'Fast follows the pointer round the back and lands on 12, where slow has just left: slow is one node ahead, on 20.',
        'Inside a loop there is no “ahead” for long. Each round fast gains one node on slow.',
      ],
      state: {
        next: LOOP_NEXT,
        head: 'a',
        cursors: { slow: 'd', fast: 'c' },
        hops: { slow: ['c', 'd'], fast: ['e', 'b', 'c'] },
      },
      facts: makeFacts([20, 3], [12, 6], 'Fast is one node behind slow.'),
      lines: [13, 14],
    },
    {
      label: 'They meet',
      kind: 'Result',
      body: [
        'One more round and they are on the same node. Two cursors moving forward at different speeds can only meet if the list bends back on itself: <strong>there is a loop</strong>.',
        'If there were none, fast would simply have reached the end, as it did before.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) time and no extra memory. Remembering every visited node would cost O(n) memory.',
      },
      state: {
        next: LOOP_NEXT,
        head: 'a',
        cursors: { slow: 'e', fast: 'e' },
        hops: { slow: ['d', 'e'], fast: ['c', 'd', 'e'] },
        found: 'e',
        say: { at: 'e', text: 'they meet: a loop' },
      },
      facts: makeFacts([27, 4], [27, 8], 'Same node: the list has a loop.'),
      lines: [15],
    },
  ],
};

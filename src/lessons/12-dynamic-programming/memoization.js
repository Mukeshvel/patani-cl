import { createTreeScene } from '../../engine/tree.js';
import { createStepCard, createCodeCard, createFactsCard } from '../../ui/cards.js';

const SPREAD = [220, 110, 68.75];
const LABELS = {
  f4: '4',
  f3: '3',
  f2a: '2',
  f1a: '1',
  f0a: '0',
  f1b: '1',
  f2b: '2',
  f1c: '1',
  f0b: '0',
};
const TREE_FULL = {
  f4: '',
  f3: 'L',
  f2b: 'R',
  f2a: 'LL',
  f1b: 'LR',
  f1c: 'RL',
  f0b: 'RR',
  f1a: 'LLL',
  f0a: 'LLR',
};
const { f1c: _a, f0b: _b, ...TREE_PRUNED } = TREE_FULL;

const PSEUDOCODE = `
fib(n):
    if n < 2: return n
    if memo has n: return memo[n]      // seen it before
    answer ← fib(n − 1) + fib(n − 2)
    memo[n] ← answer                   // write it down
    return answer
`;

const makeFacts = (memoList, calls, note) => ({
  rows: [
    {
      label: 'Memo',
      detail: 'n → fib(n)',
      chips: memoList.length
        ? memoList.map((t) => ({ text: t }))
        : [{ text: 'empty', tone: 'quiet' }],
      active: memoList.length > 0,
    },
    { label: 'Calls made', value: calls },
  ],
  note,
});

export const memoizationLesson = {
  id: 'memoization',
  title: 'Memoization',
  createScene: (container) => createTreeScene(container, { labels: LABELS, spread: SPREAD }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('What is remembered')],
  steps: [
    {
      label: 'A recursion that branches',
      kind: 'Problem',
      body: [
        'Each Fibonacci number is the sum of the two before it: fib(n) = fib(n − 1) + fib(n − 2). Written as a recursive function, every call makes two more.',
        'Here is every call made to work out fib(4). Each node is one call, labelled with its n. Nine calls, for a very small number.',
      ],
      state: { tree: TREE_FULL },
      facts: makeFacts([], 9),
      lines: [1, 2, 4],
    },
    {
      label: 'The same work, twice',
      kind: 'Problem',
      body: [
        'Look at the two calls for fib(2). They are the same question, and each works out the same answer from scratch, with its own calls below it.',
        'It gets worse quickly. fib(5) repeats the whole of fib(3) twice. fib(40) makes over 300 million calls, nearly all of them repeats.',
      ],
      note: {
        title: 'Cost',
        icon: 'alert',
        text: 'About 1.6 times as many calls for each step up in n: exponential.',
      },
      state: {
        tree: TREE_FULL,
        lit: ['f2a', 'f2b'],
        dim: ['f4', 'f3', 'f1b'],
        say: { at: 'f2b', text: 'worked out again' },
      },
      facts: makeFacts([], 9, 'fib(2) is worked out twice, fib(1) three times.'),
    },
    {
      label: 'Write the answers down',
      kind: 'Fix',
      body: [
        'The fix is almost embarrassingly simple. The first time a call finishes, save its answer in a table, the <strong>memo</strong>, under its n.',
        'Follow the left side down and back up: fib(2) is 1, then fib(3) is 2. Both are now written down.',
      ],
      state: {
        tree: TREE_FULL,
        marks: { f1a: '1', f0a: '0', f2a: '1', f1b: '1', f3: '2' },
        found: ['f2a', 'f3'],
      },
      facts: makeFacts(['2 → 1', '3 → 2'], 5),
      lines: [4, 5],
    },
    {
      label: 'Look it up instead',
      kind: 'Fix',
      body: [
        'Now the right side asks for fib(2) again. Before doing any work, check the memo: the answer is already there.',
        'That call returns at once, and the calls it would have made never happen. A whole subtree is gone.',
      ],
      state: {
        tree: TREE_PRUNED,
        marks: { f1a: '1', f0a: '0', f2a: '1', f1b: '1', f3: '2', f2b: '1' },
        found: ['f2a', 'f2b'],
        say: { at: 'f2b', text: 'from the memo' },
      },
      facts: makeFacts(['2 → 1', '3 → 2'], 6),
      lines: [3],
    },
    {
      label: 'Each question once',
      kind: 'Result',
      body: [
        'fib(4) is 2 + 1 = 3, from seven calls instead of nine. The saving grows fast: with a memo, fib(40) takes 79 calls, not 300 million.',
        'This is <strong>dynamic programming</strong>, top-down: ordinary recursion, plus a table so that no subproblem is solved twice.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n): there are only n + 1 different questions, and each is answered once.',
      },
      state: {
        tree: TREE_PRUNED,
        marks: { f1a: '1', f0a: '0', f2a: '1', f1b: '1', f3: '2', f2b: '1', f4: '3' },
        found: ['f4'],
        say: { at: 'f4', text: 'fib(4) = 3' },
      },
      facts: makeFacts(['2 → 1', '3 → 2', '4 → 3'], 7),
      lines: [4, 5, 6],
    },
    {
      label: 'When it works',
      kind: 'Recognise',
      body: [
        'Memoization pays off when two things are true. The problem breaks into smaller problems of the same kind. And those smaller problems <em>overlap</em>: the same ones come up again and again.',
        'Fibonacci has both. Merge sort has only the first: its halves never repeat, so there is nothing to remember.',
      ],
      note: {
        title: 'Rule of thumb',
        text: 'A recursion that keeps asking the same questions wants a memo.',
      },
      state: {
        tree: TREE_PRUNED,
        marks: { f1a: '1', f0a: '0', f2a: '1', f1b: '1', f3: '2', f2b: '1', f4: '3' },
        lit: ['f2a', 'f2b'],
      },
      facts: makeFacts(['2 → 1', '3 → 2', '4 → 3'], 7, 'Overlapping subproblems are the sign.'),
    },
  ],
};

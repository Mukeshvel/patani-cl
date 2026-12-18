import { createStackScene } from './_scene.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const BRACKETS = { round: '(', square: '[' };
const INPUT_TOKENS = ['(', '[', ']', ')'];

const PSEUDOCODE = `
balanced(text):
    for each character c:
        if c opens a bracket: push it
        if c closes one:
            if the stack is empty: return no
            if the top does not match c: return no
            pop
    return whether the stack is empty
`;

const makeFacts = (readCount, note) => ({
  rows: [
    {
      label: 'Input',
      chips: INPUT_TOKENS.map((ch, i) => ({
        text: ch,
        tone: i < readCount ? 'quiet' : i === readCount ? 'best' : '',
      })),
      active: true,
    },
    { label: 'Characters read', value: readCount },
  ],
  note,
});

export const balancedBracketsLesson = {
  id: 'balanced-brackets',
  title: 'Balanced Brackets',
  createScene: (container) => createStackScene(container, BRACKETS),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Reading along')],
  steps: [
    {
      label: 'Does every bracket close?',
      kind: 'Problem',
      body: [
        'Is ( [ ] ) balanced? Every opener needs a closer of the same kind, and they must close in the reverse of the order they opened.',
        '“Most recent first” is exactly what a stack does. Read the text left to right; the first character is waiting.',
      ],
      state: { stack: [], inbox: 'round' },
      facts: makeFacts(0),
    },
    {
      label: 'Openers go on the stack',
      kind: 'Push',
      body: [
        '( opens a bracket. Nothing can be checked yet, so push it and move on. It will wait there until its closer turns up.',
      ],
      state: { stack: ['round'], inbox: 'square', op: 'push' },
      facts: makeFacts(1),
      lines: [3],
    },
    {
      label: 'The newest waits on top',
      kind: 'Push',
      body: [
        '[ opens another. Push it. The stack now holds the brackets still open, with the most recent on top.',
      ],
      state: { stack: ['round', 'square'], op: 'push' },
      facts: makeFacts(2),
      lines: [3],
    },
    {
      label: 'A closer checks the top',
      kind: 'Pop',
      body: [
        '] closes a bracket. The one it must close is whichever opened last: the top of the stack. That is [, the same kind. Pop it.',
      ],
      state: {
        stack: ['round'],
        out: ['square'],
        op: 'pop',
        say: { out: '[ ] match' },
      },
      facts: makeFacts(3),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Empty at the end',
      kind: 'Result',
      body: [
        ') closes (, which is now on top. Pop it. The text is finished and the stack is empty: every bracket found its partner.',
        'One pass, one stack.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'O(n) time. The stack is never bigger than the deepest nesting.',
      },
      state: {
        stack: [],
        out: ['square', 'round'],
        op: 'pop',
        say: { out: '( ) match' },
      },
      facts: makeFacts(4, 'Balanced.'),
      lines: [8],
    },
    {
      label: 'Three ways to fail',
      kind: 'Watch out',
      body: [
        'Take ( ] instead. The closer ] looks at the top and finds (, the wrong kind: not balanced.',
        'The other two failures: a closer arrives when the stack is empty, or the text ends with something still on the stack.',
      ],
      note: {
        title: 'Where you meet it',
        text: 'Compilers, code editors, and anything that reads nested text such as HTML or JSON.',
      },
      state: {
        stack: ['round'],
        op: 'top',
        peek: true,
        say: { top: '] cannot close (' },
      },
      facts: makeFacts(1, 'Not balanced.'),
      lines: [6],
    },
  ],
};

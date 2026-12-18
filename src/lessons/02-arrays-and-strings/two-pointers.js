import { SCENE_DEFS } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  BLOCK_SIZE,
  DROP_PRESET,
  POP_PRESET,
  arrayStrip,
  cellPos,
  setStripIndexClasses,
  setTagText,
  stripFrontCenter,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const STAGE_VIEW = [0, 0, 640, 430];
const STAGE_ORIGIN = [140, 86];

function createTwoPointersScene(container, { values, target }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: SCENE_DEFS,
    label: `Isometric diagram of the two-pointer technique: a sorted row of ${values.length} values with a marker at each end`,
  });

  const strip = arrayStrip({ cells: values.length });
  stage.add('strip', {
    depth: 0,
    pivot: strip.pivot,
    markup: strip.markup,
    update: ({ out }, el) => setStripIndexClasses(el, (i) => (out.includes(i) ? 'is-dim' : '')),
  });

  values.forEach((val, idx) => {
    stage.add(`b${idx}`, {
      className: 'block',
      depth: 20 + idx,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(val),
    });
  });

  stage.add('target', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: [`target ${target}`], dx: -96, dy: -62, w: 80, lead: false }),
  });

  stage.add('left', {
    className: 'tag tag--coral',
    depth: 900,
    markup: tagMarkup({ lines: ['left'], dx: -21, dy: 16, w: 42 }),
  });

  stage.add('right', {
    className: 'tag tag--coral',
    depth: 900,
    markup: tagMarkup({ lines: ['right'], dx: -24, dy: 16, w: 48 }),
  });

  stage.add('say', {
    className: 'tag',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -78, dy: -14, w: 156, lead: false }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;

  function buildTargets({ left = null, right = null, out = [], say = '', found = false, recap = false }, isIntro) {
    const baseDelay = isIntro ? 640 : 0;
    const blocksDone = isIntro ? baseDelay + (values.length - 1) * 70 + DROP_PRESET.dur : 0;
    const targets = {
      strip: {
        x: 0,
        y: 0,
        z: -30,
        g: -30,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
        data: { out },
      },
    };

    values.forEach((_, idx) => {
      const id = `b${idx}`;
      const isActive = idx === left || idx === right;
      const dest = {
        ...cellPos(idx),
        z: isActive ? 12 : 0,
        depth: 20 + idx,
        cls: isActive ? (found ? 'is-lifted is-found' : 'is-lifted is-active') : out.includes(idx) ? 'is-out' : '',
      };

      if (isVisible(id)) {
        targets[id] = { ...dest, ease: isActive ? 'back' : 'inOut', dur: 420, delay: isActive ? 160 : 0 };
      } else {
        const dropIn = {
          ...dest,
          z: 0,
          cls: out.includes(idx) ? 'is-out' : '',
          enter: { z: 140 },
          ...DROP_PRESET,
          delay: baseDelay + idx * 70,
        };
        targets[id] = isActive
          ? [
              dropIn,
              {
                ...dest,
                ease: 'back',
                dur: 420,
                delay: blocksDone - (baseDelay + idx * 70 + DROP_PRESET.dur) + 200,
              },
            ]
          : dropIn;
      }
    });

    targets.target = { x: 0, y: 0, z: 0, ...POP_PRESET, delay: blocksDone };

    if (left !== null) {
      targets.left = {
        ...stripFrontCenter(left),
        ...(isVisible('left') ? { ease: 'inOut', dur: 520 } : { ...POP_PRESET, delay: blocksDone + 60 }),
      };
    }

    if (right !== null) {
      targets.right = {
        ...stripFrontCenter(right),
        ...(isVisible('right') ? { ease: 'inOut', dur: 520 } : { ...POP_PRESET, delay: blocksDone + 160 }),
      };
    }

    if (say && left !== null && right !== null) {
      const midPos = {
        x: (cellPos(left).x + cellPos(right).x) / 2 + BLOCK_SIZE.w / 2,
        y: cellPos(0).y + BLOCK_SIZE.d / 2,
        z: BLOCK_SIZE.h + 12 + 66,
      };
      const wasVisible = isVisible('say');
      targets.say = {
        ...midPos,
        text: say,
        cls: found ? 'tag--coral' : '',
        ...(wasVisible ? { ease: 'inOut', dur: 520, delay: 120 } : { ...POP_PRESET, delay: blocksDone + 420 }),
        fx: wasVisible ? [{ type: 'squash', at: 560, amp: -0.14 }] : [],
      };
    }

    if (recap) {
      out.forEach((cellIdx, i) => {
        targets[`b${cellIdx}`] = {
          ...targets[`b${cellIdx}`],
          fx: [{ type: 'hop', at: 260 + i * 200, amp: 10, dur: 320 }],
        };
      });
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const VALUES = [1, 4, 5, 7, 10, 12, 15];
const TARGET = 14;
const TOTAL_PAIRS = (VALUES.length * (VALUES.length - 1)) / 2;

const PSEUDOCODE = `
find_pair(a, target):
    left ← 0, right ← last index
    while left < right:
        sum ← a[left] + a[right]
        if sum = target: return left, right
        if sum < target: left ← left + 1
        else: right ← right − 1
    return not found
`;

const makeFacts = (looks, note) => ({
  rows: [
    { label: 'Looks so far', value: looks, active: looks > 0 },
    { label: 'Pairs there are', value: TOTAL_PAIRS },
  ],
  note,
});

export const twoPointersLesson = {
  id: 'two-pointers',
  title: 'Two Pointers',
  createScene: (container) => createTwoPointersScene(container, { values: VALUES, target: TARGET }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('How many looks')],
  steps: [
    {
      label: 'A sorted row',
      kind: 'Problem',
      body: [
        'Seven numbers, in order. Which two of them add up to <strong>14</strong>?',
        'You could try every pair, but there are 21 of them. Because the row is sorted, two markers can do it in a handful of looks.',
      ],
      note: {
        title: 'Needs',
        icon: 'alert',
        text: 'Like binary search, this only works on sorted data.',
      },
      state: {},
      facts: makeFacts(0, 'Trying every pair is O(n²).'),
    },
    {
      label: 'Start at both ends',
      kind: 'Compare',
      body: [
        'Put <strong>left</strong> on the smallest value and <strong>right</strong> on the largest, and add them.',
        '1 + 15 = 16. That is more than 14.',
      ],
      note: {
        title: 'So',
        text: '15 is too big to pair with anything: even with the smallest value it overshoots.',
      },
      state: { left: 0, right: 6, say: '1 + 15 = 16 · too big' },
      facts: makeFacts(1),
      lines: [2, 4],
    },
    {
      label: 'Too big: step right in',
      kind: 'Narrow',
      body: [
        'So 15 is out for good. Move <strong>right</strong> one place in, and add again.',
        '1 + 12 = 13. Now it is less than 14.',
      ],
      note: {
        title: 'So',
        text: '1 is too small to pair with anything that is left.',
      },
      state: { left: 0, right: 5, out: [6], say: '1 + 12 = 13 · too small' },
      facts: makeFacts(2),
      lines: [7],
    },
    {
      label: 'Too small: step left in',
      kind: 'Narrow',
      body: [
        '1 is out. Move <strong>left</strong> one place in.',
        '4 + 12 = 16. Too big again, so it is right’s turn to move.',
      ],
      state: { left: 1, right: 5, out: [6, 0], say: '4 + 12 = 16 · too big' },
      facts: makeFacts(3),
      lines: [6],
    },
    {
      label: 'Found',
      kind: 'Result',
      body: [
        '12 is out, and <strong>right</strong> steps in to 10.',
        '4 + 10 = 14. That is the pair, at indexes 1 and 4.',
        'Had the two markers met without a match, there would be no such pair.',
      ],
      state: {
        left: 1,
        right: 4,
        out: [6, 0, 5],
        say: '4 + 10 = 14',
        found: true,
      },
      facts: makeFacts(4, 'Four looks, instead of up to 21.'),
      lines: [5],
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Every look ruled one value out for good, and a marker never moves back.',
        'So there can be at most n looks before the markers meet: <strong>O(n)</strong>, against O(n²) for trying every pair.',
      ],
      note: {
        title: 'Elsewhere',
        text: 'The same two-ended squeeze reverses a list in place and checks for a palindrome.',
      },
      state: {
        left: 1,
        right: 4,
        out: [6, 0, 5],
        say: '4 + 10 = 14',
        found: true,
        recap: true,
      },
      facts: makeFacts(4, 'Four looks, instead of up to 21.'),
    },
  ],
};

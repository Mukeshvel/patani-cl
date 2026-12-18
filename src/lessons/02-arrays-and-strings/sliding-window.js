import { SCENE_DEFS } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  DROP_PRESET,
  POP_PRESET,
  arrayStrip,
  cellPos,
  cellTopCenter,
  setTagText,
  stripFrontCenter,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { WINDOW_BAND } from './_scene.js';

const STAGE_VIEW = [0, 0, 640, 430];
const STAGE_ORIGIN = [140, 86];
const FRAME_STEP_MS = 1500;
const SLIDE_ANIM = { ease: 'inOut', dur: 520 };

function createSlidingWindowScene(container, { values, size }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: SCENE_DEFS,
    label: `Isometric diagram of a sliding window: a row of ${values.length} values with a window ${size} wide`,
  });

  const strip = arrayStrip({ cells: values.length });
  stage.add('strip', { depth: 0, pivot: strip.pivot, markup: strip.markup });
  stage.add('window', {
    className: 'window',
    depth: 2,
    props: { x0: 0, x1: 0, y0: 0 },
    draw: WINDOW_BAND.draw,
    markup: WINDOW_BAND.markup,
  });

  values.forEach((val, idx) => {
    stage.add(`b${idx}`, {
      className: 'block',
      depth: 20 + idx,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(val),
    });
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -62, dy: -54, w: 124 }),
    setText: setTagText,
  });

  stage.add('best', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: [''], dx: -34, dy: 16, w: 68 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const inFrame = (frame, idx) => idx >= frame.start && idx < frame.start + size;
  const frameMid = (frame) => frame.start + Math.floor(size / 2);

  function buildTargets({ frames = [], best = null, recap = false }, isIntro) {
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
      },
    };

    const frameAt = (i) => blocksDone + (isIntro ? 260 : 0) + i * FRAME_STEP_MS;

    values.forEach((_, idx) => {
      const id = `b${idx}`;
      const seq = [];
      let cursor = 0;

      if (!isVisible(id)) {
        seq.push({
          ...cellPos(idx),
          depth: 20 + idx,
          enter: { z: 140 },
          ...DROP_PRESET,
          delay: baseDelay + idx * 70,
        });
        cursor = baseDelay + idx * 70 + DROP_PRESET.dur;
      }

      if (!frames.length) {
        seq.push({ ...cellPos(idx), depth: 20 + idx, dur: 380 });
      }

      frames.forEach((f, fIdx) => {
        const active = inFrame(f, idx);
        const start = frameAt(fIdx) + (active ? 140 : 0);
        seq.push({
          ...cellPos(idx),
          z: active ? 12 : 0,
          depth: 20 + idx,
          cls: active ? 'is-lifted is-active' : '',
          ease: active ? 'back' : 'inOut',
          dur: 380,
          delay: Math.max(0, start - cursor),
        });
        cursor = Math.max(cursor, start) + 380;
      });

      targets[id] = seq;
    });

    if (frames.length) {
      const winEntering = !isVisible('window');
      let winCursor = 0;
      targets.window = frames.map((f, fIdx) => {
        const span = WINDOW_BAND.span(f.start, f.start + size - 1);
        const kf = {
          ...span,
          y0: 0,
          ...SLIDE_ANIM,
          delay: Math.max(0, frameAt(fIdx) - winCursor),
          ...(fIdx === 0 && winEntering ? { from: { x1: span.x0 + 8 }, ease: 'out' } : {}),
        };
        winCursor = Math.max(winCursor, frameAt(fIdx)) + SLIDE_ANIM.dur;
        return kf;
      });

      let sayCursor = 0;
      const sayWasVisible = isVisible('say');
      targets.say = frames.map((f, fIdx) => {
        const anim =
          fIdx === 0 && !sayWasVisible
            ? { ...POP_PRESET, delay: frameAt(0) + 380 }
            : { ...SLIDE_ANIM, delay: Math.max(0, frameAt(fIdx) - sayCursor) };
        sayCursor =
          fIdx === 0 && !sayWasVisible
            ? frameAt(0) + 380 + POP_PRESET.dur
            : Math.max(sayCursor, frameAt(fIdx)) + SLIDE_ANIM.dur;
        return { ...cellTopCenter(cellPos(frameMid(f)), 12), text: f.say, ...anim };
      });
    }

    if (best) {
      const readyAt = frames.length ? frameAt(frames.length - 1) + SLIDE_ANIM.dur : 0;
      const bestProps = { ...stripFrontCenter(best.start + Math.floor(size / 2)), text: `best ${best.sum}` };
      targets.best = isVisible('best')
        ? { ...bestProps, ...SLIDE_ANIM, delay: readyAt }
        : { ...bestProps, ...POP_PRESET, delay: readyAt + 200 };
    }

    if (recap) {
      values.forEach((_, idx) => {
        const seq = targets[`b${idx}`];
        seq[0] = {
          ...seq[0],
          fx: [{ type: 'hop', at: 260 + idx * 110, amp: 9, dur: 300 }],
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

const VALUES = [4, 2, 7, 1, 8, 3, 6];
const WINDOW_SIZE = 3;

const PSEUDOCODE = `
best_run(a, k):
    sum ← total of the first k items
    best ← sum
    for each step to the right:
        sum ← sum − the item leaving
        sum ← sum + the item entering
        if sum > best: best ← sum
    return best
`;

const makeFacts = (sums, note) => {
  const best = Math.max(...sums);
  return {
    rows: [
      {
        label: 'Sums so far',
        chips: sums.length
          ? sums.map((s) => ({ text: s, tone: s === best ? 'best' : '' }))
          : [{ text: 'none yet', tone: 'quiet' }],
      },
      { label: 'Best', value: sums.length ? best : '–', active: sums.length > 0 },
    ],
    note,
  };
};

export const slidingWindowLesson = {
  id: 'sliding-window',
  title: 'Sliding Window',
  createScene: (container) => createSlidingWindowScene(container, { values: VALUES, size: WINDOW_SIZE }),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Window sums')],
  steps: [
    {
      label: 'Best run of three',
      kind: 'Problem',
      body: [
        'Seven numbers in a row. Which three <em>next to each other</em> add up to the most?',
        'You could add up every run of three from scratch. But each run shares two of its numbers with the one before, so most of that adding is repeated.',
      ],
      note: {
        title: 'Picture it',
        text: 'A window three cells wide, sliding along the row.',
      },
      state: {},
      facts: makeFacts([]),
    },
    {
      label: 'The first window',
      kind: 'Start',
      body: [
        'Put the window over the first three values and add them up, the ordinary way.',
        '4 + 2 + 7 = 13. That is the best so far, because it is the only one so far.',
      ],
      state: {
        frames: [{ start: 0, say: '4 + 2 + 7 = 13' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13]),
      lines: [2, 3],
    },
    {
      label: 'Slide, don’t start over',
      kind: 'Slide',
      body: [
        'Move the window one cell right. One value leaves on the left and one enters on the right; the two in the middle were already counted.',
        'So take the old sum, subtract what left and add what came in: 13 − 4 + 1 = 10.',
      ],
      note: {
        title: 'Notice',
        text: 'Two operations, however wide the window is.',
      },
      state: {
        frames: [{ start: 1, say: '13 − 4 + 1 = 10' }],
        best: { start: 0, sum: 13 },
      },
      facts: makeFacts([13, 10]),
      lines: [5, 6],
    },
    {
      label: 'Keep the best',
      kind: 'Slide',
      body: [
        'Slide again: 10 − 2 + 8 = 16.',
        'That beats 13, so it becomes the best so far.',
      ],
      state: {
        frames: [{ start: 2, say: '10 − 2 + 8 = 16' }],
        best: { start: 2, sum: 16 },
      },
      facts: makeFacts([13, 10, 16]),
      lines: [7],
    },
    {
      label: 'To the end',
      kind: 'Slide',
      body: [
        'Two more slides reach the end of the row: 12, then 17.',
        'The best run of three is 8, 3, 6.',
      ],
      state: {
        frames: [
          { start: 3, say: '16 − 7 + 3 = 12' },
          { start: 4, say: '12 − 1 + 6 = 17' },
        ],
        best: { start: 4, sum: 17 },
      },
      facts: makeFacts([13, 10, 16, 12, 17]),
      lines: [4, 5, 6, 7],
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Each value entered the window once and left it once. That is all the work there was: <strong>O(n)</strong>.',
        'Adding every run from scratch would be O(n × k), and it gets worse the wider the window.',
      ],
      note: {
        title: 'Elsewhere',
        text: 'The same idea finds the longest stretch of text without a repeated letter. There the window grows and shrinks.',
      },
      state: {
        frames: [{ start: 4, say: '12 − 1 + 6 = 17' }],
        best: { start: 4, sum: 17 },
        recap: true,
      },
      facts: makeFacts([13, 10, 16, 12, 17], 'Seven values, five windows, four slides.'),
    },
  ],
};

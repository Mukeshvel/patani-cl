import { SCENE_DEFS, defaultIso } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  blockMarkup,
  centerPivot,
  hatchPlate,
  setTagText,
  slabMarkup,
  tagMarkup,
  wireframeEdges,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const FLOOR_Z = -40;
const FRAME_SIZE = { w: 80, d: 80, h: 30 };
const FRAME_STEP_Z = 38;
const FRAME_XY = 54;
const GUIDE = { at: 46, side: 96 };
const STAGE_VIEW = [0, 0, 620, 484];
const STAGE_ORIGIN = [306, 222];
const DROP_ANIM = { ease: 'drop', dur: 480, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 400 };
const PUSH_GAP = 280;

function platformBandMarkup(z) {
  const outer = defaultIso.plate({ x: 11, y: 11, z, w: 198, d: 198, r: 10 });
  const inner = defaultIso.plate({ x: 38, y: 38, z, w: 144, d: 144, r: 8 });
  const bandPath = `${outer.d}${inner.d}`;
  const tiles = [
    { x: 11, y: 182, w: 47, d: 27 },
    { x: 62, y: 182, w: 72, d: 27, bold: true },
    { x: 138, y: 182, w: 71, d: 27 },
    { x: 182, y: 138, w: 27, d: 71 },
    { x: 182, y: 62, w: 27, d: 72, bold: true },
    { x: 182, y: 11, w: 27, d: 47 },
    { x: 11, y: 122, w: 27, d: 56 },
    { x: 11, y: 11, w: 27, d: 107 },
    { x: 42, y: 11, w: 74, d: 27 },
    { x: 120, y: 11, w: 58, d: 27 },
  ]
    .map((tile) => hatchPlate({ ...tile, z }))
    .join('');

  return `
    <clipPath id="sc-band"><path d="${bandPath}" clip-rule="evenodd"/></clipPath>
    <path class="f-blush-soft" d="${bandPath}" fill-rule="evenodd"/>
    <g clip-path="url(#sc-band)">${tiles}</g>`;
}

function createRecursionScene(container, { frames, limit }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    label: 'Isometric diagram of a call stack: a tower of frames, one for each call that is still waiting to finish',
  });

  const framePivot = centerPivot(FRAME_SIZE);
  const limitHeight = limit * FRAME_STEP_Z + 6;

  stage.add('platform', {
    depth: 0,
    pivot: centerPivot({ w: 220, d: 220 }),
    markup: slabMarkup({
      w: 220,
      d: 220,
      h: 40,
      r: 16,
      label: 'CALL STACK',
      top: platformBandMarkup(40),
    }),
  });

  stage.add('guide', {
    depth: 3,
    markup: `
      <path class="f-ink s-ink" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w: GUIDE.side, d: GUIDE.side }).d}"/>
      <g class="s-dash">${wireframeEdges({ w: GUIDE.side, d: GUIDE.side, h: limitHeight }).map((d) => `<path d="${d}"/>`).join('')}</g>`,
  });

  stage.add('limit', {
    depth: 4,
    className: 'tag',
    markup: tagMarkup({ lines: ['room for', `${limit} calls`], dx: -112, dy: -40, w: 78 }),
  });

  frames.forEach((label, idx) => {
    stage.add(`frame-${idx}`, {
      className: 'block',
      depth: 10 + idx,
      pivot: framePivot,
      markup: blockMarkup({ ...FRAME_SIZE, label, text: 't-word' }),
    });
    stage.add(`note-${idx}`, {
      className: 'tag',
      depth: 900 + idx,
      markup: tagMarkup({ lines: [''], dx: 56, dy: -13.5, w: 112 }),
      setText: setTagText,
    });
  });

  stage.add('result', {
    className: 'tag tag--coral',
    depth: 950,
    markup: tagMarkup({ lines: [''], dx: -17, dy: -13.5, w: 34, lead: false }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const framePos = (idx) => ({ x: FRAME_XY, y: FRAME_XY, z: idx * FRAME_STEP_Z, g: idx ? (idx - 1) * FRAME_STEP_Z + FRAME_SIZE.h : 0 });
  const notePos = (idx) => ({ x: FRAME_XY + FRAME_SIZE.w, y: FRAME_XY + FRAME_SIZE.d / 2, z: idx * FRAME_STEP_Z + FRAME_SIZE.h / 2 });
  const resultPos = (idx, dz) => ({ x: FRAME_XY + FRAME_SIZE.w / 2, y: FRAME_XY + FRAME_SIZE.d / 2, z: idx * FRAME_STEP_Z + dz });
  const prevNotes = new Map();

  function buildTargets({ calls = 0, says = [], active = null, got = null, done = false, overflow = false }, isIntro) {
    const baseDelay = isIntro ? 640 : 0;
    const targets = {
      platform: {
        x: 0,
        y: 0,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
      },
      guide: { x: GUIDE.at, y: GUIDE.at, z: 0, delay: baseDelay - 200 },
      limit: { x: GUIDE.at, y: GUIDE.at + GUIDE.side, z: limitHeight, ...POP_ANIM, delay: baseDelay },
    };

    const popping = frames
      .map((_, i) => i)
      .filter((i) => i >= calls && isVisible(`frame-${i}`))
      .reverse();

    popping.forEach((frameIdx, order) => {
      const actor = stage.get(`frame-${frameIdx}`);
      targets[`frame-${frameIdx}`] = {
        ...framePos(frameIdx),
        z: framePos(frameIdx).z + 64,
        o: 0,
        ease: 'in',
        dur: 400,
        delay: order * 150,
        cls: actor.cls,
      };
    });

    const popEnd = popping.length ? (popping.length - 1) * 150 + 400 : 0;
    const handingBack = got !== null && popping.length === 1 && popping[0] === active + 1;
    const handbackDelay = handingBack ? 760 : 0;

    if (handingBack) {
      targets.result = [
        { ...resultPos(active + 1, FRAME_SIZE.h / 2), text: got, ...POP_ANIM, dur: 260, delay: 100 },
        { ...resultPos(active, FRAME_SIZE.h + 12), ease: 'in', dur: 240, delay: 160 },
        { o: 0, s: 0.4, ease: 'in', dur: 180, delay: 40 },
      ];
    }

    const frameReadyAt = new Map();
    let pushIdx = 0;
    let lastEnd = Math.max(baseDelay, handbackDelay);

    frames.forEach((_, idx) => {
      if (idx >= calls) return;
      const id = `frame-${idx}`;
      const cls = idx === active ? (done ? 'is-found' : 'is-active') : '';
      if (isVisible(id)) {
        const catchIt = handingBack && idx === active;
        targets[id] = {
          ...framePos(idx),
          depth: 10 + idx,
          cls,
          dur: 300,
          delay: catchIt ? handbackDelay : 0,
          fx: catchIt ? [{ type: 'squash', at: handbackDelay, amp: 0.1 }] : undefined,
        };
        frameReadyAt.set(idx, catchIt ? handbackDelay : 0);
        return;
      }

      const delay = Math.max(baseDelay, popEnd) + pushIdx++ * PUSH_GAP;
      targets[id] = {
        ...framePos(idx),
        depth: 10 + idx,
        cls,
        enter: { z: 150 },
        ...DROP_ANIM,
        delay,
      };
      frameReadyAt.set(idx, delay + DROP_ANIM.dur);
      lastEnd = Math.max(lastEnd, delay + DROP_ANIM.dur);
    });

    if (overflow) {
      for (let idx = limit; idx < calls; idx++) {
        const id = `frame-${idx}`;
        targets[id] = {
          ...targets[id],
          fx: [{ type: 'shake', at: lastEnd + 160, amp: 5, dur: 520 }],
        };
      }
    }

    frames.forEach((_, idx) => {
      const noteId = `note-${idx}`;
      const text = idx < calls ? (says[idx] ?? '') : '';
      if (!text) {
        prevNotes.delete(idx);
        return;
      }
      const cls = idx === active ? 'tag--coral' : 'tag--quiet';
      const noteTarget = { ...notePos(idx), text, cls };
      const ready = (frameReadyAt.get(idx) ?? 0) + (overflow ? 160 : 0);

      if (isVisible(noteId)) {
        targets[noteId] =
          prevNotes.get(idx) === text
            ? { ...noteTarget, dur: 0 }
            : [
                {
                  o: 0,
                  s: 0.3,
                  ease: 'in',
                  dur: 160,
                  delay: Math.max(0, ready - 160),
                  cls: stage.get(noteId).cls,
                },
                { ...noteTarget, ...POP_ANIM, delay: 60 },
              ];
      } else {
        targets[noteId] = { ...noteTarget, ...POP_ANIM, delay: ready + 80 };
      }
      prevNotes.set(idx, text);
    });

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const RECURSION_CONFIG = {
  frames: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)', 'fact(0)', 'fact(−1)'],
  limit: 4,
};

const PSEUDOCODE = `
fact(n):
    if n = 1:
        return 1              // base case
    return n × fact(n − 1)    // smaller copy
`;

const makeFacts = (running, waiting, note) => ({
  rows: [
    { label: 'Running', value: running, active: true },
    {
      label: 'Waiting',
      chips: waiting.length ? waiting.map((w) => ({ text: w })) : [{ text: 'nobody', tone: 'quiet' }],
    },
    { label: 'Frames on the stack', value: waiting.length + 1 },
  ],
  note,
});

export const recursionLesson = {
  id: 'recursion',
  title: 'Recursion',
  createScene: (container) => createRecursionScene(container, RECURSION_CONFIG),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Who is waiting')],
  steps: [
    {
      label: 'A function that calls itself',
      kind: 'Concept',
      body: [
        'The factorial of 4 is 4 × 3 × 2 × 1. But 3 × 2 × 1 is the factorial of 3, so <strong>fact(4) = 4 × fact(3)</strong>: the problem contains a smaller copy of itself.',
        'A function written that way is <strong>recursive</strong>. Calling it puts a <em>frame</em> on the call stack: its notes while it runs.',
      ],
      note: {
        title: 'Picture it',
        text: 'Asking a question whose answer needs the same question, about something smaller.',
      },
      state: { calls: 1, says: ['needs fact(3)'], active: 0 },
      facts: makeFacts('fact(4)', []),
      lines: [1, 4],
    },
    {
      label: 'Calls pile up',
      kind: 'Call',
      body: [
        'fact(4) cannot finish until it knows fact(3), so it calls it and waits. fact(3) needs fact(2), which needs fact(1).',
        'Every call adds a frame on top. Nothing has been multiplied yet: the stack is only remembering who is waiting for whom.',
      ],
      state: {
        calls: 3,
        says: ['needs fact(3)', 'needs fact(2)', 'needs fact(1)'],
        active: 2,
      },
      facts: makeFacts('fact(2)', ['fact(4)', 'fact(3)']),
      lines: [4],
    },
    {
      label: 'The base case',
      kind: 'Base case',
      body: [
        'fact(1) is different. It does not need another call: the answer is simply 1.',
        'This is the <strong>base case</strong>, an input small enough to answer directly. It is where the pile stops growing.',
      ],
      note: {
        title: 'Remember',
        icon: 'bolt',
        text: 'Every recursion needs a base case, and every call must move towards it.',
      },
      state: {
        calls: 4,
        says: ['needs fact(3)', 'needs fact(2)', 'needs fact(1)', 'returns 1'],
        active: 3,
      },
      facts: makeFacts('fact(1)', ['fact(4)', 'fact(3)', 'fact(2)']),
      lines: [2, 3],
    },
    {
      label: 'Handing the answer back',
      kind: 'Return',
      body: [
        'fact(1) returns 1 and its frame comes off the stack. That 1 is exactly what fact(2) was waiting for.',
        'Now fact(2) can do its own small job: 2 × 1 = 2.',
      ],
      state: {
        calls: 3,
        says: ['needs fact(3)', 'needs fact(2)', '2 × 1 = 2'],
        active: 2,
        got: '1',
      },
      facts: makeFacts('fact(2)', ['fact(4)', 'fact(3)']),
      lines: [4],
    },
    {
      label: 'Unwinding',
      kind: 'Return',
      body: [
        'The same thing happens one frame down. fact(2) returns 2, and fact(3) finishes: 3 × 2 = 6.',
        'The calls went up the stack; the answers come back down it, in the opposite order.',
      ],
      note: {
        title: 'Notice',
        text: 'Last called, first finished. The call stack is a stack.',
      },
      state: {
        calls: 2,
        says: ['needs fact(3)', '3 × 2 = 6'],
        active: 1,
        got: '2',
      },
      facts: makeFacts('fact(3)', ['fact(4)']),
      lines: [4],
    },
    {
      label: 'The answer',
      kind: 'Result',
      body: [
        'fact(3) returns 6 to the first call, which has been waiting all this time: 4 × 6 = <strong>24</strong>.',
        'Four calls, four frames. Recursion uses memory in proportion to how deep it goes.',
      ],
      state: {
        calls: 1,
        says: ['4 × 6 = 24'],
        active: 0,
        got: '6',
        done: true,
      },
      facts: makeFacts('fact(4)', [], 'fact(4) = 24'),
      lines: [4],
    },
    {
      label: 'Without a base case',
      kind: 'Watch out',
      body: [
        'Take the base case away and fact(1) calls fact(0), which calls fact(−1), and on, and on. No call ever returns.',
        'Each one still needs a frame, and the stack has only so much room. When it runs out, the program stops: a <strong>stack overflow</strong>.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Deep recursion can overflow even with a base case. A loop uses one frame, however long it runs.',
      },
      state: {
        calls: 6,
        says: ['', '', '', '', '', 'stack overflow'],
        active: 5,
        overflow: true,
      },
      facts: makeFacts('fact(−1)', ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)', 'fact(0)'], 'More frames than the stack has room for.'),
      lines: [4],
    },
  ],
};

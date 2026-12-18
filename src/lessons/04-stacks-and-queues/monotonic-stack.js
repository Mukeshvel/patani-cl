import { SCENE_DEFS, defaultIso } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  blockMarkup,
  centerPivot,
  setTagText,
  slabMarkup,
  tagMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';
import { feedArrowMarkup, stackBandMarkup } from './_scene.js';

const FLOOR_Z = -40;
const BLOCK_H = 36;
const STACK_STEP = 44;
const STACK_CENTER = 94;
const PAD = { at: 46, side: 96 };
const blockSide = (v) => 34 + v * 7;
const TRAY = { side: 110, h: 26, r: 9 };
const INBOX_POS = { x: -192.5, y: 55 };
const OUTBOX_POS = { x: 275, y: 55 };
const TRAY_TOP_Z = FLOOR_Z + TRAY.h;

const VIEW_BOX = [0, -8, 664, 484];
const ORIGIN = [332, 162];

const ARC_ANIM = { dur: 700, arc: 60, ease: 'inOut', land: 0.11 };
const DROP_ANIM = { ease: 'drop', dur: 520, land: 0.12 };
const POP_ANIM = { from: { s: 0.3 }, ease: 'back', dur: 280 };
const POP_PACE = 900;

function timeline(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

function createMonotonicStackScene(container, valuesById) {
  const stage = createStage(container, {
    view: VIEW_BOX,
    origin: ORIGIN,
    floor: FLOOR_Z,
    defs: SCENE_DEFS,
    room: { above: 110 },
    label:
      'Isometric diagram of a monotonic stack: blocks sized by their value arrive on an input tray, wait in a tower that narrows towards the top, and leave by an output tray',
  });

  const ids = Object.keys(valuesById);
  const sideFor = (id) => blockSide(valuesById[id]);
  const trayMarkup = (label) =>
    slabMarkup({
      w: TRAY.side,
      d: TRAY.side,
      h: TRAY.h,
      r: TRAY.r,
      label,
      text: 't-tray',
    });
  const feedCoords = { y: 110, z: -27 };

  stage.add('platform', {
    depth: 0,
    pivot: centerPivot({ w: 220, d: 220 }),
    markup: slabMarkup({
      w: 220,
      d: 220,
      h: 40,
      r: 16,
      label: 'WAITING STACK',
      top: stackBandMarkup(40),
    }),
  });
  stage.add('inbox', {
    depth: 1,
    pivot: centerPivot({ w: TRAY.side, d: TRAY.side }),
    markup: trayMarkup('INPUT'),
  });
  stage.add('outbox', {
    depth: 1,
    pivot: centerPivot({ w: TRAY.side, d: TRAY.side }),
    markup: trayMarkup('ANSWERED'),
  });
  stage.add('feed-in', {
    depth: 2,
    markup: feedArrowMarkup({ from: INBOX_POS.x + TRAY.side, to: -33, ...feedCoords }),
  });
  stage.add('feed-out', {
    depth: 2,
    markup: feedArrowMarkup({ from: 220, to: OUTBOX_POS.x - 17, ...feedCoords }),
  });
  stage.add('pad', {
    depth: 3,
    markup: `<path class="f-ink s-ink" d="${defaultIso.plate({ x: 0, y: 0, z: 0, w: PAD.side, d: PAD.side }).d}"/>`,
  });

  for (const id of ids) {
    const side = sideFor(id);
    stage.add(id, {
      className: 'block',
      depth: 30,
      pivot: centerPivot({ w: side, d: side }),
      markup: blockMarkup({
        w: side,
        d: side,
        h: BLOCK_H,
        label: valuesById[id],
        text: 't-value t-value--m',
      }),
    });
  }

  stage.add('top', {
    depth: 88,
    className: 'tag',
    markup: tagMarkup({ lines: ['top'], dx: -64, dy: -44, w: 42 }),
  });
  stage.add('verdict', {
    depth: 90,
    className: 'tag tag--coral',
    markup: tagMarkup({ lines: [''], dx: -40, dy: -62, w: 80 }),
    setText: setTagText,
  });
  stage.add('say-out', {
    depth: 90,
    className: 'tag',
    markup: tagMarkup({ lines: [''], dx: -82, dy: 16, w: 164 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const stackSlot = (id, level) => ({
    x: STACK_CENTER - sideFor(id) / 2,
    y: STACK_CENTER - sideFor(id) / 2,
    z: level * STACK_STEP,
    g: level ? (level - 1) * STACK_STEP + BLOCK_H : 0,
    depth: 30 + level,
  });
  const traySlot = (id, trayPos, depth) => ({
    x: trayPos.x + (TRAY.side - sideFor(id)) / 2,
    y: trayPos.y + (TRAY.side - sideFor(id)) / 2,
    z: TRAY_TOP_Z,
    g: TRAY_TOP_Z,
    depth,
  });
  const inboxSlot = (id) => traySlot(id, INBOX_POS, 15);
  const outboxSlot = (id) => traySlot(id, OUTBOX_POS, 70);
  const topTagPos = (id, level) => ({
    x: STACK_CENTER - sideFor(id) / 2 + 8,
    y: STACK_CENTER + sideFor(id) / 2 - 8,
    z: level * STACK_STEP + BLOCK_H,
  });
  const verdictPos = {
    x: INBOX_POS.x + TRAY.side / 2,
    y: INBOX_POS.y + TRAY.side / 2,
    z: TRAY_TOP_Z + BLOCK_H,
  };
  const outSayPos = {
    x: OUTBOX_POS.x + TRAY.side / 2,
    y: OUTBOX_POS.y + TRAY.side,
    z: FLOOR_Z,
  };

  let prev = { stack: [], inbox: null, out: null };

  function plan({ stack, inbox = null, out = null, answer = '' }, intro) {
    const introDelay = (ms) => (intro ? ms : 0);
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
      inbox: {
        x: INBOX_POS.x,
        y: INBOX_POS.y,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: introDelay(180),
        land: 0.06,
      },
      outbox: {
        x: OUTBOX_POS.x,
        y: OUTBOX_POS.y,
        z: FLOOR_Z,
        g: FLOOR_Z,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: introDelay(300),
        land: 0.06,
      },
      'feed-in': {
        x: 0,
        y: 0,
        z: 0,
        enter: { x: -16 },
        ease: 'out',
        dur: 380,
        delay: introDelay(760),
      },
      'feed-out': {
        x: 0,
        y: 0,
        z: 0,
        enter: { x: -16 },
        ease: 'out',
        dur: 380,
        delay: introDelay(860),
      },
      pad: { x: PAD.at, y: PAD.at, z: 0, delay: introDelay(500) },
    };

    const answerLabel = (id) => `next greater of ${valuesById[id]}: ${answer}`;
    const prevStackOk = prev.stack.every(isVisible);
    const pushedFromInbox =
      prev.inbox && isVisible(prev.inbox) && stack[stack.length - 1] === prev.inbox
        ? prev.inbox
        : null;
    const keptStack = pushedFromInbox ? stack.slice(0, -1) : stack;
    const popped = prev.stack.slice(keptStack.length).reverse();

    const canAnimateStep =
      !intro &&
      prevStackOk &&
      keptStack.every((id, i) => prev.stack[i] === id) &&
      (popped.length ? out === popped[popped.length - 1] : out === null) &&
      (pushedFromInbox !== null || stack.length === keptStack.length) &&
      (inbox === null || !isVisible(inbox) || (inbox === prev.inbox && !pushedFromInbox)) &&
      (popped.length > 0 || pushedFromInbox !== null);

    if (!canAnimateStep) {
      const desired = new Map();
      stack.forEach((id, i) => desired.set(id, stackSlot(id, i)));
      if (inbox) desired.set(inbox, inboxSlot(inbox));
      if (out) desired.set(out, outboxSlot(out));

      let dealIdx = 0;
      for (const id of ids) {
        const place = desired.get(id);
        const item = stage.get(id);
        if (!place) {
          if (isVisible(id)) {
            targets[id] = {
              o: 0,
              s: 0.5,
              z: item.props.z + 26,
              ease: 'in',
              dur: 280,
              cls: item.cls,
            };
          }
          continue;
        }
        if (
          isVisible(id) &&
          Math.abs(item.props.x - place.x) < 1 &&
          Math.abs(item.props.z - place.z) < 1
        ) {
          targets[id] = { ...place, dur: 300 };
          continue;
        }
        const dropTarget = {
          ...place,
          enter: { z: 150 },
          ...DROP_ANIM,
          delay: introDelay(820) + 340 + dealIdx++ * 150,
        };
        targets[id] = isVisible(id)
          ? [
              { o: 0, s: 0.5, ease: 'in', dur: 220, cls: item.cls },
              { ...dropTarget, delay: Math.max(0, dropTarget.delay - 220) },
            ]
          : dropTarget;
      }

      const endAt = introDelay(820) + 340 + dealIdx * 150 + DROP_ANIM.dur;
      if (stack.length) {
        targets.top = {
          ...topTagPos(stack[stack.length - 1], stack.length - 1),
          ...POP_ANIM,
          delay: endAt - 200,
        };
      }
      if (out) {
        targets['say-out'] = {
          ...outSayPos,
          text: answerLabel(out),
          ...POP_ANIM,
          delay: endAt - 100,
        };
      }
      prev = { stack, inbox, out };
      return targets;
    }

    const pushedVal = pushedFromInbox ? valuesById[pushedFromInbox] : null;
    const verdictFrames = [];
    const topFrames = [];
    const outFrames = [];

    if (prev.out && isVisible(prev.out) && prev.out !== out) {
      const oldOut = stage.get(prev.out);
      targets[prev.out] = {
        o: 0,
        s: 0.5,
        z: oldOut.props.z + 26,
        ease: 'in',
        dur: 260,
        cls: oldOut.cls,
      };
    }

    let popEnd = 0;
    popped.forEach((id, idx) => {
      const start = 200 + idx * POP_PACE;
      const moveAt = start + (pushedFromInbox ? 340 : 0);
      if (pushedFromInbox) {
        verdictFrames.push({ at: start, text: `${pushedVal} > ${valuesById[id]}` });
      }
      const arc = { ...outboxSlot(id), ...ARC_ANIM, delay: moveAt };
      targets[id] =
        id === out
          ? arc
          : [arc, { o: 0, s: 0.5, ease: 'in', dur: 220, delay: POP_PACE - ARC_ANIM.dur + 150 }];
      outFrames.push({ at: moveAt + ARC_ANIM.dur - 80, text: answerLabel(id) });

      const nextTopIdx = prev.stack.length - 2 - idx;
      topFrames.push(
        nextTopIdx >= 0
          ? {
              at: moveAt + 120,
              ...topTagPos(prev.stack[nextTopIdx], nextTopIdx),
              ease: 'inOut',
              dur: 360,
            }
          : { at: moveAt + 120, o: 0, s: 0.3, ease: 'in', dur: 160 }
      );
      popEnd = moveAt + ARC_ANIM.dur;
    });

    for (const id of keptStack) {
      targets[id] = { ...stackSlot(id, keptStack.indexOf(id)), dur: 300 };
    }

    let pushEnd = popEnd;
    if (pushedFromInbox) {
      const level = stack.length - 1;
      const belowId = keptStack[keptStack.length - 1];
      let pushAt = popped.length ? popEnd + 160 : 260;

      if (belowId) {
        const compareAt = popped.length ? popEnd - 240 : 160;
        verdictFrames.push({ at: compareAt, text: `${pushedVal} < ${valuesById[belowId]}` });
        pushAt = compareAt + 640;
      }

      targets[pushedFromInbox] = { ...stackSlot(pushedFromInbox, level), ...ARC_ANIM, delay: pushAt };
      pushEnd = pushAt + ARC_ANIM.dur;
      topFrames.push({
        at: pushEnd - 300,
        ...topTagPos(pushedFromInbox, level),
        ...(belowId ? { ease: 'inOut', dur: 360 } : POP_ANIM),
      });

      if (verdictFrames.length) {
        const seq = [];
        verdictFrames.forEach((frame, idx) => {
          if (idx) seq.push({ at: frame.at - 130, o: 0, s: 0.3, ease: 'in', dur: 130 });
          seq.push({ at: frame.at, ...verdictPos, text: frame.text, ...POP_ANIM });
        });
        seq.push({ at: pushAt - 60, o: 0, s: 0.3, ease: 'in', dur: 160 });
        targets.verdict = timeline(seq);
      }
    }

    if (topFrames.length) {
      targets.top = timeline(topFrames);
    } else if (stack.length) {
      targets.top = { ...topTagPos(stack[stack.length - 1], stack.length - 1), dur: 0 };
    }

    if (outFrames.length) {
      const seq = [];
      outFrames.forEach((frame, idx) => {
        if (idx || isVisible('say-out')) {
          seq.push({ at: Math.max(0, frame.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
        }
        seq.push({ at: frame.at, ...outSayPos, text: frame.text, ...POP_ANIM });
      });
      targets['say-out'] = timeline(seq);
    }

    if (inbox) {
      targets[inbox] = isVisible(inbox)
        ? { ...inboxSlot(inbox), dur: 300 }
        : { ...inboxSlot(inbox), enter: { z: 140 }, ...DROP_ANIM, delay: pushEnd + 160 };
    }

    prev = { stack, inbox, out };
    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) =>
      stage.set(plan(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const INPUT_VALUES = [5, 3, 2, 6, 4, 8];
const VALUES_BY_ID = Object.fromEntries(INPUT_VALUES.map((v) => [`v${v}`, v]));

const CODE = `
next_greater(a):
    for each x in a:
        while the stack has a top smaller than x:
            pop it: its answer is x
        push x
    whatever is left has no answer
`;

const makeFacts = (currentIdx, waiting, answered, note) => ({
  rows: [
    {
      label: 'Input',
      chips: INPUT_VALUES.map((v, i) => ({
        text: v,
        tone: i < currentIdx ? 'quiet' : i === currentIdx ? 'best' : '',
      })),
    },
    {
      label: 'Waiting',
      chips: waiting.length ? waiting.map((v) => ({ text: v })) : [{ text: 'nothing', tone: 'quiet' }],
    },
    {
      label: 'Answered',
      chips: answered.length
        ? answered.map((v) => ({ text: v }))
        : [{ text: 'none yet', tone: 'quiet' }],
    },
  ],
  note,
});

export const monotonicStackLesson = {
  id: 'monotonic-stack',
  title: 'Monotonic Stack',
  createScene: (container) => createMonotonicStackScene(container, VALUES_BY_ID),
  cards: [createStepCard, createCodeCard(CODE), createFactsCard('Where it has got to')],
  steps: [
    {
      label: 'Next greater',
      kind: 'Problem',
      body: [
        'For every number in 5, 3, 2, 6, 4, 8, find the <strong>next greater</strong> one: the first bigger number that comes after it. For 5 that is 6. For 4 it is 8.',
        'Checking each number against everything after it works, but that is O(n²). A stack does it in one pass.',
      ],
      note: {
        title: 'The idea',
        text: 'Keep the numbers still waiting for an answer. A block here is as wide as its value is big.',
      },
      state: { stack: [], inbox: 'v5' },
      facts: makeFacts(0, [], []),
    },
    {
      label: 'Wait on the stack',
      kind: 'Push',
      body: [
        '5 has seen nothing bigger yet, because it has seen nothing at all. It goes on the stack to wait.',
        'The stack holds exactly the numbers that have no answer so far.',
      ],
      state: { stack: ['v5'], inbox: 'v3' },
      facts: makeFacts(1, [5], []),
      lines: [2, 5],
    },
    {
      label: 'Smaller ones wait',
      kind: 'Push',
      body: [
        '3 arrives. Is it the answer for 5? No, it is smaller. So 5 keeps waiting, and 3 starts waiting too, on top of it.',
      ],
      state: { stack: ['v5', 'v3'], inbox: 'v2' },
      facts: makeFacts(2, [5, 3], []),
      lines: [3, 5],
    },
    {
      label: 'Always in order',
      kind: 'Invariant',
      body: [
        '2 is smaller again, so it waits as well. Look at the shape: every block is smaller than the one beneath it.',
        'That is what <strong>monotonic</strong> means, and it is no accident. Anything that would break the order is dealt with before the new value goes on.',
      ],
      note: {
        title: 'Notice',
        text: 'The smallest waiting value is always on top, so it is the first one a new value should be compared with.',
      },
      state: { stack: ['v5', 'v3', 'v2'], inbox: 'v6' },
      facts: makeFacts(3, [5, 3, 2], []),
      lines: [3, 5],
    },
    {
      label: 'A bigger one arrives',
      kind: 'Pop',
      body: [
        '6 is bigger than the top, 2. So 6 is what 2 was waiting for: pop it, with its answer. The same goes for 3, and then for 5.',
        'Three answers from one arrival. Then 6 itself goes on the stack to wait.',
      ],
      state: { stack: ['v6'], inbox: 'v4', out: 'v5', answer: '6' },
      facts: makeFacts(4, [6], ['2 → 6', '3 → 6', '5 → 6']),
      lines: [3, 4, 5],
    },
    {
      label: 'And a smaller one',
      kind: 'Push',
      body: [
        '4 is smaller than 6, so nothing is answered. It waits on top, and the stack is in order again.',
      ],
      state: { stack: ['v6', 'v4'], inbox: 'v8' },
      facts: makeFacts(5, [6, 4], ['2 → 6', '3 → 6', '5 → 6']),
      lines: [3, 5],
    },
    {
      label: 'Clear it again',
      kind: 'Pop',
      body: [
        '8 is bigger than 4 and bigger than 6: both come off, both with the answer 8.',
        'Then 8 waits. It is the last value, so nothing is coming to answer it.',
      ],
      state: { stack: ['v8'], out: 'v6', answer: '8' },
      facts: makeFacts(6, [8], ['2 → 6', '3 → 6', '5 → 6', '4 → 8', '6 → 8']),
      lines: [3, 4, 5],
    },
    {
      label: 'One pass',
      kind: 'Result',
      body: [
        'Whatever is still on the stack at the end never met anything bigger. 8 has no next greater value.',
        'Every number was pushed once and popped once, however the pops were bunched together. That is 2n steps: <strong>O(n)</strong>.',
      ],
      note: {
        title: 'Where you meet it',
        text: 'Days until a warmer day, the span of a stock price, the largest rectangle in a histogram.',
      },
      state: { stack: [], out: 'v8', answer: 'none' },
      facts: makeFacts(
        6,
        [],
        ['2 → 6', '3 → 6', '5 → 6', '4 → 8', '6 → 8', '8 → none'],
        'Six values, six pushes, six pops.'
      ),
      lines: [6],
    },
  ],
};

import { defaultIso, pointsToPath, SCENE_DEFS } from '../../engine/iso.js';
import {
  CELL_STEP,
  STRIP_PAD_X,
  STRIP_PAD_Y,
  STRIP_DEPTH,
  BLOCK_SIZE,
  BLOCK_INSET,
  DROP_PRESET,
  POP_PRESET,
  centerPivot,
  BLOCK_PIVOT,
  stripWidth,
  cellPos,
  cellTopCenter,
  stripFrontCenter,
  blockMarkup,
  valueBlockMarkup,
  slabMarkup,
  arrayStrip,
  tagMarkup,
  setTagText,
} from '../../engine/shapes.js';
import { createStage } from '../../engine/stage.js';

const HELD_Z = BLOCK_SIZE.h + 26;
const SWAP_ARC_Z = [BLOCK_SIZE.h + 18, BLOCK_SIZE.h * 2 + 32];
const SWAP_DUR = 760;
const HOP_DUR = 680;
const TAG_SLIDE = { ease: 'inOut', dur: 900, arc: 58 };
const joinClasses = (...parts) => parts.filter(Boolean).join(' ');

function buildTimeline(keyframes) {
  let cursor = 0;
  return keyframes.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

const bandShape = {
  markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>',
  draw({ x0, x1, y0 = 0 }, el, { iso }) {
    const bandY = y0 + STRIP_PAD_Y + CELL_STEP + 8;
    const d = pointsToPath([
      iso.project(x0, bandY, 0),
      iso.project(x1, bandY, 0),
      iso.project(x1, bandY + 16, 0),
      iso.project(x0, bandY + 16, 0),
    ]);
    for (const child of el.children) child.setAttribute('d', d);
  },
  span: (startIdx, endIdx, x0 = 0) => ({
    x0: x0 + STRIP_PAD_X + startIdx * CELL_STEP + 3,
    x1: x0 + STRIP_PAD_X + (endIdx + 1) * CELL_STEP - 3,
  }),
};

export function createArrayScene(
  container,
  { values, cells, face, behind = null, markers = [] },
) {
  const keys = Object.keys(values);
  const maxWidth = stripWidth(Math.max(cells, behind?.cells ?? 0));
  const behindRows = behind?.rows ?? 1;
  const behindDepth = behind ? STRIP_PAD_Y * 2 + behindRows * CELL_STEP : 0;
  const frontY = behind ? behindDepth + 55 : 0;
  const totalSpan = maxWidth + frontY + STRIP_DEPTH;
  const origin = [Math.round((frontY + STRIP_DEPTH) * 0.9063 + 55), behind ? 150 : 210];

  const stage = createStage(container, {
    view: [
      0,
      0,
      Math.round(totalSpan * 0.9063 + 110),
      Math.round(origin[1] + totalSpan * 0.4226 + 120),
    ],
    origin,
    floor: -30,
    defs: SCENE_DEFS,
    room: { above: 150 },
    label: behind
      ? `Isometric diagram of a row of ${cells} values being sorted, with a second row behind it to sort into`
      : `Isometric diagram of a row of ${cells} values being sorted`,
  });

  const strip = arrayStrip({ cells, face: face && ((i) => String(face(i))) });

  if (behind) {
    const bFace = behind.face ? (i) => String(behind.face(i)) : (i) => i;
    const plateY = STRIP_PAD_Y + (behindRows - 1) * CELL_STEP;
    const cellPlates = Array.from(
      { length: behind.cells },
      (_, i) =>
        `<path class="cell" d="${defaultIso.plate({
          x: STRIP_PAD_X + i * CELL_STEP + 3,
          y: plateY + 3,
          z: 30,
          w: CELL_STEP - 6,
          d: CELL_STEP - 6,
          r: 6,
        }).d}"/>`,
    ).join('');
    const faceTexts = Array.from(
      { length: behind.cells },
      (_, i) =>
        `<text class="t-face t-index" transform="${defaultIso.onFace.left(
          defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, behindDepth, 15),
        )}">${bFace(i)}</text>`,
    ).join('');
    const behindW = stripWidth(behind.cells);
    stage.add('behind', {
      depth: 0,
      pivot: centerPivot({ w: behindW, d: behindDepth }),
      markup: slabMarkup({
        w: behindW,
        d: behindDepth,
        h: 30,
        r: 14,
        top: cellPlates,
        face: faceTexts,
      }),
    });
  }

  stage.add('front', { depth: 1, pivot: strip.pivot, markup: strip.markup });
  for (let i = 0; i < 3; i++) {
    stage.add(`band-${i}`, {
      className: 'window',
      depth: 2,
      props: { x0: 0, x1: 0, y0: frontY },
      draw: bandShape.draw,
      markup: bandShape.markup,
    });
  }

  for (const id of keys) {
    const txt = String(values[id]);
    stage.add(id, {
      className: 'block',
      depth: 60,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(txt, txt.length > 2 ? 't-value t-value--s' : 't-value t-value--m'),
    });
  }

  markers.forEach((name, idx) => {
    const w = name.length * 7.4 + 22;
    stage.add(`mark-${name}`, {
      className: 'tag',
      depth: 900 + idx,
      markup: tagMarkup({ lines: [name], dx: -w / 2, dy: 16 + idx * 30, w }),
    });
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -64, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const slotLayout = {
    main: ({ i }) => ({ ...cellPos(i, 0, frontY), depth: 60 + i }),
    back: ({ k, level }) => ({
      x: STRIP_PAD_X + k * CELL_STEP + BLOCK_INSET,
      y: STRIP_PAD_Y + (behindRows - 1 - level) * CELL_STEP + BLOCK_INSET,
      z: 0,
      g: 0,
      depth: 20 + (behindRows - 1 - level) * 15 + k,
    }),
    held: ({ i }) => ({ ...cellPos(i, 0, frontY), z: HELD_Z, depth: 95 }),
  };
  const getLayout = (slot) => slotLayout[slot.kind](slot);
  const slotKey = (slot) => `${slot.kind}:${slot.i ?? slot.k}:${slot.level ?? 0}`;

  let prevKey = null;
  let prevSlots = new Map();

  function show(state, { animate = true, intro = false } = {}) {
    const {
      key = null,
      after = null,
      row = [],
      piles = [],
      held = null,
      script = null,
      bands = [],
      marks = {},
      lit = [],
      found = [],
      dim = [],
      say = null,
    } = state;

    const introDelay = intro ? 700 : 0;
    const slabDrop = {
      z: -30,
      g: -30,
      enter: { z: 150 },
      ease: 'drop',
      dur: 600,
      land: 0.04,
    };
    const targets = {
      front: { x: 0, y: frontY, ...slabDrop, delay: behind && intro ? 160 : 0 },
    };
    if (behind) targets.behind = { x: 0, y: 0, ...slabDrop };

    const nextSlots = new Map();
    row.forEach((id, i) => id && nextSlots.set(id, { kind: 'main', i }));
    piles.forEach((pile, k) =>
      pile.forEach((id, level) => nextSlots.set(id, { kind: 'back', k, level })),
    );
    if (held) nextSlots.set(held.id, { kind: 'held', i: held.over });

    const blockCls = (id) =>
      joinClasses(
        nextSlots.get(id)?.kind === 'held' && 'is-lifted',
        found.includes(id) && 'is-found',
        lit.includes(id) && 'is-active',
        dim.includes(id) && 'is-out',
      );
    const finalTarget = (id) => ({
      ...getLayout(nextSlots.get(id)),
      cls: blockCls(id),
      bob: nextSlots.get(id).kind === 'held' ? 3 : 0,
    });

    const sayEvents = [];
    const markEvents = {};
    let endAt = introDelay;

    if (script !== null && after !== null && after === prevKey && [...nextSlots.keys()].every(isVisible)) {
      const curPos = new Map(
        [...prevSlots].filter(([id]) => isVisible(id)).map(([id, slot]) => [id, getLayout(slot)]),
      );
      const tracks = new Map();
      const fxMap = new Map();
      const pushTrack = (id, kf) => tracks.set(id, [...(tracks.get(id) ?? []), kf]);
      let at = 160;

      const runOp = (op) => {
        if (op.swap) {
          const [idA, idB] = op.swap;
          const [posA, posB] = [curPos.get(idA), curPos.get(idB)];
          [
            [idA, posA, posB, 0],
            [idB, posB, posA, 1],
          ].forEach(([id, fromPos, toPos, lane]) => {
            pushTrack(id, {
              at,
              x: toPos.x,
              y: toPos.y,
              z: toPos.z,
              g: 0,
              path: [
                [fromPos.x, fromPos.y, SWAP_ARC_Z[lane]],
                [toPos.x, toPos.y, SWAP_ARC_Z[lane]],
              ],
              ease: 'inOut',
              dur: SWAP_DUR,
              land: 0.1,
              depth: 96 + lane,
              cls: 'is-lifted',
            });
            pushTrack(id, { at: at + SWAP_DUR, depth: toPos.depth, cls: '', dur: 1 });
          });
          curPos.set(idA, posB).set(idB, posA);
          return 900;
        }
        if (op.hop) {
          const fromPos = curPos.get(op.hop);
          const toPos = getLayout(nextSlots.get(op.hop));
          pushTrack(op.hop, {
            at,
            x: toPos.x,
            y: toPos.y,
            z: toPos.z,
            g: 0,
            path: [
              [fromPos.x, fromPos.y, Math.max(fromPos.z, HELD_Z)],
              [toPos.x, toPos.y, HELD_Z],
            ],
            ease: 'inOut',
            dur: HOP_DUR,
            land: 0.1,
            depth: 95,
            cls: 'is-lifted',
          });
          pushTrack(op.hop, { at: at + HOP_DUR, depth: toPos.depth, cls: '', dur: 1 });
          curPos.set(op.hop, toPos);
          return 760;
        }
        if (op.shift) {
          const toPos = op.to === undefined ? getLayout(nextSlots.get(op.shift)) : slotLayout.main({ i: op.to });
          pushTrack(op.shift, { at, ...toPos, ease: 'inOut', dur: 300 });
          curPos.set(op.shift, toPos);
          return 340;
        }
        if (op.lift) {
          const toPos = { ...curPos.get(op.lift), z: HELD_Z, depth: 95 };
          pushTrack(op.lift, { at, ...toPos, cls: 'is-lifted', ease: 'out', dur: 300 });
          curPos.set(op.lift, toPos);
          return 340;
        }
        for (const id of op.look ?? []) {
          fxMap.set(id, [...(fxMap.get(id) ?? []), { type: 'hop', at, amp: 7, dur: 260 }]);
        }
        if (op.note) {
          sayEvents.push({ at, ...cellTopCenter(curPos.get(op.look[0]), 12), text: op.note });
        }
        for (const [mName, idx] of Object.entries(op.mark ?? {})) {
          (markEvents[mName] ??= []).push({ at, i: idx });
        }
        return 480;
      };

      for (const stepOp of script) {
        at += Array.isArray(stepOp) ? Math.max(...stepOp.map(runOp)) : runOp(stepOp);
      }
      endAt = at;

      for (const id of keys) {
        if (!nextSlots.has(id)) continue;
        const tr = tracks.get(id);
        if (!tr) {
          targets[id] = { ...finalTarget(id), dur: 300, fx: fxMap.get(id) };
          continue;
        }
        const last = tr[tr.length - 1];
        tr.push({ at: Math.max(endAt - 1, last.at + last.dur), ...finalTarget(id), dur: 1 });
        const tl = buildTimeline(tr);
        tl[0] = { ...tl[0], fx: fxMap.get(id) };
        targets[id] = tl;
      }
    } else {
      let dropIdx = 0;
      for (const id of keys) {
        if (!nextSlots.has(id)) continue;
        if (isVisible(id) && prevSlots.has(id) && slotKey(prevSlots.get(id)) === slotKey(nextSlots.get(id))) {
          targets[id] = { ...finalTarget(id), dur: 300 };
          continue;
        }
        const delay = introDelay + 140 + dropIdx++ * (intro ? 90 : 70) + (isVisible(id) ? 220 : 0);
        const dropTarget = { ...finalTarget(id), enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[id] = isVisible(id)
          ? [
              { o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(id).cls },
              { ...dropTarget, delay: Math.max(0, delay - 220) },
            ]
          : dropTarget;
        endAt = Math.max(endAt, delay + DROP_PRESET.dur);
      }
    }

    for (const id of keys) {
      if (nextSlots.has(id) || !isVisible(id)) continue;
      const item = stage.get(id);
      targets[id] = { z: item.props.z + 70, o: 0, ease: 'in', dur: 360, cls: item.cls };
    }

    bands.forEach(([startIdx, endIdx], idx) => {
      const span = { ...bandShape.span(startIdx, endIdx), y0: frontY };
      targets[`band-${idx}`] = isVisible(`band-${idx}`)
        ? { ...span, ease: 'inOut', dur: 520, delay: Math.max(0, endAt - 400) }
        : { ...span, from: { x1: span.x0 + 8 }, ease: 'out', dur: 560, delay: endAt };
    });

    for (const mName of markers) {
      const mId = `mark-${mName}`;
      const evs = (markEvents[mName] ?? []).map(({ at, i }) => ({
        at,
        ...stripFrontCenter(i, 0, frontY),
        ...(isVisible(mId) || at > (markEvents[mName][0]?.at ?? 0)
          ? { ease: 'inOut', dur: 300 }
          : TAG_SLIDE),
      }));
      if (marks[mName] === undefined) {
        if (evs.length) {
          targets[mId] = buildTimeline([...evs, { at: endAt, o: 0, s: 0.3, ease: 'in', dur: 180 }]);
        }
        continue;
      }
      const pos = { ...stripFrontCenter(marks[mName], 0, frontY) };
      targets[mId] = evs.length
        ? buildTimeline([...evs, { at: endAt, ...pos, ease: 'inOut', dur: 300 }])
        : isVisible(mId)
          ? { ...pos, ease: 'inOut', dur: 400, delay: Math.max(0, endAt - 300) }
          : { ...pos, ...TAG_SLIDE, delay: endAt };
    }

    if (say) sayEvents.push({ at: endAt + 100, ...cellTopCenter(cellPos(say.over, 0, frontY), 12), text: say.text });
    if (sayEvents.length) {
      const seq = [];
      sayEvents.forEach((ev, idx) => {
        if (idx || isVisible('say')) {
          seq.push({ at: Math.max(0, ev.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
        }
        seq.push({ ...ev, ...TAG_SLIDE });
      });
      if (!say) seq.push({ at: endAt + 500, o: 0, s: 0.3, ease: 'in', dur: 180 });
      targets.say = buildTimeline(seq);
    }

    prevSlots = nextSlots;
    prevKey = key;
    stage.set(targets, { animate });
  }

  return {
    show,
    destroy: stage.destroy,
  };
}

const BS_FLOOR = -30;
const BS_SHELF = { x: -27.5, y: -55, w: 495, d: 137.5, r: 14 };
const BS_BLOCK = { w: 38, d: 38, h: 38 };
const BS_STEP = 50;
const BS_OUT_Y = -44;
const BS_MID_Z = 16;
const BS_OVER_Z = 34;
const BS_CLAIM_DELAY = 520;
const BS_WINDOW = { y: 48, d: 18 };
const BS_TRAY = { x: -137.5, y: 0, side: 82.5, h: 22, r: 8 };
const BS_TRAY_TOP = BS_FLOOR + BS_TRAY.h;
const BS_VIEW = [0, 0, 700, 376];
const BS_ORIGIN = [213, 76];
const BS_ARC_OUT = { ease: 'inOut', dur: 520, arc: 22, land: 0.07 };
const bsCellX = (i) => 1 + i * BS_STEP;

function drawBsWindow({ x0, x1 }, el, { iso }) {
  const d = pointsToPath([
    iso.project(x0, BS_WINDOW.y, 0),
    iso.project(x1, BS_WINDOW.y, 0),
    iso.project(x1, BS_WINDOW.y + BS_WINDOW.d, 0),
    iso.project(x0, BS_WINDOW.y + BS_WINDOW.d, 0),
  ]);
  for (const child of el.children) child.setAttribute('d', d);
}

export function createBinarySearchScene(container, { values, target }) {
  const stage = createStage(container, {
    view: BS_VIEW,
    origin: BS_ORIGIN,
    floor: BS_FLOOR,
    defs: SCENE_DEFS,
    label: `Isometric diagram of binary search: a shelf of ${values.length} sorted blocks and the value being looked for`,
  });

  const lastIdx = values.length - 1;
  const blockPivot = centerPivot(BS_BLOCK);
  const indexMarkup = values
    .map((_, i) => {
      const pt = defaultIso.project(bsCellX(i) - BS_SHELF.x + BS_BLOCK.w / 2, BS_SHELF.d, 15);
      return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${i}</text>`;
    })
    .join('');

  const topPlate = defaultIso.plate({
    x: bsCellX(0) - BS_SHELF.x - 5,
    y: BS_WINDOW.y - BS_SHELF.y,
    z: 30,
    w: bsCellX(lastIdx) + BS_BLOCK.w - bsCellX(0) + 10,
    d: BS_WINDOW.d,
    r: 3,
  });

  stage.add('shelf', {
    depth: 0,
    pivot: centerPivot({ w: BS_SHELF.w, d: BS_SHELF.d }),
    markup: slabMarkup({
      w: BS_SHELF.w,
      d: BS_SHELF.d,
      h: 30,
      r: BS_SHELF.r,
      top: `<path class="f-blush-soft" d="${topPlate.d}"/>`,
      face: indexMarkup,
    }),
    update: ({ low, high }, el) => {
      el.querySelectorAll('.t-index').forEach((node, idx) =>
        node.classList.toggle('is-dim', idx < low || idx > high),
      );
    },
  });

  stage.add('tray', {
    depth: -1,
    pivot: centerPivot({ w: BS_TRAY.side, d: BS_TRAY.side }),
    markup: slabMarkup({
      w: BS_TRAY.side,
      d: BS_TRAY.side,
      h: BS_TRAY.h,
      r: BS_TRAY.r,
      label: 'TARGET',
      text: 't-tray',
    }),
  });

  stage.add('window', {
    className: 'window',
    depth: 2,
    props: { x0: bsCellX(0), x1: bsCellX(lastIdx) + BS_BLOCK.w },
    draw: drawBsWindow,
    markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>',
  });

  values.forEach((val, idx) => {
    stage.add(`b${idx}`, {
      className: 'block',
      depth: 10 + idx,
      pivot: blockPivot,
      markup: blockMarkup({ ...BS_BLOCK, label: val, text: 't-value t-value--s' }),
    });
  });

  stage.add('target', {
    className: 'block',
    depth: 40,
    pivot: blockPivot,
    markup: blockMarkup({ ...BS_BLOCK, label: target, text: 't-value t-value--s' }),
  });

  stage.add('low', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['low'], dx: -44, dy: 16, w: 40 }),
  });
  stage.add('high', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['high'], dx: 4, dy: 16, w: 44 }),
  });
  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    rides: 'target',
    markup: tagMarkup({ lines: [''], dx: -37, dy: -52, w: 74 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const makeSpot = (idx, extra) => ({
    x: bsCellX(idx),
    y: 0,
    z: 0,
    w: BS_BLOCK.w,
    d: BS_BLOCK.d,
    depth: 3,
    ...extra,
  });

  function show(state, { animate = true, intro = false } = {}) {
    const {
      low,
      high,
      mid = null,
      over = null,
      say = '',
      out = [],
      found = null,
      claimed = false,
    } = state;

    const hasBounds = low !== undefined;
    const fxMap = {};
    const addFx = (id, fx) => (fxMap[id] ??= []).push(fx);
    const spots = [];

    const targets = {
      shelf: {
        x: BS_SHELF.x,
        y: BS_SHELF.y,
        z: BS_FLOOR,
        g: BS_FLOOR,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
        data: hasBounds ? { low, high } : { low: 0, high: lastIdx },
      },
      tray: {
        x: BS_TRAY.x,
        y: BS_TRAY.y,
        z: BS_FLOOR,
        g: BS_FLOOR,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: intro ? 220 : 0,
        land: 0.06,
      },
    };

    const blocksStart = intro ? 640 : 0;
    const afterBlocks = intro ? blocksStart + lastIdx * 60 + DROP_PRESET.dur : 0;
    const targetItem = stage.get('target');
    const trayPos = {
      x: BS_TRAY.x + (BS_TRAY.side - BS_BLOCK.w) / 2,
      y: BS_TRAY.y + (BS_TRAY.side - BS_BLOCK.d) / 2,
      z: BS_TRAY_TOP,
      g: BS_TRAY_TOP,
    };
    const targetOnShelf = isVisible('target') && targetItem.props.x > bsCellX(0) - 20;
    let arriveAt = 0;
    let saySpec = null;

    if (claimed) {
      const landed = { x: bsCellX(found), y: 0, z: BS_BLOCK.h, g: BS_BLOCK.h, cls: 'is-lifted is-found' };
      const hover = { x: bsCellX(found), y: 0, z: BS_BLOCK.h + BS_MID_Z, g: BS_BLOCK.h, cls: 'is-lifted' };
      const alreadyOver = targetOnShelf && Math.abs(targetItem.props.x - bsCellX(found)) < 1;

      if (alreadyOver && Math.abs(targetItem.props.z - BS_BLOCK.h) < 1) {
        targets.target = landed;
        if (say) saySpec = { z: BS_BLOCK.h * 2 };
      } else if (targetOnShelf) {
        const slideDur = alreadyOver ? 0 : 620;
        arriveAt = 60 + slideDur;
        const dropAt = arriveAt + BS_CLAIM_DELAY;
        targets.target = [
          { ...hover, ease: 'inOut', dur: slideDur, delay: 60 },
          { ...landed, cls: 'is-lifted', ease: 'drop', dur: 300, delay: BS_CLAIM_DELAY, land: 0.14 },
          { cls: landed.cls },
        ];
        addFx(`b${found}`, { type: 'squash', at: dropAt + 300, amp: 0.1 });
        spots.push(makeSpot(found, { at: dropAt + 280, tone: 'is-hit' }), makeSpot(found, { at: dropAt + 560, tone: 'is-hit' }));
        if (say) {
          saySpec = [
            { z: BS_BLOCK.h * 2 + BS_MID_Z, delay: arriveAt + 60 },
            { z: BS_BLOCK.h * 2, ease: 'drop', dur: 300, delay: 460 - POP_PRESET.dur },
          ];
        }
      } else if (isVisible('target')) {
        targets.target = [
          { ...hover, ...TAG_SLIDE, delay: 200 },
          { ...landed, ease: 'drop', dur: 300, delay: 160, land: 0.14 },
        ];
        if (say) saySpec = { z: BS_BLOCK.h * 2, delay: 200 + TAG_SLIDE.dur + 160 + 300 };
      } else {
        targets.target = { ...landed, enter: { z: 150 }, ...DROP_PRESET, delay: afterBlocks + 120 };
        if (say) saySpec = { z: BS_BLOCK.h * 2, delay: afterBlocks + 120 + DROP_PRESET.dur };
      }
    } else if (mid !== null) {
      const hover = { x: bsCellX(mid), y: 0, z: BS_BLOCK.h + BS_MID_Z, g: BS_BLOCK.h, cls: 'is-lifted', bob: 3 };
      if (targetOnShelf) {
        arriveAt = 740;
        targets.target = { ...hover, ease: 'inOut', dur: 680, delay: 60 };
      } else if (isVisible('target')) {
        arriveAt = 300 + TAG_SLIDE.dur;
        targets.target = { ...hover, ...TAG_SLIDE, delay: 300 };
      } else {
        arriveAt = afterBlocks + DROP_PRESET.dur + 260 + TAG_SLIDE.dur;
        targets.target = [
          { ...trayPos, enter: { z: 140 }, ...DROP_PRESET, delay: afterBlocks },
          { ...hover, ...TAG_SLIDE, delay: 260 },
        ];
      }
      if (say) saySpec = { z: BS_BLOCK.h * 2 + BS_MID_Z, delay: arriveAt + 90 };
    } else if (over !== null) {
      const hover = { x: bsCellX(over), y: 0, z: BS_BLOCK.h + BS_OVER_Z, g: 0, cls: 'is-lifted', bob: 3 };
      targets.target = targetOnShelf
        ? { ...hover, ease: 'inOut', dur: 460 }
        : { ...hover, ...TAG_SLIDE, delay: isVisible('target') ? 200 : afterBlocks, enter: { z: 120 } };
    } else {
      targets.target = isVisible('target')
        ? { ...trayPos, ...TAG_SLIDE }
        : { ...trayPos, enter: { z: 140 }, ...DROP_PRESET, delay: afterBlocks + 140 };
    }

    values.forEach((_, idx) => {
      const id = `b${idx}`;
      const cur = stage.get(id);
      const isOut = out.includes(idx);
      const yPos = isOut ? BS_OUT_Y : 0;
      const base = {
        x: bsCellX(idx),
        y: yPos,
        z: 0,
        g: 0,
        depth: 10 + idx - (isOut ? 0.88 : 0),
        cls: joinClasses(isOut && 'is-out', idx === found ? 'is-found' : idx === mid && 'is-active'),
      };
      if (!isVisible(id)) {
        targets[id] = { ...base, enter: { z: 140 }, ...DROP_PRESET, delay: blocksStart + idx * 60 };
      } else if (Math.abs(cur.props.y - yPos) > 1) {
        const order = isOut && hasBounds ? (idx < low ? low - 1 - idx : idx - high - 1) : idx;
        targets[id] = {
          ...base,
          ...BS_ARC_OUT,
          arc: isOut ? BS_ARC_OUT.arc : 10,
          delay: (isOut ? 200 : 0) + order * 70,
        };
      } else if (idx === mid || idx === found) {
        targets[id] = { ...base, dur: 300, delay: Math.max(0, arriveAt - 140) };
      } else {
        targets[id] = { ...base, dur: 300 };
      }
    });

    if (mid !== null && !claimed) {
      spots.push(makeSpot(mid, { at: arriveAt - 40 }));
      if (found === null) addFx(`b${mid}`, { type: 'shake', at: arriveAt + 260, amp: 3.2, dur: 520 });
    }

    if (hasBounds) {
      const x0 = bsCellX(low) - 4;
      const x1 = bsCellX(high) + BS_BLOCK.w + 4;
      const edgeY = BS_SHELF.y + BS_SHELF.d;
      const winNew = !isVisible('window');
      const winDelay = winNew ? afterBlocks + (intro ? 160 : 0) : 160;
      targets.window = {
        x0,
        x1,
        from: { x1: x0 + 8 },
        ease: winNew ? 'out' : 'inOut',
        dur: 660,
        delay: winDelay,
      };
      const slide = { ease: 'inOut', dur: 660, delay: winDelay };
      targets.low = {
        x: bsCellX(low) + 6,
        y: edgeY,
        z: BS_FLOOR,
        ...(isVisible('low') ? slide : { ...POP_PRESET, delay: winDelay }),
      };
      targets.high = {
        x: bsCellX(high) + BS_BLOCK.w - 6,
        y: edgeY,
        z: BS_FLOOR,
        ...(isVisible('high') ? slide : { ...POP_PRESET, delay: winDelay + 520 }),
      };
    }

    if (saySpec) {
      const anchor = claimed ? found : mid;
      const [first, ...rest] = [].concat(saySpec);
      targets.say = [{ x: bsCellX(anchor) + BS_BLOCK.w / 2, y: BS_BLOCK.d / 2, text: say, ...POP_PRESET, ...first }, ...rest];
    }

    for (const [id, fxList] of Object.entries(fxMap)) {
      if (targets[id] && !Array.isArray(targets[id])) {
        targets[id] = { ...targets[id], fx: fxList };
      }
    }

    stage.set(targets, { animate });
    if (animate) spots.forEach(stage.spot);
  }

  return {
    show,
    destroy: stage.destroy,
  };
}

const GRID_FLOOR = -30;
const GRID_CELL = { w: 44, d: 44, h: 26 };
const GRID_STEP_X = 55;
const GRID_STEP_Y = 82.5;
const GRID_PAD = 22;
const GRID_INSET = (GRID_STEP_X - GRID_CELL.w) / 2;
const GRID_DROP = { ease: 'drop', dur: 440, land: 0.12 };
const GRID_POP = { from: { s: 0.3 }, ease: 'back', dur: 320 };

export function createGridScene(container, { rows, cols, across, down }) {
  const tableW = 44 + cols * GRID_STEP_X;
  const tableD = 44 + (rows - 1) * GRID_STEP_Y + GRID_STEP_X;
  const stage = createStage(container, {
    view: [
      0,
      0,
      Math.round((tableW + tableD) * 0.9063 + 250),
      Math.round((tableW + tableD) * 0.4226 + 220),
    ],
    origin: [Math.round(tableD * 0.9063 + 170), 140],
    floor: GRID_FLOOR,
    defs: SCENE_DEFS,
    label:
      rows > 1
        ? `Isometric diagram of a table with ${rows} rows and ${cols} columns, being filled in cell by cell`
        : `Isometric diagram of a table with one row and ${cols} columns, being filled in cell by cell`,
  });

  const cellPivot = centerPivot(GRID_CELL);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ key: `${r},${c}`, row: r, col: c });
  }

  const cellPos = ({ row, col }) => ({
    x: GRID_PAD + col * GRID_STEP_X + GRID_INSET,
    y: GRID_PAD + row * GRID_STEP_Y + GRID_INSET,
    z: 0,
    g: 0,
    depth: 20 + row * cols + col,
  });

  const plateMarkup = cells
    .map((cell) => {
      const p = cellPos(cell);
      return `<path class="cell" d="${defaultIso.plate({
        x: p.x - 3,
        y: p.y - 3,
        z: 30,
        w: GRID_CELL.w + 6,
        d: GRID_CELL.d + 6,
        r: 6,
      }).d}"/>`;
    })
    .join('');

  const faceMarkup = across
    .map(
      (label, col) =>
        `<text class="t-face t-index" transform="${defaultIso.onFace.left(
          defaultIso.project(GRID_PAD + (col + 0.5) * GRID_STEP_X, tableD, 15),
        )}">${label}</text>`,
    )
    .join('');

  stage.add('table', {
    depth: 0,
    pivot: centerPivot({ w: tableW, d: tableD }),
    markup: slabMarkup({ w: tableW, d: tableD, h: 30, r: 14, top: plateMarkup, face: faceMarkup }),
  });

  down.forEach((label, row) => {
    const w = Math.max(30, label.length * 7.2 + 20);
    stage.add(`row-${row}`, {
      className: 'tag tag--quiet',
      depth: 880,
      markup: tagMarkup({ lines: [label], dx: -w - 22, dy: -13.5, w }),
    });
  });

  for (const { key } of cells) {
    stage.add(key, {
      className: 'block',
      depth: 20,
      pivot: cellPivot,
      markup: blockMarkup({ ...GRID_CELL, label: '', text: 't-value t-value--s' }),
      setText: setTagText,
    });
  }

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -70, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;

  function show(state, { animate = true, intro = false } = {}) {
    const { values = {}, lit = [], found = [], dim = [], say = null } = state;
    const baseDelay = intro ? 700 : 0;
    const targets = {
      table: {
        x: 0,
        y: 0,
        z: GRID_FLOOR,
        g: GRID_FLOOR,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
      },
    };

    down.forEach((_, row) => {
      targets[`row-${row}`] = {
        x: 0,
        y: GRID_PAD + row * GRID_STEP_Y + GRID_STEP_X / 2,
        z: 0,
        ...GRID_POP,
        delay: baseDelay + row * 90,
      };
    });

    const newlyAdded = cells.filter(({ key }) => values[key] !== undefined && !isVisible(key));
    const stepDelay = intro || newlyAdded.length > 6 ? 70 : 260;
    let maxEnd = baseDelay;

    for (const cell of cells) {
      const { key } = cell;
      const cur = stage.get(key);
      if (values[key] === undefined) {
        if (isVisible(key)) {
          targets[key] = { z: cur.props.z + 50, o: 0, ease: 'in', dur: 300, cls: cur.cls };
        }
        continue;
      }
      const cls = found.includes(key)
        ? 'is-found'
        : lit.includes(key)
          ? 'is-active'
          : dim.includes(key)
            ? 'is-out'
            : '';
      const next = { ...cellPos(cell), text: String(values[key]), cls };
      if (isVisible(key)) {
        targets[key] = { ...next, dur: 300 };
        continue;
      }
      const delay = baseDelay + 160 + newlyAdded.indexOf(cell) * stepDelay;
      targets[key] = { ...next, enter: { z: 110 }, ...GRID_DROP, delay };
      maxEnd = Math.max(maxEnd, delay + GRID_DROP.dur);
    }

    if (say) {
      const [r, c] = say.at.split(',').map(Number);
      const pos = cellPos({ row: r, col: c });
      const nextSay = {
        x: pos.x + GRID_CELL.w / 2,
        y: pos.y + GRID_CELL.d / 2,
        z: GRID_CELL.h,
        text: say.text,
        ...GRID_POP,
        delay: maxEnd + 100,
      };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...nextSay, delay: Math.max(0, nextSay.delay - 140) }]
        : nextSay;
    }

    stage.set(targets, { animate });
  }

  return {
    show,
    destroy: stage.destroy,
  };
}

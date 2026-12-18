import { SCENE_DEFS, defaultIso, pointsToPath } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_INSET,
  BLOCK_PIVOT,
  BLOCK_SIZE,
  CELL_STEP,
  DROP_PRESET,
  POP_PRESET,
  STRIP_DEPTH,
  STRIP_PAD_X,
  STRIP_PAD_Y,
  arrayStrip,
  blockMarkup,
  cellPos,
  cellTopCenter,
  centerPivot,
  setTagText,
  slabMarkup,
  stripFrontCenter,
  stripWidth,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';

export const WINDOW_BAND = {
  markup: '<path class="f-blush"/><path fill="url(#sc-hatch-band-bold)"/><path class="window__rim"/>',
  draw({ x0, x1, y0 = 0 }, el, { iso }) {
    const y = y0 + STRIP_PAD_Y + CELL_STEP + 8;
    const d = pointsToPath([
      iso.project(x0, y, 0),
      iso.project(x1, y, 0),
      iso.project(x1, y + 16, 0),
      iso.project(x0, y + 16, 0),
    ]);
    for (const child of el.children) child.setAttribute('d', d);
  },
  span: (start, end, xOffset = 0) => ({
    x0: xOffset + STRIP_PAD_X + start * CELL_STEP + 3,
    x1: xOffset + STRIP_PAD_X + (end + 1) * CELL_STEP - 3,
  }),
};

const LIFT_Z = BLOCK_SIZE.h + 26;
const SWAP_ARC_Z = [BLOCK_SIZE.h + 18, BLOCK_SIZE.h * 2 + 32];
const SWAP_DUR = 760;
const HOP_DUR = 680;
const joinClasses = (...list) => list.filter(Boolean).join(' ');

function sequenceKeyframes(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

export function createRowScene(container, { values, cells, face, behind = null, markers = [] }) {
  const keys = Object.keys(values);
  const stripW = stripWidth(Math.max(cells, behind?.cells ?? 0));
  const backRows = behind?.rows ?? 1;
  const backD = behind ? STRIP_PAD_Y * 2 + backRows * CELL_STEP : 0;
  const frontY = behind ? backD + 55 : 0;
  const totalD = stripW + frontY + STRIP_DEPTH;
  const origin = [Math.round((frontY + STRIP_DEPTH) * 0.9063 + 55), behind ? 150 : 210];

  const stage = createStage(container, {
    view: [0, 0, Math.round(totalD * 0.9063 + 110), Math.round(origin[1] + totalD * 0.4226 + 120)],
    origin,
    floor: -30,
    defs: SCENE_DEFS,
    room: { above: 150 },
    label: behind
      ? `Isometric diagram of a row of ${cells} values, with a second row behind it`
      : `Isometric diagram of a row of ${cells} values`,
  });

  const frontStrip = arrayStrip({ cells, face: face && ((i) => String(face(i))) });
  if (behind) {
    const backFace = behind.face ? (i) => String(behind.face(i)) : (i) => i;
    const faceRowY = STRIP_PAD_Y + (backRows - 1) * CELL_STEP;
    const backCells = Array.from(
      { length: behind.cells },
      (_, i) =>
        `<path class="cell" d="${defaultIso.plate({ x: STRIP_PAD_X + i * CELL_STEP + 3, y: faceRowY + 3, z: 30, w: CELL_STEP - 6, d: CELL_STEP - 6, r: 6 }).d}"/>`
    ).join('');
    const backLabels = Array.from({ length: behind.cells }, (_, i) => {
      const pt = defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, backD, 15);
      return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${backFace(i)}</text>`;
    }).join('');
    const backW = stripWidth(behind.cells);
    stage.add('behind', {
      depth: 0,
      pivot: centerPivot({ w: backW, d: backD }),
      markup: slabMarkup({ w: backW, d: backD, h: 30, r: 14, top: backCells, face: backLabels }),
    });
  }

  stage.add('front', { depth: 1, pivot: frontStrip.pivot, markup: frontStrip.markup });

  for (let b = 0; b < 3; b++) {
    stage.add(`band-${b}`, {
      className: 'window',
      depth: 2,
      props: { x0: 0, x1: 0, y0: frontY },
      draw: WINDOW_BAND.draw,
      markup: WINDOW_BAND.markup,
    });
  }

  for (const k of keys) {
    const label = String(values[k]);
    stage.add(k, {
      className: 'block',
      depth: 60,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(label, label.length > 2 ? 't-value t-value--s' : 't-value t-value--m'),
    });
  }

  markers.forEach((m, idx) => {
    const w = m.length * 7.4 + 22;
    stage.add(`mark-${m}`, {
      className: 'tag',
      depth: 900 + idx,
      markup: tagMarkup({ lines: [m], dx: -w / 2, dy: 16 + idx * 30, w }),
    });
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -76, dy: -64, w: 152 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const slotPos = {
    main: ({ i }) => ({ ...cellPos(i, 0, frontY), depth: 60 + i }),
    back: ({ k, level }) => ({
      x: STRIP_PAD_X + k * CELL_STEP + BLOCK_INSET,
      y: STRIP_PAD_Y + (backRows - 1 - level) * CELL_STEP + BLOCK_INSET,
      z: 0,
      g: 0,
      depth: 20 + (backRows - 1 - level) * 15 + k,
    }),
    held: ({ i }) => ({ ...cellPos(i, 0, frontY), z: LIFT_Z, depth: 95 }),
  };
  const placeOf = (slot) => slotPos[slot.kind](slot);
  const slotKey = (slot) => `${slot.kind}:${slot.i ?? slot.k}:${slot.level ?? 0}`;

  let prevKey = null;
  let prevLayout = new Map();

  function buildTargets(state, isIntro) {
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

    const baseDelay = isIntro ? 700 : 0;
    const stripDrop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
    const targets = { front: { x: 0, y: frontY, ...stripDrop, delay: behind && isIntro ? 160 : 0 } };
    if (behind) targets.behind = { x: 0, y: 0, ...stripDrop };

    const layout = new Map();
    row.forEach((id, i) => id && layout.set(id, { kind: 'main', i }));
    piles.forEach((pile, k) => pile.forEach((id, level) => layout.set(id, { kind: 'back', k, level })));
    if (held) layout.set(held.id, { kind: 'held', i: held.over });

    const classFor = (id) =>
      joinClasses(
        layout.get(id)?.kind === 'held' && 'is-lifted',
        found.includes(id) && 'is-found',
        lit.includes(id) && 'is-active',
        dim.includes(id) && 'is-out'
      );

    const endProps = (id) => ({
      ...placeOf(layout.get(id)),
      cls: classFor(id),
      bob: layout.get(id).kind === 'held' ? 3 : 0,
    });

    const sayFrames = [];
    const markTracks = {};
    let endAt = baseDelay;

    if (script !== null && after !== null && after === prevKey && [...layout.keys()].every(isVisible)) {
      const simPos = new Map([...prevLayout].filter(([id]) => isVisible(id)).map(([id, slot]) => [id, placeOf(slot)]));
      const seqs = new Map();
      const fxMap = new Map();
      const pushFrame = (id, kf) => seqs.set(id, [...(seqs.get(id) ?? []), kf]);
      let clock = 160;

      const runAction = (act) => {
        if (act.swap) {
          const [a, b] = act.swap;
          const [pa, pb] = [simPos.get(a), simPos.get(b)];
          [
            [a, pa, pb, 0],
            [b, pb, pa, 1],
          ].forEach(([id, from, to, lane]) => {
            pushFrame(id, {
              at: clock,
              x: to.x,
              y: to.y,
              z: to.z,
              g: 0,
              path: [
                [from.x, from.y, SWAP_ARC_Z[lane]],
                [to.x, to.y, SWAP_ARC_Z[lane]],
              ],
              ease: 'inOut',
              dur: SWAP_DUR,
              land: 0.1,
              depth: 96 + lane,
              cls: 'is-lifted',
            });
            pushFrame(id, { at: clock + SWAP_DUR, depth: to.depth, cls: '', dur: 1 });
          });
          simPos.set(a, pb).set(b, pa);
          return 900;
        }
        if (act.hop) {
          const from = simPos.get(act.hop);
          const to = placeOf(layout.get(act.hop));
          pushFrame(act.hop, {
            at: clock,
            x: to.x,
            y: to.y,
            z: to.z,
            g: 0,
            path: [
              [from.x, from.y, Math.max(from.z, LIFT_Z)],
              [to.x, to.y, LIFT_Z],
            ],
            ease: 'inOut',
            dur: HOP_DUR,
            land: 0.1,
            depth: 95,
            cls: 'is-lifted',
          });
          pushFrame(act.hop, { at: clock + HOP_DUR, depth: to.depth, cls: '', dur: 1 });
          simPos.set(act.hop, to);
          return 760;
        }
        if (act.shift) {
          const to = act.to === undefined ? placeOf(layout.get(act.shift)) : slotPos.main({ i: act.to });
          pushFrame(act.shift, { at: clock, ...to, ease: 'inOut', dur: 300 });
          simPos.set(act.shift, to);
          return 340;
        }
        if (act.lift) {
          const lifted = { ...simPos.get(act.lift), z: LIFT_Z, depth: 95 };
          pushFrame(act.lift, { at: clock, ...lifted, cls: 'is-lifted', ease: 'out', dur: 300 });
          simPos.set(act.lift, lifted);
          return 340;
        }
        for (const id of act.look ?? []) {
          fxMap.set(id, [...(fxMap.get(id) ?? []), { type: 'hop', at: clock, amp: 7, dur: 260 }]);
        }
        if (act.note) {
          sayFrames.push({ at: clock, ...cellTopCenter(simPos.get(act.look[0]), 12), text: act.note });
        }
        for (const [m, idx] of Object.entries(act.mark ?? {})) {
          (markTracks[m] ??= []).push({ at: clock, i: idx });
        }
        return 480;
      };

      for (const act of script) clock += Array.isArray(act) ? Math.max(...act.map(runAction)) : runAction(act);
      endAt = clock;

      for (const k of keys) {
        if (!layout.has(k)) continue;
        const frames = seqs.get(k);
        if (!frames) {
          targets[k] = { ...endProps(k), dur: 300, fx: fxMap.get(k) };
          continue;
        }
        const last = frames[frames.length - 1];
        frames.push({ at: Math.max(endAt - 1, last.at + last.dur), ...endProps(k), dur: 1 });
        const sequenced = sequenceKeyframes(frames);
        sequenced[0] = { ...sequenced[0], fx: fxMap.get(k) };
        targets[k] = sequenced;
      }
    } else {
      let dealIdx = 0;
      for (const k of keys) {
        if (!layout.has(k)) continue;
        if (isVisible(k) && prevLayout.has(k) && slotKey(prevLayout.get(k)) === slotKey(layout.get(k))) {
          targets[k] = { ...endProps(k), dur: 300 };
          continue;
        }
        const delay = baseDelay + 140 + dealIdx++ * (isIntro ? 90 : 70) + (isVisible(k) ? 220 : 0);
        const dropIn = { ...endProps(k), enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[k] = isVisible(k)
          ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(k).cls }, { ...dropIn, delay: Math.max(0, delay - 220) }]
          : dropIn;
        endAt = Math.max(endAt, delay + DROP_PRESET.dur);
      }
    }

    for (const k of keys) {
      if (layout.has(k) || !isVisible(k)) continue;
      const actor = stage.get(k);
      targets[k] = { z: actor.props.z + 70, o: 0, ease: 'in', dur: 360, cls: actor.cls };
    }

    bands.forEach(([start, end], idx) => {
      const span = { ...WINDOW_BAND.span(start, end), y0: frontY };
      targets[`band-${idx}`] = isVisible(`band-${idx}`)
        ? { ...span, ease: 'inOut', dur: 520, delay: Math.max(0, endAt - 400) }
        : { ...span, from: { x1: span.x0 + 8 }, ease: 'out', dur: 560, delay: endAt };
    });

    for (const m of markers) {
      const markId = `mark-${m}`;
      const track = (markTracks[m] ?? []).map(({ at, i }) => ({
        at,
        ...stripFrontCenter(i, 0, frontY),
        ...(isVisible(markId) || at > (markTracks[m][0]?.at ?? 0) ? { ease: 'inOut', dur: 300 } : POP_PRESET),
      }));
      if (marks[m] === undefined) {
        if (track.length) {
          targets[markId] = sequenceKeyframes([...track, { at: endAt, o: 0, s: 0.3, ease: 'in', dur: 180 }]);
        }
        continue;
      }
      const finalMark = { ...stripFrontCenter(marks[m], 0, frontY) };
      targets[markId] = track.length
        ? sequenceKeyframes([...track, { at: endAt, ...finalMark, ease: 'inOut', dur: 300 }])
        : isVisible(markId)
          ? { ...finalMark, ease: 'inOut', dur: 400, delay: Math.max(0, endAt - 300) }
          : { ...finalMark, ...POP_PRESET, delay: endAt };
    }

    if (say) sayFrames.push({ at: endAt + 100, ...cellTopCenter(cellPos(say.over, 0, frontY), 12), text: say.text });
    if (sayFrames.length) {
      const saySeq = [];
      sayFrames.forEach((f, idx) => {
        if (idx || isVisible('say')) {
          saySeq.push({ at: Math.max(0, f.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
        }
        saySeq.push({ ...f, ...POP_PRESET });
      });
      if (!say) saySeq.push({ at: endAt + 500, o: 0, s: 0.3, ease: 'in', dur: 180 });
      targets.say = sequenceKeyframes(saySeq);
    }

    prevLayout = layout;
    prevKey = key;
    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const TABLE_FLOOR = -30;
const TABLE_BLOCK = { w: 44, d: 44, h: 26 };
const TABLE_COL_STEP = 55;
const TABLE_ROW_STEP = 82.5;
const TABLE_PAD = 22;
const TABLE_INSET = (TABLE_COL_STEP - TABLE_BLOCK.w) / 2;
const TABLE_DROP = { ease: 'drop', dur: 440, land: 0.12 };
const TABLE_POP = { from: { s: 0.3 }, ease: 'back', dur: 320 };

export function createTableScene(container, { rows, cols, across, down }) {
  const tableW = 44 + cols * TABLE_COL_STEP;
  const tableD = 44 + (rows - 1) * TABLE_ROW_STEP + TABLE_COL_STEP;

  const stage = createStage(container, {
    view: [0, 0, Math.round((tableW + tableD) * 0.9063 + 250), Math.round((tableW + tableD) * 0.4226 + 220)],
    origin: [Math.round(tableD * 0.9063 + 170), 140],
    floor: TABLE_FLOOR,
    defs: SCENE_DEFS,
    label:
      rows > 1
        ? `Isometric diagram of a table with ${rows} rows and ${cols} columns, being filled in cell by cell`
        : `Isometric diagram of a table with one row and ${cols} columns, being filled in cell by cell`,
  });

  const blockPivot = centerPivot(TABLE_BLOCK);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push({ key: `${r},${c}`, row: r, col: c });
  }

  const cellPlace = ({ row, col }) => ({
    x: TABLE_PAD + col * TABLE_COL_STEP + TABLE_INSET,
    y: TABLE_PAD + row * TABLE_ROW_STEP + TABLE_INSET,
    z: 0,
    g: 0,
    depth: 20 + row * cols + col,
  });

  const topCells = cells
    .map(
      (c) =>
        `<path class="cell" d="${defaultIso.plate({ x: cellPlace(c).x - 3, y: cellPlace(c).y - 3, z: 30, w: TABLE_BLOCK.w + 6, d: TABLE_BLOCK.d + 6, r: 6 }).d}"/>`
    )
    .join('');

  const colLabels = across
    .map((lbl, c) => {
      const pt = defaultIso.project(TABLE_PAD + (c + 0.5) * TABLE_COL_STEP, tableD, 15);
      return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${lbl}</text>`;
    })
    .join('');

  stage.add('table', {
    depth: 0,
    pivot: centerPivot({ w: tableW, d: tableD }),
    markup: slabMarkup({ w: tableW, d: tableD, h: 30, r: 14, top: topCells, face: colLabels }),
  });

  down.forEach((lbl, r) => {
    const w = Math.max(30, lbl.length * 7.2 + 20);
    stage.add(`row-${r}`, {
      className: 'tag tag--quiet',
      depth: 880,
      markup: tagMarkup({ lines: [lbl], dx: -w - 22, dy: -13.5, w }),
    });
  });

  for (const { key } of cells) {
    stage.add(key, {
      className: 'block',
      depth: 20,
      pivot: blockPivot,
      markup: blockMarkup({ ...TABLE_BLOCK, label: '', text: 't-value t-value--s' }),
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

  function buildTargets({ values = {}, lit = [], found = [], dim = [], say = null }, isIntro) {
    const baseDelay = isIntro ? 700 : 0;
    const targets = {
      table: {
        x: 0,
        y: 0,
        z: TABLE_FLOOR,
        g: TABLE_FLOOR,
        enter: { z: 150 },
        ease: 'drop',
        dur: 600,
        land: 0.04,
      },
    };

    down.forEach((_, r) => {
      targets[`row-${r}`] = {
        x: 0,
        y: TABLE_PAD + r * TABLE_ROW_STEP + TABLE_COL_STEP / 2,
        z: 0,
        ...TABLE_POP,
        delay: baseDelay + r * 90,
      };
    });

    const entering = cells.filter(({ key }) => values[key] !== undefined && !isVisible(key));
    const stepGap = isIntro || entering.length > 6 ? 70 : 260;
    let lastEnd = baseDelay;

    for (const c of cells) {
      const { key } = c;
      const actor = stage.get(key);
      if (values[key] === undefined) {
        if (isVisible(key)) {
          targets[key] = { z: actor.props.z + 50, o: 0, ease: 'in', dur: 300, cls: actor.cls };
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
      const dest = { ...cellPlace(c), text: String(values[key]), cls };
      if (isVisible(key)) {
        targets[key] = { ...dest, dur: 300 };
        continue;
      }
      const delay = baseDelay + 160 + entering.indexOf(c) * stepGap;
      targets[key] = { ...dest, enter: { z: 110 }, ...TABLE_DROP, delay };
      lastEnd = Math.max(lastEnd, delay + TABLE_DROP.dur);
    }

    if (say) {
      const [r, c] = say.at.split(',').map(Number);
      const pos = cellPlace({ row: r, col: c });
      const sayTarget = {
        x: pos.x + TABLE_BLOCK.w / 2,
        y: pos.y + TABLE_BLOCK.d / 2,
        z: TABLE_BLOCK.h,
        text: say.text,
        ...TABLE_POP,
        delay: lastEnd + 100,
      };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...sayTarget, delay: Math.max(0, sayTarget.delay - 140) }]
        : sayTarget;
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

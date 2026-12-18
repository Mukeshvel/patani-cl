import { SCENE_DEFS, defaultIso, pointsToPath } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_INSET,
  BLOCK_PIVOT,
  BLOCK_SIZE,
  CELL_STEP,
  DROP_PRESET,
  POINTER_ARROW,
  POP_PRESET,
  STRIP_DEPTH,
  STRIP_PAD_X,
  STRIP_PAD_Y,
  arrayStrip,
  cellPos,
  cellTopCenter,
  centerPivot,
  setStripIndexClasses,
  setTagText,
  slabMarkup,
  stripFrontCenter,
  stripWidth,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';

const TRAY = { side: 96, h: 22, r: 9 };
const TRAY_TOP_Z = -30 + TRAY.h;
const OVER_Z = BLOCK_SIZE.h + 26;
const HOP_ANIM = { ease: 'inOut', dur: 760, arc: 40 };
const LAND_ANIM = { ease: 'drop', dur: 300, land: 0.13 };
const FEED_HOLD_MS = 1100;
const LOOK_STEP_MS = 380;

const joinClasses = (...list) => list.filter(Boolean).join(' ');

function sequenceKeyframes(frames) {
  let cursor = 0;
  return frames.map(({ at, ...rest }) => {
    const delay = Math.max(0, at - cursor);
    cursor = Math.max(at, cursor) + rest.dur;
    return { ...rest, delay };
  });
}

function setSumTagText(text, el) {
  const parts = text.split('|');
  el.querySelectorAll('text').forEach((node, i) => {
    node.textContent = parts[i] ?? '';
  });
}

export const HASH_KEYS = {
  cat: { label: 'cat', sum: '99 + 97 + 116 = 312', index: 312 % 7 },
  dog: { label: 'dog', sum: '100 + 111 + 103 = 314', index: 314 % 7 },
  owl: { label: 'owl', sum: '111 + 119 + 108 = 338', index: 338 % 7 },
  ant: { label: 'ant', sum: '97 + 110 + 116 = 323', index: 323 % 7 },
  bee: { label: 'bee', sum: '98 + 101 + 101 = 300', index: 300 % 7 },
  fox: { label: 'fox', sum: '102 + 111 + 120 = 333', index: 333 % 7 },
};

export const queryKey = (name) => ({
  label: `${name}?`,
  sum: HASH_KEYS[name].sum,
  index: HASH_KEYS[name].index,
});

export function createHashTableScene(container, { keys, cells, rows = 1 }) {
  const keyIds = Object.keys(keys);
  const tableW = stripWidth(cells);
  const tableD = STRIP_PAD_Y * 2 + rows * CELL_STEP;
  const trayOrigin = { x: tableW / 2 + 60, y: tableD + 60 };
  const view = [
    0,
    0,
    Math.round((tableD + tableW) * 0.9063 + 110),
    Math.round(150 + (tableW / 2 + tableD + 312) * 0.4226 + 60),
  ];
  const origin = [Math.round(tableD * 0.9063 + 55), 150];

  const stage = createStage(container, {
    view,
    origin,
    floor: -30,
    defs: SCENE_DEFS,
    room: { above: 110 },
    label: `Isometric diagram of a hash table: ${cells} numbered buckets, and a tray where a key is turned into a bucket number`,
  });

  const cellTopY = STRIP_PAD_Y + (rows - 1) * CELL_STEP;
  const topCells = Array.from(
    { length: cells },
    (_, i) =>
      `<path class="cell" d="${defaultIso.plate({ x: STRIP_PAD_X + i * CELL_STEP + 3, y: cellTopY + 3, z: 30, w: CELL_STEP - 6, d: CELL_STEP - 6, r: 6 }).d}"/>`
  ).join('');
  const faceIndices = Array.from({ length: cells }, (_, i) => {
    const pt = defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, tableD, 15);
    return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${i}</text>`;
  }).join('');

  stage.add('table', {
    depth: 0,
    pivot: centerPivot({ w: tableW, d: tableD }),
    markup: slabMarkup({ w: tableW, d: tableD, h: 30, r: 14, top: topCells, face: faceIndices }),
    update: ({ lit }, el) => setStripIndexClasses(el, (i) => (i === lit ? 'is-read' : '')),
  });

  stage.add('tray', {
    depth: 1,
    pivot: centerPivot({ w: TRAY.side, d: TRAY.side }),
    markup: slabMarkup({ w: TRAY.side, d: TRAY.side, h: TRAY.h, r: TRAY.r, label: 'HASH', text: 't-tray' }),
  });

  for (const id of keyIds) {
    stage.add(id, {
      className: 'block',
      depth: 20,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(keys[id].label, 't-word'),
    });
  }

  for (const id of keyIds) {
    stage.add(`val-${id}`, {
      className: 'tag',
      depth: 880,
      markup: tagMarkup({ lines: [''], dx: -16, dy: -38, w: 32, lead: false }),
      setText: setTagText,
    });
  }

  for (let i = 0; i < cells; i++) {
    stage.add(`link-${i}`, {
      className: 'ptr',
      depth: 600,
      props: { x1: 0, y1: 0, z1: 0, x2: 0, y2: 0, z2: 0 },
      draw: POINTER_ARROW.draw,
      markup: POINTER_ARROW.markup,
    });
  }

  stage.add('runner', { className: 'runner', depth: 800, markup: '<circle r="6.500"/>' });
  stage.add('sum', {
    className: 'tag',
    depth: 900,
    markup: tagMarkup({ lines: ['', ''], dx: -190, dy: -34, w: 156 }),
    setText: setSumTagText,
  });
  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -66, dy: -62, w: 132 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const bucketPos = (col, row = 0) => ({
    x: STRIP_PAD_X + col * CELL_STEP + BLOCK_INSET,
    y: STRIP_PAD_Y + (rows - 1 - row) * CELL_STEP + BLOCK_INSET,
    z: 0,
    g: 0,
    depth: 20 + (rows - row) * 20 + col,
  });
  const trayPlace = {
    x: trayOrigin.x + (TRAY.side - BLOCK_SIZE.w) / 2,
    y: trayOrigin.y + (TRAY.side - BLOCK_SIZE.d) / 2,
    z: TRAY_TOP_Z,
    g: TRAY_TOP_Z,
    depth: 90,
  };
  const topAnchor = (pos, dz = 0) => ({
    x: pos.x + BLOCK_SIZE.w / 2,
    y: pos.y + BLOCK_SIZE.d / 2,
    z: pos.z + BLOCK_SIZE.h + dz,
  });
  const overPos = (col) => ({ ...bucketPos(col), z: OVER_Z, depth: 70 + col, cls: 'is-lifted', bob: 3 });

  let prevHomes = new Map();
  let prevValues = {};

  function buildTransition({ table = {}, tray = null, over = null, look = null, values = {}, say = null }, isIntro) {
    const baseDelay = isIntro ? 700 : 0;
    const targets = {
      tray: {
        x: trayOrigin.x,
        y: trayOrigin.y,
        z: -30,
        g: -30,
        enter: { z: 130 },
        ease: 'drop',
        dur: 540,
        delay: isIntro ? 200 : 0,
        land: 0.06,
      },
    };
    const tableEnter = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
    const spots = [];
    const prevHome = (id) => (isVisible(id) ? prevHomes.get(id) : undefined);

    const layout = new Map();
    for (const [colStr, list] of Object.entries(table)) {
      list.forEach((id, rowIdx) => {
        layout.set(id, { home: `cell:${colStr}:${rowIdx}`, place: bucketPos(+colStr, rowIdx), k: +colStr, row: rowIdx });
      });
    }
    if (tray) layout.set(tray, { home: 'tray', place: trayPlace });
    if (over) layout.set(over.id, { home: `over:${over.index}`, place: overPos(over.index), k: over.index });

    const plan = keyIds.map((id) => {
      const to = layout.get(id);
      const from = prevHome(id);
      let kind = 'deal';
      if (!to) kind = from === undefined ? 'none' : 'gone';
      else if (from === to.home) kind = 'stay';
      else if (from === undefined) kind = to.home === 'tray' || tray || (isIntro && !to.home.startsWith('over')) ? 'new' : 'feed';
      else if (from === 'tray' && to.home !== 'tray') kind = 'cross';
      else if (from.startsWith('over') && to.home !== 'tray') kind = 'settle';
      return { id, to, from, kind };
    });

    const countKind = (...ks) => plan.filter(({ kind }) => ks.includes(kind)).length;
    const bulkDeal = countKind('deal') > 0 || countKind('cross', 'settle') > 1 || countKind('feed') > 2;

    const litTimeline = [];
    const sumTimeline = [];
    const readyAt = new Map();
    let feedClock = baseDelay + (isIntro ? 900 : 120);
    let dealIdx = 0;

    for (const { id, to, from, kind } of plan) {
      const actor = stage.get(id);
      if (kind === 'none') continue;
      if (kind === 'gone') {
        targets[id] =
          from === 'tray' || from.startsWith('over')
            ? { o: 0, s: 0.5, z: actor.props.z + 20, ease: 'in', dur: 260, cls: actor.cls }
            : { z: actor.props.z + 70, o: 0, ease: 'in', dur: 380, cls: actor.cls };
        continue;
      }

      const dest = { cls: '', bob: 0, ...to.place };
      const isOver = to.home.startsWith('over');
      const arcToDest = (delay) => {
        const hover = { ...dest, z: OVER_Z, cls: 'is-lifted', bob: 0, depth: 95 };
        return isOver ? [{ ...dest, ...HOP_ANIM, delay }] : [{ ...hover, ...HOP_ANIM, delay }, { ...dest, ...LAND_ANIM, delay: 120 }];
      };
      const withShakeIfOver = (frames, at) =>
        isOver ? [{ ...frames[0], fx: [{ type: 'shake', at: at + 160, amp: 5, dur: 420 }] }, ...frames.slice(1)] : frames;

      if (kind === 'stay') {
        targets[id] = { ...dest, dur: 300 };
        readyAt.set(id, 0);
      } else if (bulkDeal || kind === 'new') {
        const delay = baseDelay + 120 + dealIdx++ * 110;
        const enterFrame =
          to.home === 'tray'
            ? { ...dest, enter: { z: 120 }, ...POP_PRESET, delay: Math.max(delay, isIntro ? 760 : 0) }
            : isOver
              ? { ...dest, enter: { z: 90 }, ease: 'out', dur: 460, delay }
              : { ...dest, enter: { z: 140 }, ...POP_PRESET, delay };
        targets[id] =
          from === undefined
            ? enterFrame
            : [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: actor.cls }, { ...enterFrame, delay: Math.max(0, enterFrame.delay - 220) }];
        readyAt.set(id, enterFrame.delay + POP_PRESET.dur);
        if (to.home === 'tray') sumTimeline.push({ at: enterFrame.delay + POP_PRESET.dur - 80, id });
      } else if (kind === 'feed') {
        const t = feedClock;
        readyAt.set(id, t + POP_PRESET.dur + FEED_HOLD_MS + HOP_ANIM.dur + (isOver ? 0 : 120 + LAND_ANIM.dur));
        targets[id] = withShakeIfOver([{ ...trayPlace, cls: '', ...POP_PRESET, delay: t }, ...arcToDest(FEED_HOLD_MS)], readyAt.get(id));
        sumTimeline.push({ at: t + 200, until: t + POP_PRESET.dur + FEED_HOLD_MS, id });
        litTimeline.push({ at: t + 700, lit: keys[id].index });
        feedClock = t + POP_PRESET.dur + FEED_HOLD_MS + 520;
      } else if (kind === 'cross') {
        readyAt.set(id, feedClock - baseDelay + HOP_ANIM.dur + (isOver ? 0 : 120 + LAND_ANIM.dur));
        targets[id] = withShakeIfOver(arcToDest(feedClock - baseDelay), readyAt.get(id));
      } else {
        const hover = { ...dest, z: OVER_Z, cls: 'is-lifted' };
        const sameXY = Math.abs(actor.props.x - dest.x) < 1 && Math.abs(actor.props.y - dest.y) < 1;
        targets[id] = isOver
          ? { ...dest, ease: 'inOut', dur: 460 }
          : sameXY
            ? { ...dest, ...LAND_ANIM }
            : [{ ...hover, ease: 'inOut', dur: 460 }, { ...dest, ...LAND_ANIM, delay: 140 }];
        readyAt.set(id, isOver ? 460 : sameXY ? LAND_ANIM.dur : 600 + LAND_ANIM.dur);
        if (isOver) litTimeline.push({ at: 200, lit: to.k });
      }

      if (kind !== 'stay' && to.home.startsWith('cell')) {
        spots.push({
          x: to.place.x,
          y: to.place.y,
          z: 0,
          w: BLOCK_SIZE.w,
          d: BLOCK_SIZE.d,
          depth: 1.5,
          at: readyAt.get(id) - 40,
        });
      }
    }

    const maxReady = Math.max(baseDelay, ...readyAt.values());
    let endAt = maxReady;
    const foundId = look?.found ? table[look.path[look.path.length - 1][0]]?.[look.path[look.path.length - 1][1]] : null;

    if (look && tray) {
      const startAt = Math.max(maxReady, baseDelay) + (prevHome(tray) === 'tray' ? 300 : 800);
      const rFrames = [{ at: startAt, ...topAnchor(trayPlace), ...POP_PRESET, dur: 260 }];
      let rClock = startAt + 420;

      look.path.forEach(([col, row], idx) => {
        const hitId = table[col]?.[row];
        const pt = hitId ? topAnchor(bucketPos(col, row), 10) : { ...topAnchor(bucketPos(col, row)), z: 8 };
        rFrames.push({ at: rClock, ...pt, ease: 'inOut', dur: idx ? LOOK_STEP_MS : 620, arc: idx ? 14 : 36 });
        rClock += idx ? LOOK_STEP_MS : 620;
        const isLast = idx === look.path.length - 1;
        if (!idx) litTimeline.push({ at: startAt + 200, lit: col });
        if (hitId && !(isLast && look.found)) {
          targets[hitId] = { ...targets[hitId], fx: [{ type: 'shake', at: rClock + 40, amp: 4, dur: 360 }] };
        }
        if (!hitId) spots.push({ x: bucketPos(col, row).x, y: bucketPos(col, row).y, z: 0, w: BLOCK_SIZE.w, d: BLOCK_SIZE.d, depth: 1.5, at: rClock });
        if (!isLast) rClock += 520;
      });

      endAt = rClock;
      rFrames.push({ at: rClock + 1300, o: 0, s: 0.4, ease: 'in', dur: 240 });
      targets.runner = sequenceKeyframes(rFrames);

      if (foundId) {
        targets[foundId] = [
          targets[foundId],
          { ...layout.get(foundId).place, z: 12, cls: 'is-lifted is-found', ease: 'back', dur: 380, delay: Math.max(0, endAt - 380) },
        ];
      }

      const [lc, lr] = look.path[look.path.length - 1];
      const saySpec = {
        ...topAnchor(bucketPos(lc, lr), table[lc]?.[lr] ? 12 : -BLOCK_SIZE.h + 8),
        text: look.note,
        ...POP_PRESET,
        delay: endAt + 160,
      };
      targets.say = isVisible('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...saySpec, delay: Math.max(0, saySpec.delay - 140) }] : saySpec;
      endAt += 400;
    } else if (say) {
      const [sc, sr] = say.at;
      const saySpec = {
        ...topAnchor(table[sc]?.[sr] ? bucketPos(sc, sr) : { ...bucketPos(sc, sr), z: -BLOCK_SIZE.h + 8 }),
        text: say.text,
        ...POP_PRESET,
        delay: maxReady + 120,
      };
      targets.say = isVisible('say') ? [{ o: 0, s: 0.3, ease: 'in', dur: 140 }, { ...saySpec, delay: Math.max(0, saySpec.delay - 140) }] : saySpec;
    }

    if (sumTimeline.length) {
      const sFrames = [];
      sumTimeline.forEach(({ at, until, id }, idx) => {
        if (idx || isVisible('sum')) sFrames.push({ at: Math.max(0, at - 140), o: 0, s: 0.3, ease: 'in', dur: 140 });
        sFrames.push({
          at,
          ...topAnchor(trayPlace),
          text: `${keys[id].sum}|${keys[id].sum.split(' = ')[1]} mod ${cells} = ${keys[id].index}`,
          ...POP_PRESET,
        });
        if (until) sFrames.push({ at: until, o: 0, s: 0.3, ease: 'in', dur: 160 });
        else litTimeline.push({ at: at + 300, lit: keys[id].index });
      });
      targets.sum = sequenceKeyframes(sFrames);
    } else if (tray && isVisible('sum')) {
      targets.sum = { ...topAnchor(trayPlace), dur: 0 };
    }

    if (over && !litTimeline.length) litTimeline.push({ at: 0, lit: over.index });
    if (tray && !litTimeline.length) litTimeline.push({ at: 0, lit: look ? look.path[0][0] : keys[tray].index });
    litTimeline.sort((a, b) => a.at - b.at);

    const lastLit = litTimeline.length ? litTimeline[litTimeline.length - 1].lit : null;
    const baseTable = isVisible('table') ? { x: 0, y: 0, z: -30, g: -30, dur: 1 } : tableEnter;
    targets.table = litTimeline.length
      ? sequenceKeyframes([{ at: 0, ...baseTable }, ...litTimeline.map(({ at, lit }) => ({ at: Math.max(at, isIntro ? 640 : 2), data: { lit }, dur: 1 }))])
      : { ...baseTable, data: { lit: lastLit } };

    for (let col = 0; col < cells; col++) {
      const chain = table[col] ?? [];
      if (chain.length < 2) continue;
      const a0 = topAnchor(bucketPos(col, 0));
      const a1 = topAnchor(bucketPos(col, 1));
      const pts = { x1: a0.x, y1: a0.y, z1: a0.z, x2: a1.x, y2: a1.y + BLOCK_SIZE.d / 2 - 5, z2: a1.z };
      targets[`link-${col}`] = isVisible(`link-${col}`)
        ? { ...pts, dur: 0 }
        : { ...pts, from: { x2: a0.x, y2: a0.y, z2: a0.z }, ease: 'out', dur: 420, delay: (readyAt.get(chain[1]) ?? 0) + 80 };
    }

    const nextValues = {};
    for (const [id, text] of Object.entries(values)) {
      const entry = layout.get(id);
      if (!entry || !entry.home.startsWith('cell')) continue;
      nextValues[id] = text;
      const valId = `val-${id}`;
      const pos = { ...topAnchor(entry.place, id === foundId ? 12 : 0), text };
      const at = Math.max(readyAt.get(id) ?? 0, id === foundId ? endAt : 0);
      targets[valId] = isVisible(valId)
        ? prevValues[id] === text
          ? { ...pos, ease: 'back', dur: 380, delay: id === foundId ? Math.max(0, endAt - 700) : 0 }
          : [{ o: 0, s: 0.3, ease: 'in', dur: 150, delay: Math.max(0, at - 150) }, { ...pos, cls: 'tag--coral', ...POP_PRESET, delay: 80 }]
        : { ...pos, ...POP_PRESET, delay: at + 100 + Object.keys(nextValues).length * 70 };
    }

    prevValues = nextValues;
    prevHomes = new Map([...layout].map(([id, { home }]) => [id, home]));
    return { targets, spots };
  }

  return {
    show(state, { animate = true, intro = false } = {}) {
      const { targets, spots } = buildTransition(state, intro);
      stage.set(targets, { animate });
      if (animate) spots.forEach(stage.spot);
    },
    destroy: stage.destroy,
  };
}

// Array-strip scene builder (used by Resizing & Rehashing and Bloom Filters)
export function createArrayStripScene(container, { values, cells, face, behind = null, markers = [] }) {
  const keys = Object.keys(values);
  const maxW = stripWidth(Math.max(cells, behind?.cells ?? 0));
  const backRows = behind?.rows ?? 1;
  const backD = behind ? STRIP_PAD_Y * 2 + backRows * CELL_STEP : 0;
  const frontY = behind ? backD + 55 : 0;
  const totalD = maxW + frontY + STRIP_DEPTH;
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

  if (behind) {
    const bFace = behind.face ? (i) => String(behind.face(i)) : (i) => i;
    const bTopY = STRIP_PAD_Y + (backRows - 1) * CELL_STEP;
    const bCells = Array.from(
      { length: behind.cells },
      (_, i) =>
        `<path class="cell" d="${defaultIso.plate({ x: STRIP_PAD_X + i * CELL_STEP + 3, y: bTopY + 3, z: 30, w: CELL_STEP - 6, d: CELL_STEP - 6, r: 6 }).d}"/>`
    ).join('');
    const bLabels = Array.from({ length: behind.cells }, (_, i) => {
      const pt = defaultIso.project(STRIP_PAD_X + (i + 0.5) * CELL_STEP, backD, 15);
      return `<text class="t-face t-index" transform="${defaultIso.onFace.left(pt)}">${bFace(i)}</text>`;
    }).join('');
    const bw = stripWidth(behind.cells);
    stage.add('behind', {
      depth: 0,
      pivot: centerPivot({ w: bw, d: backD }),
      markup: slabMarkup({ w: bw, d: backD, h: 30, r: 14, top: bCells, face: bLabels }),
    });
  }

  const frontStrip = arrayStrip({ cells, face: face && ((i) => String(face(i))) });
  stage.add('front', { depth: 1, pivot: frontStrip.pivot, markup: frontStrip.markup });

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
  const placeMap = {
    main: ({ i }) => ({ ...cellPos(i, 0, frontY), depth: 60 + i }),
    back: ({ k, level }) => ({
      x: STRIP_PAD_X + k * CELL_STEP + BLOCK_INSET,
      y: STRIP_PAD_Y + (backRows - 1 - level) * CELL_STEP + BLOCK_INSET,
      z: 0,
      g: 0,
      depth: 20 + (backRows - 1 - level) * 15 + k,
    }),
    held: ({ i }) => ({ ...cellPos(i, 0, frontY), z: BLOCK_SIZE.h + 26, depth: 95 }),
  };
  const getPlace = (loc) => placeMap[loc.kind](loc);
  const homeKey = (loc) => `${loc.kind}:${loc.i ?? loc.k}:${loc.level ?? 0}`;
  let prevStepKey = null;
  let prevLocs = new Map();

  function buildTargets(state, isIntro) {
    const { key = null, after = null, row = [], piles = [], held = null, script = null, marks = {}, lit = [], found = [], dim = [], say = null } = state;
    const baseDelay = isIntro ? 700 : 0;
    const stripDrop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
    const targets = { front: { x: 0, y: frontY, ...stripDrop, delay: behind && isIntro ? 160 : 0 } };
    if (behind) targets.behind = { x: 0, y: 0, ...stripDrop };

    const locs = new Map();
    row.forEach((id, i) => id && locs.set(id, { kind: 'main', i }));
    piles.forEach((col, k) => col.forEach((id, level) => locs.set(id, { kind: 'back', k, level })));
    if (held) locs.set(held.id, { kind: 'held', i: held.over });

    const blockClass = (id) =>
      joinClasses(
        locs.get(id)?.kind === 'held' && 'is-lifted',
        found.includes(id) && 'is-found',
        lit.includes(id) && 'is-active',
        dim.includes(id) && 'is-out'
      );
    const resting = (id) => ({ ...getPlace(locs.get(id)), cls: blockClass(id), bob: locs.get(id).kind === 'held' ? 3 : 0 });

    const sayQueue = [];
    const markQueue = {};
    let maxEnd = baseDelay;

    if (script !== null && after !== null && after === prevStepKey && [...locs.keys()].every(isVisible)) {
      const curPos = new Map([...prevLocs].filter(([id]) => isVisible(id)).map(([id, loc]) => [id, getPlace(loc)]));
      const tracks = new Map();
      const pushFrame = (id, f) => tracks.set(id, [...(tracks.get(id) ?? []), f]);
      let clock = 160;

      const runAction = (act) => {
        if (act.hop) {
          const from = curPos.get(act.hop);
          const to = getPlace(locs.get(act.hop));
          const liftZ = BLOCK_SIZE.h + 26;
          pushFrame(act.hop, {
            at: clock,
            x: to.x,
            y: to.y,
            z: to.z,
            g: 0,
            path: [[from.x, from.y, Math.max(from.z, liftZ)], [to.x, to.y, liftZ]],
            ease: 'inOut',
            dur: 680,
            land: 0.1,
            depth: 95,
            cls: 'is-lifted',
          });
          pushFrame(act.hop, { at: clock + 680, depth: to.depth, cls: '', dur: 1 });
          curPos.set(act.hop, to);
          return 760;
        }
        return 480;
      };

      for (const act of script) clock += Array.isArray(act) ? Math.max(...act.map(runAction)) : runAction(act);
      maxEnd = clock;

      for (const id of keys) {
        if (!locs.has(id)) continue;
        const frames = tracks.get(id);
        if (!frames) {
          targets[id] = { ...resting(id), dur: 300 };
          continue;
        }
        const last = frames[frames.length - 1];
        frames.push({ at: Math.max(maxEnd - 1, last.at + last.dur), ...resting(id), dur: 1 });
        targets[id] = sequenceKeyframes(frames);
      }
    } else {
      let dealIdx = 0;
      for (const id of keys) {
        if (!locs.has(id)) continue;
        if (isVisible(id) && prevLocs.has(id) && homeKey(prevLocs.get(id)) === homeKey(locs.get(id))) {
          targets[id] = { ...resting(id), dur: 300 };
          continue;
        }
        const delay = baseDelay + 140 + dealIdx++ * (isIntro ? 90 : 70) + (isVisible(id) ? 220 : 0);
        const dropIn = { ...resting(id), enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[id] = isVisible(id)
          ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: stage.get(id).cls }, { ...dropIn, delay: Math.max(0, delay - 220) }]
          : dropIn;
        maxEnd = Math.max(maxEnd, delay + DROP_PRESET.dur);
      }
    }

    for (const id of keys) {
      if (locs.has(id) || !isVisible(id)) continue;
      const actor = stage.get(id);
      targets[id] = { z: actor.props.z + 70, o: 0, ease: 'in', dur: 360, cls: actor.cls };
    }

    for (const m of markers) {
      const mId = `mark-${m}`;
      if (marks[m] === undefined) continue;
      const pos = { ...stripFrontCenter(marks[m], 0, frontY) };
      targets[mId] = isVisible(mId) ? { ...pos, ease: 'inOut', dur: 400, delay: Math.max(0, maxEnd - 300) } : { ...pos, ...POP_PRESET, delay: maxEnd };
    }

    if (say) {
      sayQueue.push({ at: maxEnd + 100, ...cellTopCenter(cellPos(say.over, 0, frontY), 12), text: say.text });
    }
    if (sayQueue.length) {
      const seq = [];
      sayQueue.forEach((item, idx) => {
        if (idx || isVisible('say')) seq.push({ at: Math.max(0, item.at - 130), o: 0, s: 0.3, ease: 'in', dur: 130 });
        seq.push({ ...item, ...POP_PRESET });
      });
      targets.say = sequenceKeyframes(seq);
    }

    prevLocs = locs;
    prevStepKey = key;
    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

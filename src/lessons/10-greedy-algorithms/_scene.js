import { defaultIso, SCENE_DEFS } from '../../engine/iso.js';
import {
  centerPivot,
  blockMarkup,
  slabMarkup,
  tagMarkup,
  setTagText,
} from '../../engine/shapes.js';
import { createStage } from '../../engine/stage.js';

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

import { SCENE_DEFS } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  BLOCK_SIZE,
  DROP_PRESET,
  POINTER_ARROW,
  POP_PRESET,
  arrayStrip,
  cellPos,
  cellTopCenter,
  pointerSocketMarkup,
  setStripIndexClasses,
  setTagText,
  stripFrontCenter,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const STAGE_VIEW = [0, 0, 640, 430];
const STAGE_ORIGIN = [140, 86];

function createMemoryScene(container, { addresses, blocks, names, arrows }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: SCENE_DEFS,
    label: `Isometric diagram of memory: a row of ${addresses.length} numbered cells, with values, names and pointers`,
  });

  const strip = arrayStrip({ cells: addresses.length, face: (i) => addresses[i] });
  stage.add('strip', {
    depth: 0,
    pivot: strip.pivot,
    markup: strip.markup,
    update: ({ lit }, el) => setStripIndexClasses(el, (i) => (i === lit ? 'is-read' : '')),
  });

  for (const [id, { cell, label, pointer }] of Object.entries(blocks)) {
    const textCls = label.length <= 2 ? 't-value t-value--m' : 't-value t-value--s';
    stage.add(id, {
      className: `block${pointer ? ' is-pointer' : ''}`,
      depth: 20 + cell,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(label, textCls) + (pointer ? pointerSocketMarkup() : ''),
    });
  }

  for (const id of Object.keys(arrows)) {
    stage.add(`arrow-${id}`, {
      className: 'ptr',
      depth: 600,
      props: { x1: 0, y1: 0, z1: 0, x2: 0, y2: 0, z2: 0 },
      draw: POINTER_ARROW.draw,
      markup: POINTER_ARROW.markup,
    });
  }

  for (const id of Object.keys(names)) {
    stage.add(`name-${id}`, {
      className: 'tag',
      depth: 900,
      markup: tagMarkup({ lines: [id], dx: -15, dy: 16, w: 30 }),
    });
  }

  stage.add('reader', {
    className: 'runner',
    depth: 700,
    markup: '<circle r="6.500"/>',
  });

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -62, dy: -54, w: 124 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;

  const arrowEndpoints = ([fromCell, toCell], litCell) => {
    const start = cellTopCenter(cellPos(fromCell));
    const end = cellTopCenter(cellPos(toCell), toCell === litCell ? 12 : 0);
    return {
      x1: start.x,
      y1: start.y,
      z1: start.z,
      x2: end.x + (fromCell > toCell ? 15 : -15),
      y2: end.y,
      z2: end.z,
    };
  };

  function buildTargets(
    { blocks: activeBlocks = [], names: activeNames = [], arrows: activeArrows = [], follow = null, lit = null, say = '', sweep = false },
    isIntro
  ) {
    const baseDelay = isIntro ? 640 : 0;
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
        data: { lit },
      },
    };

    let endAt = baseDelay;
    const trackEnd = (t) => ((endAt = Math.max(endAt, t)), t);
    const vacatedCells = new Set();

    for (const [id, { cell }] of Object.entries(blocks)) {
      if (activeBlocks.includes(id) || !isVisible(id)) continue;
      const actor = stage.get(id);
      targets[id] = { z: actor.props.z + 74, o: 0, ease: 'in', dur: 480, cls: actor.cls };
      vacatedCells.add(cell);
    }

    activeBlocks.forEach((id, idx) => {
      const { cell } = blocks[id];
      const isLit = cell === lit;
      const dest = {
        ...cellPos(cell),
        z: isLit ? 12 : 0,
        depth: 20 + cell,
        cls: isLit ? 'is-lifted is-active' : '',
      };

      if (isVisible(id)) {
        targets[id] = { ...dest, ease: isLit ? 'back' : 'inOut', dur: 400 };
        return;
      }

      const ground = { ...dest, z: 0, cls: '' };
      const frames = vacatedCells.has(cell)
        ? [
            {
              ...ground,
              z: BLOCK_SIZE.h + 26,
              cls: 'is-lifted',
              enter: { z: 110 },
              ease: 'out',
              dur: 520,
              delay: 340,
            },
            { ...ground, ease: 'drop', dur: 300, delay: 160, land: 0.13 },
          ]
        : [{ ...ground, enter: { z: 140 }, ...DROP_PRESET, delay: baseDelay + (isIntro ? idx * 90 : 0) }];

      trackEnd(frames.reduce((sum, f) => sum + (f.delay ?? 0) + f.dur, 0));
      if (isLit) frames.push({ ...dest, ease: 'back', dur: 400, delay: 140 });
      targets[id] = frames;
    });

    for (const id of activeNames) {
      targets[`name-${id}`] = { ...stripFrontCenter(names[id]), ...POP_PRESET, delay: endAt };
    }

    const arrowsStart = endAt;
    for (const [id, pair] of Object.entries(arrows)) {
      const arrowId = `arrow-${id}`;
      if (activeArrows.includes(id)) {
        const finalPts = arrowEndpoints(pair, lit);
        if (isVisible(arrowId)) {
          targets[arrowId] = { ...finalPts, ease: 'back', dur: 400 };
        } else {
          const flatPts = arrowEndpoints(pair, null);
          const drawOut = {
            ...flatPts,
            from: { x2: flatPts.x1, y2: flatPts.y1, z2: flatPts.z1 },
            ease: 'out',
            dur: 520,
            delay: arrowsStart + 120,
          };
          targets[arrowId] =
            id === follow ? [drawOut, { ...finalPts, ease: 'back', dur: 400, delay: 980 }] : drawOut;
          trackEnd(arrowsStart + 640);
        }
      } else if (isVisible(arrowId)) {
        const flatPts = arrowEndpoints(pair, null);
        targets[arrowId] = {
          ...flatPts,
          x2: flatPts.x1,
          y2: flatPts.y1,
          z2: flatPts.z1,
          o: 0,
          ease: 'in',
          dur: 340,
        };
      }
    }

    const readerActor = stage.get('reader');
    if (follow) {
      const pts = arrowEndpoints(arrows[follow], lit);
      const tip = { x: pts.x2, y: pts.y2, z: pts.z2 };
      if (isVisible('reader') && Math.abs(readerActor.props.x - tip.x) < 1) {
        targets.reader = tip;
      } else {
        targets.reader = [
          { x: pts.x1, y: pts.y1, z: pts.z1, ...POP_PRESET, dur: 300, delay: endAt + 100 },
          { ...tip, ease: 'inOut', dur: 620, delay: 220 },
        ];
        const arriveAt = trackEnd(endAt + 1240);
        const litBlock = activeBlocks.find((id) => blocks[id].cell === lit);
        if (litBlock && !Array.isArray(targets[litBlock])) {
          targets[litBlock] = { ...targets[litBlock], delay: arriveAt - 260 };
        }
        if (!Array.isArray(targets[`arrow-${follow}`])) {
          targets[`arrow-${follow}`] = { ...targets[`arrow-${follow}`], delay: arriveAt - 260 };
        }
      }
    } else if (sweep) {
      const first = cellTopCenter(cellPos(0));
      const last = cellTopCenter(cellPos(addresses.length - 1));
      targets.reader = [
        { x: first.x, y: first.y, z: 8, ...POP_PRESET, dur: 300, delay: endAt + 200 },
        { x: last.x, y: last.y, z: 8, ease: 'inOut', dur: 1500, delay: 200 },
        { o: 0, s: 0.3, ease: 'in', dur: 260, delay: 240 },
      ];
    }

    if (say && lit !== null) {
      const sayPos = { ...cellTopCenter(cellPos(lit), 12), text: say };
      const popIn = { ...sayPos, ...POP_PRESET, delay: endAt + 120 };
      targets.say = isVisible('say')
        ? vacatedCells.has(lit)
          ? [{ o: 0, s: 0.3, ease: 'in', dur: 200 }, { ...popIn, delay: endAt - 80 }]
          : { ...sayPos, dur: 0 }
        : popIn;
    }

    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const MEMORY_CONFIG = {
  addresses: [100, 101, 102, 103, 104, 105, 106],
  blocks: {
    v42: { cell: 2, label: '42' },
    v7: { cell: 2, label: '7' },
    p102: { cell: 5, label: '102', pointer: true },
    pNull: { cell: 5, label: 'null', pointer: true },
    q102: { cell: 0, label: '102', pointer: true },
  },
  names: { x: 2, p: 5, q: 0 },
  arrows: { p: [5, 2], q: [0, 2] },
};

const PSEUDOCODE = `
x ← 42
p ← the address of x
read the value at p        // 42
the value at p ← 7         // x is now 7
q ← p
p ← nothing
`;

const makeFacts = (rows, note) => ({
  rows: rows.map(([label, detail, value, active]) => ({ label, detail, value, active })),
  note,
});

export const memoryLesson = {
  id: 'memory',
  title: 'Memory & Pointers',
  createScene: (container) => createMemoryScene(container, MEMORY_CONFIG),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Who holds what')],
  steps: [
    {
      label: 'Numbered cells',
      kind: 'Concept',
      body: [
        'A computer’s memory is one long row of cells. Every cell has a number, its <strong>address</strong>, and can hold one value.',
        'Here are seven of them, at addresses 100 to 106. Real memory has billions.',
      ],
      note: {
        title: 'Picture it',
        text: 'A street of houses. The address tells you where; the house holds what.',
      },
      state: { sweep: true },
      facts: makeFacts([], 'Nothing is stored yet.'),
    },
    {
      label: 'A variable is a named cell',
      kind: 'Store',
      body: [
        'Writing <strong>x ← 42</strong> picks a free cell, puts 42 in it, and remembers that <em>x</em> means that cell.',
        'You say x; the computer goes to address 102.',
      ],
      note: {
        title: 'Notice',
        text: 'The name is for you. The machine only ever uses the address.',
      },
      state: { blocks: ['v42'], names: ['x'] },
      facts: makeFacts([['x', 'at 102', '42', true]]),
      lines: [1],
    },
    {
      label: 'A pointer holds an address',
      kind: 'Point',
      body: [
        'A cell can hold any number, and an address is a number. So a cell can hold the address of another cell.',
        'That is a <strong>pointer</strong>. Here <em>p</em> lives at 105 and holds 102: it points at x.',
      ],
      note: {
        title: 'Read it as',
        text: '“p knows where x is,” not “p is 42.”',
      },
      state: { blocks: ['v42', 'p102'], names: ['x', 'p'], arrows: ['p'] },
      facts: makeFacts([
        ['x', 'at 102', '42'],
        ['p', 'at 105', '102', true],
      ]),
      lines: [2],
    },
    {
      label: 'Follow the pointer',
      kind: 'Read',
      body: [
        'To use a pointer you <strong>follow</strong> it: read the address it holds, go to that cell, and take what is there.',
        'Following p leads to cell 102, which holds 42.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'One extra hop. This is the hop a linked list makes for every node.',
      },
      state: {
        blocks: ['v42', 'p102'],
        names: ['x', 'p'],
        arrows: ['p'],
        follow: 'p',
        lit: 2,
        say: 'value at p → 42',
      },
      facts: makeFacts([
        ['x', 'at 102', '42', true],
        ['p', 'at 105', '102'],
      ]),
      lines: [3],
    },
    {
      label: 'Write through it',
      kind: 'Write',
      body: [
        'You can also store through a pointer. Putting 7 “at p” goes to cell 102 and replaces what is there.',
        'Nobody mentioned x, but x is now 7. It is the same cell.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'This is how one part of a program changes data another part thought was its own.',
      },
      state: {
        blocks: ['v7', 'p102'],
        names: ['x', 'p'],
        arrows: ['p'],
        follow: 'p',
        lit: 2,
        say: 'x is now 7',
      },
      facts: makeFacts([
        ['x', 'at 102', '7', true],
        ['p', 'at 105', '102'],
      ]),
      lines: [4],
    },
    {
      label: 'Two pointers, one cell',
      kind: 'Copy',
      body: [
        'Copying a pointer copies the <em>address</em>, not the thing it points at. <strong>q ← p</strong> gives q the number 102 too.',
        'Now p and q both lead to the same cell. Change it through either and both see the change.',
      ],
      state: {
        blocks: ['v7', 'p102', 'q102'],
        names: ['x', 'p', 'q'],
        arrows: ['p', 'q'],
      },
      facts: makeFacts([
        ['x', 'at 102', '7'],
        ['p', 'at 105', '102'],
        ['q', 'at 100', '102', true],
      ]),
      lines: [5],
    },
    {
      label: 'Pointing at nothing',
      kind: 'Null',
      body: [
        'A pointer does not have to point anywhere. A special value, usually called <strong>null</strong>, means “nothing”.',
        'p is now null. q still points at x, and x is untouched.',
      ],
      note: {
        title: 'Watch out',
        icon: 'alert',
        text: 'Following a null pointer is an error. It is what ends a linked list.',
      },
      state: {
        blocks: ['v7', 'pNull', 'q102'],
        names: ['x', 'p', 'q'],
        arrows: ['q'],
      },
      facts: makeFacts([
        ['x', 'at 102', '7'],
        ['p', 'at 105', 'null', true],
        ['q', 'at 100', '102'],
      ]),
      lines: [6],
    },
  ],
};

import { SCENE_DEFS } from '../../engine/iso.js';
import { createStage } from '../../engine/stage.js';
import {
  BLOCK_PIVOT,
  BLOCK_SIZE,
  DROP_PRESET,
  POP_PRESET,
  arrayStrip,
  cellPos,
  cellTopCenter,
  setTagText,
  tagMarkup,
  valueBlockMarkup,
} from '../../engine/shapes.js';
import { createCodeCard, createFactsCard, createStepCard } from '../../ui/cards.js';

const FRONT_Y = 192.5;
const STAGE_VIEW = [0, 0, 734, 456];
const STAGE_ORIGIN = [311, 66];
const HOP_GAP = 360;
const SLIDE_DUR = 700;

function createDynamicArraysScene(container, { values, small, big }) {
  const stage = createStage(container, {
    view: STAGE_VIEW,
    origin: STAGE_ORIGIN,
    floor: -30,
    defs: SCENE_DEFS,
    label: `Isometric diagram of a dynamic array: an array of ${small} cells, and the array of ${big} cells that replaces it when it fills`,
  });

  const strips = { small: arrayStrip({ cells: small }), big: arrayStrip({ cells: big }) };
  stage.add('big', { depth: 0, pivot: strips.big.pivot, markup: strips.big.markup });
  stage.add('small', { depth: 1, pivot: strips.small.pivot, markup: strips.small.markup });

  for (const val of values) {
    stage.add(`v${val}`, {
      className: 'block',
      depth: 60,
      pivot: BLOCK_PIVOT,
      markup: valueBlockMarkup(val),
    });
  }

  for (const [id, cap] of [
    ['small', small],
    ['big', big],
  ]) {
    stage.add(`name-${id}`, {
      className: 'tag',
      depth: 900,
      markup: tagMarkup({ lines: [`capacity ${cap}`], dx: -100, dy: -46, w: 90, lead: false }),
    });
  }

  stage.add('say', {
    className: 'tag tag--coral',
    depth: 910,
    markup: tagMarkup({ lines: [''], dx: -45, dy: -54, w: 90 }),
    setText: setTagText,
  });

  const isVisible = (id) => stage.get(id).props.o > 0.001;
  const stripDrop = { z: -30, g: -30, enter: { z: 150 }, ease: 'drop', dur: 600, land: 0.04 };
  let prevHomes = new Map();

  function buildTargets({ old = null, grown = null, waiting = null, full = false, say = '' }, isIntro) {
    const targets = {};
    const bigY = old ? 0 : FRONT_Y;
    const prevHome = (id) => (isVisible(id) ? prevHomes.get(id) : undefined);

    const bigSliding = isVisible('big') && grown !== null && Math.abs(stage.get('big').props.y - bigY) > 1;
    const smallLeaving = isVisible('small') && old === null;
    const smallEntering = !isVisible('small') && old !== null;
    let baseDelay = isIntro ? 640 : 0;

    if (old !== null) {
      const bigInFront = isVisible('big') && stage.get('big').props.y > 1;
      const smallDelay = smallEntering && bigInFront ? (bigSliding ? 520 : 300) : 0;
      targets.small = { x: 0, y: FRONT_Y, ...stripDrop, delay: smallDelay };
      if (smallEntering) baseDelay = Math.max(baseDelay, smallDelay + 640);
    } else if (smallLeaving) {
      targets.small = { x: 0, y: FRONT_Y, z: 40, g: -30, o: 0, ease: 'in', dur: 420 };
    }

    let bigReadyAt = 0;
    if (grown !== null) {
      const bigDelay = smallLeaving ? 380 : 0;
      if (isVisible('big')) {
        targets.big = {
          x: 0,
          y: bigY,
          z: -30,
          g: -30,
          ease: 'inOut',
          dur: SLIDE_DUR,
          delay: bigDelay,
        };
        if (bigSliding) bigReadyAt = bigDelay + SLIDE_DUR;
      } else {
        targets.big = { x: 0, y: bigY, ...stripDrop, delay: bigDelay };
        bigReadyAt = bigDelay + 640;
      }
      baseDelay = Math.max(baseDelay, bigReadyAt);
    }

    if (old !== null) {
      targets['name-small'] = {
        x: 0,
        y: FRONT_Y,
        z: 0,
        ...POP_PRESET,
        delay: targets.small.delay + (smallEntering ? 600 : 0),
      };
    }
    if (grown !== null) {
      targets['name-big'] = isVisible('name-big')
        ? { x: 0, y: bigY, z: 0, ease: 'inOut', dur: SLIDE_DUR, delay: targets.big.delay }
        : { x: 0, y: bigY, z: 0, ...POP_PRESET, delay: bigReadyAt };
    }

    const layout = new Map();
    old?.forEach((val, idx) =>
      layout.set(`v${val}`, {
        home: `small:${idx}`,
        cell: idx,
        place: cellPos(idx, 0, FRONT_Y),
        depth: 60 + idx,
      })
    );
    grown?.forEach((val, idx) =>
      layout.set(`v${val}`, {
        home: `big:${idx}`,
        cell: idx,
        place: cellPos(idx, 0, bigY),
        depth: (old ? 20 : 60) + idx,
      })
    );

    const waitCell = (old?.length ?? 0) + (grown?.length ?? 0);
    if (waiting !== null) {
      layout.set(`v${waiting}`, {
        home: 'wait',
        cell: waitCell,
        place: { ...cellPos(waitCell, 0, FRONT_Y), z: 26, g: -30 },
        depth: 60 + waitCell,
      });
    }

    const plan = values.map((val) => {
      const id = `v${val}`;
      const to = layout.get(id);
      const fromHome = prevHome(id);
      let kind = 'deal';

      if (!to) {
        kind = isVisible(id) ? 'gone' : 'none';
      } else if (fromHome === to.home) {
        kind = 'stay';
      } else if (fromHome === undefined) {
        kind = to.home === 'wait' ? 'arrive' : 'new';
      } else if (fromHome === `small:${to.cell}` && to.home === `big:${to.cell}` && old !== null && !bigSliding && isVisible('big')) {
        kind = 'hop';
      } else if (fromHome === 'wait' && to.home === `big:${to.cell}` && old === null) {
        kind = 'land';
      }

      return { id, to, kind };
    });

    const bulkDeal =
      isIntro ||
      plan.some(({ kind }) => kind === 'deal') ||
      plan.filter(({ kind }) => kind === 'new').length > 2;

    let hopIdx = 0;
    let newIdx = 0;
    let dealIdx = 0;
    let endAt = baseDelay;
    const trackEnd = (t) => ((endAt = Math.max(endAt, t)), t);

    for (const { id, to, kind } of plan) {
      const actor = stage.get(id);
      if (kind === 'none') continue;
      if (kind === 'gone') {
        targets[id] = { z: actor.props.z + 74, o: 0, ease: 'in', dur: 380, cls: actor.cls };
        continue;
      }

      const isWaiting = to.home === 'wait';
      const baseProps = {
        ...to.place,
        depth: to.depth,
        cls: isWaiting ? 'is-lifted' : '',
        bob: isWaiting ? 3 : 0,
      };

      if (kind === 'stay') {
        targets[id] = {
          ...baseProps,
          ease: 'inOut',
          dur: bigSliding ? SLIDE_DUR : 360,
          delay: bigSliding ? targets.big.delay : 0,
        };
      } else if (kind === 'arrive') {
        targets[id] = {
          ...baseProps,
          enter: { z: 90 },
          ease: 'out',
          dur: 480,
          delay: baseDelay,
          fx: [{ type: 'shake', at: baseDelay + 620, amp: 5, dur: 420 }],
        };
        trackEnd(baseDelay + 480);
      } else if (kind === 'hop') {
        const delay = baseDelay + 120 + hopIdx++ * HOP_GAP;
        targets[id] = { ...baseProps, arc: 46, ease: 'inOut', dur: 560, land: 0.1, delay };
        trackEnd(delay + 560);
      } else if (kind === 'land') {
        targets[id] = {
          ...baseProps,
          ease: 'drop',
          dur: 300,
          land: 0.13,
          delay: trackEnd(baseDelay + 420) - 300,
        };
      } else if (kind === 'new' && !bulkDeal) {
        const delay = baseDelay + newIdx++ * 900;
        targets[id] = [
          {
            ...baseProps,
            z: BLOCK_SIZE.h + 26,
            cls: 'is-lifted',
            enter: { z: 110 },
            ease: 'out',
            dur: 480,
            delay,
          },
          { ...baseProps, ease: 'drop', dur: 300, delay: 140, land: 0.13 },
        ];
        trackEnd(delay + 920);
      } else {
        const delay = baseDelay + 80 + dealIdx++ * (isIntro ? 90 : 70);
        const dropIn = isWaiting
          ? { ...baseProps, enter: { z: 90 }, ease: 'out', dur: 480, delay }
          : { ...baseProps, enter: { z: 140 }, ...DROP_PRESET, delay };
        targets[id] =
          kind === 'deal'
            ? [{ o: 0, s: 0.5, ease: 'in', dur: 220, cls: actor.cls }, { ...dropIn, delay: Math.max(0, delay - 220) }]
            : dropIn;
        trackEnd(delay + DROP_PRESET.dur);
      }
    }

    const activeStrip = old?.length ? { list: old, y: FRONT_Y } : { list: grown ?? [], y: bigY };
    if (full) {
      activeStrip.list.forEach((val, idx) => {
        const id = `v${val}`;
        const fx = [{ type: 'hop', at: endAt + 200 + idx * 110, amp: 9, dur: 300 }];
        if (Array.isArray(targets[id])) targets[id][0] = { ...targets[id][0], fx };
        else targets[id] = { ...targets[id], fx };
      });
    }

    if (say && activeStrip.list.length) {
      const saySpec = {
        ...cellTopCenter(cellPos(activeStrip.list.length - 1, 0, activeStrip.y)),
        text: say,
        ...POP_PRESET,
        delay: endAt + (full ? 200 + activeStrip.list.length * 110 : 120),
      };
      targets.say = isVisible('say')
        ? [{ o: 0, s: 0.3, ease: 'in', dur: 180 }, { ...saySpec, delay: Math.max(0, saySpec.delay - 180) }]
        : saySpec;
    }

    prevHomes = new Map([...layout].map(([id, { home }]) => [id, home]));
    return targets;
  }

  return {
    show: (state, { animate = true, intro = false } = {}) => stage.set(buildTargets(state, intro), { animate }),
    destroy: stage.destroy,
  };
}

const DYNAMIC_CONFIG = { values: [5, 8, 13, 21, 34, 55], small: 3, big: 6 };

const PSEUDOCODE = `
append(x):
    if size = capacity:
        grow()
    a[size] ← x
    size ← size + 1

grow():
    make a new array, twice as big
    for each item:
        move it across
    let the old array go
`;

const makeFacts = (size, capacity, appends, moved, note) => ({
  rows: [
    { label: 'Size', detail: `of ${capacity}`, value: size, meter: size / capacity, active: size === capacity },
    { label: 'Appends so far', value: appends },
    { label: 'Items moved', value: moved },
  ],
  note,
});

export const dynamicArraysLesson = {
  id: 'dynamic-arrays',
  title: 'Dynamic Arrays',
  createScene: (container) => createDynamicArraysScene(container, DYNAMIC_CONFIG),
  cards: [createStepCard, createCodeCard(PSEUDOCODE), createFactsCard('Size and capacity')],
  steps: [
    {
      label: 'A fixed number of cells',
      kind: 'Concept',
      body: [
        'An array is given its cells when it is made, and it cannot be given more later: the memory after it may already belong to something else.',
        'This one has room for three. Two are in use. That is its <strong>size</strong> (2) and its <strong>capacity</strong> (3).',
      ],
      note: {
        title: 'The question',
        text: 'How do lists that “just grow” work, if arrays cannot?',
      },
      state: { old: [5, 8] },
      facts: makeFacts(2, 3, 2, 0),
    },
    {
      label: 'Append, while there is room',
      kind: 'Append',
      body: [
        'Adding at the end is easy when a cell is free: put the value in the next one and count it.',
        '13 goes into cell 2. Nothing else has to move, so it is O(1). But now the array is full.',
      ],
      state: { old: [5, 8, 13], full: true, say: 'full' },
      facts: makeFacts(3, 3, 3, 0),
      lines: [1, 4, 5],
    },
    {
      label: 'No room',
      kind: 'Problem',
      body: [
        'Now append 21. There is no cell 3: the array ends at cell 2, and it cannot be stretched.',
        'The value has nowhere to go.',
      ],
      state: { old: [5, 8, 13], waiting: 21 },
      facts: makeFacts(3, 3, 3, 0, 'Size equals capacity: time to grow.'),
      lines: [1, 2],
    },
    {
      label: 'Make a bigger one',
      kind: 'Grow',
      body: [
        'The way out is to ask for a whole new array, somewhere there <em>is</em> room.',
        'Not one cell bigger: <strong>twice as big</strong>. That choice is what makes this cheap, as you will see.',
      ],
      note: {
        title: 'Why double',
        text: 'One extra cell would mean moving everything again on the very next append.',
      },
      state: { old: [5, 8, 13], grown: [], waiting: 21 },
      facts: makeFacts(3, 3, 3, 0),
      lines: [3, 7, 8],
    },
    {
      label: 'Move everything across',
      kind: 'Grow',
      body: [
        'Every item is moved into the new array, one at a time, keeping its index.',
        'This is the expensive part: three items, three moves. With a million items it would be a million.',
      ],
      note: {
        title: 'Cost',
        icon: 'bolt',
        text: 'A grow is O(n). It is the price of the append that triggered it.',
      },
      state: { old: [], grown: [5, 8, 13], waiting: 21 },
      facts: makeFacts(3, 6, 3, 3),
      lines: [9, 10],
    },
    {
      label: 'Swap, then append',
      kind: 'Append',
      body: [
        'The old array is let go and the new one takes its place. To the rest of the program it is the same list: same items, same indexes.',
        'And now there is a cell 3. 21 goes in.',
      ],
      state: { grown: [5, 8, 13, 21] },
      facts: makeFacts(4, 6, 4, 3),
      lines: [11, 4, 5],
    },
    {
      label: 'Cheap again',
      kind: 'Result',
      body: [
        '34 and 55 go straight in: the doubling bought three free cells. Then it is full again, and the next grow will make 12.',
        'Each grow is twice as far away as the last. Spread over all the appends, the moving comes to about one extra step each: appending is O(1) <strong>on average</strong>. Averaging a cost over a whole run of operations like this is called <strong>amortized</strong> analysis.',
      ],
      note: {
        title: 'In real life',
        text: 'This is the list in Python, the ArrayList in Java, the vector in C++.',
      },
      state: { grown: [5, 8, 13, 21, 34, 55], full: true, say: 'full' },
      facts: makeFacts(6, 6, 6, 3, 'Six appends, three moves.'),
      lines: [4, 5],
    },
  ],
};

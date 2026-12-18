import { createBinarySearchScene } from './_scene.js';
import { createStepCard } from '../../ui/cards.js';

const VALUES = [4, 9, 15, 21, 28, 34, 42, 51, 60];
const TARGET = 34;
const OUT_LEFT = [0, 1, 2, 3, 4];
const OUT_BOTH = [0, 1, 2, 3, 4, 6, 7, 8];

const SCALE_ROWS = [
  { items: '9', looks: 4 },
  { items: '1,000', looks: 10 },
  { items: '1 million', looks: 20 },
  { items: '1 billion', looks: 30 },
];

const createSearchSpaceCard = (values) => (ctx) => {
  const el = document.createElement('section');
  el.className = 'card search-card';
  el.innerHTML = `
    <header class="search-card__head">
      <h2 class="card__title">Search space</h2>
      <span class="chip chip--tag" data-looks></span>
    </header>
    <ol class="search-card__cells">${values.map((v) => `<li>${v}</li>`).join('')}</ol>
    <p class="search-card__count"><strong data-left></strong> <span data-caption></span></p>
    <ol class="search-card__trail" aria-hidden="true"></ol>`;

  const cells = [...el.querySelectorAll('.search-card__cells li')];
  const trail = el.querySelector('.search-card__trail');

  function update(stepIdx) {
    const { steps } = ctx.lesson;
    const { out = [], mid = null, found = null, looks = 0 } = steps[stepIdx].search;
    const left = values.length - out.length;

    cells.forEach((cell, idx) => {
      cell.classList.toggle('is-out', out.includes(idx));
      cell.classList.toggle('is-mid', idx === mid && idx !== found);
      cell.classList.toggle('is-found', idx === found);
    });

    el.querySelector('[data-looks]').textContent = looks === 1 ? '1 look' : `${looks} looks`;
    el.querySelector('[data-left]').textContent = left;
    el.querySelector('[data-caption]').textContent =
      found === null
        ? left === values.length
          ? `of ${values.length} could be it`
          : `of ${values.length} still possible`
        : 'left, and it is the one';

    const history = [];
    for (const s of steps.slice(0, stepIdx + 1)) {
      const rem = values.length - (s.search.out?.length ?? 0);
      if (rem !== history[history.length - 1]) history.push(rem);
    }
    trail.innerHTML = history.map((n) => `<li>${n}</li>`).join('');
  }

  return { el, update };
};

function createScaleCard(ctx) {
  const el = document.createElement('section');
  el.className = 'card scale-card';
  const maxLooks = SCALE_ROWS[SCALE_ROWS.length - 1].looks;
  el.innerHTML = `
    <h2 class="card__title">How far it stretches</h2>
    <p class="scale-card__lede">The most looks binary search can need:</p>
    <dl>
      ${SCALE_ROWS.map(
        (row) => `
        <div>
          <dt>${row.items} <span>items</span></dt>
          <dd><span class="meter"><span style="width:${(row.looks / maxLooks) * 100}%"></span></span><b>${row.looks}</b></dd>
        </div>`,
      ).join('')}
    </dl>`;
  return {
    el,
    update(stepIdx) {
      el.classList.toggle('is-lit', !!ctx.lesson.steps[stepIdx].search.scale);
    },
  };
}

export const binarySearchLesson = {
  id: 'binary-search',
  title: 'Binary Search',
  createScene: (container) => createBinarySearchScene(container, { values: VALUES, target: TARGET }),
  cards: [createStepCard, createSearchSpaceCard(VALUES), createScaleCard],
  steps: [
    {
      label: 'A sorted shelf',
      kind: 'Concept',
      body: [
        'Nine numbers, in order from smallest to largest. We want to know where <strong>34</strong> is.',
        'Checking every block from the left would get there in the end. Because the shelf is sorted, we can do far better.',
      ],
      note: {
        title: 'Needs',
        icon: 'alert',
        text: 'Binary search only works when the data is sorted.',
      },
      state: {},
      search: { looks: 0 },
    },
    {
      label: 'Look in the middle',
      kind: 'Compare',
      body: [
        'Mark the whole shelf as the search window, from <strong>low</strong> to <strong>high</strong>, and hold 34 up against the block in the middle.',
        'It is 28. That is less than 34.',
      ],
      note: {
        title: 'So',
        text: 'On a sorted shelf, everything to the left of 28 is smaller still. 34 cannot be there.',
      },
      state: { low: 0, high: 8, mid: 4, say: '28 < 34' },
      search: { mid: 4, looks: 1 },
    },
    {
      label: 'Throw away half',
      kind: 'Narrow',
      body: [
        '28 and everything to its left is ruled out in one go. Move <strong>low</strong> to just past the middle.',
        'The window is now four blocks wide.',
      ],
      note: {
        title: 'Notice',
        text: 'One look removed five candidates. Checking one by one, it would have removed one.',
      },
      state: { low: 5, high: 8, out: OUT_LEFT, over: 4 },
      search: { out: OUT_LEFT, looks: 1 },
    },
    {
      label: 'Middle again',
      kind: 'Compare',
      body: [
        'Do exactly the same thing on what is left. The middle of the window is now 42.',
        'That is more than 34, so 42 and everything to its right is too big.',
      ],
      note: {
        title: 'Notice',
        text: 'That hop was half as long as the first. The next will be half as long again.',
      },
      state: { low: 5, high: 8, out: OUT_LEFT, mid: 6, say: '42 > 34' },
      search: { out: OUT_LEFT, mid: 6, looks: 2 },
    },
    {
      label: 'And the other side',
      kind: 'Narrow',
      body: [
        'Move <strong>high</strong> to just before the middle. Low and high now point at the same block.',
        'One candidate is left.',
      ],
      state: { low: 5, high: 5, out: OUT_BOTH, over: 6 },
      search: { out: OUT_BOTH, looks: 2 },
    },
    {
      label: 'Found',
      kind: 'Result',
      body: [
        'Hold it up one last time: <strong>34 = 34</strong>. Found at index 5, after three looks.',
        'Had it been some other number, the window would have closed with nothing in it, and we would know 34 is not on the shelf.',
      ],
      note: {
        title: 'Compare',
        text: 'Going one by one from the left would have taken six looks.',
      },
      state: {
        low: 5,
        high: 5,
        out: OUT_BOTH,
        mid: 5,
        found: 5,
        say: '34 = 34',
        claimed: true,
      },
      search: { out: OUT_BOTH, found: 5, looks: 3 },
    },
    {
      label: 'Why it is fast',
      kind: 'Cost',
      body: [
        'Every look halves the window. So the number of looks depends on how many times you can halve n before one block is left: <strong>O(log n)</strong>.',
        'Double the length of the shelf and the search needs just one more look.',
      ],
      note: {
        title: 'Scale',
        icon: 'bolt',
        text: 'A million sorted items never take more than 20 looks.',
      },
      state: { found: 5, claimed: true },
      search: { found: 5, looks: 3, scale: true },
    },
  ],
};

import { icon } from './icons.js';

const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function renderStepsBar(steps) {
  const items = steps
    .map(
      (step, i) => `
      <li class="steps__item">
        <button type="button" data-step="${i}">
          <span class="steps__num">${i + 1}</span>
          <span class="steps__label" data-label="${escAttr(step.label)}">${step.label}</span>
        </button>
      </li>`
    )
    .join('');

  return `
    <header class="steps__head">
      <h2 class="eyebrow">In this lesson</h2>
      <span class="steps__keys" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> to step</span>
      <span data-count></span>
    </header>
    <div class="steps__track">
      <button class="steps__arrow" type="button" data-scroll="-1" aria-label="Show earlier steps" hidden>${icon('chevronLeft')}</button>
      <ol class="steps__rail">${items}</ol>
      <button class="steps__arrow" type="button" data-scroll="1" aria-label="Show later steps" hidden>${icon('chevronRight')}</button>
    </div>`;
}

export function updateStepsArrows(container) {
  const rail = container.querySelector('.steps__rail');
  if (!rail) return;
  const [prevBtn, nextBtn] = container.querySelectorAll('.steps__arrow');
  const maxScroll = rail.scrollWidth - rail.clientWidth;
  prevBtn.hidden = nextBtn.hidden = maxScroll <= 1;
  prevBtn.disabled = rail.scrollLeft <= 1;
  nextBtn.disabled = rail.scrollLeft >= maxScroll - 1;
  rail.classList.toggle('has-earlier', !prevBtn.hidden && !prevBtn.disabled);
  rail.classList.toggle('has-later', !nextBtn.hidden && !nextBtn.disabled);
}

export function updateStepsBar(container, activeIdx, { instant = false } = {}) {
  const items = container.querySelectorAll('.steps__item');
  items.forEach((el, i) => {
    el.classList.toggle('is-done', i < activeIdx);
    el.classList.toggle('is-active', i === activeIdx);
    if (i === activeIdx) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  container.querySelector('[data-count]').textContent = `Step ${activeIdx + 1} of ${items.length}`;
  updateStepsArrows(container);

  const rail = container.querySelector('.steps__rail');
  const viewW = rail.clientWidth;
  const maxScroll = rail.scrollWidth - viewW;
  if (maxScroll <= 1) return;

  const kids = rail.children;
  const cur = kids[activeIdx];
  const prev = kids[activeIdx - 1] ?? cur;
  const next = kids[activeIdx + 1] ?? cur;
  const inView = (el) =>
    el.offsetLeft >= rail.scrollLeft - 1 && el.offsetLeft + el.offsetWidth <= rail.scrollLeft + viewW + 1;

  let target = null;
  if (inView(cur)) {
    if (!inView(next)) target = prev.offsetLeft;
    else if (!inView(prev)) target = next.offsetLeft + next.offsetWidth - viewW;
  } else {
    target = cur.offsetLeft < rail.scrollLeft ? next.offsetLeft + next.offsetWidth - viewW : prev.offsetLeft;
  }
  if (target !== null) {
    rail.scrollTo({
      left: Math.min(maxScroll, Math.max(0, target)),
      behavior: instant || prefersReduced() ? 'instant' : 'smooth',
    });
  }
}

export function bindStepsBar(container) {
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scroll]');
    if (!btn) return;
    const rail = container.querySelector('.steps__rail');
    rail.scrollBy({
      left: Number(btn.dataset.scroll) * Math.max(140, rail.clientWidth - 150),
      behavior: prefersReduced() ? 'instant' : 'smooth',
    });
  });
  container.addEventListener('scroll', () => updateStepsArrows(container), true);
  new ResizeObserver(() => updateStepsArrows(container)).observe(container);
}

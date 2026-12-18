import { icon } from './icons.js';

export function createStepCard(ctrl) {
  const el = document.createElement('section');
  el.className = 'card step-card';
  const { steps } = ctrl.lesson;

  const pagesMarkup = steps
    .map((step) => {
      const noteMarkup = step.note
        ? `
        <aside class="note">
          <span class="note__icon">${icon(step.note.icon ?? 'bulb')}</span>
          <div>
            <h3 class="eyebrow">${step.note.title}</h3>
            <p>${step.note.text}</p>
          </div>
        </aside>`
        : '';

      return `
      <article class="step-card__page" aria-hidden="true">
        <h2 class="step-card__title">${step.title ?? step.label}</h2>
        <div class="step-card__body">${step.body.map((p) => `<p>${p}</p>`).join('')}</div>
        ${noteMarkup}
      </article>`;
    })
    .join('');

  el.innerHTML = `
    <header class="step-card__head">
      <span class="eyebrow">Step <b class="step-card__at"></b> / ${steps.length}</span>
      <span class="chip chip--tag" data-kind></span>
    </header>
    <div class="step-card__pages" aria-live="polite">${pagesMarkup}</div>
    <footer class="step-card__nav">
      <button class="btn" type="button" data-nav="back">${icon('arrowLeft')}<span>Back</span></button>
      <button class="btn btn--primary" type="button" data-nav="next"><span></span>${icon('arrowRight')}</button>
    </footer>`;

  const pages = [...el.querySelectorAll('.step-card__page')];
  const atEl = el.querySelector('.step-card__at');
  const kindEl = el.querySelector('[data-kind]');
  const backBtn = el.querySelector('[data-nav="back"]');
  const nextBtn = el.querySelector('[data-nav="next"]');

  let nextLessonObj = null;
  let prevIdx = -1;

  function setTicked(node, text, animate) {
    if (node.textContent === text) return;
    node.textContent = text;
    node.classList.remove('is-ticked');
    if (animate) {
      node.offsetWidth;
      node.classList.add('is-ticked');
    }
  }

  el.addEventListener('animationend', (e) => {
    if (e.target.classList.contains('is-leaving')) {
      e.target.classList.remove('is-leaving', 'to-left', 'to-right');
    }
  });
  backBtn.addEventListener('click', () => ctrl.back());
  nextBtn.addEventListener('click', () => (nextLessonObj ? ctrl.open(nextLessonObj.lesson.id) : ctrl.next()));

  function update(idx) {
    const oldIdx = prevIdx;
    prevIdx = idx;

    pages.forEach((page, i) => {
      page.classList.remove('is-leaving', 'from-left', 'from-right', 'to-left', 'to-right');
      page.classList.toggle('is-current', i === idx);
      page.setAttribute('aria-hidden', String(i !== idx));
    });

    const animated = oldIdx >= 0 && oldIdx !== idx;
    if (animated) {
      const forward = idx > oldIdx;
      pages[oldIdx].classList.add('is-leaving', forward ? 'to-left' : 'to-right');
      pages[idx].classList.add(forward ? 'from-right' : 'from-left');
    }

    setTicked(atEl, String(idx + 1), animated);
    setTicked(kindEl, steps[idx].kind ?? '', animated);
    kindEl.hidden = !steps[idx].kind;

    const nextStep = steps[idx + 1];
    nextLessonObj = nextStep ? null : ctrl.nextLesson();
    backBtn.disabled = idx === 0;
    nextBtn.disabled = !nextStep && !nextLessonObj;
    nextBtn.firstElementChild.textContent = nextStep
      ? `Next: ${nextStep.label}`
      : nextLessonObj
        ? nextLessonObj.wrapped
          ? `Try another: ${nextLessonObj.lesson.title}`
          : `Next lesson: ${nextLessonObj.lesson.title}`
        : 'Lesson complete';
  }

  return { el, update };
}

const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const KW_REGEX = /\b(?:if|else|while|for each|for|repeat|until|return|error)\b/g;

function highlightCodeLine(line) {
  const commentIdx = line.indexOf('//');
  const code = commentIdx < 0 ? line : line.slice(0, commentIdx);
  const comment = commentIdx < 0 ? '' : `<span class="tok-com">${escHtml(line.slice(commentIdx))}</span>`;
  return (
    escHtml(code)
      .replace(KW_REGEX, '<span class="tok-kw">$&</span>')
      .replace(/[←→]/g, '<span class="tok-op">$&</span>') + comment
  );
}

export function createCodeCard(source) {
  const card = (ctrl) => {
    const el = document.createElement('section');
    el.className = 'card code-panel';

    const lines = source
      .trim()
      .split('\n')
      .map((raw) => ({ indent: raw.length - raw.trimStart().length, text: raw.trim() }));

    const linesHtml = lines
      .map(
        ({ indent, text }, i) =>
          `<span class="code__line${indent === 0 && text.endsWith(':') ? ' is-head' : ''}"><i>${i + 1}</i><span style="--indent:${indent}">${highlightCodeLine(text) || ' '}</span></span>`
      )
      .join('');

    el.innerHTML = `
      <header class="code-panel__head">
        ${icon('list', 'code-panel__icon')}
        <h2 class="card__title">Pseudocode</h2>
      </header>
      <pre class="code"><code>${linesHtml}</code></pre>`;

    const pre = el.querySelector('.code');
    const lineEls = [...el.querySelectorAll('.code__line')];

    function update(idx) {
      const focusLines = ctrl.lesson.steps[idx].lines ?? [];
      pre.classList.toggle('has-focus', focusLines.length > 0);
      lineEls.forEach((node, i) => node.classList.toggle('is-focus', focusLines.includes(i + 1)));

      const first = lineEls[Math.min(...focusLines) - 1];
      const last = lineEls[Math.max(...focusLines) - 1];
      if (!first) return;
      const top = first.offsetTop;
      const bot = last.offsetTop + last.offsetHeight;
      if (top < pre.scrollTop || bot > pre.scrollTop + pre.clientHeight) {
        pre.scrollTo({ top: Math.max(0, top - 30), behavior: 'smooth' });
      }
    }

    return { el, update };
  };
  card.source = source;
  return card;
}

export function createFactsCard(title) {
  const card = (ctrl) => {
    const el = document.createElement('section');
    el.className = 'card facts-card';
    el.innerHTML = `<h2 class="card__title">${title}</h2><dl></dl><p class="facts-card__note"></p>`;

    const dl = el.querySelector('dl');
    const noteEl = el.querySelector('.facts-card__note');
    let prevValues = {};

    function update(idx) {
      const { rows = [], note = '' } = ctrl.lesson.steps[idx].facts ?? {};
      const nextValues = {};

      dl.innerHTML = rows
        .map((row) => {
          const valKey = row.chips ? row.chips.map((c) => c.text).join(' ') : String(row.value ?? '');
          nextValues[row.label] = valKey;
          const changed = row.label in prevValues && prevValues[row.label] !== valKey;

          const valMarkup = row.chips
            ? row.chips
                .map((c) => `<span class="chip${c.tone ? ` is-${c.tone}` : ''}">${c.text}</span>`)
                .join('')
            : row.value === undefined
              ? ''
              : `<span class="chip">${row.value}</span>`;

          const meterMarkup =
            row.meter === undefined
              ? ''
              : `<span class="meter"><span style="width:${Math.round(row.meter * 100)}%"></span></span>`;

          return `
            <div class="${[row.active && 'is-active', changed && 'is-changed'].filter(Boolean).join(' ')}">
              <dt>${row.label}${row.detail ? `<small>${row.detail}</small>` : ''}</dt>
              <dd>${meterMarkup}${valMarkup}</dd>
            </div>`;
        })
        .join('');

      noteEl.textContent = note;
      noteEl.hidden = !note;
      prevValues = nextValues;
    }

    return { el, update };
  };
  card.title = title;
  return card;
}

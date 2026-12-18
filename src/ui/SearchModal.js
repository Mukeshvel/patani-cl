import { CURRICULUM, getRecentLessons, isLessonDone } from '../engine/store.js';
import { icon } from './icons.js';

let modalEl = null;
let inputEl = null;
let listEl = null;
let allLessons = [];
let lessonMap = {};
let visibleRows = [];
let selectedIdx = -1;
let prevFocus = null;

const isOpen = () => modalEl !== null && !modalEl.hidden;

function buildIndex(lessons) {
  lessonMap = Object.fromEntries(lessons.map((l) => [l.id, l]));
  allLessons = lessons;
}

function defaultRows() {
  const recents = getRecentLessons().filter((r) => lessonMap[r.id]);
  if (recents.length) {
    return [
      {
        title: 'Recent',
        note: recents.length,
        rows: recents.map((r) => ({
          id: r.id,
          step: r.step,
          title: lessonMap[r.id].title,
          sub: `Step ${r.step + 1}: ${lessonMap[r.id].steps[r.step]?.label ?? ''}`,
        })),
      },
    ];
  }
  return CURRICULUM.chapters.map((ch, idx) => {
    const doneInCh = ch.lessons.filter((l) => isLessonDone(l.id)).length;
    return {
      title: `${String(idx + 1).padStart(2, '0')} · ${ch.title.toUpperCase()}`,
      note: `${doneInCh}/${ch.lessons.length} done`,
      rows: ch.lessons
        .filter((l) => lessonMap[l.id])
        .map((l) => ({
          id: l.id,
          step: null,
          title: lessonMap[l.id].title,
          sub: lessonMap[l.id].steps[0].label,
        })),
    };
  });
}

function searchRows(query) {
  const q = query.trim().toLowerCase();
  const matches = [];
  for (const l of allLessons) {
    if (l.title.toLowerCase().includes(q)) {
      matches.push({ id: l.id, step: null, title: l.title, sub: l.steps[0].label });
      continue;
    }
    const stepIdx = l.steps.findIndex((s) => s.label.toLowerCase().includes(q));
    if (stepIdx >= 0) {
      matches.push({
        id: l.id,
        step: stepIdx,
        title: l.title,
        sub: `Step ${stepIdx + 1}: ${l.steps[stepIdx].label}`,
      });
    }
  }
  return [{ title: 'Results', note: matches.length, rows: matches }];
}

function renderRow(row, i) {
  const done = isLessonDone(row.id);
  const count = lessonMap[row.id].steps.length;
  const href = row.step === null ? `#/${row.id}` : `#/${row.id}/${row.step + 1}`;
  const meta = done ? `<span class="finder__done" role="img" aria-label="Finished">${icon('check')}</span>` : `${count} steps`;

  return `
    <li role="presentation">
      <a class="finder__row" id="finder-row-${i}" role="option" aria-selected="false" tabindex="-1" href="${href}" data-row="${i}">
        <span class="finder__tile${done ? ' is-done' : ''}">${icon(done ? 'fileCheck' : 'file')}</span>
        <span class="finder__text">
          <span class="finder__title"><b>${row.title}</b></span>
          <span class="finder__sub">${row.sub}</span>
        </span>
        <span class="finder__meta">${meta}</span>
        <kbd class="finder__enter" aria-hidden="true">↵</kbd>
      </a>
    </li>`;
}

function selectRow(idx, { reveal = true } = {}) {
  if (idx === selectedIdx) return;
  const prev = listEl.querySelector('.is-selected');
  prev?.classList.remove('is-selected');
  prev?.setAttribute('aria-selected', 'false');
  selectedIdx = idx;
  const next = idx < 0 ? null : listEl.querySelector(`[data-row="${idx}"]`);
  if (!next) {
    inputEl.removeAttribute('aria-activedescendant');
    return;
  }
  next.classList.add('is-selected');
  next.setAttribute('aria-selected', 'true');
  inputEl.setAttribute('aria-activedescendant', next.id);
  if (reveal) {
    if (idx === 0) listEl.scrollTop = 0;
    else next.scrollIntoView({ block: 'nearest' });
  }
}

function renderResults(query) {
  const groups = query.trim() ? searchRows(query) : defaultRows();
  visibleRows = groups.flatMap((g) => g.rows);
  if (!visibleRows.length) {
    listEl.innerHTML = `<li class="finder__empty" role="presentation"><b>Nothing matches “${query.trim()}”.</b><span>Try “array” or “dynamic”.</span></li>`;
  } else {
    let idx = 0;
    listEl.innerHTML = groups
      .map(
        (g) => `
        <li class="finder__section" role="presentation"><span>${g.title}</span><span>${g.note}</span></li>
        ${g.rows.map((r) => renderRow(r, idx++)).join('')}`
      )
      .join('');
  }
  listEl.scrollTop = 0;
  selectedIdx = -1;
  selectRow(visibleRows.length ? 0 : -1, { reveal: false });
}

function createModal() {
  modalEl = document.createElement('div');
  modalEl.className = 'finder';
  modalEl.hidden = true;
  modalEl.innerHTML = `
    <div class="finder__panel" role="dialog" aria-modal="true" aria-label="Search the course">
      <label class="finder__field">
        ${icon('search')}
        <input type="search" role="combobox" aria-expanded="true" aria-controls="finder-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Search lessons, concepts, algorithms…" aria-label="Search lessons, concepts and algorithms" />
        <kbd>esc</kbd>
      </label>
      <ul class="finder__list" id="finder-list" role="listbox" aria-label="Lessons"></ul>
      <footer class="finder__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>esc</kbd> close</span>
        <span class="finder__count"></span>
      </footer>
    </div>`;
  document.body.append(modalEl);

  inputEl = modalEl.querySelector('input');
  listEl = modalEl.querySelector('.finder__list');
  const totalSteps = allLessons.reduce((s, l) => s + l.steps.length, 0);
  modalEl.querySelector('.finder__count').textContent = `${allLessons.length} lessons · ${totalSteps} steps`;

  inputEl.addEventListener('input', () => renderResults(inputEl.value));
  inputEl.addEventListener('keydown', (e) => {
    const delta = { ArrowDown: 1, ArrowUp: -1, PageDown: 6, PageUp: -6 }[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      if (!visibleRows.length) return;
      const next =
        Math.abs(delta) === 1
          ? (selectedIdx + delta + visibleRows.length) % visibleRows.length
          : Math.min(visibleRows.length - 1, Math.max(0, selectedIdx + delta));
      selectRow(next);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const row = visibleRows[selectedIdx];
      if (!row) return;
      closeSearch({ restoreFocus: false });
      location.hash = row.step === null ? `#/${row.id}` : `#/${row.id}/${row.step + 1}`;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  });
  listEl.addEventListener('mousemove', (e) => {
    const row = e.target.closest('[data-row]');
    if (row) selectRow(Number(row.dataset.row), { reveal: false });
  });
  listEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-row]')) closeSearch({ restoreFocus: false });
  });
  modalEl.addEventListener('mousedown', (e) => {
    if (e.target === modalEl) closeSearch();
  });
}

export function openSearch() {
  if (isOpen()) return;
  if (!modalEl) createModal();
  prevFocus = document.activeElement;
  document.querySelector('.app').inert = true;
  modalEl.hidden = false;
  inputEl.value = '';
  renderResults('');
  inputEl.focus();
}

export function closeSearch({ restoreFocus = true } = {}) {
  if (!isOpen()) return;
  modalEl.hidden = true;
  document.querySelector('.app').inert = false;
  if (restoreFocus) prevFocus?.focus?.();
  prevFocus = null;
}

export function initSearch(lessons) {
  buildIndex(lessons);
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-search]')) openSearch();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen()) closeSearch();
      else openSearch();
    }
  });
}

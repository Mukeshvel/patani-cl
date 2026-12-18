import { icon } from './icons.js';

const TOAST_MS = 2600;
let toastEl = null;
let labelEl = null;
let timer = 0;

export function showToast(message) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML = `<span class="toast__icon">${icon('bolt')}</span><span></span>`;
    labelEl = toastEl.lastElementChild;
    document.body.append(toastEl);
    toastEl.offsetWidth;
  }
  labelEl.textContent = message;
  toastEl.classList.remove('is-nudged');
  if (toastEl.classList.contains('is-on')) {
    toastEl.offsetWidth;
    toastEl.classList.add('is-nudged');
  }
  toastEl.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => toastEl.classList.remove('is-on', 'is-nudged'), TOAST_MS);
}

export function bindSoonToasts() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-soon]');
    if (target) showToast(target.dataset.soon);
  });
}

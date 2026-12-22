import bricks from '../assets/reveal/bricks.png?url&no-inline';
import tag from '../assets/reveal/as-tag.png?url&no-inline';
import glove from '../assets/reveal/glove.svg?url&no-inline';
import { saveCookie } from '../lib/cookies';

const cookie = 'ahhh-almost-almost';
const repeatChance = 0.1;
const gripDuration = 100;
const dropDuration = 100;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let memoryState: 'false' | 'true' | undefined;

function appearanceState(): 'false' | 'true' | undefined {
  if (memoryState) return memoryState;
  try {
    const value = document.cookie.split('; ').find((item) => item.startsWith(`${cookie}=`))?.slice(cookie.length + 1);
    return value === 'false' || value === 'true' ? value : undefined;
  } catch {
    return undefined;
  }
}

function mountReveal(root: HTMLElement) {
  const hands = root.querySelector<HTMLElement>('[data-hands]')!;
  const controller = new AbortController();
  const { signal } = controller;
  const passive = { passive: true, signal };
  let artwork: Promise<boolean> | undefined;
  let attempted = false;
  let timer: number | undefined;
  let grip: Animation | undefined;
  let touch: Touch | undefined;
  let lastY = window.scrollY;

  function prepare() {
    return artwork ??= Promise.all(
      Object.entries({ bricks, tag, glove }).map(([name, url]) => {
        const image = new Image();
        image.src = url;
        root.style.setProperty(`--${name}`, `url("${url}")`);
        return image.decode();
      }),
    ).then(() => true, () => false);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || reduced.matches) return;
    observer.disconnect();
    void prepare();
  }, { rootMargin: '600px 0px' });
  const footer = root.querySelector('footer');
  if (footer) observer.observe(footer);

  function dispose() {
    controller.abort();
    observer.disconnect();
    clearTimeout(timer);
    grip?.cancel();
    grip = undefined;
    delete root.dataset.phase;
  }

  function interrupt() {
    if (attempted) dispose();
  }

  function release() {
    if (!attempted || root.dataset.phase === 'down') return;
    if (!grip) return dispose();
    clearTimeout(timer);
    const currentTransform = getComputedStyle(hands).transform;
    root.dataset.phase = 'down';
    grip.onfinish = null;
    grip.cancel();
    grip = hands.animate(
      [{ transform: currentTransform }, { transform: 'translateY(0)' }],
      { duration: dropDuration, easing: 'cubic-bezier(0, 0.55, 0.45, 1)', fill: 'both' },
    );
    timer = window.setTimeout(dispose, dropDuration);
  }

  function blocked() {
    return (
      reduced.matches ||
      document.hidden ||
      document.querySelector('dialog[open], .panel[open], #loader:not([hidden])')
    );
  }

  function distanceToBottom() {
    const doc = document.documentElement;
    return Math.max(0, doc.scrollHeight - doc.clientHeight - window.scrollY);
  }

  async function attempt() {
    attempted = true;
    observer.disconnect();
    const state = appearanceState();
    if (state === 'true' && Math.random() >= repeatChance) return dispose();
    if (!(await prepare()) || signal.aborted || blocked() || distanceToBottom() > 2) return dispose();
    if (state !== 'true') {
      const nextState = state === 'false' ? 'true' : 'false';
      saveCookie(cookie, nextState);
      memoryState = undefined;
      if (appearanceState() !== nextState) memoryState = nextState;
    }
    const side = Math.random() < 0.5 ? -1 : 1;
    root.style.setProperty('--eye-offset', String(side * (0.07 + Math.random() * 0.07)));
    for (const glove of hands.querySelectorAll<HTMLElement>('[data-glove]')) {
      glove.style.setProperty('--shift-x', `${Math.random() * 12 - 6}%`);
      glove.style.setProperty('--shift-y', `${Math.random() * 6 - 3}%`);
      glove.style.setProperty('--tilt', `${Math.random() * 7 - 6}deg`);
    }
    root.dataset.phase = 'grab';
    grip = hands.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(calc(-1 * var(--grip-depth)))' }],
      { duration: gripDuration, easing: 'ease-out', fill: 'both' },
    );
    grip.onfinish = () => {
      if (signal.aborted || root.dataset.phase !== 'grab') return;
      root.querySelector('.surprise')!.addEventListener('animationend', release, { once: true, signal });
      root.dataset.phase = 'up';
    };
  }

  function intent(delta: number) {
    if (delta < 0) release();
    else if (delta > 0 && !attempted && distanceToBottom() <= 2 && !blocked()) void attempt();
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > lastY || distanceToBottom() > 2) intent(y - lastY);
    lastY = y;
  }, passive);
  window.addEventListener('wheel', (event) => {
    if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) intent(event.deltaY);
  }, passive);
  window.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : undefined;
  }, passive);
  window.addEventListener('touchmove', (event) => {
    if (!touch || event.touches.length !== 1) return;
    const current = event.touches[0];
    const dy = touch.clientY - current.clientY;
    if (Math.abs(dy) > Math.max(12, Math.abs(touch.clientX - current.clientX))) {
      intent(dy);
      touch = current;
    }
  }, passive);
  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest('input, textarea, select, [contenteditable], video')) return;
    if (event.key === ' ' && !target.closest('button, summary')) intent(event.shiftKey ? -1 : 1);
    if (['End', 'PageDown', 'ArrowDown'].includes(event.key)) intent(1);
    if (['Home', 'PageUp', 'ArrowUp', 'Escape'].includes(event.key)) release();
  }, { signal });

  reduced.addEventListener('change', () => {
    if (reduced.matches) interrupt();
  }, { signal });
  window.addEventListener('pagehide', interrupt, { signal });
  document.addEventListener('visibilitychange', interrupt, { signal });
  document.addEventListener('astro:before-preparation', interrupt, { signal });
  document.addEventListener('astro:before-swap', dispose, { signal });
}

document.addEventListener('astro:page-load', () => {
  const root = document.querySelector<HTMLElement>('[data-reveal]');
  if (root) mountReveal(root);
});

const rotationInterval = 5000;
const countdownFadeDuration = 150;

function mount(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>('.track')!;
  const items = Array.from(track.children) as HTMLElement[];
  const count = items.length;
  if (count < 2) return;
  const bar = section.querySelector<HTMLElement>('[data-countdown]')!;
  const index = section.querySelector<HTMLElement>('[data-index]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const duplicate = (item: HTMLElement) => {
    const clone = item.cloneNode(true) as HTMLElement;
    for (const child of clone.children) (child as HTMLElement).inert = true;
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  };
  track.prepend(duplicate(items[count - 1]));
  track.append(duplicate(items[0]));
  const slides = Array.from(track.children) as HTMLElement[];
  section.querySelector<HTMLElement>('[data-controls]')!.hidden = false;
  let active = 1;
  let visible = false;
  let hoveredSlide: HTMLElement | undefined;
  let pointerDown = false;
  let countdown: Animation | undefined;
  let countdownFade: Animation | undefined;
  let settle: number | undefined;

  function clearCountdown() {
    countdownFade?.cancel();
    countdownFade = undefined;
    countdown?.cancel();
    countdown = undefined;
  }

  function cancelCountdown() {
    if (reduced.matches || controller.signal.aborted) {
      clearCountdown();
      return;
    }
    if (!countdown || countdownFade) return;

    countdown.onfinish = null;
    countdown.pause();
    countdownFade = bar.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: countdownFadeDuration,
      fill: 'forwards',
    });
    countdownFade.onfinish = () => {
      clearCountdown();
      schedule();
    };
  }

  function schedule() {
    if (
      controller.signal.aborted || reduced.matches || !visible || hoveredSlide || pointerDown ||
      document.hidden || settle !== undefined || track.matches(':focus-within')
    ) {
      cancelCountdown();
      return;
    }
    if (countdown) return;

    const animation = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration: rotationInterval,
      easing: 'cubic-bezier(0.55, 0, 0.45, 1)',
      fill: 'forwards',
    });
    countdown = animation;
    animation.onfinish = () => {
      if (countdown === animation) go(active + 1);
    };
  }

  function position(n: number) {
    return slides[n].offsetLeft - (track.clientWidth - slides[n].offsetWidth) / 2;
  }
  function go(n: number, instant = false) {
    cancelCountdown();
    active = n;
    track.scrollTo({ left: position(n), behavior: instant || reduced.matches ? 'instant' : 'smooth' });
    showCaption(n);
    waitForSettle();
  }
  function showCaption(n: number) {
    slides.forEach((slide, i) => slide.classList.toggle('current', i === n));
    index.textContent = String(((n + count - 1) % count) + 1).padStart(2, '0');
  }
  function move(delta: number) {
    if (active === 0 || active === count + 1) go(active === 0 ? count : 1, true);
    go(active + delta);
  }

  section.querySelector('[data-prev]')!.addEventListener('click', () => move(-1), options);
  section.querySelector('[data-next]')!.addEventListener('click', () => move(1), options);
  section.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
        if (track.contains(event.target as Node)) {
          items[(active + count - 1) % count].querySelector('a')?.focus({ preventScroll: true });
        }
      }
    },
    options,
  );
  function waitForSettle() {
    cancelCountdown();
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      settle = undefined;
      const current = Math.round((track.scrollLeft - position(0)) / (position(1) - position(0)));
      const real = ((current + count - 1) % count) + 1;
      if (current !== real) {
        go(real, true);
        return;
      }
      active = real;
      showCaption(real);
      schedule();
    }, 140);
  }
  track.addEventListener('scroll', waitForSettle, options);
  track.addEventListener(
    'focusin',
    (event) => {
      const slide = (event.target as Element).closest<HTMLElement>('.slide');
      if (slide) go(slides.indexOf(slide), true);
      schedule();
    },
    options,
  );
  track.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !track.contains(next)) queueMicrotask(schedule);
  }, options);
  track.addEventListener('pointerdown', () => {
    pointerDown = true;
    cancelCountdown();
  }, options);
  function releasePointer() {
    if (!pointerDown) return;
    pointerDown = false;
    schedule();
  }
  window.addEventListener('pointerup', releasePointer, options);
  window.addEventListener('pointercancel', releasePointer, options);
  for (const slide of slides) {
    slide.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hoveredSlide = slide;
      cancelCountdown();
    }, options);
    slide.addEventListener('pointerleave', () => {
      if (hoveredSlide !== slide) return;
      hoveredSlide = undefined;
      schedule();
    }, options);
  }
  document.addEventListener('visibilitychange', schedule, options);
  reduced.addEventListener('change', schedule, options);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    },
    { threshold: 0.2 },
  );
  observer.observe(track);
  const resize = new ResizeObserver(() => {
    go(active, true);
    schedule();
  });
  resize.observe(track);
  go(1, true);
  schedule();
  document.addEventListener(
    'astro:before-swap',
    () => {
      observer.disconnect();
      resize.disconnect();
      controller.abort();
      cancelCountdown();
      clearTimeout(settle);
    },
    { once: true },
  );
}

document.addEventListener('astro:page-load', () => {
  const section = document.querySelector<HTMLElement>('[data-carousel]');
  if (section) mount(section);
});

const interval = 5000;

function mountPreviews(index: HTMLElement) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const cards = index.querySelectorAll<HTMLElement>('[data-preview]');
  if (!cards.length || connection?.saveData) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set<HTMLElement>();
  const videos = new Map<HTMLElement, HTMLVideoElement>();
  const controller = new AbortController();
  const { signal } = controller;
  let previous: HTMLElement | undefined;
  let hovered: HTMLElement | undefined;
  let timer: number | undefined;

  function stop(card: HTMLElement) {
    const video = videos.get(card);
    if (!video) return;
    video.pause();
    video.loop = false;
    video.removeAttribute('data-playing');
  }

  function play(card: HTMLElement) {
    if (previous && previous !== card) stop(previous);
    previous = card;
    let video = videos.get(card);
    if (!video) {
      const clip = document.createElement('video');
      clip.muted = true;
      clip.playsInline = true;
      clip.setAttribute('aria-hidden', 'true');
      clip.addEventListener('playing', () => {
        if (!clip.paused) clip.setAttribute('data-playing', '');
      }, { signal });
      clip.addEventListener('ended', () => stop(card), { signal });
      clip.addEventListener('error', () => {
        stop(card);
        if (hovered === card) hovered = undefined;
        observer.unobserve(card);
        visible.delete(card);
        update();
      }, { signal });
      clip.src = card.dataset.preview!;
      card.append(clip);
      videos.set(card, clip);
      video = clip;
    }
    video.loop = card === hovered;
    if (!video.paused) return;
    video.currentTime = 0;
    void video.play().catch(() => {
      if (video.paused) video.removeAttribute('data-playing');
    });
  }

  function rotate() {
    const pool = [...visible].filter((card) => card !== previous || visible.size === 1);
    if (pool.length) play(pool[Math.floor(Math.random() * pool.length)]);
  }

  function update(immediate = true) {
    const suspended = document.hidden || reduced.matches;
    if (suspended) hovered = undefined;
    if (suspended || hovered || !visible.size) {
      clearInterval(timer);
      timer = undefined;
      if (hovered) play(hovered);
      else if (previous) stop(previous);
    } else if (timer === undefined) {
      if (immediate) rotate();
      timer = window.setInterval(rotate, interval);
    }
  }

  function leave(card: HTMLElement) {
    if (hovered !== card) return;
    hovered = undefined;
    stop(card);
    // Leave the poster visible until the next automatic preview.
    update(false);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const card = entry.target as HTMLElement;
      if (entry.intersectionRatio >= 0.4) visible.add(card);
      else {
        visible.delete(card);
        if (hovered !== card) stop(card);
        else if (!entry.isIntersecting) leave(card);
      }
    }
    update();
  }, { threshold: [0, 0.4] });
  cards.forEach((card) => {
    observer.observe(card);
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || videos.get(card)?.error) return;
      hovered = card;
      update();
    }, { signal });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') leave(card);
    }, { signal });
  });
  document.addEventListener('visibilitychange', () => update(), { signal });
  reduced.addEventListener('change', () => update(), { signal });
  document.addEventListener('astro:before-swap', () => {
    controller.abort();
    observer.disconnect();
    clearInterval(timer);
    for (const video of videos.values()) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
  }, { once: true });
}

document.addEventListener('astro:page-load', () => {
  const index = document.querySelector<HTMLElement>('[data-project-index]');
  if (index) mountPreviews(index);
});

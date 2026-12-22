function mountHandwriting(svg: SVGSVGElement) {
  const strokes = svg.querySelectorAll<SVGPathElement>('[data-end]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const { signal } = controller;
  let frame = 0;
  let progress = -1;
  let velocity = 0;
  let lastTime = 0;
  let start = 0;
  let span = 0;

  function measure() {
    // Measure in document coordinates so the footer reveal doesn't move the scroll thresholds.
    const rect = svg.getBoundingClientRect();
    // Let the whole signature enter, with a little room beneath it, before drawing.
    const threshold = svg.dataset.handwriting === 'signature' ? rect.bottom + 64 : rect.top + rect.height / 2;
    start = Math.max(0, scrollY + threshold - innerHeight);
    const remaining = document.documentElement.scrollHeight - innerHeight - start;
    span = Math.min(innerHeight * 0.35, remaining);
    if (progress < 0) draw(targetProgress());
    else schedule();
  }

  function targetProgress() {
    return reduced.matches || span <= 0 ? 1 : Math.max(0, Math.min(1, (scrollY - start) / span));
  }

  function draw(value: number) {
    if (progress === value) return;
    const previous = progress;
    progress = value;
    let from = 0;
    for (const stroke of strokes) {
      const to = Number(stroke.dataset.end);
      if (previous < 0 || (Math.max(previous, progress) > from && Math.min(previous, progress) < to)) {
        const amount = Math.max(0, Math.min(1, (progress - from) / (to - from)));
        stroke.style.visibility = amount > 0 ? 'visible' : 'hidden';
        stroke.style.strokeDashoffset = String(1 - amount);
      }
      from = to;
    }
  }

  function animate(time: number) {
    const target = targetProgress();
    const gap = progress - target;
    if (reduced.matches || (Math.abs(gap) < 0.0005 && Math.abs(velocity) < 0.01)) {
      velocity = 0;
      frame = 0;
      draw(target);
      return;
    }

    // Critically damped spring, integrated in seconds for consistent motion at any refresh rate.
    const dt = Math.max(0, time - lastTime) / 1000;
    lastTime = time;
    const rate = 18;
    const decay = Math.exp(-rate * dt);
    const step = (velocity + rate * gap) * dt;
    velocity = (velocity - rate * step) * decay;
    draw(target + (gap + step) * decay);
    frame = requestAnimationFrame(animate);
  }

  function schedule() {
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(document.body);
  resize.observe(svg);
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', measure, { signal });
  reduced.addEventListener('change', schedule, { signal });
  document.addEventListener(
    'astro:before-swap',
    () => {
      controller.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
}

document.addEventListener('astro:page-load', () => {
  document.querySelectorAll<SVGSVGElement>('[data-handwriting]').forEach(mountHandwriting);
});

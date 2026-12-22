function mountGallery(gallery: HTMLElement) {
  const links = Array.from(gallery.querySelectorAll<HTMLAnchorElement>('a[data-kind]'));
  const dialog = gallery.querySelector('dialog')!;
  if (!links.length || !dialog.showModal) return;

  const stage = dialog.querySelector<HTMLElement>('[data-stage]')!;
  const error = stage.querySelector<HTMLElement>('[data-error]')!;
  const fileSlot = error.querySelector<HTMLElement>('[data-open-file]')!;
  const fileLink = document.createElement('a');
  fileLink.setAttribute('data-astro-reload', '');
  fileLink.textContent = fileSlot.dataset.openFile!;
  const caption = dialog.querySelector<HTMLElement>('[data-caption]')!;
  const counter = dialog.querySelector<HTMLElement>('[data-count]')!;
  const prev = dialog.querySelector<HTMLButtonElement>('[data-prev-media]')!;
  const next = dialog.querySelector<HTMLButtonElement>('[data-next-media]')!;
  prev.hidden = next.hidden = links.length === 1;
  let index = 0;
  let current: HTMLVideoElement | HTMLImageElement | undefined;

  function release() {
    if (!current) return;
    current.onerror = null;
    if (current instanceof HTMLVideoElement) {
      current.pause();
      current.removeAttribute('src');
      current.load();
    }
    current.remove();
    current = undefined;
  }

  function show(n: number) {
    release();
    index = (n + links.length) % links.length;
    const link = links[index];
    const label = link.dataset.title!;
    caption.textContent = label;
    counter.textContent = `${index + 1} / ${links.length}`;
    error.hidden = true;
    const media = link.dataset.kind === 'video' ? document.createElement('video') : new Image();
    current = media;
    media.onerror = () => {
      if (current !== media) return;
      release();
      fileLink.href = link.href;
      fileSlot.replaceChildren(fileLink);
      error.hidden = false;
    };
    if (media instanceof HTMLVideoElement) {
      media.controls = true;
      media.playsInline = true;
      media.setAttribute('aria-label', label);
    } else media.alt = label;
    stage.append(media);
    media.src = link.dataset.staticSrc && matchMedia('(prefers-reduced-motion: reduce)').matches
      ? link.dataset.staticSrc
      : link.href;
    if (media instanceof HTMLVideoElement) {
      // If the browser blocks playback the native play button remains available.
      void media.play().catch(() => {});
    }
  }

  links.forEach((link, i) => {
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      dialog.showModal();
      show(i);
    };
  });
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.close();
  dialog.onclose = release;
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  dialog.onkeydown = (event) => {
    if (event.target instanceof HTMLVideoElement) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  };
  let touch: Touch | undefined;
  stage.ontouchstart = (event) => {
    const start = event.touches[0];
    const onControls =
      current instanceof HTMLVideoElement && start.clientY > stage.getBoundingClientRect().bottom - 64;
    touch = !onControls && event.touches.length === 1 ? start : undefined;
  };
  stage.ontouchend = (event) => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(end.clientY - touch.clientY))
      show(index + (dx < 0 ? 1 : -1));
    touch = undefined;
  };
  document.addEventListener(
    'astro:before-swap',
    () => {
      release();
      dialog.close();
    },
    { once: true },
  );
}

document.addEventListener('astro:page-load', () => {
  document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(mountGallery);
});

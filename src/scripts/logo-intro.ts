export function playLogoIntro(brand: HTMLElement, hero: HTMLElement) {
  if (!hero.hasAttribute('data-intro-pending')) return;

  const loader = document.querySelector<HTMLElement>('#loader');
  const controller = new AbortController();
  const { signal } = controller;
  const themeObserver = new MutationObserver(finish);
  const image = new Image();
  image.className = 'logo-intro';
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let url: string | undefined;

  function finish() {
    hero.removeAttribute('data-intro-pending');
    themeObserver.disconnect();
    controller.abort();
    clearTimeout(timer);
    image.onload = null;
    image.onerror = null;
    image.remove();
    if (url) {
      URL.revokeObjectURL(url);
      url = undefined;
    }
  }

  async function start() {
    if (scrollY > 0) return finish();
    // Keep a stalled download from leaving the wordmark incomplete.
    timer = setTimeout(finish, 4000);
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    try {
      const response = await fetch(`/brand/logo-intro-${theme}.png`, { signal });
      if (!response.ok) return finish();
      const blob = await response.blob();
      if (signal.aborted) return;

      // A new URL restarts the APNG even when its bytes came from the HTTP cache.
      url = URL.createObjectURL(blob);
      image.onload = () => {
        clearTimeout(timer);
        brand.append(image);
        timer = setTimeout(finish, 2500); // 75 frames at 30 fps
      };
      image.onerror = finish;
      image.src = url;
    } catch {
      finish();
    }
  }

  function schedule() {
    timer = setTimeout(start, 200);
  }

  if (scrollY > 0) return finish();
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('scroll', finish, { passive: true, signal });
  if (loader?.dataset.ready === 'false') {
    loader.addEventListener('loader-ready', schedule, { once: true, signal });
  } else schedule();
  return finish;
}

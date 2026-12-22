import { saveCookie } from '../lib/cookies';

const root = document.documentElement;

function updateTheme(doc: Document) {
  const dark = root.dataset.theme === 'dark';
  const color = doc.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (color) color.content = dark ? '#1a1a1d' : '#f2f2f0';
  doc.querySelectorAll<HTMLSourceElement>('source[data-dark-cover]').forEach((source) => {
    source.media = dark ? 'all' : 'not all';
  });
}

document.addEventListener('astro:before-swap', (event) => {
  event.newDocument.documentElement.dataset.theme = root.dataset.theme;
  updateTheme(event.newDocument);
});

document.addEventListener('astro:before-preparation', (event) => {
  const link = event.sourceElement?.closest<HTMLAnchorElement>('[data-locale]');
  const thumb = link?.querySelector('.thumb');
  if (!link || !thumb) return;

  link.setAttribute('data-switching', '');
  const animation = Promise.allSettled(thumb.getAnimations().map((item) => item.finished));
  const load = event.loader;
  const reset = () => link.removeAttribute('data-switching');
  event.signal.addEventListener('abort', reset, { once: true });
  event.loader = async () => {
    try {
      await Promise.all([load(), animation]);
    } finally {
      event.signal.removeEventListener('abort', reset);
      if (!event.signal.aborted) {
        const panel = link.closest('details');
        if (panel) panel.open = false;
        reset();
      }
    }
  };
});

document.addEventListener('astro:page-load', () => {
  updateTheme(document);
  const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')!;
  const link = document.querySelector<HTMLAnchorElement>('[data-locale]')!;
  toggle.ariaChecked = String(root.dataset.theme === 'dark');
  toggle.onclick = () => {
    const dark = root.dataset.theme !== 'dark';
    root.setAttribute('data-theme-transition', '');
    root.dataset.theme = dark ? 'dark' : 'light';
    updateTheme(document);
    toggle.ariaChecked = String(dark);
    saveCookie('sdk_theme', root.dataset.theme);
  };
  link.onclick = () => {
    link.href = link.pathname + location.search + location.hash;
    saveCookie('sdk_locale', link.dataset.locale!);
  };
});

document.addEventListener('click', (event) => {
  const anchor = (event.target as Element).closest('a');
  for (const panel of document.querySelectorAll<HTMLDetailsElement>('.panel[open]')) {
    if (!panel.contains(event.target as Node) || (anchor && !anchor.hasAttribute('data-locale'))) {
      panel.open = false;
    }
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const panel = document.querySelector<HTMLDetailsElement>('.panel[open]');
  if (panel) {
    panel.open = false;
    panel.querySelector('summary')?.focus();
  }
});

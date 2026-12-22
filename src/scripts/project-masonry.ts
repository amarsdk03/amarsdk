document.addEventListener('astro:page-load', () => {
  const grid = document.querySelector<HTMLElement>('[data-project-index] .cards');
  if (!grid || typeof ResizeObserver === 'undefined') return;

  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.entry'));
  function sizeRows(entries: HTMLElement[]) {
    const spans = entries.map((card) => {
      const gap = parseFloat(getComputedStyle(card).marginBottom);
      return { card, rows: Math.ceil(card.getBoundingClientRect().height + gap) };
    });
    for (const { card, rows } of spans) {
      const span = `span ${Math.max(1, rows)}`;
      if (card.style.gridRowEnd !== span) card.style.gridRowEnd = span;
    }
  }

  grid.setAttribute('data-masonry', '');
  sizeRows(cards);
  const observer = new ResizeObserver((entries) => sizeRows(entries.map(({ target }) => target as HTMLElement)));
  cards.forEach((card) => observer.observe(card));
  document.addEventListener('astro:before-swap', () => observer.disconnect(), { once: true });
});

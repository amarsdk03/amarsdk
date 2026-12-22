import { playLogoIntro } from './logo-intro';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let dispose: (() => void) | undefined;
let generation = 0;

function reset() {
  generation++;
  dispose?.();
  dispose = undefined;
}

async function setup() {
  reset();
  const id = generation;
  const hero = document.querySelector<HTMLElement>('.hero');
  const target = document.querySelector<HTMLElement>('.hero-target');
  const brand = document.querySelector<HTMLElement>('.brand');
  if (!hero || !target || !brand || reduced.matches) return;
  // A scroll during the dynamic imports must also skip the intro.
  hero.toggleAttribute('data-intro-pending', scrollY === 0);
  const skipIntro = () => hero.removeAttribute('data-intro-pending');
  window.addEventListener('scroll', skipIntro, { once: true });
  dispose = () => window.removeEventListener('scroll', skipIntro);
  const modules = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).catch(() => null);
  if (generation !== id) return;
  dispose();
  if (!modules) return skipIntro();
  const [{ gsap }, { ScrollTrigger }] = modules;
  gsap.registerPlugin(ScrollTrigger);
  const context = gsap.context(() => {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 0,
        end: () => hero.offsetHeight * 0.74,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    timeline
      .fromTo(
        brand,
        {
          x: () =>
            target.getBoundingClientRect().left +
            target.offsetWidth / 2 -
            brand.offsetLeft -
            brand.offsetWidth / 2,
          y: () =>
            target.getBoundingClientRect().top +
            scrollY +
            target.offsetHeight / 2 -
            brand.offsetTop -
            brand.offsetHeight / 2,
          scale: () => target.offsetWidth / (brand.offsetWidth - 6),
        },
        { x: 0, y: 0, scale: 1, duration: 1, ease: 'none' },
        0,
      )
      .to('.word', { opacity: 0, duration: 0.65, ease: 'none' }, 0);
    brand.classList.add('moving');
  });
  const finishIntro = playLogoIntro(brand, hero);
  dispose = () => {
    finishIntro?.();
    context.revert();
    brand.classList.remove('moving');
  };
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', reset);
window.addEventListener('pagehide', reset);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) void setup();
});
reduced.addEventListener('change', setup);

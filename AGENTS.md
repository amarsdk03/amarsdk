## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Portfolio conventions

- Use Node 24 and npm. Run `npm run check` and `npm run build` after changes.
- Keep static output, native Astro components, strict TypeScript and Tailwind 4. Read `docs/ARCHITECTURE.md` and `docs/DESIGN_SYSTEM.md` for current decisions.
- Mirror routes in Italian and English using shared page components. Italian uses the root, English uses `/en/`.
- Keep UI text in both typed dictionaries. Edit projects in `src/content/projects/` with the schema from `src/content.config.ts`.
- Whenever working in this repository, check for changes to `src/i18n/it.ts` and update the corresponding entries in `src/i18n/en.ts` during the same task. Preserve intentional English wording and do not use external translation services.
- Use CSS for microinteractions, GSAP for the home logo only. Respect reduced motion. Clean up page-specific listeners and animations before ClientRouter swaps.
- Preserve the AS SVG paths and replay the intro on each home load when the hero is visible at the top and reduced motion is off. Use local Manrope for H1/H2 and Inter for body, navigation and cards.
- Keep original project videos in the ignored `media-source/` directory, outside the static build. Never publish or remove these originals as part of a cleanup. Treat Altro as a collection without a dedicated slug.
- Keep `media-web/` local. Store relative R2 keys in Markdown, configure the public origin with `PUBLIC_MEDIA_BASE_URL` and commit local images and WebP posters under `src/assets/projects/`. Keep Altro in `src/content/other/altro.md`. Update editorial dates manually.
- Check that galleries make no MP4 requests before interaction. Test keyboard and touch browsing across groups, playback teardown and the direct link on errors.
- Test light and dark themes, keyboard navigation, locale switching and the carousel on desktop and mobile. Keep original inspiration screenshots and the planning document intact.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

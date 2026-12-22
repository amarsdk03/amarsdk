import type { APIRoute } from 'astro';
import { limitedAccess } from '../../scripts/access-credentials.mjs';
import { url } from '../i18n/utils';
import { getProjects } from '../lib/projects';

export const GET: APIRoute = async ({ site }) => {
  const entries: string[] = [];
  if (!limitedAccess()) {
    const projects = await getProjects();
    const paths = ['/', '/about-me', '/contact-me', '/projects', ...projects.map(({ id }) => '/projects/' + id)];
    for (const locale of ['it', 'en'] as const) {
      for (const path of paths) {
        entries.push(`  <url><loc>${new URL(url(locale, path), site)}</loc></url>`);
      }
    }
  }
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

import type { APIRoute } from 'astro';
import { limitedAccess } from '../../scripts/access-credentials.mjs';

export const GET: APIRoute = ({ site }) => {
  const rules = limitedAccess()
    ? 'Disallow: /'
    : `Allow: /\nSitemap: ${new URL('/sitemap.xml', site)}`;
  return new Response(`User-agent: *\n${rules}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

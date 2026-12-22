import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import serveStatic from 'serve-static';
import {
  checkPassword,
  issueSession,
  readCredentials,
  sessionCookie,
  sessionSeconds,
  validSession,
} from './access-credentials.mjs';

const accessPath = '/access/';
const englishAccessPath = '/en/access/';
const loginPath = '/api/access';
const maxFormBytes = 8192;
const localOrigin = 'http://portfolio.local';

function destination(value, fallback = '/') {
  if (!value?.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return fallback;
  const url = new URL(value, localOrigin);
  if (url.origin !== localOrigin || url.pathname.startsWith('//') ||
    /^\/(?:api|(?:en\/)?access)(?:\/|$)/.test(url.pathname)) return fallback;
  return url.pathname + url.search;
}

function english(path) {
  return /^\/en(?:[/?]|$)/.test(path);
}

function accessLocation(next, error) {
  const query = new URLSearchParams({ next });
  if (error) query.set('error', error);
  return (english(next) ? englishAccessPath : accessPath) + '?' + query;
}

function redirect(res, location, status = 303) {
  res.writeHead(status, { Location: location }).end();
}

function respond(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message);
}

function respondJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
}

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

async function loginForm(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') return;
  if (Number(req.headers['content-length']) > maxFormBytes) return;
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > maxFormBytes) {
      req.resume();
      return;
    }
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

export function createAccessHandler(root, { secure, vercel = false, development = false, credentialsEnv = process.env }) {
  const serve = development ? undefined : serveStatic(root, {
    extensions: false,
    cacheControl: false,
    etag: false,
    lastModified: false,
  });
  const accessPages = new Map();

  async function showAccess(res, next, { invalid = false, head = false, inEnglish = english(next) } = {}) {
    const file = inEnglish ? 'en/access/index.html' : 'access/index.html';
    let html = accessPages.get(file);
    if (html === undefined) {
      html = await readFile(resolve(root, file), 'utf8');
      accessPages.set(file, html);
    }
    if (invalid) {
      html = html.replace('data-access-card', 'data-access-card data-access-invalid');
      html = html.replace(/(<input id="password"[^>]*?placeholder=")[^"]*("[^>]*?data-invalid-placeholder="([^"]*)")/, '$1$3$2');
    }
    html = html.replace('__PORTFOLIO_NEXT__', () => escapeAttribute(next));
    res.writeHead(invalid ? 401 : 200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    }).end(head ? undefined : html);
  }

  return async function accessHandler(req, res, nextMiddleware) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');

    try {
      const credentials = readCredentials(credentialsEnv);
      const base = new URL(`${secure ? 'https' : 'http'}://${req.headers.host}`).origin;
      const url = new URL(req.url, base);
      if (url.origin !== base) return respond(res, 400, 'Richiesta non valida.');
      const routedPath = vercel ? req.headers['x-sdk-portfolio-path'] : url.pathname;
      if (typeof routedPath !== 'string' || !routedPath.startsWith('/') || routedPath.startsWith('//') ||
        /[?#\\\u0000-\u001f]/.test(routedPath)) {
        return respond(res, 400, 'Percorso non valido.');
      }

      if (routedPath === loginPath) {
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST');
          return respond(res, 405, 'Metodo non consentito.');
        }
        if ((req.headers.origin && req.headers.origin !== url.origin) ||
          req.headers['sec-fetch-site'] === 'cross-site') {
          return respond(res, 403, 'Origine non consentita.');
        }
        const form = await loginForm(req);
        if (!form) return respond(res, 400, 'Modulo non valido.');
        const next = destination(form.get('next'));
        const json = req.headers.accept === 'application/json';
        if (!(await checkPassword(form.get('password'), credentials))) {
          if (json) return respondJson(res, 401, { error: 'password' });
          if (development) return redirect(res, accessLocation(next, 'password'));
          return await showAccess(res, next, { invalid: true });
        }
        const token = await issueSession(credentials, url.origin);
        res.setHeader('Set-Cookie', `${sessionCookie}=${token}; Max-Age=${sessionSeconds}; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`);
        if (json) return respondJson(res, 200, { next });
        return redirect(res, next);
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return respond(res, 405, 'Metodo non consentito.');
      }
      const head = req.method === 'HEAD';
      if (routedPath === '/robots.txt') {
        return respond(res, 200, 'User-agent: *\nDisallow: /\n');
      }
      const token = req.headers.cookie?.split(/;\s*/).find((part) => part.startsWith(`${sessionCookie}=`))?.slice(sessionCookie.length + 1);
      const signedIn = await validSession(token, credentials, url.origin);
      if (/^\/(?:en\/)?access\/?$/.test(routedPath)) {
        const inEnglish = english(routedPath);
        const next = destination(url.searchParams.get('next'), inEnglish ? '/en/' : '/');
        if (signedIn) return redirect(res, next, 302);
        if (development) return nextMiddleware();
        return await showAccess(res, next, { head, inEnglish });
      }
      if (!signedIn) {
        if (req.headers['sec-fetch-dest'] && req.headers['sec-fetch-dest'] !== 'document' ||
          req.headers.range) {
          return respond(res, 401, 'Accesso riservato.');
        }
        const next = destination(routedPath + url.search);
        return redirect(res, accessLocation(next), 302);
      }

      if (development) return nextMiddleware();
      req.url = routedPath + url.search;
      serve(req, res, (error) => {
        if (error) return respond(res, error.status ?? 500, 'File non disponibile.');
        req.url = english(routedPath) ? '/en/404/index.html' : '/404.html';
        res.statusCode = 404;
        serve(req, res, () => respond(res, 404, 'Pagina non trovata.'));
      });
    } catch (error) {
      console.error('Accesso al portfolio non disponibile:', error.name);
      if (res.headersSent) res.destroy();
      else respond(res, 503, 'Accesso temporaneamente non disponibile.');
    }
  };
}

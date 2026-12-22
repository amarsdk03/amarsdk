import { spawnSync } from 'node:child_process';
import { cp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { rolldown } from 'rolldown';
import { limitedAccess, readCredentials } from './access-credentials.mjs';

const locked = limitedAccess();
if (locked) readCredentials();
const project = await realpath(process.cwd());
const vercel = resolve(project, '.vercel');
const output = resolve(vercel, 'output');

async function removePreviousOutput() {
  await mkdir(output, { recursive: true });
  if (await realpath(output) !== output) throw new Error('Percorso di build Vercel non valido.');
  await rm(output, { recursive: true, force: true });
}

await removePreviousOutput();
const astro = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
  stdio: 'inherit',
});
if (astro.error) throw astro.error;
if (astro.status !== 0) process.exit(astro.status ?? 1);

let routes;
if (locked) {
  const fn = resolve(output, 'functions', '_limited-access.func');
  await mkdir(fn, { recursive: true });
  await cp('dist', resolve(fn, 'portfolio'), { recursive: true });
  const bundle = await rolldown({
    input: 'scripts/vercel-access.cjs',
    platform: 'node',
  });
  try {
    await bundle.write({ file: resolve(fn, 'index.cjs'), format: 'cjs', codeSplitting: false });
  } finally {
    await bundle.close();
  }
  await writeFile(resolve(fn, '.vc-config.json'), JSON.stringify({
    handler: 'index.cjs',
    runtime: 'nodejs24.x',
    launcherType: 'Nodejs',
    supportsResponseStreaming: true,
  }));
  routes = [{
    src: '^(/.*)$',
    dest: '/_limited-access',
    transforms: [{
      type: 'request.headers',
      op: 'set',
      target: { key: 'x-sdk-portfolio-path' },
      args: '$1',
    }],
  }];
} else {
  await cp('dist', resolve(output, 'static'), { recursive: true });
  routes = [
    { src: '^/access(?:/index\\.html)?/?$', status: 302, headers: { Location: '/' } },
    { src: '^/en/access(?:/index\\.html)?/?$', status: 302, headers: { Location: '/en/' } },
    { handle: 'filesystem' },
    { src: '^/(.*[^/])/?$', dest: '/$1/index.html', check: true },
    { handle: 'error' },
    { src: '^/en(?:/.*)?$', dest: '/en/404/index.html', status: 404 },
    { src: '^/.*$', dest: '/404.html', status: 404 },
  ];
}
await writeFile(resolve(output, 'config.json'), JSON.stringify({ version: 3, routes }, null, 2));
console.log(locked ? 'Output Vercel con accesso riservato.' : 'Output Vercel pubblico.');

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { limitedAccess, readCredentials } from './access-credentials.mjs';
import { createAccessHandler } from './access-server.mjs';

function accessEnvironment(root) {
  try {
    return { ...parseEnv(readFileSync(resolve(root, '.env'), 'utf8')), ...process.env };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return process.env;
  }
}

export default function devAccess() {
  return {
    name: 'amarsdk-dev-access',
    enforce: /** @type {const} */ ('pre'),
    /** @param {import('vite').ViteDevServer} server */
    configureServer(server) {
      const env = accessEnvironment(server.config.root);
      if (!limitedAccess(env)) return;
      readCredentials(env);
      server.middlewares.use(createAccessHandler(undefined, {
        secure: server.config.server.https != null && server.config.server.https !== false,
        development: true,
        credentialsEnv: env,
      }));
    },
  };
}

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { limitedAccess, readCredentials } from './access-credentials.mjs';
import { createAccessHandler } from './access-server.mjs';

if (limitedAccess()) {
  readCredentials();
  const args = process.argv.slice(2);
  const portIndex = args.indexOf('--port');
  const port = portIndex < 0 ? 4321 : Number(args[portIndex + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Porta di anteprima non valida.');
  createServer(createAccessHandler(resolve('dist'), { secure: false })).listen(port, '127.0.0.1', () => {
    console.log(`Anteprima protetta su http://127.0.0.1:${port}/`);
  });
} else {
  const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', ...process.argv.slice(2)], { stdio: 'inherit' });
  child.on('exit', (code) => { process.exitCode = code ?? 1; });
}

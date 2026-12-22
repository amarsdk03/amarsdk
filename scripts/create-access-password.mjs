import { makeCredentials } from './access-credentials.mjs';

async function promptPassword() {
  const { stdin, stderr } = process;
  if (!stdin.isTTY) throw new Error('Eseguire il comando in un terminale interattivo.');
  stderr.write('Password del portfolio (input nascosto): ');
  stdin.setEncoding('utf8');
  stdin.setRawMode(true);
  try {
    let value = '';
    for await (const chunk of stdin.iterator({ destroyOnReturn: false })) {
      for (const char of chunk) {
        if (char === '\u0003') return null;
        if (char === '\r' || char === '\n') return value;
        if (char === '\u007f' || char === '\b') value = Array.from(value).slice(0, -1).join('');
        else if (char >= ' ' && char !== '\u007f') value += char;
      }
    }
    return null;
  } finally {
    stdin.setRawMode(false);
    stdin.pause();
    stderr.write('\n');
  }
}

try {
  const password = await promptPassword();
  if (password !== null) {
    for (const [key, value] of Object.entries(await makeCredentials(password))) {
      console.log(`${key}=${value}`);
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

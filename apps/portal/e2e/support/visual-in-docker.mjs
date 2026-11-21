// Runs the visual tests with the browser inside the official Playwright Docker image, so screenshots match the
// Linux baselines on any machine. Tests and the app stay on this machine; the browser reaches localhost through
// the Playwright connection. Extra arguments go to `playwright test` (e.g. --update-snapshots).
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { version } = require('@playwright/test/package.json');
const image = `mcr.microsoft.com/playwright:v${version}-noble`;
const port = Number(process.env.E2E_BROWSER_PORT ?? 3555);
const name = `events-visual-${process.pid}`;

function docker(args, options = {}) {
  const result = spawnSync('docker', args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

// Docker accepts connections on the port before the server inside is up, so wait for its "Listening" line
async function waitForBrowserServer() {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    const logs = spawnSync('docker', ['logs', name], { encoding: 'utf8' });
    if (`${logs.stdout}${logs.stderr}`.includes('Listening on')) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`The browser in Docker did not start on port ${port}`);
}

if (docker(['info'], { stdio: 'ignore' }) !== 0) {
  console.error('Docker is not running. Start Docker Desktop and try again.');
  process.exit(1);
}

const started = docker([
  'run', '-d', '--rm', '--init', '--name', name,
  '-p', `127.0.0.1:${port}:${port}`,
  image,
  '/bin/sh', '-c', `npx -y playwright@${version} run-server --port ${port} --host 0.0.0.0`,
], { stdio: ['ignore', 'ignore', 'inherit'] });
if (started !== 0) process.exit(started);

const stop = () => spawnSync('docker', ['stop', name], { stdio: 'ignore' });
process.on('SIGINT', () => { stop(); process.exit(130); });

let code = 1;
try {
  await waitForBrowserServer();
  const run = spawn(
    'pnpm',
    ['exec', 'playwright', 'test', '--project=visual-desktop', '--project=visual-mobile', ...process.argv.slice(2)],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        PW_TEST_CONNECT_WS_ENDPOINT: `ws://127.0.0.1:${port}/`,
        // The app runs on this machine's localhost; let the browser in Docker reach it
        PW_TEST_CONNECT_EXPOSE_NETWORK: '<loopback>',
      },
    },
  );
  code = await new Promise((resolve) => run.on('exit', (exitCode) => resolve(exitCode ?? 1)));
} finally {
  stop();
}
process.exit(code);

import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const PREVIEW_URL = 'http://localhost:4173';
const SERVER_READY_TIMEOUT_MS = 15000;

function runSync(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function waitForServer(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server not ready yet
    }
    await delay(250);
  }
  throw new Error(`Preview server did not become ready at ${url} within ${timeoutMs}ms`);
}

function stopServer(serverProcess) {
  if (!serverProcess || serverProcess.killed || serverProcess.exitCode !== null) {
    return;
  }

  if (process.platform === 'win32' && serverProcess.pid) {
    spawnSync('taskkill', ['/pid', String(serverProcess.pid), '/T', '/F'], {
      stdio: 'ignore',
    });
  } else {
    serverProcess.kill('SIGTERM');
  }
}

async function main() {
  // 1. Build production bundle
  runSync(process.execPath, ['./node_modules/vite/bin/vite.js', 'build']);

  // 2. Start Vite preview server
  const serverProcess = spawn(
    process.execPath,
    ['./node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'],
    { stdio: 'ignore' }
  );

  const cleanup = () => stopServer(serverProcess);
  process.on('SIGINT', () => {
    cleanup();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    cleanup();
    process.exit(143);
  });

  let exitCode = 1;
  try {
    await waitForServer(PREVIEW_URL, SERVER_READY_TIMEOUT_MS);

    // 3. Run Playwright CLI and preserve exit code
    const testResult = spawnSync(
      process.execPath,
      ['./node_modules/@playwright/test/cli.js', 'test'],
      { stdio: 'inherit' }
    );
    exitCode = testResult.status ?? 1;
  } finally {
    cleanup();
  }

  process.exit(exitCode);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

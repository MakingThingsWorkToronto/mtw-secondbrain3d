// One foreground owner. Fixed ports and checkout identity; stop only owned servers.
import path from 'node:path';
import { createPreviewServer, project } from './serve.mjs';

const PREVIEW = 9100;
const TOOLS = 9101;
const owned = [];
let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  await Promise.all(owned.map(server => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections?.();
  })));
  process.exit(code);
}
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
process.on('message', message => { if (message === 'stop') void stop(); });
process.on('disconnect', () => void stop());

async function ours(port, service) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/__workspace`, { signal: AbortSignal.timeout(1500) });
    const health = await response.json();
    return health.ok === true && health.project?.id === project.id && health.service === service &&
      path.resolve(health.project.repoRoot ?? '').toLowerCase() === project.repoRoot.toLowerCase();
  } catch { return false; }
}
async function start(port, service) {
  if (await ours(port, service)) {
    console.log(`Reusing this checkout's ${service}: http://127.0.0.1:${port}/`);
    return;
  }
  const server = createPreviewServer(service);
  owned.push(server);
  await new Promise((resolve, reject) => {
    server.once('error', error => reject(new Error(`${service}: port ${port} is unavailable (${error.code}). Close the process holding this port; this project never chooses another port.`)));
    server.listen(port, '127.0.0.1', resolve);
  });
}
try {
  if (process.argv.length > 2) throw new Error('Usage: npm run dev (no port overrides)');
  await start(PREVIEW, 'preview');
  await start(TOOLS, 'assets');
  console.log(`Preview: http://127.0.0.1:${PREVIEW}/`);
  console.log(`Asset preview: http://127.0.0.1:${TOOLS}/ (same static project; author by editing source or using Blender)`);
  console.log(`Workspace ready: http://127.0.0.1:${PREVIEW}/`);
  console.log('Ctrl+C stops only the servers started by this launcher.');
} catch (error) { console.error(error.message); await stop(1); }

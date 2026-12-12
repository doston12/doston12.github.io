#!/usr/bin/env node
/**
 * G3 (internal links, default) and G9 (external links, --external) on the built site.
 * Serves dist/ with `astro preview` on a private port, crawls it with linkinator.
 */
import { spawn } from 'node:child_process';
import { LinkChecker } from 'linkinator';

const external = process.argv.includes('--external');
const port = Number(process.env.LINKS_PORT ?? 4323);
const base = `http://localhost:${port}/`;

const server = spawn('npx', ['astro', 'preview', '--port', String(port), '--ignore-lock'], { stdio: 'ignore' });
const stop = () => server.kill();

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Preview server did not start on ${base}`);
}

try {
  await waitForServer();
  const checker = new LinkChecker();
  const result = await checker.check({
    path: base,
    recurse: true,
    timeout: 15_000,
    retry: true,
    // Internal mode: skip every external URL. External mode: check them, but skip known placeholders.
    linksToSkip: external
      ? ['example\\.com', 'PLACEHOLDR1', 'linkedin\\.com'] // LinkedIn blocks bots (HTTP 999)
      : [`^(?!${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`],
  });
  const broken = result.links.filter((l) => l.state === 'BROKEN');
  console.log(`Checked ${result.links.length} links (${external ? 'external' : 'internal'}), broken: ${broken.length}`);
  for (const l of broken) console.log(`  ${l.status ?? 'ERR'} ${l.url}  ← on ${l.parent}`);
  process.exitCode = broken.length ? 1 : 0;
} finally {
  stop();
}

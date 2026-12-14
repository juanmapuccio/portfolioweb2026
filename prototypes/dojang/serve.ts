// Serves the prototype on the local network so a phone on the same Wi-Fi can open it.
import { networkInterfaces } from 'node:os';
import { gzipSync } from 'node:zlib';

const build = await Bun.build({ entrypoints: [`${import.meta.dir}/main.ts`], minify: true });
if (!build.success) throw new AggregateError(build.logs, 'the prototype did not build');
const code = await build.outputs[0].text();
const PORT = 4330;

Bun.serve({
  port: PORT,
  hostname: '0.0.0.0',
  fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === '/main.js') return new Response(code, { headers: { 'content-type': 'text/javascript' } });
    if (pathname === '/') return new Response(Bun.file(`${import.meta.dir}/index.html`));
    return new Response('not found', { status: 404 });
  }
});

console.log(`Script: ${(gzipSync(code).length / 1024).toFixed(0)} KB compressed (Three.js and the scene)`);
console.log(`Here:   http://localhost:${PORT}/`);
for (const address of Object.values(networkInterfaces()).flat()) {
  if (address && address.family === 'IPv4' && !address.internal) console.log(`Phone:  http://${address.address}:${PORT}/`);
}

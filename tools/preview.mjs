// Bun serves byte ranges directly from disk, including for long MP4 recordings.
import { realpath } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const server = Bun.serve({
  hostname: '127.0.0.1',
  // A browser can pause reads while it plays buffered minutes of the same recording.
  idleTimeout: 210,
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
    const missing = () => new Response('Not found', { status: 404 });
    try {
      const path = decodeURIComponent(new URL(request.url).pathname);
      if (path.split('/').some((part) => part.startsWith('.'))) return missing();
      const file = await realpath(join(root, path, path.endsWith('/') ? 'index.html' : ''));
      if (
        relative(root, file)
          .split(sep)
          .some((part) => part.startsWith('.'))
      )
        return missing();
      const data = Bun.file(file);
      if (!(await data.exists())) return missing();
      return new Response(data, { headers: { 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' } });
    } catch {
      return missing();
    }
  },
});
console.log(new URL('zh/', server.url).href);

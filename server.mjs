import http from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT || 3000);
const index = new URL('./index.html', import.meta.url);

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const pathname = req.url.split('?')[0];
  if (pathname !== '/' && pathname !== '/index.html') {
    res.writeHead(404).end();
    return;
  }

  try {
    const html = await readFile(index);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : html);
  } catch (error) {
    console.error(error.message);
    res.writeHead(500).end('Unable to load Role Radar.');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Role Radar: http://127.0.0.1:${server.address().port}`);
});

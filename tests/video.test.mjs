import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('the About video supports metadata requests and byte-range seeking', async t => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'ufoligo-video-'));
  process.env.UFOLIGO_DATA_DIR = dataDir;
  const { createServer } = await import('../server/server.mjs');
  const server = createServer();
  t.after(async () => {
    server.close();
    await once(server, 'close');
    await rm(dataDir, { recursive: true, force: true });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}/assets/ufoligo.mp4`;
  const file = await readFile(new URL('../assets/ufoligo.mp4', import.meta.url));
  const size = file.length;
  const head = await fetch(url, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-type'), 'video/mp4');
  assert.equal(head.headers.get('content-length'), String(size));
  assert.equal(head.headers.get('accept-ranges'), 'bytes');

  for (const [range, start, end] of [
    ['0-1', 0, 1],
    ['4096-8191', 4096, 8191],
    ['-32', size - 32, size - 1],
    [`${size - 64}-`, size - 64, size - 1],
  ]) {
    const response = await fetch(url, { headers: { Range: `bytes=${range}` } });
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('content-range'), `bytes ${start}-${end}/${size}`);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), file.subarray(start, end + 1));
  }
  const invalid = await fetch(url, { headers: { Range: `bytes=${size}-` } });
  assert.equal(invalid.status, 416);
  assert.equal(invalid.headers.get('content-range'), `bytes */${size}`);
});

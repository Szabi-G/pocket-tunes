// Run: node test/check-tags.mjs  — checks the ID3 reader against the sample MP3s.
import fs from 'node:fs'; import assert from 'node:assert';
const dir = new URL('.', import.meta.url);
(0, eval)(fs.readFileSync(new URL('../tags.js', dir), 'utf8'));
const load = n => new Blob([fs.readFileSync(new URL(n, dir))]);
for (const v of [3, 4]) {
  const t = await readTags(load(`sample-v${v}.mp3`));
  assert.equal(t.title, `Tëst Sóng v${v}`); assert.equal(t.artist, 'Claude Band'); assert.equal(t.album, 'Pocket Demo');
  const png = new Uint8Array(await t.art.arrayBuffer());
  assert.deepEqual([...png.slice(1, 4)], [80, 78, 71], 'cover should be a PNG'); assert.equal(t.art.type, 'image/png');
}
assert.deepEqual(await readTags(load('Some Artist - No Tags.mp3')), {});
console.log('tags ok');

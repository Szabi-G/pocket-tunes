// Reads title / artist / album / cover from an MP3's ID3v2.3 or v2.4 tag.
// shortcut: ID3v2.2 and unsynchronised tags are skipped (the filename is used instead); add them if real files show up without info.
async function readTags(file) {
  const tags = {};
  const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
  if (head[0] !== 73 || head[1] !== 68 || head[2] !== 51) return tags; // "ID3"
  const ver = head[3];
  if (ver < 3 || ver > 4) return tags;
  const b = new Uint8Array(await file.slice(10, 10 + syncsafe(head, 6)).arrayBuffer());
  let p = head[5] & 64 ? (ver === 4 ? syncsafe(b, 0) : u32(b, 0) + 4) : 0; // skip extended header
  while (p + 10 <= b.length) {
    const id = String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
    if (!/^[A-Z0-9]{4}$/.test(id)) break; // padding
    const n = ver === 4 ? syncsafe(b, p + 4) : u32(b, p + 4);
    const d = b.subarray(p + 10, p + 10 + n);
    p += 10 + n;
    if (id === 'TIT2') tags.title = text(d);
    else if (id === 'TPE1') tags.artist = text(d);
    else if (id === 'TALB') tags.album = text(d);
    else if (id === 'APIC' && !tags.art) {
      let i = 1;
      while (i < d.length && d[i]) i++;
      const mime = decode(0, d.subarray(1, i)) || 'image/jpeg';
      i = skipString(d, i + 2, d[0]); // past mime's null + picture type, then the description
      tags.art = new Blob([d.subarray(i)], { type: mime.includes('/') ? mime : 'image/' + mime });
    }
  }
  return tags;
}

const u32 = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
const syncsafe = (b, i) => (b[i] & 127) << 21 | (b[i + 1] & 127) << 14 | (b[i + 2] & 127) << 7 | (b[i + 3] & 127);
const text = d => decode(d[0], d.subarray(1)).replace(/\0[\s\S]*$/, '').trim();

function decode(enc, s) {
  const name = enc === 0 ? 'latin1' : enc === 3 ? 'utf-8' : enc === 2 || (s[0] === 0xFE && s[1] === 0xFF) ? 'utf-16be' : 'utf-16le';
  return new TextDecoder(name).decode(s);
}

function skipString(d, i, enc) {
  if (enc === 1 || enc === 2) { while (i + 1 < d.length && (d[i] || d[i + 1])) i += 2; return i + 2; }
  while (i < d.length && d[i]) i++;
  return i + 1;
}

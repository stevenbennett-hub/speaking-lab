// A minimal ZIP writer and reader for the narration review bundle (Nov 28, 2026). "Stored" entries only (MP3 does not
// compress), with CRC-32 checked on reading. The writer has no dependencies, so its source is embedded unchanged in the
// kit's narration-review.html (the browser builds the one-file export) and is used by the tests here. The reader is used by
// tests/tools/narration-stage.mjs --bundle. Anything other than a stored entry, a bad CRC or an unsafe name is refused.

// entries: [{ name: "path/in/zip", data: Uint8Array }] -> Uint8Array (a valid .zip file)
export function zipStore(entries) {
  var T = zipStore.T || (zipStore.T = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })());
  var crc = function (d) { var c = 0xFFFFFFFF; for (var i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  var enc = new TextEncoder(), parts = [], central = [], off = 0;
  var u16 = function (v) { return [v & 255, (v >>> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; };
  entries.forEach(function (e) {
    var name = enc.encode(e.name), d = e.data, c = crc(d);
    var common = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(d.length), u32(d.length), u16(name.length), u16(0));
    var head = new Uint8Array([].concat(u32(0x04034b50), common)); parts.push(head, name, d);
    central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), common, u16(0), u16(0), u16(0), u32(0), u32(off))), name);
    off += head.length + name.length + d.length;
  });
  var csize = central.reduce(function (s, p) { return s + p.length; }, 0);
  var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(csize), u32(off), u16(0)));
  var all = parts.concat(central, [end]), out = new Uint8Array(all.reduce(function (s, p) { return s + p.length; }, 0)), at = 0;
  all.forEach(function (p) { out.set(p, at); at += p.length; });
  return out;
}

// Buffer -> Map(name -> Buffer). Reads the central directory; stored entries only; CRC-32 verified; names must be relative
// paths without "..".
export function unzipStored(buf) {
  const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error("not a zip file");
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = new Map();
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("damaged zip directory");
    const method = buf.readUInt16LE(p + 10), c = buf.readUInt32LE(p + 16), size = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nl).toString("utf8"); p += 46 + nl + xl + cl;
    if (name.endsWith("/")) continue;
    if (method !== 0) throw new Error(name + ": compressed entry (only the review page's export is accepted)");
    if (/^\/|\\|(^|\/)\.\.(\/|$)/.test(name)) throw new Error(name + ": unsafe name");
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), data = buf.subarray(ds, ds + size);
    if (crc(data) !== c) throw new Error(name + ": damaged (CRC mismatch)");
    out.set(name, Buffer.from(data));
  }
  return out;
}

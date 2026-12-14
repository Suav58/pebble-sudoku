/**
 * ownVoices.ts
 *
 * Recordings made in the studio on this device: a parent, a teacher or a
 * volunteer reads the sentences, and the game in this browser plays them.
 * They stay in this browser (IndexedDB), like everything else the game
 * keeps, until the reader deletes them or packs them into a .zip to send
 * to the project by their own hand; nothing is ever sent from here.
 *
 * A take's key is "<narrative>/<lang>/<narrator>/<sentence>", the same path
 * a published recording has under public/audio/.
 */

function db(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open('pebble-sudoku-voices', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('takes');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

async function takes<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((ok, fail) => {
    const r = f(d.transaction('takes', mode).objectStore('takes'));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

export const keepTake = (key: string, clip: Blob) => takes('readwrite', s => s.put(clip, key));

export const getTake = (key: string) => takes<Blob | undefined>('readonly', s => s.get(key)).catch(() => undefined);

/** Every take kept on this device, by key; none when storage is refused. */
export const ownKeys = (): Promise<string[]> =>
  takes<IDBValidKey[]>('readonly', s => s.getAllKeys()).then(k => k.map(String)).catch(() => []);

/** One narrator's takes, in every narrative and language. */
export async function takesOf(narrator: string): Promise<[string, Blob][]> {
  const mine = (await ownKeys()).filter(k => k.split('/')[2] === narrator);
  const out: [string, Blob][] = [];
  for (const k of mine) { const b = await getTake(k); if (b) out.push([k, b]); }
  return out;
}

export const dropTake = (key: string) => takes('readwrite', s => s.delete(key));

export async function forgetNarrator(narrator: string) {
  for (const k of (await ownKeys()).filter(k => k.split('/')[2] === narrator)) await takes('readwrite', s => s.delete(k));
}

/** The file ending a browser really recorded in: Safari makes mp4, not webm. */
export const ending = (b: Blob) => (/mp4|aac/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'webm');

// ---------- a .zip, to hand the takes to the project ----------

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(d: Uint8Array): number {
  let c = 0xffffffff;
  for (const x of d) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** A plain .zip (stored, not compressed: the takes are compressed already). */
export async function zip(files: [string, Blob | string][]): Promise<Blob> {
  const parts: BlobPart[] = [], central: Uint8Array[] = [];
  let offset = 0;
  const enc = new TextEncoder();
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const [name, content] of files) {
    const data = typeof content === 'string' ? enc.encode(content) : new Uint8Array(await content.arrayBuffer());
    const path = enc.encode(name), crc = crc32(data);
    const head = (sig: number, extra: number) => {
      const h = new DataView(new ArrayBuffer(extra));
      h.setUint32(0, sig, true);
      return h;
    };
    const local = head(0x04034b50, 30 + path.length);
    local.setUint16(4, 20, true); local.setUint16(6, 0x800, true); // UTF-8 names
    local.setUint16(10, time, true); local.setUint16(12, date, true);
    local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, path.length, true);
    new Uint8Array(local.buffer).set(path, 30);
    const cen = head(0x02014b50, 46 + path.length);
    // Made on Unix (3), so no unzip reads the names in a DOS code page.
    cen.setUint16(4, (3 << 8) | 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x800, true);
    cen.setUint16(12, time, true); cen.setUint16(14, date, true);
    cen.setUint32(38, 0o100644 << 16, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
    cen.setUint16(28, path.length, true); cen.setUint32(42, offset, true);
    new Uint8Array(cen.buffer).set(path, 46);
    parts.push(local.buffer, data);
    central.push(new Uint8Array(cen.buffer));
    offset += 30 + path.length + data.length;
  }
  const size = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

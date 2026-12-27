// muat.js - mengunduh berkas dengan sabar: diulang bila internet putus, diperiksa utuh, antre menurut kepentingan, disimpan di perangkat
import { VERSI, G, kabar } from './inti.js';
import { jeda } from './alat.js';
const ANTRE = [], KERJA = new Map(), TUNGGU = [400, 900, 1800, 3500, 6000, 9000], NAMA = 'satria-' + VERSI; let jalan = 0, macet = 0, laci = null;
export const tunggu = (janji, ms) => Promise.race([Promise.resolve(janji).catch(() => null), jeda(ms)]);   // jangan pernah menahan cerita lebih lama dari ini
// ---- laci: berkas yang sudah utuh disimpan di perangkat, jadi kunjungan berikutnya tidak bergantung pada sinyal
const bukaLaci = () => laci ||= (async () => { try { if (G.uji || !self.caches) return null; for (const k of await caches.keys()) if (k.startsWith('satria-') && k !== NAMA) await caches.delete(k); return await caches.open(NAMA); } catch { return null; } })();
const utuh = (url, b) => { if (!b.byteLength) return false; if (!url.endsWith('.glb')) return true; if (b.byteLength < 20) return false; const d = new DataView(b); return d.getUint32(0, true) === 0x46546C67 && d.getUint32(8, true) === b.byteLength; };
// ---- tanda "internet terputus"
function aturMacet(n) { macet = Math.max(0, macet + n); let e = document.getElementById('sinyal'); if (!e && macet) { e = document.createElement('div'); e.id = 'sinyal'; e.setAttribute('role', 'status'); e.textContent = 'Internet terputus. Sedang mencoba lagi…'; document.body.append(e); } e?.classList.toggle('ada', macet > 0); kabar('sinyal', macet); }
const daring = () => navigator.onLine !== false ? null : new Promise((r) => { const t = setTimeout(r, 8000); addEventListener('online', () => { clearTimeout(t); r(); }, { once: true }); });
async function sekali(url, n) {                                                   // berhenti bila 15 detik tidak ada data yang datang
  const c = new AbortController(); let t = setTimeout(() => c.abort(), 15000); const lagi = () => { clearTimeout(t); t = setTimeout(() => c.abort(), 15000); };
  try {
    const r = await fetch(url, { signal: c.signal, cache: n ? 'reload' : 'default' }); if (!r.ok) throw Object.assign(new Error(`${url}: ${r.status}`), { status: r.status }); lagi(); let b;
    if (r.body?.getReader) { const p = r.body.getReader(), K = []; let u = 0; for (;;) { const { done, value } = await p.read(); if (done) break; K.push(value); u += value.length; lagi(); } const a = new Uint8Array(u); let i = 0; for (const k of K) { a.set(k, i); i += k.length; } b = a.buffer; } else b = await r.arrayBuffer();
    if (!utuh(url, b)) throw new Error(url + ' tidak utuh'); return b;
  } finally { clearTimeout(t); }
}
async function kerjakan(k) {
  const L = await bukaLaci(); if (L) try { const r = await L.match(k.url); if (r) { const b = await r.arrayBuffer(); if (utuh(k.url, b)) return b; await L.delete(k.url); } } catch {}
  let tanda = false; const beri = (y) => { if (y !== tanda) { tanda = y; aturMacet(y ? 1 : -1); } };
  try {
    for (let n = 0; ; n++) {
      try { const b = await sekali(k.url, n); if (L) L.put(k.url, new Response(b)).catch(() => {}); return b; }
      catch (e) { if ((e.status === 404 && n >= 2) || (k.pr < 1 && n >= 5)) throw e; if (n >= 1 && k.pr >= 1) beri(true); await daring(); await jeda(TUNGGU[Math.min(n, 5)] * (.8 + Math.random() * .4)); }
    }
  } finally { beri(false); }
}
function pompa() { while (jalan < 6 && ANTRE.length) { ANTRE.sort((a, b) => b.pr - a.pr); if (ANTRE[0].pr < 1 && jalan >= 2) return; const k = ANTRE.shift(); jalan++; kerjakan(k).then(k.ya, k.tidak).finally(() => { jalan--; KERJA.delete(k.url); pompa(); }); } }
// pr 2 = harus ada sekarang, 1 = dekat pemain, 0 = disiapkan diam-diam. Yang penting diulang terus sampai berhasil.
export function unduh(url, pr = 1) {
  const a = KERJA.get(url); if (a) { a.pr = Math.max(a.pr, pr); return a.janji; }
  const k = { url, pr }; k.janji = new Promise((ya, tidak) => { k.ya = ya; k.tidak = tidak; }); KERJA.set(url, k); ANTRE.push(k); pompa(); return k.janji;
}
export const naikkan = (url, pr) => { const a = KERJA.get(url); if (a) a.pr = Math.max(a.pr, pr); };
export const unduhJson = (url, pr) => unduh(url, pr).then((b) => JSON.parse(new TextDecoder().decode(b)));
// ---- gambar: <img> yang gagal dimuat dicoba lagi sendiri
addEventListener('error', (e) => { const i = e.target; if (!(i instanceof HTMLImageElement)) return; const s = i.getAttribute('src'); if (!s || s.startsWith('data:') || s.startsWith('blob:')) return; const d = s.split('?')[0], n = i._dasar === d ? i._ke + 1 : 1; i._dasar = d; i._ke = n; if (n > 8) return; setTimeout(async () => { await daring(); if (i.getAttribute('src') === s) i.src = `${d}?u=${n}`; }, TUNGGU[Math.min(n - 1, 5)]); }, true);
const SIMPAN = []; const satuGambar = (u, n = 0) => new Promise((r) => { const i = new Image(); i.onload = () => { SIMPAN.push(i); r(); }; i.onerror = () => { if (n >= 5) return r(); setTimeout(() => satuGambar(u, n + 1).then(r), TUNGGU[n]); }; i.src = n ? `${u}?u=${n}` : u; });
// ---- sambil bermain, siapkan sisanya satu per satu supaya semua tokoh sudah ada sebelum pemain sampai di sana
export async function siapkanSisa(gambar, model) { for (const g of gambar) await satuGambar(g); if (navigator.connection?.saveData || !await bukaLaci()) return; for (const m of model) { try { if (!await (await bukaLaci()).match(m)) await unduh(m, 0); } catch {} await jeda(120); } }

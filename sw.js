// Service worker: simpan semua aset ke penyimpanan HP saat pertama dibuka, lalu dibaca dari HP.
// Kalau mengganti file aset (gambar/sprite), naikkan VER (v1 -> v2) supaya HP mengunduh ulang.
const VER='v3',CACHE='kebun-'+VER;
const FILES=['./','index.html','aset_ui.js','aset_karakter.js','texture/tanah_coklat.png','texture/tanah_hijau.png','bangunan/rumah_kebun.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kebun-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const page=r.mode==='navigate'||r.url.endsWith('index.html');
 if(page){ // halaman: coba internet dulu (supaya update kode ikut), kalau offline pakai simpanan
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))
 }else{ // aset: ambil dari HP dulu, tidak perlu internet
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res})))
 }});

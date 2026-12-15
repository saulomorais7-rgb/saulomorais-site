// Funciona sem internet: guarda a tela e as fotos. Filme e PDF só com conexão.
// Ao mudar o aplicativo ou uma foto, subir o número da VERSAO.
const VERSAO = 'vale-v3';
const BASE = ["./","app.css?v=3","app.js?v=3","manifest.webmanifest","icons/icone-192.png","../img/rua-noite.jpg","../img/filme-capa.jpg","../img/fachada-vertical.jpg","../img/rosa.svg","../img/sala-vertical.jpg","../img/cozinha-vertical.jpg","../img/suite-vertical.jpg","../img/gourmet-vertical.jpg","../img/entrada-vertical.jpg","../img/superior-vertical.jpg","../img/planta-terreo.jpg","../img/planta-superior.jpg"];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('vale-') && k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.includes('/media/')) return;
  const fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonte) return;
  const guardar = r => {
    if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
    return r;
  };
  if (fonte || /\.(jpg|png|svg)$/.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(guardar)));
  } else {
    e.respondWith(fetch(e.request).then(guardar).catch(() => caches.match(e.request)));
  }
});

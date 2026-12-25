// Guarda a página para abrir sem internet. VERSAO e ARQUIVOS são preenchidos por monta.sh.
const VERSAO = '@VERSAO@', ARQUIVOS = ['./', @ARQUIVOS@];
addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache:'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSAO).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch:true }).then(r => r || fetch(e.request))) });

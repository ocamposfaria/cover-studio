// Pixel art da cena: ratinha vampira, labubu, gato, presentes, guitarra, amp e interface.
// Cada desenho é pintado uma vez, ganha volume (luz de cima à esquerda) e um contorno no tom da própria cor.
const folha = (w, h) => Object.assign(document.createElement('canvas'), { width:w, height:h });
function pinta(w, h, desenho, contorno = .36) {   // contorno: 0 = sem, maior = mais claro
    // devolve um canvas com 1 px de margem
  const c = folha(w + 2, h + 2), k = c.getContext('2d', { willReadFrequently:true }); k.translate(1, 1);
  const r = (cor, x, y, a = 1, b = 1) => { k.fillStyle = cor; k.fillRect(Math.round(x), Math.round(y), a, b) };
  const forma = ([base, clara, escura], linhas) => {   // linhas: [y, x, largura, altura]
    const m = new Set(), t = (x, y) => m.has(y * 200 + x + 50);
    for (const [y, x, a, b = 1] of linhas) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) m.add((y + j) * 200 + x + i + 50);
    for (const v of m) { const x = v % 200 - 50, y = Math.floor(v / 200); r(!t(x + 1, y) || !t(x, y + 1) || !t(x + 1, y + 1) ? escura : !t(x - 1, y) || !t(x, y - 1) ? clara : base, x, y) }
  };
  const par = g => { g((a, n = 1) => a); g((a, n = 1) => w - a - n) };
  desenho({ r, forma, par, k });
  if (contorno) {
    const W = w + 2, H = h + 2, im = k.getImageData(0, 0, W, H), d = im.data, o = new Uint8ClampedArray(d);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4; if (d[p + 3]) continue;
      for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const u = x + a, v = y + b, q = (v * W + u) * 4; if (u < 0 || v < 0 || u >= W || v >= H || d[q + 3] < 255) continue;
        o[p] = d[q] * contorno + 12; o[p + 1] = d[q + 1] * contorno * .8 + 8; o[p + 2] = d[q + 2] * contorno + 24; o[p + 3] = 255; break } }
    k.putImageData(new ImageData(o, W, H), 0, 0);
  }
  return c;
}
const guardados = {}, guarda = (chave, f) => guardados[chave] ??= f();
const poe = (k, c, x, y) => k.drawImage(c, Math.round(x) - 1, Math.round(y) - 1);
const espelho = c => { const e = folha(c.width, c.height), k = e.getContext('2d'); k.scale(-1, 1); k.drawImage(c, -c.width, 0); return e };

/* ---------- ratinha vampira, 26x32 ---------- */
function ratinha(k, x, y, { pisca = false, brava = false, sorriso = false, enjoada = false, passo = 0, cartman = false } = {}) {
  poe(k, guarda(`ratinha${+pisca}${+brava}${+sorriso}${+enjoada}${passo}${+cartman}`, () => pinta(26, 32, ({ r, forma, par }) => {
    const G = enjoada ? ['#b3cf9c', '#d5e8c0', '#86a873'] : ['#c4b1d9', '#dfd3ee', '#a28dbf'], P = '#ff9eb5', K = '#1b1230', V = '#d42f4c';
    if (!cartman) { r('#e8859f', 20, 29, 4, 2); r('#e8859f', 23, 25, 2, 5); r('#ffb3c6', 23, 25, 1, 4); r('#c9657f', 20, 30, 3, 1) }                        // rabo
    if (cartman) {   // casaco vermelho, luvas amarelas, calça marrom
      forma(['#7a4a2b', '#96603a', '#5a3420'], [[28, 6, 14, 3]]); for (const pe of [6, 14]) r('#1b1230', pe, 31 - (passo && (passo === 1) === (pe < 13) ? 1 : 0), 6, 1);
      forma(['#d8343f', '#f0686a', '#a3213a'], [[19, 5, 16], [20, 4, 18], [21, 3, 20], [22, 2, 22, 4], [26, 3, 20, 3]]); r('#a3213a', 12, 21, 1, 8); [22, 25, 27].forEach(y => r('#1b1230', 14, y));
      par(m => r('#a3213a', m(6), 23, 1, 4)); for (const a of [2, 20]) forma(['#f9c74f', '#ffe58a', '#d99a2b'], [[26, a, 4, 3]]);   // a manga vai até a luva
    } else {
    forma(['#241940', '#43326e', '#150d28'], [[20, 7, 12, 2], [22, 6, 14, 2], [24, 5, 16, 3], [27, 4, 18, 4]]);                               // capa
    par(m => { r(V, m(6, 3), 23, 3, 7); r('#8f1c36', m(8), 23, 1, 7); r('#ef5570', m(6), 24, 1, 5); r('#241940', m(4, 2), 29, 2, 2) });
    forma(G, [[21, 9, 8, 2], [23, 8, 10, 6], [29, 9, 8]]); r('#f3ebf9', 11, 24, 4, 1); r('#f3ebf9', 10, 25, 6, 4); r('#ddcfe9', 11, 29, 4, 1);   // corpo
    par(m => { r(G[2], m(9), 24, 1, 3); r(G[1], m(8, 2), 26, 2, 2); const pe = m(8, 4), h = passo && (passo === 1) === (pe < 13) ? 1 : 0; r(P, pe, 30 - h, 4, 2); r('#ffc2d1', pe, 30 - h, 3, 1); r('#d9708c', m(9), 31 - h); r('#d9708c', m(11), 31 - h) });
    }
    for (const e of [0, 1]) { const X = (a, w) => e ? 26 - a - w : a;                                                                          // orelhas
      forma(G, [[2, X(4, 4), 4], [3, X(3, 6), 6], [4, X(2, 8), 8, 4], [8, X(3, 7), 7, 2]]); r('#e97f9d', X(4, 4), 4, 4, 4); r(P, X(4, 4), 5, 4, 3); r('#ffc2d1', X(4, 2), 6, 2, 2) }
    forma(G, [[7, 7, 12], [8, 5, 16, 2], [10, 4, 18, 7], [17, 5, 16, 2], [19, 7, 12]]); r(G[1], 11, 6, 2, 2); r(G[1], 14, 7, 1, 2); r(G[1], 7, 9, 4, 1);
    par(m => { r(enjoada ? '#93b87a' : '#ff9fb8', m(4, 3), 16, 3, 2); r(enjoada ? '#7da366' : '#ff86a4', m(5), 17) });
    if (enjoada) par(m => { r(K, m(6), 11); r(K, m(7), 12); r(K, m(8, 2), 13, 2, 1); r(K, m(7), 14); r(K, m(6), 15) });   // >_<
    else if (sorriso) par(m => { r(K, m(6), 13); r(K, m(7, 2), 12, 2, 1); r(K, m(9), 13); r(K, m(5), 12) });
    else if (pisca) par(m => { r(K, m(6, 4), 14, 4, 1); r(K, m(5), 13) });
    else for (const a of [7, 16]) { r(K, a, 11, 3, 5); r('#fff', a, 11, 1, 2); r('#fff', a + 2, 14) }                                            // o olhar do ícone
    r('#e8557a', 12, sorriso ? 14 : 15, 2, 1);
    if (sorriso) {   // sorrisão de dentes fechados
      r('#3a0f22', 6, 15, 14, 1); r('#3a0f22', 6, 16, 14, 2); r('#3a0f22', 7, 18, 12, 2); r('#3a0f22', 9, 20, 8, 1);
      for (let i = 0; i < 12; i++) { const c = i % 2 ? '#dcd2ea' : '#fff'; r(c, 7 + i, 16, 1, 2); if (i > 0 && i < 11) r(c, 7 + i, 18); if (i > 1 && i < 10) r(c, 7 + i, 19) }
      r('#a898c4', 8, 18, 10, 1); par(m => r('#fff', m(8), 16, 1, 3));   // fechados: só uma linha fina entre as fileiras
    } else if (enjoada) { [10, 12, 14].forEach(a => { r(K, a, 18); r(K, a + 1, 17) });
    } else if (brava) {
      par(m => { r(K, m(5, 2), 9, 2, 1); r(K, m(7, 2), 10, 2, 1); r('#ff5d7a', m(4, 3), 16, 3, 2) }); r(K, 11, 17, 4, 1); r(K, 10, 18); r(K, 15, 18); par(m => r('#fff', m(11), 18));
    } else { r(K, 9, 16); r(K, 16, 16); r(K, 10, 17, 6, 1); par(m => r('#fff', m(10), 18, 1, 2)) }
    if (cartman) { forma(['#2fb3c9', '#7fe0ec', '#1f8199'], [[2, 9, 8], [3, 7, 12], [4, 6, 14, 3]]); forma(['#f9c74f', '#ffe58a', '#d99a2b'], [[7, 4, 18, 2]]); forma(['#f9c74f', '#ffe58a', '#d99a2b'], [[0, 11, 4, 2]]); return }   // gorro
    par(m => { r('#241940', m(5, 2), 19, 2, 3); r('#241940', m(4), 18, 1, 3); r(V, m(7, 2), 20, 2, 2) });                                      // gola alta
    r(V, 9, 21, 8, 1); r('#f9c74f', 12, 21, 2, 3); r('#ff5d7a', 12, 22, 2, 1);
    forma([V, '#ff6d86', '#8f1c36'], [[4, 14, 3], [5, 14, 3, 3], [4, 19, 3], [5, 19, 3, 3]]); r('#8f1c36', 17, 5, 2, 2); r('#ff6d86', 17, 5);   // laço
  })), x, y);
}

/* ---------- labubu, 26x32 ---------- */
function labubu(k, x, y, { pisca = false, gorro = false, aceno = -1, lingua = 0, vampiro = false, amor = 0, dorme = 0 } = {}) {
  poe(k, guarda(`labubu${+pisca}${+gorro}${aceno}/${lingua}${+vampiro}${amor}${dorme}`, () => pinta(28, 35, ({ r, forma, k }) => {   // a cabeça fica 1 px acima da dela
    k.translate(1, 1); const desce = n => k.translate(0, n); const par = g => { g((a, n = 1) => a); g((a, n = 1) => 26 - a - n) };
    const F = ['#e2bf94', '#efd2a9', '#cda679'], S = vampiro ? ['#e0d4ee', '#f3ebfa', '#cfc0e2'] : ['#f8cfb2', '#ffdfc9', '#eab897'], B = '#2b1a16';
    for (const e of [0, 1]) { const X = (a, w) => e ? 26 - a - w : a; forma(F, [[0, X(6, 4), 4], [1, X(5, 6), 6, 9]]); r('#d98f7e', X(7, 2), 2, 2, 5); r('#f2b3a0', X(7, 2), 4, 2, 3) }
    desce(1); forma(F, [[19, 8, 10], [20, 7, 12, 9], [29, 8, 10]]); r(F[1], 10, 25, 6, 3); r(F[1], 11, 28, 4, 1);
    par(m => { r(F[2], m(8, 4), 29, 4, 1); r(S[0], m(7, 5), 30, 5, 2); r(S[1], m(7, 5), 30, 4, 1); r(S[2], m(8), 31); r(S[2], m(10), 31) });
    const braco = (a, sobe) => { const d = a > 13 ? 1 : -1;
      if (sobe < 0) { r(F[0], a, 21, 3, 5); r(F[2], d > 0 ? a : a + 2, 21, 1, 5); r(S[0], a, 26, 3, 2); r(S[2], a, 27, 3, 1) }
      else { r(F[0], a + d, 19, 3, 4); r(F[0], a + d * 3, 17, 3, 4); r(F[2], a + d * 3, 20, 3, 1); r(S[0], a + d * (4 + sobe), 14, 3, 3); r(S[1], a + d * (4 + sobe), 14, 2, 1) } };
    braco(5, -1); braco(18, aceno);
    desce(-3); forma(F, [[9, 7, 12], [10, 5, 16, 2], [12, 3, 20, 9], [21, 5, 16], [22, 7, 12]]); r(F[1], 11, 8, 4, 1);                                   // capuz
    r(S[0], 7, 11, 12, 1); r(S[0], 5, 12, 16, 8); r(S[0], 7, 20, 12, 1);                                                                       // rosto liso
    par(m => { r(amor ? '#ff7d8f' : '#f5a898', m(5, 2), 17, 2, amor ? 2 : 1) });
    if (amor) par(m => { const a = m(5, 5), b = amor > 1 ? 11 : 12; ['XX.XX', 'XXXXX', 'XXXXX', '.XXX.', '..X..'].forEach((l, j) => [...l].forEach((p, i) => p === 'X' && r(j > 2 ? '#d61f50' : '#ff3d6e', a + i, b + j))); r('#ffc2d1', a + 1, b) });
    else if (dorme) par(m => { r(B, m(6), 14); r(B, m(7, 2), 15, 2, 1); r(B, m(9), 14) });   // sono tranquilo
    else if (pisca) par(m => { r(B, m(5, 2), 12, 2, 1); r(B, m(7), 13); r(B, m(5, 4), 14, 4, 1); r(B, m(7), 15); r(B, m(5, 2), 16, 2, 1) });   // três risquinhos que se encontram perto do nariz
    else par(m => { r(B, m(6, 3), 13, 3, 3); r('#fff', m(6, 3), 13); r(vampiro ? '#d42f4c' : '#7a4630', m(6, 3) + (vampiro ? 1 : 2), vampiro ? 14 : 15, vampiro ? 2 : 1, vampiro ? 2 : 1) });
    r('#b5554f', 12, 16, 2, 1); r('#e08a80', 12, 16);
    if (dorme) { r(B, 11, 18, 4, 1); r(B, 10, 17); r(B, 15, 17); r('#fff', 11, 19); r('#fff', 14, 19) } else { par(m => { r(B, m(7), 17); r(B, m(8), 18) });
    r(B, 9, 19, 8, 1); [9, 11, 14, 16].forEach(a => r('#fff', a, 20)) }                                                                       // sorriso com dentinhos
    if (vampiro) par(m => { r('#fff', m(9), 20, 1, 2); r('#241940', m(4, 3), 22, 3, 11); r('#d42f4c', m(7), 22, 1, 10); r('#43326e', m(4), 23, 1, 9) });
    if (lingua) { r(B, 9, 18, 8, 2); r('#ff5d7a', 11, 19, 4, 2 + lingua); r('#ff8fa3', 11, 19, 1, 1 + lingua); r('#d43f62', 13, 19, 1, 1 + lingua) }
    r('#6f5a48', 10, 23); r('#6f5a48', 15, 23); r('#6f5a48', 11, 24); r('#6f5a48', 14, 24); r('#d42f4c', 12, 24, 2, 2); r('#ff8fa3', 12, 24);      // palheta no cordão
    if (gorro) { forma(['#d42f4c', '#ff6d86', '#8f1c36'], [[1, 13, 7], [2, 11, 9], [3, 10, 9], [4, 9, 9, 3]]); forma(['#fff', '#fff', '#cfd9f0'], [[7, 7, 12, 3], [2, 19, 4, 4]]) }
  }, .52)), x - 1, y - 2);
}

/* ---------- labubu deitado: 0 = de lado, com o rosto deitado junto; 1 = caído de costas, visto pelos pés ---------- */
let jeitoDeitado = 0;
const labubuDeitado = (k, x, y, cheio) => jeitoDeitado ? labubuDeCostas(k, x, y, cheio) : k.drawImage(guarda('deitado' + +cheio, () => {
  const e = folha(30, 36), c = folha(36, 32), q = c.getContext('2d'); labubu(e.getContext('2d'), 2, 2, { dorme:1 });
  const vira = (de, ate, desce) => { q.save(); q.beginPath(); q.rect(de, 0, ate - de, 32); q.clip(); q.setTransform(0, 1, 1, 0, 0, desce); q.drawImage(e, 0, 0); q.restore() };   // troca x por y: a cabeça vai para a esquerda e a luz continua em cima
  vira(21, 36, cheio ? 2 : 3); vira(0, 21, 0); return c;
}), Math.round(x), Math.round(y) + 5);
const labubuDeCostas = (k, x, y, cheio) => poe(k, guarda('costas' + +cheio, () => pinta(30, 22, ({ r, forma, par }) => {
  const F = ['#e2bf94', '#efd2a9', '#cda679'], S = ['#f8cfb2', '#ffdfc9', '#eab897'], B = '#2b1a16', V = ['#d42f4c', '#ff6d86', '#8f1c36'], c = cheio ? 0 : 1;
  for (const e of [0, 1]) { const X = (a, w) => e ? 30 - a - w : a; forma(F, [[1, X(2, 4), 4], [2, X(1, 7), 7, 2], [4, X(2, 8), 8, 3]]); r('#f2b3a0', X(3, 3), 3, 3, 1); r('#f2b3a0', X(4, 4), 4, 4, 2) }   // orelhas abertas na neve
  forma(F, [[3, 8, 14], [4, 5, 20], [5, 4, 22, 9]]); r(S[0], 7, 6, 16, 8); r(S[0], 6, 7, 18, 6);                                                     // rosto, lá atrás
  par(m => { r(B, m(8), 7); r(B, m(9, 2), 8, 2, 1); r(B, m(11), 7); r('#f5a898', m(7, 2), 10, 2, 1) }); r('#b5554f', 14, 9, 2, 1); r(B, 13, 11, 4, 1); r('#fff', 13, 12); r('#fff', 16, 12);
  forma(V, [[0, 10, 9], [1, 8, 13, 2]]); forma(['#fff', '#fff', '#cfd9f0'], [[3, 8, 14, 2], [0, 21, 4, 4]]);                                            // gorro
  forma(F, [[12 + c, 9, 12], [13 + c, 6, 18], [14 + c, 5, 20, 7 - c]]); r(F[1], 11, 14 + c, 8, 4);                                                 // barriga, que sobe e desce
  par(m => { r(S[0], m(2, 3), 13, 3, 3); r(S[2], m(2, 3), 15, 3, 1) });                             // mãos
  par(m => { forma(S, [[13, m(5, 6), 6], [14, m(4, 8), 8, 6], [20, m(5, 6), 6]]); r('#f08ca0', m(6, 4), 17, 4, 3); r('#ffb3c1', m(6, 4), 17, 4, 1); for (const a of [5, 7, 9]) r('#f08ca0', m(a), 15, 1, 1) });   // solas dos pés
}, .52)), x + 1, y + 10);

/* ---------- queijo, 14x10; mordidas de 0 a 3 ---------- */
const queijo = (k, x, y, mordidas = 0) => mordidas < 4 && poe(k, guarda('queijo' + mordidas, () => pinta(14, 10, ({ r, k }) => {
  for (let i = 0; i < 5; i++) r('#ffe58a', 8 - i * 2, i, 4 + i * 2, 1); r('#f9c74f', 0, 4, 14, 6); r('#ffe58a', 0, 4, 14, 1); r('#e0a12e', 0, 9, 14, 1); r('#fff3b0', 0, 4, 5, 1); r('#d99a2b', 13, 1, 1, 9);
  [[2, 6, 2, 2], [6, 5, 2, 1], [9, 6, 3, 2], [6, 8, 1, 1]].forEach(([a, b, w, h]) => { r('#d99a2b', a, b, w, h); r('#b87a1c', a, b, w, 1) });
  for (let i = 0; i < mordidas; i++) { k.clearRect(0, 0, 4 + i * 3, 10); k.clearRect(4 + i * 3, 3, 1, 2); k.clearRect(4 + i * 3, 7, 1, 2) }
})), x, y);

/* ---------- patinha da frente, 4x3 (cor: 0 = dela, 1 = do labubu) ---------- */
const pata = (k, x, y, cor = 0) => poe(k, guarda('pata' + cor, () => pinta(4, 3, ({ forma, r }) => {
  const C = cor ? ['#f8cfb2', '#ffdfc9', '#eab897'] : ['#ff9eb5', '#ffc2d1', '#e97f9d']; forma(C, [[0, 0, 4, 3]]); r(C[2], 1, 2); r(C[0], 2, 2);
})), x, y);

/* ---------- ratinha em forma de morcego, 23x14 ---------- */
function ratinhaMorcego(k, x, y, bate, feliz = false) {
  poe(k, guarda(`voa${+bate}${+feliz}`, () => pinta(23, 14, ({ r, forma, par }) => {
    const N = '#1c1533', V = '#d42f4c', G = ['#241b40', '#55448a', '#120c22'], K = '#cdb4fe';   // pretinha
    par(m => { for (const [a, b, w, h] of bate ? [[0, 6, 8, 2], [0, 8, 6, 2], [0, 10, 2, 2], [4, 10, 2, 1]] : [[0, 0, 2, 3], [0, 2, 4, 3], [1, 4, 7, 3], [3, 7, 5, 1]]) r(N, m(a, w), b, w, h);
      for (const [a, b, w] of bate ? [[1, 7, 6], [1, 8, 4]] : [[1, 3, 2], [2, 4, 4], [3, 5, 4]]) r('#3d2f66', m(a, w), b, w, 1) });
    par(m => { r(G[0], m(7, 3), 1, 3, 3); r(G[1], m(7, 2), 1, 2, 1); r('#a3506f', m(8), 2, 1, 2) });
    forma(G, [[3, 8, 7], [4, 7, 9, 6], [10, 8, 7]]); r('#ff9eb5', 9, 12, 2, 1); r('#ff9eb5', 12, 12, 2, 1); r(G[2], 9, 11, 5, 1);
    if (feliz) par(m => { r(K, m(8), 6); r(K, m(9), 5); r(K, m(10), 6) }); else for (const a of [8, 13]) { r('#fff', a, 5, 2, 2); r('#120c22', a + 1, 5, 1, 2) }
    r('#e8557a', 11, 7); r('#8b7fb0', 10, 8, 3, 1); r('#fff', 10, 9); r('#fff', 12, 9); par(m => r('#c9657f', m(7), 7));
    r(V, 13, 1, 2, 2); r(V, 16, 1, 2, 2); r('#8f1c36', 15, 1, 1, 2);
  })), x, y);
}

/* ---------- gato preto: sentado 16x15, andando 21x13 ---------- */
const NEGRO = ['#1c1533', '#4a3b75', '#0e0a1c'];
function gatoSentado(k, x, y, { feliz = false, pisca = false } = {}) {
  poe(k, guarda(`gato${+feliz}${+pisca}`, () => pinta(16, 15, ({ r, forma }) => {
    forma(NEGRO, [[8, 4, 9], [9, 2, 13], [10, 1, 15, 5]]);
    forma(NEGRO, [[0, 1, 2], [0, 9, 2], [1, 1, 3], [1, 8, 3], [2, 1, 10], [3, 0, 12, 5], [8, 1, 10]]); r('#a3506f', 2, 1); r('#a3506f', 9, 1);
    if (feliz || pisca) for (const a of [2, 7]) { r('#ffd75e', a, 5); r('#ffd75e', a + 1, feliz ? 4 : 5); r('#ffd75e', a + 2, 5) }
    else for (const a of [2, 7]) { r('#ffd75e', a, 4, 3, 2); r('#fff3b0', a, 4); r('#0e0a1c', a + 1, 4, 1, 2) }
    r('#ff8fa8', 5, 6, 2, 1); r('#8b7fb0', 0, 6); r('#8b7fb0', 11, 6); r('#8b7fb0', 5, 7, 2, 1);
    r('#d42f4c', 2, 9, 8, 1); r('#f9c74f', 5, 9, 2, 2); r('#fff3b0', 5, 9);
    r('#4a3b75', 3, 13, 2, 1); r('#4a3b75', 7, 13, 2, 1); r('#0e0a1c', 6, 11, 1, 4); r('#4a3b75', 12, 10, 2, 1); r('#33285a', 11, 12, 1, 2);
  })), x, y);
}
function gatoDormindo(k, x, y, cheio) {   // enroladinho, respirando
  poe(k, guarda(`dorme${+cheio}`, () => pinta(19, 10, ({ r, forma }) => { const d = cheio ? 0 : 1;
    forma(NEGRO, [[d, 8, 7], [1 + d, 6, 11], [2 + d, 4, 14], [3 + d, 3, 16, 6 - d], [9, 5, 13]]); r('#33285a', 11, 3 + d, 4, 1); r('#33285a', 14, 5, 2, 1);
    r('#1c1533', 9, 7, 10, 3); r('#4a3b75', 10, 7, 8, 1); r('#0e0a1c', 9, 9, 9, 1);                                                          // rabo por cima
    forma(NEGRO, [[2, 1, 2], [2, 7, 2], [3, 1, 3], [3, 6, 3], [4, 0, 10, 5], [9, 1, 8]]); r('#a3506f', 2, 3); r('#a3506f', 7, 3);
    for (const a of [1, 6]) { r('#b7a6e0', a, 5); r('#b7a6e0', a + 1, 6); r('#b7a6e0', a + 2, 5) } r('#ff8fa8', 4, 7, 2, 1); r('#d42f4c', 9, 6, 1, 2);
  })), x, y);
}
function gatoAndando(k, x, y, passo, direita, mira = false) {
  poe(k, guarda(`anda${passo}${+direita}${+mira}`, () => { const c = pinta(21, 13, ({ r, forma }) => { const d = mira ? 1 : 0;
    r('#1c1533', 17, 4, 2, 3); r('#1c1533', 18, 1, 2, 4); r('#4a3b75', 18, 1, 1, 3); r('#1c1533', 17, 0, 2, 2);                                   // rabo
    (passo ? [[6, 0], [10, 1], [13, 0], [17, 1]] : [[7, 1], [9, 0], [14, 1], [16, 0]]).forEach(([a, f]) => { r(f ? '#0e0a1c' : '#1c1533', a, 9, 2, 4); r('#4a3b75', a, 12) });
    forma(NEGRO, [[4 + d, 8, 9], [5 + d, 6, 13, 4 - d], [9, 7, 12, 1]]); r('#33285a', 10, 7, 5, 1);
    forma(NEGRO, [[d, 1, 2], [d, 7, 2], [1 + d, 1, 3], [1 + d, 6, 3], [2 + d, 0, 10, 5], [7 + d, 1, 8]]); r('#a3506f', 2, 1 + d); r('#a3506f', 7, 1 + d);
    r('#ffd75e', 1, 4 + d, 2, 2); r('#0e0a1c', 1, 4 + d, 1, 2); r('#ffd75e', 6, 4 + d, 2, 2); r('#0e0a1c', 6, 4 + d, 1, 2); r('#ff8fa8', 3, 6 + d, 2, 1); r('#d42f4c', 7, 8 + d, 3, 1); r('#f9c74f', 7, 9 + d);
  }); return direita ? espelho(c) : c }), x, y);
}

/* ---------- objetos ---------- */
function caixa(w, h, [base, clara, escura], [fita, fitaC, fitaE], enfeite) {   // h sem o laço (6 px acima)
  return pinta(w + 2, h + 6, ({ r }) => { const m = Math.floor(w / 2) - 1;
    r(base, 1, 9, w, h - 3); r(clara, 1, 9, 1, h - 3); r(escura, w - 2, 9, 3, h - 3); r(escura, 1, h + 5, w, 1); enfeite?.(r);
    r(fita, m, 9, 4, h - 3); r(fitaC, m, 9, 1, h - 3); r(fitaE, m + 3, 9, 1, h - 3);
    r(base, 0, 6, w + 2, 4); r(clara, 0, 6, w + 2, 1); r(escura, 0, 9, w + 2, 1); r(escura, w, 7, 2, 3); r(fita, m, 6, 4, 4); r(fitaC, m, 6, 1, 3); r(fitaE, m, 9, 4, 1);
    for (const l of [0, 1]) { const X = (a, n) => l ? 2 * m + 4 - a - n : a; r(fita, X(m - 5, 5), 1, 5, 4); r(fita, X(m - 4, 3), 0, 3, 1); r(fitaC, X(m - 4, 3), 1, 3, 1); r(fitaE, X(m - 3, 2), 2, 2, 2); r(fita, X(m - 3, 2), 5, 2, 1) }
    r(fita, m, 2, 4, 4); r(fitaC, m, 2, 2, 1); r(fitaE, m + 1, 5, 3, 1); });
}
const pintaGuitarra = () => pinta(42, 98, ({ r }) => { const x = 21;   // Flying V no suporte; x = centro do braço
  r('#5d6480', x - 1, 62, 2, 28); r('#9aa3c0', x - 1, 62, 1, 28);
  for (let i = 0; i < 13; i++) for (const d of [-1, 1]) { r('#5d6480', x - 1 + d * i, 85 + (i >> 1) + (i > 8 ? 1 : 0), 2, 2); r('#9aa3c0', x - 1 + d * i, 85 + (i >> 1) + (i > 8 ? 1 : 0)) }
  r('#d42f4c', x - 15, 92, 4, 2); r('#d42f4c', x + 11, 92, 4, 2);
  // mão pontuda com tarraxas
  [[0, 2], [1, 4], [2, 6], [3, 8], [5, 7], [7, 6], [9, 5]].forEach(([y, w], i, l) => r('#1c1533', x - (w >> 1) - 1, y, w + 1, (l[i + 1]?.[0] ?? 11) - y)); r('#4a3b75', x - 4, 3, 1, 3); r('#4a3b75', x - 2, 1, 2, 1); r('#f9c74f', x - 1, 4, 2, 2);
  for (const y of [4, 6, 8]) { r('#d9dfee', x - 7 + (y > 6 ? 1 : 0), y, 2, 1); r('#d9dfee', x + 5 - (y > 6 ? 1 : 0), y, 2, 1) }
  // corpo em V
  for (let i = 0; i < 43; i++) { const w = 5 + Math.round(i * .33), v = i > 17 ? Math.round((i - 17) * .52) : 0, t = i > 40 ? i - 40 : 0;
    for (const d of [-1, 1]) { const a = d < 0 ? x - 1 - w + t : x + v + t, n = w - v + 1 - 2 * t; if (n < 1) continue; r('#1d1636', a, 49 + i, n, 1); r(d < 0 ? '#a793d6' : '#3a2d61', a, 49 + i); r(d < 0 ? '#120c22' : '#e0415f', a + n - 1, 49 + i);
      if (i > 3 && i < 39 && n > 5) r(d < 0 ? '#3b2e64' : '#2a2049', a + 2, 49 + i, 1, 1) } }
  r('#1d1636', x - 6, 47, 12, 2); r('#a793d6', x - 6, 47, 5, 1);
  // escudo branco, captadores, ponte, botões
  for (let i = 0; i < 15; i++) { const w = 4 + Math.round(i * .22); r('#efe8da', x - w, 52 + i, w * 2, 1); r('#fff', x - w, 52 + i); r('#bdb39f', x + w - 1, 52 + i) }
  for (let i = 0; i < 10; i++) r('#efe8da', x + 4 + Math.round(i * .4), 67 + i, 4 - (i >> 3), 1);
  r('#4a2f1e', x - 3, 10, 6, 44); r('#6b452c', x - 3, 10, 1, 44); r('#2d1a10', x + 2, 10, 1, 44); for (let y = 14; y < 52; y += 5) r('#c9c2ae', x - 2, y, 4, 1);
  [17, 27, 37, 47].forEach(y => r('#f6efdf', x - 1, y, 2, 1));
  for (const y of [55, 60]) { r('#15101f', x - 4, y, 8, 4); r('#b8c0d6', x - 3, y + 1, 6, 1); r('#7c849e', x - 3, y + 2, 6, 1) }
  r('#d9dfee', x - 4, 65, 8, 2); r('#7c849e', x - 4, 66, 8, 1); [[8, 70], [9, 74], [11, 78]].forEach(([a, y]) => { r('#f9c74f', x + a - 3, y, 2, 2); r('#fff3b0', x + a - 3, y) });
});
const pintaAmp = () => pinta(38, 48, ({ r }) => {
  r('#6b4a2c', 13, 0, 12, 2); r('#a87b4d', 14, 0, 10, 1); r('#8c93a8', 12, 1, 2, 2); r('#8c93a8', 24, 1, 2, 2);                                 // alça
  r('#241d38', 0, 3, 38, 43); r('#3d3160', 0, 3, 38, 1); r('#3d3160', 0, 3, 1, 42); r('#130e22', 37, 4, 1, 42); r('#130e22', 0, 45, 38, 1);
  for (let y = 5; y < 45; y += 2) { r('#32284f', 1 + (y >> 1) % 2, y); r('#32284f', 35 + (y >> 1) % 2, y) }
  for (const [a, b] of [[0, 3], [34, 3], [0, 42], [34, 42]]) { r('#8c93a8', a, b, 4, 4); r('#d9dfee', a, b, 3, 1); r('#5d6480', a + 1, b + 3, 3, 1) }   // cantoneiras
  r('#d9b45a', 3, 6, 32, 9); r('#a3213a', 4, 7, 30, 7); r('#c93a55', 4, 7, 30, 1); r('#7a1730', 4, 13, 30, 1);                                    // painel
  [6, 11, 16, 21].forEach((a, i) => { r('#15101f', a, 8, 4, 4); r('#4a4360', a, 8, 3, 1); r('#fff', a + 1 + i % 2, 9, 1, 2) }); r('#15101f', 27, 8, 5, 4); r('#ffd75e', 28, 9, 2, 2); r('#fff3b0', 28, 9); r('#d42f4c', 31, 9, 1, 2);
  r('#d9b45a', 3, 16, 32, 28); for (let y = 17; y < 43; y++) for (let a = 4; a < 34; a++) { const c = (a + y) % 4 === 0 || (a - y + 80) % 4 === 0; r(c ? '#5c4c82' : '#3a2f58', a, y) } r('#2a2143', 4, 17, 30, 1); r('#2a2143', 4, 17, 1, 26);
  r('#f3eefb', 14, 24, 10, 6); r('#f3eefb', 15, 23, 8, 1); r('#f3eefb', 15, 30, 8, 1); r('#f3eefb', 16, 31, 6, 2); r('#cbbfe2', 23, 25, 1, 5); r('#cbbfe2', 21, 31, 1, 2); r('#fff', 15, 24, 3, 1);   // caveira
  r('#1b1230', 15, 26, 3, 3); r('#1b1230', 20, 26, 3, 3); r('#d42f4c', 16, 27); r('#d42f4c', 21, 27); r('#1b1230', 18, 29, 2, 1); [17, 19].forEach(a => r('#8b7fb0', a, 32));
  r('#130e22', 3, 46, 5, 2); r('#130e22', 30, 46, 5, 2);
});
const pintaInterface = () => pinta(36, 13, ({ r }) => {   // Behringer UMC22
  r('#d9dfee', 1, 0, 34, 11); r('#d9dfee', 0, 1, 36, 9); r('#8f97b0', 1, 10, 34, 1); r('#8f97b0', 35, 1, 1, 9); r('#1b1826', 1, 1, 34, 9); r('#2d283c', 1, 1, 34, 1); r('#0b0912', 3, 11, 5, 2); r('#0b0912', 28, 11, 5, 2);
  r('#bcc4d8', 3, 3, 5, 6); r('#bcc4d8', 2, 4, 7, 4); r('#0b0912', 3, 4, 5, 4); r('#4a4360', 5, 5, 1, 2);                                          // microfone
  r('#d9dfee', 11, 5, 3, 4); r('#0b0912', 12, 6, 1, 2);                                                                                        // guitarra
  for (const [a, b] of [[15, 0], [20, 1], [25, 2]]) { r('#4a4360', a, 5, 4, 4); r('#5a5274', a, 5, 4, 1); r('#0b0912', a, 8, 4, 1); r('#fff', a + b, 5, 1, 2) }   // botões
  r('#fff', 31, 5, 3, 4); r('#0b0912', 32, 6, 1, 2); r('#ff3b52', 30, 4); r('#8f97b0', 3, 2, 9, 1); r('#8f97b0', 31, 2, 3, 1);
});

/* ---------- visita do Queens of the Stone Age: Josh Homme (topete ruivo, regata branca, cigarro) e Michael Shuman (platinado, conjunto verde, baixo dourado) ---------- */
const PELE = { josh:['#f3c4a2', '#ffdcc0', '#d99f7b'], shuman:['#f0c3a0', '#ffdabd', '#cf9874'], trent:['#f8e4dc', '#ffffff', '#d3b3aa'], charli:['#efc2a2', '#ffdcc2', '#cb9676'], florence:['#fbdccb', '#fff0e6', '#e0ad9c'], vela:['#f4d3c4', '#ffece0', '#cf9c90'], bowie:['#fbe3da', '#fff6f0', '#dcaea8'], kurt:['#f3cdb0', '#ffe5cf', '#d2a083'] }, BOTA = ['#2b2538', '#544a6c', '#17121f'];
const maoRock = (k, x, y, quem) => poe(k, guarda('rock' + quem, () => pinta(5, 7, ({ r }) => { const [p, c, e] = PELE[quem];   // só a mãozinha: indicador e mindinho para cima
  r(c, 0, 0, 1, 4); r(p, 4, 0, 1, 4); r(p, 0, 3, 5, 4); r(c, 0, 3, 1, 3); r(c, 1, 3, 3, 1); r(e, 1, 5, 3, 1); r(e, 1, 6, 4, 1) })), x, y);
const mao = (k, x, y, quem) => poe(k, guarda('mao' + quem, () => pinta(4, 3, ({ forma }) => forma(PELE[quem], [[0, 0, 4, 3]]))), x, y);
function josh(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) { // 26x46, corpo em V
  poe(k, guarda('joshCorpo' + passo, () => pinta(26, 46, ({ r, forma, par }) => { const P = PELE.josh;
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(['#3d5088', '#5b72b4', '#293763'], [[34, a, 5, 9 - h]]); forma(BOTA, [[43 - h, a - (a < 13 ? 1 : 0), 6, 3]]) }
    forma(P, [[18, 10, 6, 3], [20, 6, 14], [21, 3, 20], [22, 2, 22, 3], [25, 2, 5, 2], [25, 19, 5, 2]]);                                 // pescoço, ombros e bíceps
    forma(['#f4f1f4', '#ffffff', '#cbc4d8'], [[20, 8, 2, 4], [20, 16, 2, 4], [23, 7, 12], [24, 6, 14, 3], [27, 7, 12, 2], [29, 8, 10, 5]]);   // regata justa
    par(m => { r('#cfc7de', m(7, 5), 26, 5, 1); r(P[2], m(5), 23, 1, 3); r(P[1], m(3, 2), 22, 2, 1); r('#ddd6e8', m(10, 2), 30, 2, 1) }); r('#cfc7de', 12, 24, 2, 3); r('#ddd6e8', 12, 28, 2, 5); r(P[2], 10, 21, 6, 1);   // peito e barriga
    r('#1b1522', 7, 34, 12, 1); r('#e6c15a', 12, 34, 2, 1) })), x, y);
  mao(k, x + 21, y + 27, 'josh'); if (aceno < 0) mao(k, x + 1, y + 27, 'josh');
  poe(k, guarda('joshCabeca' + +pisca, () => pinta(26, 22, ({ r, forma, par }) => { const [p, c, e] = PELE.josh, H = ['#cf7430', '#f0a052', '#99501d'];
    par(m => r(e, m(4), 11, 1, 3)); forma(PELE.josh, [[5, 6, 14], [6, 5, 16, 9], [15, 6, 14, 2], [17, 7, 12], [18, 8, 10], [19, 10, 6]]);
    par(m => { r(H[2], m(5), 7, 1, 5); r(H[0], m(5), 6, 1, 3) }); r('#dd9f74', 6, 16, 2, 1); r('#dd9f74', 18, 16, 2, 1); r('#dd9f74', 7, 17, 12, 1); r('#cf8c5e', 9, 18, 8, 1);   // costeleta e barba rala
    forma(H, [[0, 10, 9], [1, 8, 13], [2, 6, 15], [3, 5, 16, 2], [5, 5, 14], [6, 5, 4]]); for (const [a, b, w] of [[11, 1, 7], [8, 3, 9], [7, 5, 5]]) r(H[1], a, b, w, 1); r(H[2], 10, 4, 9, 1);   // topete jogado para trás
    par(m => { if (pisca) r('#3a2320', m(7, 4), 11, 4, 1); else { r('#fff', m(7, 4), 10, 4, 3); r('#4f8fc4', m(9, 2), 10, 2, 3); r('#1b1230', m(9), 11, 1, 2) } });
    r(H[2], 7, 8, 4, 1); r(H[2], 15, 7, 4, 1); r(e, 12, 13, 2, 1); r(c, 12, 11, 1, 2);                                                 // uma sobrancelha mais alta
    r('#8a4030', 10, 15, 6, 1); r('#8a4030', 9, 14, 1, 1) })), x, y + cabeca);
  if (aceno >= 0) maoRock(k, x - 4, y + 17 + aceno * 2, 'josh');
  R('#8a5a44', x + 15, y + 17 + cabeca, 9, 1, k); R('#e8a94f', x + 15, y + 15 + cabeca, 2, 2, k); R('#fff', x + 17, y + 15 + cabeca, 6, 1, k); R('#d8cfc4', x + 17, y + 16 + cabeca, 6, 1, k); R(q % 14 < 7 ? '#ff5a2b' : '#ffb03a', x + 23, y + 15 + cabeca, 1, 2, k);   // cigarro
  for (let i = 0; i < 4; i++) { const a = (q + i * 9) % 36; k.globalAlpha = Math.max(0, .95 - a / 42); R(i % 2 ? '#dcd5ec' : '#bcb4d4', x + 24 + Math.round(Math.sin(a / 5 + i) * 2), y + 13 + cabeca - a * .6, a > 20 ? 4 : a > 8 ? 3 : 2, a > 20 ? 3 : 2, k) } k.globalAlpha = 1;
}
function shuman(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) { // 26x41
  poe(k, guarda('shumanCorpo' + passo, () => pinta(26, 41, ({ r, forma, par }) => { const P = PELE.shuman, V = ['#2f5342', '#4b7a62', '#1b3328'];
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(V, [[31, a, 5, 8 - h]]); forma(BOTA, [[38 - h, a - (a < 13 ? 1 : 0), 6, 3]]) }
    forma(V, [[19, 6, 14], [20, 4, 18, 9], [29, 5, 16, 4]]);
    r('#f7f4f6', 9, 19, 8, 13); r('#d3ccdc', 16, 21, 1, 11); r(P[0], 10, 18, 6, 3); r(P[0], 11, 21, 4, 1); r(P[2], 11, 19, 4, 1);          // regata e pescoço
    r('#3a3149', 10, 20); r('#3a3149', 15, 20); r('#3a3149', 11, 21); r('#3a3149', 14, 21); r('#e6c15a', 12, 22, 2, 1);                  // colar
    par(m => { r(V[1], m(8), 19, 1, 9); r(V[1], m(7), 20, 1, 4); r(V[2], m(7), 24, 1, 1) }) })), x, y);                                  // lapelas
  poe(k, guarda('shumanBaixo', () => pinta(38, 24, ({ k }) => { const cx = 9, cy = 16, a = .52;                                           // baixo dourado com escudo tartaruga
    const dentro = (u, v) => elipse(u, v, -2.6, .3, 4.8, 5.2) || elipse(u, v, 1.4, 0, 3.4, 3.7) || elipse(u, v, 4.6, -3.4, 3.8, 1.3) || elipse(u, v, 3.4, 3.5, 2.6, 1.3);
    corpo(k, cx, cy, a, (u, v) => !dentro(u, v) ? null : elipse(u, v, .8, 1.4, 3.8, 2.3) ? '#6a2f22' : v < -2.4 ? '#f6ebc0' : v > 3 || u < -6 ? '#a98f52' : '#dcc88c');
    LIN('#7a4a26', cx + 3, cy - 2, cx + 21, cy - 12, 2, k); for (let i = 0; i < 4; i++) R('#f6ebc0', cx + 7 + i * 4, cy - 4 - Math.round(i * 2.2), 1, 1, k);
    R('#dcc88c', cx + 21, cy - 15, 5, 4, k); R('#f6ebc0', cx + 21, cy - 15, 4, 1, k); for (const b of [21, 23, 25]) R('#e9edf7', cx + b, cy - 16, 1, 1, k);
    R('#e9edf7', cx - 5, cy + 2, 2, 2, k); R('#17121f', cx, cy, 1, 3, k) })), x - 1, y + 15);
  mao(k, x + 19, y + 21, 'shuman'); if (aceno < 0) mao(k, x + 3, y + 30, 'shuman');
  poe(k, guarda('shumanCabeca' + +pisca, () => pinta(26, 21, ({ r, forma, par }) => { const [p, c, e] = PELE.shuman, H = ['#ead9a0', '#fff6d2', '#bfa566'], K = '#2a1a16';
    par(m => r(e, m(4), 11, 1, 3)); forma(PELE.shuman, [[5, 6, 14], [6, 5, 16, 9], [15, 6, 14], [16, 7, 12], [17, 9, 8], [18, 10, 6]]);
    par(m => { r('#9c8450', m(5), 6, 1, 5); r('#9c8450', m(6), 6, 1, 2) });                                                             // raspado dos lados
    forma(H, [[0, 9, 9], [1, 7, 13], [2, 6, 14], [3, 5, 16], [4, 5, 16], [5, 6, 13]]); r(H[1], 9, 1, 8, 1); r(H[1], 7, 3, 7, 1); r(H[2], 9, 2, 9, 1); r(H[2], 8, 4, 11, 1);   // platinado, penteado para trás
    par(m => { if (pisca) r(K, m(7, 4), 11, 4, 1); else { r('#fff', m(7, 4), 10, 4, 3); r('#6b4326', m(8, 2), 10, 2, 3); r('#1b1230', m(9), 10, 1, 2) } r('#7a5a34', m(7, 4), 8, 4, 1) });
    r(e, 12, 13, 2, 1); r(c, 12, 11, 1, 2); r('#e3ad88', 8, 16, 10, 1); r('#9a4a3a', 11, 15, 4, 1); r('#c9705c', 11, 16, 4, 1) })), x, y + cabeca);
  if (aceno >= 0) maoRock(k, x - 3, y + 15 + aceno * 2, 'shuman');
}
const microfone = (k, x, y, deitado = false) => poe(k, guarda('microfone' + +deitado, () => pinta(9, 14, ({ r }) => { const X = deitado ? 5 : 0;   // bolinha de metal, anel e cabo
  r('#aab1c6', X + 1, 0, 2, 1); r('#aab1c6', X, 1, 4, 2); r('#7d849c', X + 1, 3, 2, 1); r('#7d849c', X + 3, 2); r('#7d849c', X + 2, 1); r('#7d849c', X + 1, 2); r('#f4f6fc', X + 1, 0); r('#f4f6fc', X, 1);
  if (deitado) { r('#5d6480', 4, 4, 3, 1); [[4, 5], [3, 6], [3, 7], [2, 8], [2, 9], [1, 10]].forEach(([a, b]) => { r('#2b2538', a, b, 2, 1); r('#6b6184', a, b) }) }
  else { r('#5d6480', 1, 4, 2, 1); r('#2b2538', 1, 5, 2, 8); r('#6b6184', 1, 5, 1, 8) } })), x, y);
/* Trent Reznor (Nine Inch Nails): cabelo preto, barba rala, camiseta preta e o pedestal inclinado, 26x44 */
function trent(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  poe(k, guarda('trentCorpo' + passo, () => pinta(26, 44, ({ r, forma, par }) => { const P = PELE.trent, C = ['#383546', '#5c5874', '#211e2c'];
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(['#241f30', '#433b57', '#14101c'], [[33, a, 5, 8 - h]]); forma(BOTA, [[41 - h, a - (a < 13 ? 1 : 0), 6, 3]]) }
    forma(P, [[18, 10, 6, 4], [24, 3, 4, 4], [24, 19, 4, 4]]); forma(C, [[20, 6, 14], [21, 4, 18], [22, 3, 20, 3], [25, 6, 14, 3], [28, 7, 12, 6]]);
    par(m => { r('#a08f88', m(3, 4), 25, 4, 1); r(C[2], m(6), 25, 1, 3) }); r(P[0], 10, 20, 6, 2); r(P[0], 11, 22, 4, 1); r(P[2], 12, 23, 2, 1); r(C[1], 9, 27, 3, 1); r(C[2], 13, 28, 3, 1); r(C[2], 11, 31, 4, 1) })), x, y);   // dobras da camiseta
  mao(k, x + 21, y + 27 - Math.max(0, aceno), 'trent');
  const canta = aceno >= 0 && q % 110 > 18;   // canta quase o tempo todo e dá umas pausas
  poe(k, guarda(`trentCabeca${+pisca}${+canta}`, () => pinta(26, 22, ({ r, forma, par }) => { const [p, c, e] = PELE.trent, H = ['#2c2434', '#544763', '#15101c'];
    par(m => r(e, m(4), 11, 1, 3)); forma(PELE.trent, [[5, 6, 14], [6, 5, 16, 10], [16, 6, 14, 2], [18, 7, 12], [19, 9, 8]]);
    r('#cdb4b0', 6, 16, 14, 2); r('#cdb4b0', 7, 18, 12, 1); r('#b89c9b', 9, 19, 8, 1); r('#cdb4b0', 9, 14, 8, 1); par(m => r(H[0], m(5), 6, 1, 6));               // barba rala e costeleta
    forma(H, [[0, 8, 11], [1, 6, 15], [2, 5, 16, 4], [6, 5, 3], [6, 9, 3], [6, 13, 2], [6, 17, 4], [7, 10, 1]]); r(H[1], 9, 1, 6, 1); r(H[1], 7, 3, 4, 1); r(H[1], 13, 3, 4, 1);   // franjinha suada
    par(m => { r('#fff', m(7, 4), 11, 4, 2); r('#4c5a4a', m(9, 2), 11, 2, 2); r('#120d1a', m(10), 11, 1, 2); r('#b98f8a', m(7, 4), 13, 4, 1); if (pisca) r('#d3b3aa', m(7, 4), 11, 4, 2);                  // olhar fechado, com olheira
      r(H[2], m(5, 3), 8, 3, 1); r(H[2], m(6, 4), 9, 4, 1); r(H[2], m(8, 4), 10, 4, 1); r(H[2], m(11), 11, 1, 1) }); r('#b98f8a', 12, 8, 1, 2); r('#b98f8a', 13, 8, 1, 2);                                  // sobrancelhas em V e testa franzida
    r(e, 12, 13, 2, 1); if (canta) { r('#3a0f1a', 9, 15, 9, 5); r('#3a0f1a', 10, 20, 7, 1); r('#fff', 10, 15, 7, 1); r('#fff', 11, 19, 5, 1); r('#d9606e', 11, 18, 5, 1); r('#b98f8a', 18, 14, 1, 3) }
    else { r('#7a3a3c', 10, 17, 5, 1); r('#7a3a3c', 15, 16, 2, 1); r('#b98f8a', 17, 15) } })), x, y + cabeca);   // cantando, ou um sorrisinho de canto
  LIN('#2b2538', x + 5, y + 20, x + 1, y + 42, 2, k); R('#17121f', x - 4, y + 42, 10, 2, k); R('#544a6c', x - 4, y + 42, 9, 1, k);                                                // pedestal
  const my = y + 16 + cabeca; poe(k, guarda('microfoneTrent', () => pinta(9, 4, ({ r }) => { r('#2b2538', 0, 1, 4, 2); r('#6b6184', 0, 1, 4, 1); r('#5d6480', 4, 1, 1, 2);
    r('#aab1c6', 6, 0, 2, 1); r('#aab1c6', 5, 1, 4, 2); r('#7d849c', 6, 3, 2, 1); r('#7d849c', 8, 2); r('#7d849c', 7, 1); r('#7d849c', 6, 2); r('#f4f6fc', 6, 0); r('#f4f6fc', 5, 1) })), x + 2, my + 1); mao(k, x + 2, my + 2, 'trent');
}
/* Charli xcx: rabo de cavalo cacheado, óculos escuros, saia de pontas azul e branca e bota preta, 26x44 */
function charli(k, x, y, { passo = 0, aceno = -1, cabeca = 0 } = {}) {
  const quadril = aceno >= 0 ? cabeca : 0, H = ['#14111a', '#37304a', '#09070d'];
  poe(k, guarda('charliCabelo', () => pinta(28, 34, ({ r, forma }) => { forma(H, [[0, 11, 8], [1, 9, 12], [2, 8, 14, 3], [5, 18, 8, 5], [10, 19, 8, 6], [16, 20, 7, 5], [21, 19, 7, 5], [26, 20, 6, 4], [30, 21, 4, 2]]);
    for (const [a, b] of [[21, 7], [24, 10], [21, 13], [24, 17], [21, 20], [24, 23], [22, 26], [23, 29]]) { r(H[1], a, b, 2, 1); r(H[2], a + 1, b + 1, 2, 1) } })), x + 1, y - 2 + cabeca);   // cachos
  poe(k, guarda('charliCorpo' + passo, () => pinta(26, 47, ({ r, forma, par }) => { const P = PELE.charli, B = ['#cfe6f4', '#f2fbff', '#8fb6d4'];
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(P, [[34, a, 5, 7]]); forma(['#241f2e', '#5d5474', '#120e19'], [[40 - h, a, 5, 4], [44 - h, a - (a < 13 ? 1 : 0), 6, 3]]) }   // pernas e bota
    forma(P, [[18, 10, 6, 3], [20, 7, 12]]); forma(B, [[21, 5, 16], [22, 4, 18, 2], [24, 7, 12, 2]]); r(P[0], 10, 20, 6, 2); r(P[2], 11, 19, 4, 1);                              // blusinha
    r('#8fc3e4', 5, 22, 3, 2); r('#8fc3e4', 18, 22, 3, 2); r('#6d7f98', 10, 23, 6, 2); r('#4f5f78', 11, 24, 3, 1);                                                              // estampa
    forma(['#f7f3ea', '#ffffff', '#c3c0cf'], [[27, 6, 14], [28, 5, 16, 2], [30, 4, 18, 2], [32, 3, 20, 2], [34, 2, 22], [35, 2, 4], [35, 7, 5], [35, 13, 4], [35, 18, 6], [36, 3, 2], [36, 8, 3], [36, 14, 2], [36, 19, 4], [37, 9, 1], [37, 20, 2]]);   // saia rodada de pontas
    for (const [a, b, w, h] of [[5, 29, 2, 6], [4, 32, 1, 3], [12, 29, 2, 6], [19, 29, 2, 6], [21, 32, 1, 3]]) r('#a5d2ee', a, b, w, h); for (const [a, b, h] of [[8, 28, 7], [11, 29, 6], [15, 28, 7], [18, 29, 6]]) r('#c3c0cf', a, b, 1, h);   // pregas
    r('#5b5f78', 7, 26, 12, 1); r('#8d93a8', 6, 27, 14, 1); r('#e6c15a', 12, 26, 2, 2) })), x + quadril, y);                                                                     // cinto
  poe(k, guarda('charliCabeca', () => pinta(26, 21, ({ r, forma, par }) => { const [p, c, e] = PELE.charli;
    par(m => r(e, m(4), 11, 1, 3)); forma(PELE.charli, [[5, 6, 14], [6, 5, 16, 9], [15, 6, 14], [16, 7, 12], [17, 8, 10], [18, 10, 6]]);
    forma(H, [[0, 9, 9], [1, 7, 13], [2, 6, 14], [3, 5, 16, 2], [5, 5, 6], [5, 15, 6], [6, 5, 4], [6, 17, 4], [7, 5, 2, 3], [7, 19, 2, 3]]); r(H[1], 9, 1, 5, 1); r(H[1], 7, 3, 4, 1); r(H[1], 15, 2, 3, 1); r(H[0], 5, 10, 1, 6); r(H[0], 20, 10, 1, 7);   // mechas soltas
    r('#15101c', 5, 9, 16, 1); par(m => { r('#15101c', m(6, 6), 9, 6, 4); r('#4a3f63', m(7, 4), 10, 4, 1) }); for (const a of [7, 15]) r('#a79bc6', a, 10, 2, 1);             // óculos escuros
    r(e, 12, 13, 2, 1); par(m => { r('#f2a79c', m(6, 3), 14, 3, 1); r('#e6c15a', m(4), 14, 1, 2) }); r('#a33a50', 11, 15, 4, 1); r('#d4657a', 11, 16, 4, 1) })), x, y + cabeca);
  microfone(k, x + 4, y + 16 + cabeca, true); poe(k, guarda('luva', () => pinta(4, 3, ({ forma }) => forma(['#3a334c', '#6b6184', '#211c2e'], [[0, 0, 4, 3]]))), x + 4, y + 23 + cabeca);   // luva preta
  mao(k, x + 21, y + 25 - Math.max(0, aceno), 'charli');
}
/* Florence Welch: cabelão ruivo comprido e vestido rosa de babados com mangas de asa, 26x46 (as mangas passam dos lados) */
function florence(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const abre = aceno >= 0, R1 = ['#f08f9d', '#ffc3c8', '#c5607a'], H = ['#c4632f', '#f09a56', '#863a1a'];
  for (const lado of [0, 1]) { k.save(); if (lado) { k.translate(x * 2 + 26, 0); k.scale(-1, 1) }                                                                          // mangas
    poe(k, guarda('florenceManga' + +abre, () => pinta(14, 25, ({ r, forma }) => { const F = ['#ffb3bf', '#ffd9dd', '#de8297'];
      if (abre) { forma(F, [[0, 1, 12, 2], [2, 0, 13, 4], [6, 0, 12, 5], [11, 1, 10, 4], [15, 1, 8, 3], [18, 2, 5, 3], [21, 3, 2, 2]]); for (const [a, b, h] of [[3, 3, 14], [6, 5, 12], [9, 4, 9]]) r(F[2], a, b, 1, h); r('#a94a64', 11, 2, 1, 10) }
      else { forma(F, [[2, 5, 8, 3], [5, 4, 8, 6], [11, 4, 7, 6], [17, 5, 5, 4]]); r(F[2], 7, 6, 1, 12); r('#a94a64', 10, 5, 1, 9) } })), x - 7, y + 18 + (abre ? (lado ? 1 - aceno : aceno) : 0)); k.restore() }
  poe(k, guarda('florenceCorpo' + passo, () => pinta(26, 46, ({ r, forma, par }) => { const P = PELE.florence;
    for (const [a, p] of [[8, 1], [14, 2]]) forma(P, [[43 - (passo === p ? 1 : 0), a, 4, 3]]);
    forma(P, [[18, 10, 6, 4]]); forma(R1, [[20, 6, 14], [21, 5, 16, 4], [25, 6, 14, 3], [28, 6, 14, 3], [31, 5, 16, 4], [35, 4, 18, 4], [39, 3, 20, 4], [43, 3, 5], [43, 10, 5], [43, 18, 5]]); r(P[0], 10, 19, 6, 2);
    for (const [a, b, w] of [[6, 21, 14], [7, 22, 4], [13, 22, 5]]) r('#ffd9dd', a, b, w, 1); for (const [a, b] of [[7, 23], [11, 23], [15, 23], [18, 22]]) r(R1[2], a, b, 2, 1);                // babado do decote
    for (let i = 0; i < 9; i++) { r('#ffd0d5', 9 + (i % 2) - (i > 5 ? 1 : 0), 25 + i * 2, 2, 1); r('#ffd0d5', 15 - (i % 2) + (i > 5 ? 1 : 0), 25 + i * 2, 2, 1) } for (const [a, b, h] of [[7, 33, 9], [12, 30, 13], [19, 34, 8]]) r(R1[2], a, b, 1, h);
    for (let i = 0; i < 9; i++) r(i % 2 ? '#ffd9dd' : R1[2], 4 + i * 2, 41, 2, 1) })), x, y);
  poe(k, guarda(`florenceCabeca${+pisca}${+abre}`, () => pinta(26, 32, ({ r, forma, par }) => { const [p, c, e] = PELE.florence;
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 5, 16], [3, 4, 18, 5], [8, 3, 20, 8], [16, 3, 6, 6], [16, 17, 6, 6], [22, 4, 4, 5], [22, 18, 5, 6], [27, 5, 2, 2], [28, 19, 3, 3]]);                  // cabelão até o peito
    forma(PELE.florence, [[6, 8, 10], [7, 7, 12, 8], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]); r(H[0], 7, 5, 5, 3); r(H[0], 14, 5, 5, 3); r(H[0], 7, 8, 3, 1); r(H[0], 17, 8, 2, 1); r(H[2], 13, 1, 1, 5);
    for (const [a, b, h] of [[5, 9, 11], [7, 17, 7], [20, 10, 12], [18, 18, 7]]) r(H[1], a, b, 1, h); r(H[1], 8, 2, 4, 1); r(H[1], 15, 2, 4, 1);
    par(m => { r('#a8552c', m(8, 3), 9, 3, 1); if (pisca) r('#3a2320', m(8, 3), 12, 3, 1); else { r('#fff', m(8, 3), 11, 3, 3); r('#5f8f86', m(9, 2), 11, 2, 3); r('#1b1230', m(10), 11, 1, 2) } r('#f7b5ae', m(7, 3), 14, 3, 1) });
    r(e, 12, 13, 2, 1); if (abre) { r('#6a1a2c', 11, 15, 4, 3); r('#fff', 11, 15, 4, 1); r('#e0707a', 12, 17, 2, 1) } else r('#c4566a', 11, 16, 4, 1) })), x, y + cabeca);
  if (abre) { mao(k, x + 32, y + 16 + aceno * 2, 'florence'); microfone(k, x - 9, y + 8 + (1 - aceno) * 2); mao(k, x - 10, y + 16 + (1 - aceno) * 2, 'florence') } else { mao(k, x - 1, y + 29, 'florence'); mao(k, x + 23, y + 29, 'florence') }
}
/* A moça da vela preta: cabelo comprido castanho-avermelhado, terno preto de ombro largo com bordado dourado, 26x46 */
function chelsea(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const H = ['#43202a', '#76393c', '#210d15'], T = ['#211c2b', '#4a4160', '#0e0b14'], sobe = aceno > 0 ? 1 : 0, cx = x + 24, cy = y + 11 - sobe;
  poe(k, guarda('velaCorpo' + passo, () => pinta(26, 46, ({ r, forma, par }) => { const P = PELE.vela;
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(T, [[35, a, 5, 8 - h]]); forma(BOTA, [[43 - h, a - (a < 13 ? 1 : 0), 6, 3]]) }
    forma(P, [[18, 10, 6, 6]]); forma(T, [[19, 3, 6], [19, 17, 6], [20, 2, 8], [20, 16, 8], [21, 1, 10], [21, 15, 10], [22, 1, 11], [22, 14, 11], [23, 1, 24, 4], [27, 2, 22, 4], [31, 4, 18, 3], [34, 5, 16, 3]]);   // ombreiras enormes
    par(m => { r(T[2], m(5), 24, 1, 7); r(T[1], m(9), 21, 1, 2); r(T[1], m(10), 23, 1, 2) }); r(T[2], 12, 26, 1, 10); r('#6b6184', 13, 29); r('#6b6184', 13, 32);                                       // lapela e botões
    for (const [a, b, w] of [[6, 23, 1], [7, 24, 2], [8, 25, 1], [9, 26, 2], [7, 27, 2], [14, 25, 2], [16, 26, 2], [17, 25, 1], [18, 27, 2], [15, 27, 1], [20, 26, 1], [3, 28, 1], [4, 29, 1]]) r('#e0a63c', a, b, w, 1); r('#ffdf8a', 9, 26); r('#ffdf8a', 16, 26) })), x, y);   // bordado
  poe(k, guarda('velaCabeca' + +pisca, () => pinta(26, 32, ({ r, forma, par }) => { const [p, c, e] = PELE.vela;
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 5, 16], [3, 4, 18, 6], [9, 3, 20, 7], [16, 3, 5, 5], [16, 18, 5, 5], [21, 2, 5, 4], [21, 19, 5, 3], [25, 3, 3, 3], [24, 20, 4, 3], [27, 22, 2, 2]]);                 // cabelo ondulado, repartido no meio
    forma(PELE.vela, [[5, 11, 4], [6, 9, 8], [7, 8, 10], [8, 7, 12, 7], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]); r(H[2], 13, 1, 1, 4);
    for (const [a, b, h] of [[5, 7, 9], [4, 17, 5], [20, 8, 9], [21, 18, 5]]) r(H[1], a, b, 1, h); r(H[1], 8, 2, 4, 1); r(H[1], 15, 2, 3, 1);
    par(m => { r('#6a3430', m(8, 3), 9, 3, 1); if (pisca) r('#3a1a20', m(8, 3), 12, 3, 1); else { r('#fff', m(8, 3), 11, 3, 2); r('#6f8a62', m(9, 2), 11, 2, 2); r('#1b1230', m(10), 11, 1, 2); r('#3a1a20', m(7, 4), 10, 4, 1) } r('#e3b0a4', m(8, 3), 13, 3, 1) });
    r(e, 12, 13, 2, 2); r('#b04a4e', 11, 16, 4, 1); r('#d9797a', 12, 17, 2, 1); r('#ffd9a8', 17, 14, 1, 3); r('#ffd9a8', 16, 16, 1, 1) })), x, y + cabeca);                                                // luz da vela no rosto
  const treme = q % 6 < 3 ? 0 : 1; for (const [raio, a] of [[11, .10], [8, .14], [5, .2]]) { k.globalAlpha = a + treme * .03; for (let v = -raio; v <= raio; v++) { const w = Math.round(Math.sqrt(raio * raio - v * v)); R('#ffb347', cx + 1 - w, cy + 2 + v, w * 2, 1, k) } } k.globalAlpha = 1;   // clarão
  poe(k, guarda('vela', () => pinta(3, 22, ({ r }) => { r('#1c1724', 0, 0, 3, 12); r('#1c1724', 0, 12, 2, 10); r('#51476a', 0, 0, 1, 21); r('#ff9b3d', 0, 0, 3, 1); r('#7a4a35', 0, 1, 3, 1) })), cx - 1, cy + 6);
  R('#ff8a2b', cx - 1 + treme, cy + 1, 3 - treme, 4, k); R('#ffd75e', cx, cy + treme, 1, 5 - treme, k); R('#fff6cf', cx, cy + 3, 1, 2, k); R('#ff8a2b', cx, cy - 1 + treme, 1, 1, k);                       // chama
  mao(k, cx - 3, y + 26 - sobe, 'vela'); R('#5b4a6a', cx - 2, y + 27 - sobe, 1, 1, k); R('#5b4a6a', cx - 1, y + 28 - sobe, 1, 1, k);                                                                        // tatuagem
}
/* David Bowie (fase Ziggy): mullet vermelho espetado, sombra roxa, sem sobrancelha, brincão e jaqueta de retalhos, 26x46 */
function bowie(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = aceno >= 0, sobe = canta ? aceno : 0;
  poe(k, guarda('bowieCorpo' + passo, () => pinta(26, 46, ({ r, forma, par }) => { const P = PELE.bowie, J = ['#b3263f', '#e2506a', '#741530'];
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(['#233a6b', '#3f62a3', '#152347'], [[33, a, 5, 7 - h]]); forma(['#d0283f', '#ff6b78', '#8a1430'], [[39 - h, a, 5, 3], [42 - h, a - (a < 13 ? 1 : 0), 6, 4]]); r('#f9c74f', a - (a < 13 ? 1 : 0), 45 - h, 6, 1) }   // calça e bota plataforma
    forma(P, [[18, 10, 6, 5]]); forma(J, [[18, 1, 6], [18, 19, 6], [19, 0, 9], [19, 17, 9], [20, 0, 10], [20, 16, 10], [21, 1, 24, 5], [26, 3, 20, 3], [29, 5, 16, 5]]);
    const cores = { t:'#1f8a8c', a:'#1c2f5e', o:'#f0a83c', r:'#e86a8a', c:'#7fd6d0' };                                                          // retalhos em triângulo
    ['.aat......taa.', 'aattt....tttaa', 'atttto..otttta', 'ttt.oo..oo.ttt', '....oo..oo....', 'aa........aaa.', 'caa......caaa.', '.cat....cat...', '..tt....tt....'].forEach((l, j) => [...l].forEach((v, i) => cores[v] && r(cores[v], 3 + i + (i > 6 ? 6 : 0), 22 + j)));
    for (const [a, b] of [[9, 25], [15, 25], [8, 28], [16, 29], [6, 32], [18, 32]]) r('#e86a8a', a, b, 2, 1);
    par(m => { r('#7fd6d0', m(1, 7), 19, 7, 1); for (const a of [2, 4, 6]) r('#f0a83c', m(a), 19) });                                            // galão do ombro
    par(m => { r('#ffffff', m(9, 2), 19, 2, 2); r('#ffffff', m(10, 2), 21, 2, 2); r('#d3ccdc', m(11), 23) }); r(J[2], 12, 24, 2, 10); r('#f9c74f', 12, 27); r('#f9c74f', 12, 31) })), x, y);   // gola branca
  poe(k, guarda(`bowieCabeca${+pisca}${+canta}`, () => pinta(26, 31, ({ r, forma, par, k }) => { k.translate(0, 4); const [p, c, e] = PELE.bowie, H = ['#d44a1c', '#ff8b48', '#8f260f'];
    forma(H, [[14, 4, 4, 5], [14, 18, 4, 5], [19, 3, 4, 3], [19, 19, 4, 3], [22, 3, 2, 2], [22, 21, 2, 2], [22, 6, 1], [22, 19, 1]]);          // nuca comprida do mullet
    par(m => { r(p, m(5), 11, 1, 3); r(e, m(5), 13) }); forma(PELE.bowie, [[5, 7, 12], [6, 6, 14, 9], [15, 7, 12], [16, 8, 10], [17, 9, 8], [18, 10, 6]]);
    forma(H, [[-4, 11, 1], [-3, 10, 2], [-3, 15, 1], [-2, 7, 1], [-2, 10, 3], [-2, 14, 3], [-2, 19, 1], [-1, 7, 12], [0, 6, 14], [1, 4, 17], [1, 22, 1], [2, 3, 20], [3, 4, 19], [4, 2, 21], [5, 4, 18], [6, 4, 4, 2], [6, 18, 4, 2], [8, 4, 2, 3], [8, 20, 2, 3], [6, 9, 2], [6, 12, 3], [6, 16, 1], [7, 10, 1], [7, 13, 1]]);   // topo espetado e franjinha
    for (const [a, b, h] of [[7, 0, 4], [10, -2, 5], [15, -2, 4], [18, 1, 3], [5, 15, 4]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[9, 3, 3], [12, 1, 4], [16, 3, 3], [20, 4, 3]]) r(H[2], a, b, 1, h);
    par(m => { r('#b57ac4', m(7, 4), 9, 4, 1); r('#8d4fa3', m(7, 4), 10, 4, 1); r('#b57ac4', m(6), 10); r('#f2b3b9', m(6, 2), 14, 2, 1); r('#f2b3b9', m(7, 2), 15, 2, 1) });     // sombra roxa e blush
    if (pisca) par(m => r('#8d4fa3', m(7, 4), 11, 4, 2)); else { par(m => r('#fff', m(7, 4), 11, 4, 2)); r('#7fb3a6', 8, 11, 2, 2); r('#7fb3a6', 16, 11, 2, 2); r('#1b1230', 9, 11); r('#1b1230', 16, 11, 2, 2); r('#7fb3a6', 17, 12) }   // uma pupila maior que a outra
    r(c, 12, 11, 1, 3); r(e, 13, 12, 1, 2); r(e, 12, 14, 2, 1);
    if (canta) { r('#d95f86', 11, 15, 4, 4); r('#4a1026', 11, 16, 4, 2); r('#fff', 11, 16, 4, 1) } else { r('#c9507a', 11, 16, 4, 1); r('#ee8fae', 11, 17, 4, 1) }
    for (const [a, b, w, cor] of [[4, 14, 1, '#f4f6fc'], [3, 15, 3, '#e6c15a'], [4, 16, 1, '#3fc6a0'], [3, 17, 3, '#f4f6fc'], [2, 18, 1, '#e2506a'], [4, 18, 1, '#3fc6a0'], [6, 18, 1, '#e2506a'], [3, 19, 3, '#e6c15a'], [4, 20, 1, '#f4f6fc'], [4, 21, 1, '#3fc6a0']]) r(cor, a, b, w, 1) })), x, y - 4 + cabeca);   // brinco
  if (canta) { microfone(k, x + 17, y + 17 + cabeca); mao(k, x + 16, y + 23 + cabeca, 'bowie'); mao(k, x + 1, y + 27 - sobe, 'bowie') } else { microfone(k, x + 22, y + 21); mao(k, x + 21, y + 27, 'bowie'); mao(k, x + 1, y + 28, 'bowie') }
}
/* Kurt Cobain (Nirvana): cabelo loiro no rosto, cardigã verde, jeans rasgado, all star, óculos brancos e microfone na mão, 26x44 */
function kurt(k, x, y, { passo = 0, aceno = -1, cabeca = 0 } = {}) {
  poe(k, guarda('kurtCorpo' + passo, () => pinta(26, 44, ({ r, forma, par }) => { const P = PELE.kurt, C = ['#7f8a63', '#a9b388', '#566042'], J = ['#7fa3cc', '#b3cfea', '#54749c'];
    for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(J, [[32, a, 5, 9 - h]]); r('#e8f1fa', a + 1, 36, 3, 1); r(P[0], a + 1, 37, 3, 1); r('#e8f1fa', a + 2, 38, 2, 1); forma(BOTA, [[40 - h, a, 5, 2]]); r('#f7f4f6', a - (a < 13 ? 1 : 0), 42 - h, 6, 2); r('#c3c0cf', a - (a < 13 ? 1 : 0), 43 - h, 6, 1) }
    forma(C, [[19, 6, 14], [20, 4, 18, 9], [29, 5, 16, 4]]); r('#f7f4f6', 10, 20, 6, 13); r('#d3ccdc', 15, 21, 1, 12); r(P[0], 10, 18, 6, 2); r(P[0], 11, 20, 4, 1); r(P[2], 11, 19, 4, 1);
    par(m => { r(C[2], m(9), 20, 1, 13); r(C[1], m(6), 21, 1, 7) }); for (const b of [23, 26, 29]) r('#3d3326', 9, b);
    for (let i = 0; i < 12; i++) r(i % 2 ? C[1] : C[2], i % 4 < 2 ? 5 + i % 3 : 18 + i % 3, 21 + i, 1, 1) })), x, y);                               // lã felpuda
  const canta = aceno >= 0 && q % 90 > 30;
  poe(k, guarda(`kurtCabeca${+canta}`, () => pinta(26, 26, ({ r, forma, par }) => { const [p, c, e] = PELE.kurt, H = ['#dcb35c', '#fbe39a', '#a3772f'];
    forma(H, [[-1, 10, 2], [-1, 15, 1], [0, 8, 9], [1, 6, 13], [2, 5, 16], [3, 4, 18, 4], [7, 3, 20, 3], [10, 3, 20, 3], [13, 3, 5], [13, 18, 5], [14, 2, 5], [14, 19, 5], [15, 3, 3], [15, 6, 1], [15, 19, 2], [15, 22, 1], [16, 3, 1], [16, 20, 1]]);
    forma(PELE.kurt, [[5, 8, 10], [6, 7, 12, 9], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    r('#dcb391', 7, 15, 12, 1); r('#dcb391', 8, 16, 10, 2); r('#dcb391', 10, 18, 6, 1); r('#dcb391', 10, 14, 6, 1);                           // barba por fazer
    r(e, 12, 12, 2, 2); if (canta) { r('#5a1a22', 11, 15, 4, 3); r('#fff', 11, 15, 4, 1); r('#d9707a', 12, 17, 2, 1) } else r('#b0615a', 11, 16, 4, 1);
    forma(H, [[4, 7, 7], [4, 15, 4], [5, 7, 6], [5, 16, 3], [6, 7, 5], [7, 7, 4], [8, 7, 3], [9, 7, 2, 2], [11, 7, 1, 2], [6, 17, 2, 2], [8, 18, 1, 3], [6, 13, 1], [13, 18, 1, 3], [14, 7, 1, 2]]);           // mechas no rosto
    r(H[2], 13, 1, 1, 3); r('#8a6227', 11, 0, 4, 1); for (const [a, b, h] of [[5, 5, 5], [4, 10, 4], [8, 2, 4], [17, 2, 4], [20, 6, 4]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[6, 9, 4], [5, 14, 3], [9, 3, 3], [15, 2, 3], [19, 4, 3], [20, 11, 3], [22, 9, 3]]) r(H[2], a, b, 1, h);
    par(m => { r('#ffffff', m(7, 4), 9, 4, 1); r('#ffffff', m(6, 6), 10, 6, 3); r('#d5d2e0', m(7, 4), 13, 4, 1); r('#1b1626', m(7, 4), 10, 4, 3); r('#5b5272', m(8, 2), 10, 2, 1) }); r('#ffffff', 12, 11, 2, 1); par(m => r('#d9a698', m(8, 3), 14, 3, 1)) })), x, y + cabeca);   // óculos brancos
  if (aceno >= 0) { microfone(k, x + 17, y + 17 + cabeca); mao(k, x + 16, y + 23 + cabeca, 'kurt') } else { microfone(k, x + 21, y + 21); mao(k, x + 20, y + 27, 'kurt') }
  mao(k, x + 2, y + 27 - Math.max(0, aceno), 'kurt');
}
/* ---------- mais visitas: peças comuns ---------- */
const tela = (k, chave, x, y, f) => poe(k, guarda(chave, () => pinta(34, 56, ({ k:c, r, forma }) => { c.translate(4, 4); f({ r, forma, par:g => { g((a, n = 1) => a); g((a, n = 1) => 26 - a - n) } }) })), x - 4, y - 4);
const rosto = (forma, P) => forma(P, [[5, 6, 14], [6, 5, 16, 9], [15, 6, 14], [16, 7, 12], [17, 8, 10], [18, 10, 6]]);
const pernas = (r, forma, passo, C, B, y = 33, larga = 0) => { for (const [a, p] of [[7, 1], [14, 2]]) { const h = passo === p ? 1 : 0, l = a < 13 ? larga : 0; forma(C, [[y, a, 5, 2], [y + 2, a - l, 5 + larga, 40 - y - h]]); forma(B, [[41 - h, a - (a < 13 ? 1 : 0), 6, 3]]) } };
const olhos = (r, par, iris, pisca, sobr, y = 10) => par(m => { r(sobr, m(7, 4), y - 2, 4, 1); if (pisca) r('#3a2320', m(7, 4), y + 1, 4, 1); else { r('#fff', m(7, 4), y, 4, 3); r(iris, m(8, 2), y, 2, 3); r('#1b1230', m(9), y, 1, 2) } });
const boca = (r, canta, cor, y = 15) => { if (canta) { r('#4a1020', 11, y, 4, 4); r('#fff', 11, y, 4, 1); r('#d9606e', 12, y + 3, 2, 1) } else r(cor, 11, y + 1, 4, 1) };
const nariz = (r, [p, c, e]) => { r(e, 12, 13, 2, 1); r(c, 12, 11, 1, 2) };
const cantando = aceno => aceno >= 0 && q % 90 > 24;
/* guitarras: contorno em (u, v) — u vai para o braço, v atravessa o corpo */
const poli = pts => (u, v) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, e] = pts[j]; if ((b > v) !== (e > v) && u < (c - a) * (v - b) / (e - b) + a) d = !d } return d };
const espelha = p => poli([...p, ...p.slice().reverse().map(([u, v]) => [u, -v])]);
const FORMAS = { strato:(u, v) => elipse(u, v, -2.8, .3, 4.9, 5.7) || elipse(u, v, 1.6, 0, 3.6, 4) || elipse(u, v, 4.8, -3.8, 3.8, 1.5) || elipse(u, v, 3.8, 3.8, 2.7, 1.5),
  sg:espelha([[4, 1.4], [7.6, 4.4], [4.4, 5.6], [.6, 4.4], [-3, 6.4], [-7, 5.6], [-8.6, 2.4]]), v:espelha([[5, 1.6], [-9.6, 9.4], [-10.2, 6.6], [-3.4, .4]]) };
function guitarraDe(k, x, y, nome, { forma, cor:[b, c, e], escudo, braco = '#4a2715', ponta = b, traste = '#f3eefb', detalhe }, toca) {
  poe(k, guarda('guita' + nome, () => pinta(44, 34, ({ k }) => { const cx = 13, cy = 18, a = .5, dentro = FORMAS[forma], C = Math.cos(a), S = Math.sin(a), P = (u, v) => [cx + u * C + v * S, cy - u * S + v * C].map(Math.round), t = (cor, u0, v0, u1, v1, w) => LIN(cor, ...P(u0, v0), ...P(u1, v1), w, k);
    corpo(k, cx, cy, a, (u, v) => { if (!dentro(u, v)) return null; const d = detalhe?.(u, v); if (d) return d; if (escudo && elipse(u, v, .8, 1, 4, 2.6)) return escudo; return !dentro(u, v - 1.3) ? c : !dentro(u, v + 1.3) || !dentro(u - 1.1, v) ? e : b });
    t(braco, 3.5, 0, 20, 0, 2); for (const u of [8, 11, 14, 17]) { const [m, n] = P(u, 0); R(traste, m, n - 1, 1, 1, k) } t('#e9edf7', 1.8, -1.2, 1.8, 1.2, 1); t('#e9edf7', -1.6, -1.2, -1.6, 1.2, 1); t('#d9dfee', -4.4, -1.2, -4.4, 1.2, 1);
    const [m, n] = P(22, 0); R(ponta, m - 1, n - 2, 5, 3, k); R(ponta, m + 2, n - 3, 3, 2, k); for (const d of [0, 2, 4]) R('#e9edf7', m - 1 + d, n - 3 - (d > 2 ? 1 : 0), 1, 1, k) })), x - 5, y + 11);
}
const toque = (k, x, y, quem, aceno) => { const t = aceno >= 0; mao(k, x + 18 + (t && q % 24 < 12 ? 1 : 0), y + 23 - (t && q % 24 < 12 ? 1 : 0), quem); mao(k, x + 5, y + 29 + (t ? q % 4 - 1 : 0), quem) };
Object.assign(PELE, { grian:['#f6d3c0', '#ffeadd', '#d8a592'], carlos:['#f0c8ac', '#ffe2cc', '#cf9c80'], fiona:['#f7d6c4', '#ffece0', '#d9a898'], ozzy:['#f6d2bd', '#ffe9da', '#d6a48c'], iommi:['#ecc1a0', '#ffdcc0', '#c99572'], max:['#dda67e', '#f4c6a2', '#b47d58'], andreas:['#e3b08a', '#f8d0ae', '#bb8663'], dave:['#f6cdb2', '#ffe6d4', '#d59f82'], brendan:['#f3c6a6', '#ffdfc6', '#d09a78'], meg:['#fad8c6', '#ffeee4', '#dcab98'] });
const PRETO = ['#2a2536', '#4f4766', '#16121f'], JEANS = ['#4a6596', '#7391c4', '#30456e'], TENIS = ['#f3f1f6', '#ffffff', '#b9b4c9'], BRANCO = ['#f4f1f4', '#ffffff', '#cbc4d8'];
const mic = (k, x, y, quem, canta, cabeca) => canta ? (microfone(k, x + 16, y + 17 + cabeca), mao(k, x + 15, y + 23 + cabeca, quem)) : (microfone(k, x + 21, y + 21), mao(k, x + 20, y + 27, quem));
const pedestal = (k, x, y) => { LIN('#2b2538', x, y + 22, x, y + 42, 2, k); R('#17121f', x - 5, y + 42, 10, 2, k); R('#544a6c', x - 5, y + 42, 9, 1, k) };

/* Grian Chatten (Fontaines D.C.) */
function grian(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), H = ['#3f2d28', '#6d5045', '#211614'], P = PELE.grian;
  tela(k, `grianC${passo}`, x, y, ({ r, forma, par }) => {
    const J = ['#b4dc3c', '#e6ff9a', '#78a020'];   // fase Romance: casaco verde-limão, saia de couro e óculos enormes
      pernas(r, forma, passo, PRETO, BOTA); forma(P, [[18, 10, 6, 4]]); forma(J, [[19, 5, 16], [20, 3, 20, 9], [29, 4, 18, 2]]); r('#1c1826', 10, 20, 6, 10); r(P[0], 11, 19, 4, 2); r('#d9dfee', 11, 22, 4, 1); r('#d9dfee', 12, 23, 2, 1);
      par(m => { r(J[2], m(9), 20, 1, 11); r(J[2], m(6), 23, 1, 7) }); for (let i = 0; i < 14; i++) par(m => r(i % 2 ? J[1] : J[2], m(4 + i * 5 % 4), 21 + i * 7 % 9));   // tecido felpudo
      forma(['#231d2e', '#5a5074', '#120e19'], [[31, 6, 14], [32, 5, 16, 3], [35, 4, 18, 3]]); for (const a of [8, 11, 14, 17]) { r('#4f4766', a, 33, 1, 5); r('#0e0b14', a + 1, 33, 1, 5) } r('#d9dfee', 6, 32, 3, 1); r('#d9dfee', 17, 32, 3, 1); });
  tela(k, `grianH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => { par(m => { r(P[0], m(4), 11, 1, 3); r(P[2], m(4), 13) }); rosto(forma, P);
    forma(H, [[0, 9, 9], [1, 7, 13], [2, 6, 15], [3, 5, 16, 3], [6, 5, 15], [7, 5, 3], [7, 9, 4], [7, 14, 3], [7, 18, 3], [8, 5, 1, 3], [8, 20, 1, 3], [8, 10, 2], [8, 15, 1]]); for (const [a, b, h] of [[8, 2, 4], [12, 1, 4], [16, 2, 4]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[10, 3, 4], [14, 3, 4], [18, 4, 3]]) r(H[2], a, b, 1, h);
    r('#e9edf7', 6, 5, 4, 1); r('#ff6fb0', 17, 4, 3, 1); r('#1a1622', 5, 9, 16, 2); par(m => { r('#1a1622', m(5, 7), 9, 7, 5); r('#4d3b7a', m(6, 5), 10, 5, 3); r('#c39bff', m(6, 2), 10, 2, 1); r('#1a1622', m(4), 9, 1, 2) });
    nariz(r, P); r(P[0], 12, 11, 2, 2); boca(r, canta, '#b5605f') });
  mic(k, x, y, 'grian', canta, cabeca); mao(k, x + 1, y + 27 - Math.max(0, aceno), 'grian');
}
/* Carlos O'Connell (Fontaines D.C.) */
const GUITA = { carlos:{ forma:'strato', cor:['#4aa7c9', '#a4e2f2', '#256a8a'], escudo:'#f4f1f4', braco:'#c98e4e' },
  iommi:{ forma:'sg', cor:['#a3202f', '#e4525c', '#5f0e1c'], escudo:'#1a1420', ponta:'#1a1420' }, max:{ forma:'strato', cor:['#1f9a4a', '#5ad47c', '#0f5f2c'], detalhe:(u, v) => Math.hypot(u + 1.4, v) < 1.9 ? '#2546a8' : Math.abs(u + 1.4) / 5.6 + Math.abs(v) / 3.8 < 1 ? '#ffd23c' : null, ponta:'#1a1420' }, andreas:{ forma:'strato', cor:['#e8872b', '#ffc26a', '#9a4a12'], detalhe:(u, v) => (Math.round(u * 1.3) * 7 + Math.round(v * 1.3) * 5) % 9 === 0 ? '#3a1420' : null, braco:'#5a3218' }, dave:{ forma:'v', cor:['#3f63b5', '#86aaf0', '#22386e'], detalhe:(u, v) => { const n = (Math.round(u) * 5 + Math.round(v) * 3 + 90) % 11; return n === 0 ? '#ffd23c' : n === 4 ? '#e2503f' : null }, ponta:'#1a1420' }, meg:{ forma:'strato', cor:['#ff86b8', '#ffc9e0', '#c9477f'], braco:'#e3b26b', traste:'#6b3f1c' } };
function carlos(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const P = PELE.carlos, H = ['#f765a8', '#ffb0d4', '#b8306f'];
  tela(k, `carlosC${passo}`, x, y, ({ r, forma, par }) => { const C = PRETO;
    pernas(r, forma, passo, ['#8b8f5a', '#b5b97e', '#5d613a'], BOTA, 33, 1); forma(P, [[18, 10, 6, 4]]); forma(C, [[19, 6, 14], [20, 4, 18, 9], [29, 5, 16, 5]]); r(P[0], 11, 19, 4, 2);
    for (const b of [22, 25, 28, 31]) r('#e6455c', 5, b, 16, 1); par(m => r(C[2], m(7), 23, 1, 7)); });
  tela(k, `carlosH${+pisca}`, x, y + cabeca, ({ r, forma, par }) => { par(m => r(P[2], m(4), 11, 1, 3)); rosto(forma, P);
    forma(H, [[0, 9, 8], [1, 6, 14], [2, 5, 16], [3, 4, 18, 3], [6, 4, 5, 2], [6, 11, 4], [6, 17, 5, 2], [8, 3, 3, 6], [8, 20, 3, 6], [14, 2, 3, 3], [14, 21, 3, 3], [17, 3, 1], [17, 22, 1]]);   // caído dos lados
      for (const [a, b, h] of [[7, 2, 4], [11, 1, 4], [15, 2, 4], [4, 9, 5], [21, 9, 5]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[9, 3, 3], [13, 2, 4], [18, 3, 3], [5, 10, 3], [20, 10, 3]]) r(H[2], a, b, 1, h);
      r('#1a1622', 6, 10, 14, 1); par(m => { r('#1a1622', m(6, 6), 9, 6, 4); r('#f08a2c', m(7, 4), 10, 4, 2); r('#ffd08a', m(7), 10) });
    nariz(r, P); boca(r, false, '#a8544c') });
  guitarraDe(k, x, y, 'carlos', GUITA.carlos); toque(k, x, y, 'carlos', aceno);
}
/* Fiona Apple */
function fiona(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), P = PELE.fiona, H = ['#5a3a2a', '#8f6245', '#331d15'], s = aceno >= 0 ? aceno : 0;
  tela(k, `fionaC${passo}`, x, y, ({ r, forma, par }) => {
    for (const [a, p] of [[8, 1], [14, 2]]) forma(BOTA, [[41 - (passo === p ? 1 : 0), a, 4, 3]]);
    const D = ['#1f7a4a', '#4bb079', '#0f4a2b']; forma(P, [[18, 10, 6, 4], [20, 6, 14, 3]]); r('#1a1622', 8, 20, 1, 3); r('#1a1622', 17, 20, 1, 3); forma(D, [[22, 4, 5], [22, 17, 5], [23, 4, 18, 4], [27, 6, 14, 3]]); r(P[0], 9, 22, 8, 1); r(D[2], 8, 25, 1, 4); r(D[2], 17, 25, 1, 4);   // blusa verde de ombro caído e cinto de paetê
      r('#15101c', 6, 29, 14, 3); for (let i = 0; i < 7; i++) r(i % 2 ? '#d9dfee' : '#7d849c', 7 + i * 2, 30); forma(PRETO, [[32, 6, 14, 3], [35, 5, 16, 6]]); for (const a of [9, 13, 17]) r(PRETO[2], a, 34, 1, 7); });
  tela(k, `fionaH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 6, 14], [3, 5, 16, 5], [8, 4, 3, 6], [8, 20, 2, 5], [14, 4, 3, 9], [23, 5, 2, 5], [28, 5, 1, 2]]); rosto(forma, P); forma(H, [[4, 6, 14], [5, 6, 4], [5, 16, 4], [6, 5, 2, 3], [6, 19, 2, 3]]); r(H[1], 9, 1, 6, 1); r(H[1], 8, 3, 4, 1); r(H[2], 13, 2, 4, 1); r(H[1], 5, 12, 1, 12); r('#e6c15a', 20, 14, 1, 2);
    par(m => { r('#4a2c22', m(7, 4), 8 + (canta ? 0 : 1), 4, 1); if (pisca) r('#3a1a20', m(7, 4), 12, 4, 1); else { r('#1b1230', m(7, 4), 10, 4, 1); r('#fff', m(7, 4), 11, 4, 2); r('#5b9bd0', m(8, 2), 10, 2, 3); r('#1b1230', m(9), 11, 1, 1) } r('#f0aea6', m(6, 3), 14, 3, 1) });
    nariz(r, P); if (canta) { r('#a33448', 11, 15, 4, 4); r('#4a1020', 11, 16, 4, 2); r('#fff', 11, 16, 4, 1) } else { r('#a33448', 11, 16, 4, 1); r('#d4707e', 12, 17, 2, 1) } });
  pedestal(k, x + 21, y); LIN('#2b2538', x + 21, y + 22, x + 18, y + 20, 1, k); const my = y + 17; poe(k, guarda('microfoneFiona', () => pinta(8, 4, ({ r }) => { r('#aab1c6', 1, 0, 2, 1); r('#aab1c6', 0, 1, 4, 2); r('#7d849c', 1, 3, 2, 1); r('#7d849c', 3, 2); r('#f4f6fc', 1, 0); r('#5d6480', 4, 1, 1, 2); r('#2b2538', 5, 1, 3, 2) })), x + 16, my + 1);
  if (canta) { mao(k, x + 19, y + 23 - s, 'fiona'); mao(k, x + 0, y + 26 - s, 'fiona') } else { mao(k, x + 19, y + 24, 'fiona'); mao(k, x + 1, y + 28, 'fiona') }
}
/* Ozzy Osbourne (Black Sabbath) */
const maoPaz = (k, x, y, quem) => poe(k, guarda('paz' + quem, () => pinta(5, 7, ({ r }) => { const [p, c, e] = PELE[quem]; r(c, 0, 0, 1, 2); r(c, 1, 2, 1, 3); r(p, 4, 0, 1, 2); r(p, 3, 2, 1, 3); r(p, 1, 4, 4, 3); r(c, 1, 4, 1, 2); r(e, 2, 5, 3, 1); r(e, 1, 6, 4, 1) })), x, y);
function ozzy(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), P = PELE.ozzy, H = ['#2e2330', '#5a4860', '#160f19'], ergue = aceno >= 0;
  tela(k, `ozzyC${passo}`, x, y, ({ r, forma, par }) => {
    pernas(r, forma, passo, PRETO, BOTA); forma(P, [[18, 10, 6, 4]]); forma(['#2c2140', '#5e4a86', '#161024'], [[19, 5, 16], [20, 3, 20, 10], [30, 4, 18, 5], [35, 3, 20, 4]]); r('#15101c', 10, 20, 6, 15); r(P[0], 11, 19, 4, 2); par(m => { r('#5e4a86', m(9), 20, 1, 14); r('#161024', m(6), 24, 1, 12) }); r(PRETO[0], 11, 35, 4, 5);
      r('#d9dfee', 12, 23, 2, 6); r('#d9dfee', 11, 24, 4, 2); r('#8c93a8', 13, 25, 1, 4); r('#8c93a8', 11, 21); r('#8c93a8', 14, 21); });   // casacão e crucifixo
  tela(k, `ozzyH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 5, 16], [3, 4, 18, 6], [9, 3, 20, 10], [19, 3, 5, 5], [19, 18, 5, 5], [24, 4, 3, 2], [24, 19, 3, 2]]);
    forma(P, [[6, 8, 10], [7, 7, 12, 8], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    r(H[2], 13, 1, 1, 5); forma(H, [[6, 7, 3], [6, 16, 3], [7, 7, 2], [7, 17, 2]]);   // franja repartida
    for (const [a, b, h] of [[5, 6, 9], [20, 7, 9], [9, 2, 3], [16, 1, 3]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[4, 12, 6], [21, 12, 6], [11, 2, 3]]) r(H[2], a, b, 1, h);
    par(m => { r('#e6c15a', m(7, 4), 9, 4, 1); r('#e6c15a', m(6, 6), 10, 6, 3); r('#e6c15a', m(7, 4), 13, 4, 1); r('#5a7fd6', m(7, 4), 10, 4, 3); r('#b7d0ff', m(7, 2), 10, 2, 1); r(pisca ? '#5a7fd6' : '#1b1230', m(9), 11, 1, 1) }); r('#e6c15a', 12, 10, 2, 1); r(P[2], 9, 14, 1, 2); r(P[2], 16, 14, 1, 2); r(P[2], 12, 13, 2, 1);
    if (canta) { r('#4a1020', 10, 15, 6, 4); r('#fff', 10, 15, 6, 1); r('#d9606e', 12, 18, 2, 1) } else { r('#a8504a', 10, 16, 6, 1); r('#a8504a', 9, 15); r('#a8504a', 16, 15) } });
  mic(k, x, y, 'ozzy', canta, cabeca); ergue ? maoPaz(k, x - 1, y + 20 + aceno * 2, 'ozzy') : mao(k, x + 1, y + 27, 'ozzy');
    const b = q % 6 < 3 ? 1 : 0, bx = x - 12 + Math.round(Math.sin(q / 9) * 2), by = y - 9 + Math.round(Math.sin(q / 5) * 2); poe(k, guarda('ozzyMorcego' + b, () => pinta(15, 9, ({ r }) => { const M = '#8a74c4', c = '#c3b2f2'; par2(m => { r(M, m(5), 0); r(M, m(4, 2), 2 + b * 2, 2, 2); r(M, m(1, 3), b ? 4 : 1, 3, 3); r(M, m(0), b ? 6 : 1, 1, 2); r(c, m(1, 3), b ? 4 : 1, 3, 1) }); r(M, 5, 1, 5, 6); r(c, 5, 1, 5, 1); r('#fff', 6, 3); r('#fff', 8, 3); r('#ff5a6e', 7, 5) })), bx, by);   // e o morceguinho, vivo e feliz
}
const par2 = g => { g((a, n = 1) => a); g((a, n = 1) => 15 - a - n) };
/* Tony Iommi (Black Sabbath) */
function iommi(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const P = PELE.iommi, H = ['#2b1f22', '#57423f', '#150d10'];
  tela(k, `iommiC${passo}`, x, y, ({ r, forma, par }) => { const C = ['#26222f', '#6b6680', '#121018']; pernas(r, forma, passo, PRETO, BOTA); forma(P, [[18, 10, 6, 4]]); forma(C, [[19, 5, 16], [20, 3, 20, 9], [29, 4, 18, 6]]); r('#17131f', 10, 20, 6, 14); r(P[0], 11, 19, 4, 1); par(m => { r(C[1], m(9), 20, 1, 13); r(C[2], m(6), 24, 1, 10); r('#a7a2bd', m(5), 21, 1, 5);}); r('#e6ecfb', 12, 23, 2, 5); r('#e6ecfb', 11, 24, 4, 1) });
  tela(k, `iommiH${+pisca}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 8, 10], [1, 6, 14], [2, 4, 18], [3, 3, 20, 4], [7, 2, 22, 8], [15, 3, 20, 2], [17, 4, 4], [17, 18, 4]]);
    forma(P, [[5, 9, 8], [6, 7, 12, 9], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]); forma(H, [[4, 8, 10], [5, 7, 4], [5, 12, 3], [5, 16, 3], [6, 7, 2]]);
    for (const [a, b] of [[5, 3], [8, 1], [12, 2], [16, 1], [19, 4], [3, 8], [4, 12], [21, 8], [20, 12], [9, 4], [15, 4]]) { r(H[1], a, b, 2, 1); r(H[2], a, b + 1, 1, 1) }
    r('#c9cfe0', 12, 10, 2, 1); par(m => { r('#c9cfe0', m(7, 4), 9, 4, 1); r('#c9cfe0', m(6), 10, 1, 2); r('#4f8fd0', m(7, 4), 10, 4, 3); r('#b7dcff', m(7), 10, 2, 1); r('#1b1230', m(9), 11, 1, pisca ? 0 : 1) }); r(H[0], 9, 14, 8, 1); r(H[0], 9, 15, 1, 2); r(H[0], 16, 15, 1, 2); r(H[0], 12, 17, 2, 2);   // bigodão
    r(P[2], 12, 13, 2, 1); r('#a8604e', 11, 16, 4, 1) });
  guitarraDe(k, x, y + 1, 'iommi', GUITA.iommi); toque(k, x, y + 1, 'iommi', aceno);
}
/* Max Cavalera (Sepultura) */
function max(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), P = PELE.max, H = ['#5b3a26', '#94694a', '#321d12'];
  tela(k, `maxC${passo}`, x, y, ({ r, forma, par }) => {
    const F = ['#6f7a4a', '#97a36a', '#474f2c']; pernas(r, forma, passo, F, BOTA, 33, 1); for (const [a, b] of [[7, 35], [9, 38], [15, 36], [17, 39], [6, 39], [16, 34]]) { r('#3a3f25', a, b, 2, 1); r('#a88d5a', a + 1, b + 1, 1, 1) }   // camuflada
    forma(P, [[18, 10, 6, 4], [21, 3, 20, 2], [23, 3, 4, 5], [23, 19, 4, 5]]); forma(PRETO, [[20, 6, 14], [21, 5, 16, 3], [24, 6, 14, 10]]); r(P[0], 11, 19, 4, 2);
    par(m => { r('#5a4a78', m(3, 3), 24, 3, 1); r('#5a4a78', m(4, 2), 26, 2, 1) });   // tatuagens
    r('#1f9a4a', 9, 23, 8, 1); r('#ffd23c', 10, 24, 6, 3); r('#2546a8', 12, 24, 2, 2); r('#1f9a4a', 9, 27, 8, 1); });
  tela(k, `maxH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 8, 10], [1, 6, 14], [2, 5, 16, 2], [4, 4, 18, 8]]); [[2, 6, 19], [4, 11, 17], [6, 14, 9], [18, 14, 9], [20, 11, 17], [22, 6, 19]].forEach(([a, b, h]) => { forma(H, [[b, a, 2, h]]); for (let i = b + 1; i < b + h - 1; i += 2) r(H[2], a, i, 2, 1) });   // dreads
    forma(P, [[5, 8, 10], [6, 7, 12, 9], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    forma(H, [[4, 7, 12], [5, 7, 3], [5, 12, 2, 3], [5, 17, 2]]); for (const a of [7, 10, 14, 17]) { r(H[1], a, 1, 1, 4); r(H[2], a + 1, 2, 1, 3) } r('#e6c15a', 4, 24, 2, 1); r('#d42f4c', 20, 23, 2, 1); r('#1f9a4a', 22, 19, 2, 1);
    olhos(r, par, '#4a2f1c', pisca, H[2]); nariz(r, P); r('#b98560', 8, 15, 10, 3); r('#b98560', 10, 18, 6, 1); r(H[0], 9, 14, 8, 1); r(H[0], 9, 15, 1, 3); r(H[0], 16, 15, 1, 3); r(H[0], 11, 18, 4, 3);
    if (canta) { r('#4a1020', 10, 15, 6, 3); r('#fff', 10, 15, 6, 1) } else r('#8f4a3c', 11, 16, 4, 1) });
  guitarraDe(k, x, y + 1, 'max', GUITA.max); toque(k, x, y + 1, 'max', aceno);
}
/* Andreas Kisser (Sepultura) */
function andreas(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const P = PELE.andreas, H = ['#3a2620', '#694940', '#1e1210'];
  tela(k, `andreasC${passo}`, x, y, ({ r, forma, par }) => { pernas(r, forma, passo, JEANS, TENIS); forma(P, [[18, 10, 6, 4]]);
    const C = ['#c42a34', '#f0606a', '#7c1220']; forma(C, [[19, 5, 16], [20, 3, 20, 8], [28, 5, 16, 5]]); r('#17131f', 9, 20, 8, 14); r('#f4f1f4', 11, 23, 4, 3); r('#17131f', 12, 24, 2, 1); par(m => { r(C[2], m(8), 20, 1, 13); r('#f4f1f4', m(4), 21, 1, 6) }); r(P[0], 11, 19, 4, 1) });
  tela(k, `andreasH${+pisca}${+(aceno >= 0)}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 5, 16], [3, 4, 18, 6], [9, 3, 20, 9], [18, 3, 5, 10], [18, 18, 5, 10], [28, 4, 3, 3], [28, 19, 3, 3]]); forma(P, [[5, 10, 6], [6, 8, 10], [7, 7, 12, 8], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]); r(H[2], 13, 1, 1, 4);
    for (const [a, b, h] of [[5, 7, 9], [4, 18, 8], [20, 8, 9], [21, 18, 8], [9, 2, 3], [16, 2, 3]]) r(H[1], a, b, 1, h); for (const [a, b, h] of [[7, 18, 8], [18, 18, 8], [3, 12, 5], [22, 12, 5]]) r(H[2], a, b, 1, h);
    olhos(r, par, '#5a3f2a', pisca, H[2]); nariz(r, P);
    r(H[0], 9, 14, 8, 1); par(m => { r(H[0], m(7), 13, 1, 4); r(H[0], m(8), 14, 1, 4); r(H[0], m(9), 15, 1, 4) }); r(H[0], 9, 18, 8, 3); r(H[0], 10, 21, 6, 2); r(H[0], 11, 23, 4, 1); for (const [a, b] of [[10, 19], [13, 18], [15, 20], [12, 21]]) r(H[1], a, b, 1, 2);   // barbona
    if (aceno >= 0) { r('#4a1020', 10, 15, 6, 3); r('#fff', 10, 15, 6, 2) } else r('#8f4a3c', 11, 16, 4, 1) });
  guitarraDe(k, x, y + 1, 'andreas', GUITA.andreas); toque(k, x, y + 1, 'andreas', aceno);
}
/* Dave Mustaine (Megadeth) */
function dave(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), P = PELE.dave, H = ['#d9782e', '#ffb35e', '#94461a'];
  tela(k, `daveC${passo}`, x, y, ({ r, forma, par }) => { pernas(r, forma, passo, JEANS, BOTA); forma(P, [[18, 10, 6, 4]]);
    forma(P, [[25, 3, 4, 3], [25, 19, 4, 3]]); forma(BRANCO, [[19, 6, 14], [20, 4, 18, 5], [25, 6, 14, 9]]); r(P[0], 10, 19, 6, 3); r(P[0], 11, 22, 4, 3); r(P[2], 12, 24, 2, 2); par(m => { r('#fff', m(9, 2), 19, 2, 3); r(BRANCO[2], m(7), 26, 1, 7) }); r(BRANCO[2], 12, 26, 1, 8); par(m => r('#ffffff', m(2, 4), 27, 4, 1)); r(P[0], 11, 19, 4, 1) });   // camisa branca aberta
  tela(k, `daveH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 8, 10], [1, 6, 14], [2, 4, 18, 2], [4, 3, 20, 5], [9, 2, 22, 8], [17, 1, 6, 6], [17, 19, 6, 6], [23, 2, 4, 3], [23, 20, 4, 3], [26, 3, 2], [26, 21, 2]]); forma(P, [[5, 9, 8], [6, 7, 12, 9], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    forma(H, [[4, 7, 5], [4, 14, 5], [5, 7, 3], [5, 16, 3], [6, 7, 1, 3], [6, 18, 1, 3]]);
    for (const [a, b] of [[7, 1], [11, 0], [15, 2], [18, 1], [4, 5], [20, 5], [3, 10], [21, 9], [4, 14], [20, 14], [2, 18], [20, 18], [3, 22], [21, 22]]) { r(H[1], a, b, 2, 1); r(H[1], a + 1, b + 1, 1, 1); r(H[2], a, b + 2, 2, 1) }   // cachos ruivos
    olhos(r, par, '#7a6a3a', pisca, H[2]); par(m => { r(H[2], m(9, 2), 9, 2, 1); r('#f0a48e', m(6, 2), 14, 2, 1) }); nariz(r, P);
    if (canta) { r('#4a1020', 11, 15, 5, 3); r('#fff', 11, 15, 5, 1); r('#a8604e', 10, 16) } else { r('#a8604e', 10, 16, 5, 1); r('#a8604e', 15, 15) } });   // o biquinho torto dele
  guitarraDe(k, x, y + 1, 'dave', GUITA.dave); toque(k, x, y + 1, 'dave', aceno);
}
/* Brendan Yates (Turnstile) */
function brendan(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const canta = cantando(aceno), P = PELE.brendan, H = ['#a8773f', '#d9a868', '#6e4a22'];
  tela(k, `brendanC${passo}`, x, y, ({ r, forma, par }) => {
    pernas(r, forma, passo, ['#33477c', '#6480bd', '#1d2a50'], ['#e2506a', '#ff9aaa', '#9a2a42'], 33, 1); par(m => r('#fff', m(6), 35, 1, 6));   // calça de agasalho com listra
    forma(P, [[18, 10, 6, 4]]); const T = BRANCO; forma(T, [[19, 6, 14], [20, 4, 18, 2], [22, 3, 20, 3], [25, 6, 14, 8], [25, 2, 4, 5], [25, 20, 4, 5]]); par(m => { r(T[2], m(6), 23, 1, 8); r(T[2], m(2, 4), 29, 4, 1) }); r(P[0], 10, 19, 6, 1); r(P[0], 11, 20, 4, 1);
    r('#3f8fd0', 10, 23, 6, 7); r('#3f8fd0', 9, 24, 8, 5); r('#4fb866', 10, 24, 3, 2); r('#4fb866', 13, 27, 3, 2); r('#4fb866', 9, 26, 2, 1); r('#ffd23c', 16, 22, 2, 2); });   // camiseta do planeta, de manga longa
  tela(k, `brendanH${+pisca}${+canta}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[1, 9, 9], [2, 6, 14], [3, 5, 16, 3], [6, 4, 18, 4], [10, 4, 3, 2], [10, 19, 3, 2], [12, 5, 1, 2], [12, 20, 1, 2]]); par(m => { r(P[0], m(4), 12, 1, 2); r(P[2], m(4), 13) }); forma(P, [[5, 8, 10], [6, 7, 12, 9], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    forma(H, [[4, 7, 12], [5, 7, 5], [5, 14, 4], [6, 7, 3], [6, 15, 2], [7, 7, 1, 2], [7, 18, 1, 2]]); for (const [a, b] of [[7, 3], [11, 1], [15, 2], [18, 4], [5, 6], [19, 7], [4, 9], [9, 4], [14, 4]]) { r(H[1], a, b, 2, 1); r(H[2], a + 1, b + 1, 2, 1) }   // cabelo ondulado e bagunçado
    olhos(r, par, '#5f8f9c', pisca, H[2]); nariz(r, P); r(P[2], 9, 14); r(P[2], 16, 14); r('#d9ab86', 8, 16, 10, 1); r('#d9ab86', 9, 17, 8, 1); boca(r, canta, '#b5655a') });
  mic(k, x, y, 'brendan', canta, cabeca); if (aceno >= 0) mao(k, x + 1, y + 30 - aceno, 'brendan'); else mao(k, x + 1, y + 30, 'brendan');
}
/* Meg Mills (Turnstile) */
function meg(k, x, y, { passo = 0, aceno = -1, cabeca = 0, pisca = false } = {}) {
  const P = PELE.meg, H = ['#f3dc92', '#fff6cf', '#c2a252'];
  tela(k, `megC${passo}`, x, y, ({ r, forma, par }) => {
    for (const [a, p] of [[8, 1], [14, 2]]) { const h = passo === p ? 1 : 0; forma(P, [[34, a, 4, 4]]); forma(['#b5533a', '#e88a68', '#742c1c'], [[37 - h, a, 4, 4], [41 - h, a - (a < 13 ? 1 : 0), 5, 3]]); r('#ffd9a8', a + 1, 38 - h, 2, 1); r('#ffd9a8', a + 1, 40 - h, 1, 1) }   // bota de caubói
      forma(P, [[18, 10, 6, 4], [20, 6, 14, 2], [22, 4, 3, 5], [22, 19, 3, 5]]); forma(['#f7eef2', '#ffffff', '#cdbccb'], [[21, 7, 12, 6], [27, 8, 10, 2]]); r(P[0], 10, 21, 6, 1); for (const [a, b] of [[8, 23], [11, 24], [15, 23], [9, 26], [14, 27], [17, 25]]) { r('#ff86b8', a, b); r('#7fbf8a', a + 1, b + 1) }
      forma(['#d9a3c4', '#ffd3ea', '#a86a94'], [[29, 7, 12, 2], [31, 6, 14, 2], [33, 5, 16, 3]]); for (let i = 0; i < 8; i++) r(i % 2 ? '#ffe9f4' : '#a86a94', 5 + i * 2, 35, 2, 1); r('#ffe9f4', 6, 32, 14, 1); });   // blusa de florzinha e saia de babado
  tela(k, `megH${+pisca}`, x, y + cabeca, ({ r, forma, par }) => {
    forma(H, [[0, 9, 8], [1, 7, 12], [2, 5, 16], [3, 4, 18, 7], [10, 4, 3, 6], [10, 19, 3, 6], [16, 4, 2, 3], [16, 20, 2, 3], [19, 4, 1, 3], [19, 21, 1, 3]]);
    forma(P, [[6, 8, 10], [7, 7, 12, 8], [15, 7, 12], [16, 8, 10, 2], [18, 10, 6]]);
    forma(H, [[5, 7, 5], [5, 14, 5], [6, 7, 3], [6, 16, 3], [7, 7, 2, 2], [7, 17, 2, 2], [9, 7, 1, 2], [9, 18, 1, 2]]); r(H[2], 13, 0, 1, 5);   // franja reta ou repartida
    for (const [a, b, h] of [[5, 6, 8], [20, 7, 8], [9, 1, 3], [16, 1, 3]]) r(H[1], a, b, 1, h);
    par(m => { r('#b08d4a', m(7, 4), 9, 4, 1); if (pisca) r('#3a1a20', m(7, 4), 12, 4, 1); else { r('#1b1230', m(7, 4), 10, 4, 1); r('#fff', m(7, 4), 11, 4, 2); r('#5b9bd0', m(8, 2), 11, 2, 2); r('#1b1230', m(9), 11) } r('#ff9fa8', m(6, 3), 14, 3, 1) }); nariz(r, P); r('#cf3f5e', 10, 15); r('#cf3f5e', 15, 15); r('#cf3f5e', 11, 16, 4, 1); r('#f08aa0', 12, 17, 2, 1) });
  guitarraDe(k, x, y + 1, 'meg', GUITA.meg); toque(k, x, y + 1, 'meg', aceno);
}

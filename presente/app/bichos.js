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
    r('#e8859f', 20, 29, 4, 2); r('#e8859f', 23, 25, 2, 5); r('#ffb3c6', 23, 25, 1, 4); r('#c9657f', 20, 30, 3, 1);                          // rabo
    if (cartman) {   // casaco vermelho, luvas amarelas, calça marrom
      forma(['#7a4a2b', '#96603a', '#5a3420'], [[28, 6, 14, 3]]); r('#1b1230', 6, 31, 6, 1); r('#1b1230', 14, 31, 6, 1);
      forma(['#d8343f', '#f0686a', '#a3213a'], [[20, 6, 14], [21, 4, 18, 2], [23, 3, 20, 4], [27, 4, 18, 2]]); r('#a3213a', 12, 21, 1, 8); [22, 25, 27].forEach(y => r('#1b1230', 14, y));
      par(m => r('#a3213a', m(7), 23, 1, 4)); for (const a of [2, 20]) forma(['#f9c74f', '#ffe58a', '#d99a2b'], [[25, a, 4, 3]]);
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
  poe(k, guarda(`labubu${+pisca}${+gorro}${aceno}/${lingua}${+vampiro}${amor}${dorme}`, () => pinta(28, 32, ({ r, forma, k }) => {
    k.translate(1, 0); const par = g => { g((a, n = 1) => a); g((a, n = 1) => 26 - a - n) };
    const F = ['#e2bf94', '#efd2a9', '#cda679'], S = vampiro ? ['#e0d4ee', '#f3ebfa', '#cfc0e2'] : ['#f8cfb2', '#ffdfc9', '#eab897'], B = '#2b1a16';
    for (const e of [0, 1]) { const X = (a, w) => e ? 26 - a - w : a; forma(F, [[0, X(6, 4), 4], [1, X(5, 6), 6, 9]]); r('#d98f7e', X(7, 2), 2, 2, 7); r('#f2b3a0', X(7, 2), 4, 2, 5) }
    forma(F, [[22, 7, 12], [23, 6, 14, 6], [29, 7, 12]]); r(F[1], 10, 25, 6, 3); r(F[1], 11, 28, 4, 1);
    par(m => { r(F[2], m(7, 4), 29, 4, 1); r(S[0], m(6, 5), 30, 5, 2); r(S[1], m(6, 5), 30, 4, 1); r(S[2], m(7), 31); r(S[2], m(9), 31) });
    const braco = (a, sobe) => { const d = a > 13 ? 1 : -1;
      if (sobe < 0) { r(F[0], a, 23, 3, 4); r(F[2], d > 0 ? a : a + 2, 23, 1, 4); r(S[0], a, 27, 3, 2); r(S[2], a, 28, 3, 1) }
      else { r(F[0], a + d, 21, 3, 4); r(F[0], a + d * 3, 19, 3, 4); r(F[2], a + d * 3, 22, 3, 1); r(S[0], a + d * (4 + sobe), 16, 3, 3); r(S[1], a + d * (4 + sobe), 16, 2, 1) } };
    braco(4, -1); braco(19, aceno);
    forma(F, [[9, 6, 14], [10, 4, 18, 2], [12, 2, 22, 9], [21, 4, 18], [22, 6, 14]]); r(F[1], 11, 8, 4, 1);                                   // capuz
    r(S[0], 7, 11, 12, 1); r(S[0], 5, 12, 16, 8); r(S[0], 7, 20, 12, 1);                                                                       // rosto liso
    par(m => { r(amor ? '#ff7d8f' : '#f5a898', m(5, 2), 17, 2, amor ? 2 : 1) });
    if (amor) par(m => { const a = m(5, 5), b = amor > 1 ? 11 : 12; ['XX.XX', 'XXXXX', 'XXXXX', '.XXX.', '..X..'].forEach((l, j) => [...l].forEach((p, i) => p === 'X' && r(j > 2 ? '#d61f50' : '#ff3d6e', a + i, b + j))); r('#ffc2d1', a + 1, b) });
    else if (dorme) par(m => { r(B, m(6), 14); r(B, m(7, 2), 15, 2, 1); r(B, m(9), 14) });   // sono tranquilo
    else if (pisca) par(m => { r(B, m(5, 2), 12, 2, 1); r(B, m(7), 13); r(B, m(5, 4), 14, 4, 1); r(B, m(7), 15); r(B, m(5, 2), 16, 2, 1) });   // três risquinhos que se encontram perto do nariz
    else par(m => { r(B, m(6, 3), 13, 3, 3); r('#fff', m(6, 3), 13); r(vampiro ? '#d42f4c' : '#7a4630', m(6, 3) + (vampiro ? 1 : 2), vampiro ? 14 : 15, vampiro ? 2 : 1, vampiro ? 2 : 1) });
    r('#b5554f', 12, 16, 2, 1); r('#e08a80', 12, 16);
    if (dorme) { r(B, 11, 18, 4, 1); r(B, 10, 17); r(B, 15, 17); r('#fff', 11, 19); r('#fff', 14, 19) } else { par(m => { r(B, m(7), 17); r(B, m(8), 18) });
    r(B, 9, 19, 8, 1); [9, 11, 14, 16].forEach(a => r('#fff', a, 20)) }                                                                       // sorriso com dentinhos
    if (vampiro) par(m => { r('#fff', m(9), 20, 1, 2); r('#241940', m(4, 3), 22, 3, 8); r('#d42f4c', m(7), 22, 1, 7); r('#43326e', m(4), 23, 1, 6) });
    if (lingua) { r(B, 9, 18, 8, 2); r('#ff5d7a', 11, 19, 4, 2 + lingua); r('#ff8fa3', 11, 19, 1, 1 + lingua); r('#d43f62', 13, 19, 1, 1 + lingua) }
    r('#6f5a48', 10, 23); r('#6f5a48', 15, 23); r('#6f5a48', 11, 24); r('#6f5a48', 14, 24); r('#d42f4c', 12, 24, 2, 2); r('#ff8fa3', 12, 24);      // palheta no cordão
    if (dorme > 1) { const A = ['#4f7fd6', '#86b0f2', '#3558a3']; forma(A, [[1, 13, 7], [2, 11, 9], [3, 10, 9], [4, 9, 9, 3]]); r('#f9c74f', 13, 4); r('#f9c74f', 15, 2); r('#f9c74f', 11, 6); r('#f9c74f', 16, 5); forma(['#fff', '#fff', '#cfd9f0'], [[7, 7, 12, 3], [2, 19, 4, 4]]) }   // touca de dormir
    if (gorro) { forma(['#d42f4c', '#ff6d86', '#8f1c36'], [[1, 13, 7], [2, 11, 9], [3, 10, 9], [4, 9, 9, 3]]); forma(['#fff', '#fff', '#cfd9f0'], [[7, 7, 12, 3], [2, 19, 4, 4]]) }
  }, .52)), x - 1, y);
}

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

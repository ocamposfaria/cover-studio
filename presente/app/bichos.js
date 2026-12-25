// Ratinha vampira e labubu em pixel art, 26x32 cada. x,y = canto superior esquerdo.
// Formas chapadas, sem contorno, para combinar com o resto da cena.
function pincel(k, x, y) {
  const r = (c, a, b, w = 1, h = 1) => { k.fillStyle = c; k.fillRect(Math.round(x + a), Math.round(y + b), w, h) };
  // blocos de linhas simétricas: [largura, altura], centradas em 13
  const f = (c, y0, linhas, cx = 13) => { for (const [w, h] of linhas) { r(c, cx - w / 2, y0, w, h); y0 += h } };
  const par = g => { g((a, w = 1) => a); g((a, w = 1) => 26 - a - w) };
  return { r, f, par };
}
function ratinha(k, x, y, { pisca = false, brava = false } = {}) {
  const { r, f, par } = pincel(k, x, y), G = '#bfacd1', P = '#ff9eb5', K = '#17102a', V = '#d42f4c';
  r('#e8859f', 21, 28, 3, 2); r('#e8859f', 23, 25, 2, 4);                                 // rabo
  f(K, 20, [[12, 2], [14, 2], [16, 2], [18, 4]]); par(m => { r(V, m(7, 2), 20, 2, 4); r(V, m(5, 2), 24, 2, 6) });   // capa
  f(G, 21, [[8, 2], [10, 7]]); f('#e2d6ec', 24, [[6, 5]]); par(m => r(P, m(8, 4), 30, 4, 2));
  par(m => { r(G, m(2, 8), 2, 8, 8); r(G, m(3, 6), 1, 6, 10); r(P, m(4, 4), 4, 4, 5) });   // orelhas
  f(G, 7, [[12, 1], [16, 2], [18, 8], [16, 2], [12, 1]]);
  par(m => { pisca ? r(K, m(6, 4), 14, 4, 1) : (r(K, m(6, 4), 11, 4, 5), r('#fff', m(6, 4) + 1, 12, 1, 2)); r('#ff8fa8', m(4, 2), 16, 2, 1) });
  r('#e8557a', 12, 15, 2, 1); par(m => r('#fff', m(10, 1), 18, 1, 2)); r(K, 10, 17, 6, 1);
  if (brava) { par(m => { r(K, m(5, 2), 9, 2, 1); r(K, m(7, 2), 10, 2, 1); r(K, m(9, 1), 11); r('#ff5d7a', m(4, 3), 16, 3, 2) }); r(G, 10, 17, 6, 1); r(K, 11, 17, 4, 1); r(K, 10, 18); r(K, 15, 18) }
  r(V, 8, 21, 10, 1); r('#f9c74f', 12, 21, 2, 2);
}
function labubu(k, x, y, { pisca = false, gorro = false, aceno = -1, lingua = 0, vampiro = false } = {}) {
  const { r, f, par } = pincel(k, x, y), F = '#dcb88f', S = vampiro ? '#ddd0ea' : '#f4c2a2', B = '#2b1a16';
  par(m => { r(F, m(5, 6), 1, 6, 9); r(F, m(6, 4), 0, 4, 1); r('#eba793', m(7, 2), 3, 2, 6) });   // orelhas
  f(F, 22, [[12, 1], [14, 7]]); par(m => { r(F, m(7, 4), 29, 4, 1); r(S, m(6, 5), 30, 5, 2) });
  const braco = (a, sobe) => { if (sobe < 0) { r(F, a, 23, 3, 4); r(S, a, 27, 3, 2) } else { const d = a > 13 ? 1 : -1; r(F, a + d, 21, 3, 4); r(F, a + d * 3, 19, 3, 4); r(S, a + d * (4 + sobe), 16, 3, 3) } };
  braco(4, -1); braco(19, aceno);
  f(F, 9, [[14, 1], [18, 2], [22, 9], [18, 1], [14, 1]]); f(S, 11, [[12, 1], [16, 8], [12, 1]]);
  par(m => { pisca ? r(B, m(6, 3), 15, 3, 1) : (r(B, m(6, 3), 13, 3, 3), r('#fff', m(6, 3), 13)); r('#f09a8a', m(5, 2), 17, 2, 1) });
  r('#b5554f', 12, 15, 2, 1);
  par(m => { r(B, m(7), 17); r(B, m(8), 18) }); r(B, 9, 19, 8, 1); [9, 11, 14, 16].forEach(a => r('#fff', a, 20));   // sorriso com dentinhos
  if (vampiro) { par(m => r('#d42f4c', m(6, 3) + 1, 14, 2, 2)); r('#fff', 9, 20, 1, 2); r('#fff', 16, 20, 1, 2); par(m => { r('#17102a', m(5, 3), 22, 3, 7); r('#d42f4c', m(7, 1), 22, 1, 6) }) }
  if (lingua) { r(B, 10, 18, 6, 2); r('#ff5d7a', 11, 19, 4, 2 + lingua); r('#d43f62', 12, 19, 1, 1 + lingua) }
  r('#8c93a8', 12, 24, 2, 2); r('#e6ebf6', 12, 24);
  if (gorro) { r('#c42b48', 9, 3, 9, 4); r('#c42b48', 12, 1, 8, 2); r('#fff', 7, 7, 12, 3); r('#fff', 19, 1, 3, 3) }
}

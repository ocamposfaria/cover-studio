// "Conhecer a interface": a Behringer UMC22 em 3D, desenhada pixel a pixel (sem WebGL).
// Medidas em mm, tiradas do diagrama do manual. Eixos: x direita, y cima, z para quem olha a frente.
const Maquina = (() => {
  const LARG = 160, ALT = 43.5, PROF = 100, F = PROF / 2, TX = 1.6;   // TX = pixels de textura por mm
  const PECAS = [null,
    { nome:'MIC/LINE 1', x:-58.6, y:0, texto:'Entrada de microfone. Aceita o cabo grosso de três pinos (XLR) e também o plugue grande (P10).', dica:'Para a guitarra, use a entrada do lado: INST 2.' },
    { nome:'INST 2', x:-35.5, y:-8.6, texto:'É aqui que a sua guitarra entra! Ligue o cabo da guitarra (P10) neste buraco.', dica:'Empurre até sentir o clique.', ouro:true },
    { nome:'GAIN 1', x:-14, y:-8.6, texto:'Volume da entrada 1, a do microfone.', dica:'Sem microfone, deixe todo para a esquerda.' },
    { nome:'GAIN 2', x:12.2, y:-8.6, texto:'Volume com que a guitarra entra no Mac.', dica:'Toque forte e vá subindo. Se a luz CLIP acender, volte um pouquinho.', ouro:true },
    { nome:'SIG e CLIP', x:-13, y:-8.8, texto:'SIG acende quando chega som. CLIP acende quando está alto demais e vai distorcer feio.', dica:'O certo é SIG acesa e CLIP apagada, mesmo tocando forte. Cada entrada tem o seu par.' },
    { nome:'DIRECT MONITOR', x:30, y:-10, texto:'Apertado, manda a guitarra crua direto para o fone, sem passar pelo amp do Mac.', dica:'Deixe solto. Se você ouvir a guitarra limpa junto com a do amp, é este botão.' },
    { nome:'OUTPUT', x:43.5, y:-8.6, texto:'Volume de tudo o que você ouve, no fone e nas caixas.', dica:'Comece baixo e vá subindo. Seus ouvidos agradecem.', ouro:true },
    { nome:'Fone', x:67.5, y:-8.6, texto:'Ligue o seu fone aqui, não no Mac.', dica:'O buraco é do plugue grande (P10). Fone comum precisa de um adaptador P2 para P10.', ouro:true },
    { nome:'POWER e +48 V', x:56, y:-8.8, texto:'POWER mostra que a interface está ligada. +48 V mostra que a energia do microfone está ligada.', dica:'Ela não tem botão de ligar: acende sozinha com o cabo USB.' },
    { nome:'USB', x:54, y:-9.4, atras:true, texto:'O cabo que leva o som para o Mac e traz a energia. Ligue este primeiro.', dica:'Se o seu Mac só tem USB-C, use um adaptador.', ouro:true },
    { nome:'OUTPUTS', x:-47.2, y:-8.6, atras:true, texto:'Saídas para caixas de som: 1 é a esquerda (L) e 2 é a direita (R).', dica:'Só com o fone, não precisa ligar nada aqui.' },
    { nome:'Chave +48 V', x:8.4, y:-7.9, atras:true, texto:'Liga a energia que alguns microfones de estúdio (condensadores) precisam.', dica:'Para a guitarra, deixe em OFF.' }];

  /* ---------- texturas: letrinhas 3x5 ---------- */
  const LETRA = { A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',Y:'55222',1:'26227',2:'71747',4:'55711',8:'75757','/':'11244','+':'02720','-':'00700','(':'12221',')':'42224',b:'44656',e:'02743',h:'44655',r:'00644',i:'20222',n:'00655',g:'03536',' ':'00000' };
  const BURACO = '#ff00ff';
  function textura(w, h, pinta) {   // origem no centro, em mm, y para cima
    const c = folha(Math.round(w * TX), Math.round(h * TX)), k = c.getContext('2d', { willReadFrequently:true }), X = x => Math.round((x + w / 2) * TX), Y = y => Math.round((h / 2 - y) * TX);
    const p = (cor, x, y, a = 1, b = 1) => { k.fillStyle = cor; k.fillRect(x, y, a, b) };
    pinta({ X, Y, p,
      txt: (s, x, y, cor = '#d9dfee', passo = 4) => { let a = X(x) - Math.floor((s.length * passo - 1) / 2); const b = Y(y) - 2; for (const l of s) { [...LETRA[l]].forEach((n, j) => { for (let i = 0; i < 3; i++) if (n >> (2 - i) & 1) p(cor, a + i, b + j) }); a += passo } },
      disco: (cor, x, y, r) => { const R = r * TX, cx = (x + w / 2) * TX, cy = (h / 2 - y) * TX; for (let j = Math.floor(cy - R); j <= cy + R; j++) for (let i = Math.floor(cx - R); i <= cx + R; i++) if ((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2 <= R * R) p(cor, i, j) },
      arco: (cor, x, y, r, a0, a1) => { for (let a = a0; a <= a1; a += 2) p(cor, Math.floor((x + w / 2 + Math.sin(a * Math.PI / 180) * r) * TX), Math.floor((h / 2 - y - Math.cos(a * Math.PI / 180) * r) * TX)) },
      fio: (cor, x, y0, y1) => p(cor, X(x), Y(y0), 1, Y(y1) - Y(y0)) });
    return { w:c.width, h:c.height, d:new Uint32Array(k.getImageData(0, 0, c.width, c.height).data.buffer) };
  }
  const marca = (t, x, y, cor) => { const cx = t.X(x), cy = t.Y(y); for (let i = 0; i < 10; i++) { t.p(cor, cx - i, cy - 5 + i); t.p(cor, cx + i, cy - 5 + i) } t.p(cor, cx - 10, cy + 5, 21, 1); [[1,-1,2,1],[3,0,1,2],[2,2,1,1],[0,3,2,1],[-1,1,1,2],[0,0,1,1]].forEach(([a, b, w, h]) => t.p(cor, cx + a - 1, cy + b, w, h)) };

  /* ---------- modelo ---------- */
  const TON = { preto:['#0b0912','#15121d','#201c2b','#2d283c','#3e3852','#5a5274'], botao:['#08070d','#14111b','#25212f','#3a3547','#575069','#8a83a0'], prata:['#3b3f54','#626980','#8f97b0','#bcc4d8','#e6ebf6','#ffffff'], fundo:['#050409','#0a0810','#110e19','#191522','#231e30','#2f2940'], borracha:['#0a0910','#121019','#1b1824','#262230','#332e40','#444055'], branco:['#a9a2bd','#c9c3d9','#e2deec','#f3f0f8','#ffffff','#ffffff'] };
  const cor32 = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0 }, RAMPA = Object.fromEntries(Object.entries(TON).map(([n, l]) => [n, l.map(cor32)]));
  let T = null;   // triângulos: p (9), n (9), uv (6), material, peça
  function modelo() {
    T = []; const tri = (a, b, c, na, nb, nc, mat, peca, uv, tex) => T.push({ p:[...a, ...b, ...c], n:[...na, ...nb, ...nc], uv, mat, peca, tex });
    const quad = (a, b, c, d, n, mat, peca = 0, tex) => { const m = Array.isArray(n[0]) ? n : [n, n, n, n]; tri(a, b, c, m[0], m[1], m[2], mat, peca, tex && [0,1, 1,1, 1,0], tex); tri(a, c, d, m[0], m[2], m[3], mat, peca, tex && [0,1, 1,0, 0,0], tex) };
    const volta = (n, f) => { for (let i = 0; i < n; i++) f(i / n * 2 * Math.PI, (i + 1) / n * 2 * Math.PI, i) };
    const tubo = (x, y, z0, z1, r0, r1, mat, peca, n = 20, mat2 = mat) => volta(n, (a, b, i) => { const s = (g, r, z) => [x + Math.sin(g) * r, y + Math.cos(g) * r, z], m = g => [Math.sin(g), Math.cos(g), 0]; quad(s(a, r0, z0), s(b, r0, z0), s(b, r1, z1), s(a, r1, z1), [m(a), m(b), m(b), m(a)], i % 2 ? mat : mat2, peca) });
    const anel = (x, y, z, r0, r1, mat, peca, s = 1, n = 20) => volta(n, (a, b) => { const q = (g, r) => [x + Math.sin(g) * r, y + Math.cos(g) * r, z]; quad(q(a, r0), q(b, r0), q(b, r1), q(a, r1), [0, 0, s], mat, peca) });
    const bloco = (x, y, z, w, h, d, mat, peca, s = 1) => { const a = x - w / 2, b = x + w / 2, c = y - h / 2, e = y + h / 2, f = z, g = z + d * s; quad([a,c,g],[b,c,g],[b,e,g],[a,e,g], [0,0,s], mat, peca); quad([a,e,f],[b,e,f],[b,e,g],[a,e,g], [0,1,0], mat, peca); quad([a,c,f],[b,c,f],[b,c,g],[a,c,g], [0,-1,0], mat, peca); quad([a,c,f],[a,e,f],[a,e,g],[a,c,g], [-1,0,0], mat, peca); quad([b,c,f],[b,e,f],[b,e,g],[b,c,g], [1,0,0], mat, peca) };
    // contorno arredondado da caixa
    const perfil = inset => { const w = LARG / 2 - inset, h = ALT / 2 - inset, r = Math.max(1, 6.5 - inset), l = []; [[w - r, h - r, 0], [-w + r, h - r, 90], [-w + r, -h + r, 180], [w - r, -h + r, 270]].forEach(([x, y, g]) => { for (let i = 0; i <= 4; i++) { const a = (g + i * 22.5) * Math.PI / 180; l.push([x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a), Math.sin(a)]) } }); return l };
    const faixa = (P, zp, Q, zq, mat, nz = 0) => P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = Q[j], d = Q[i], n = v => { const m = Math.hypot(1, nz); return [v[2] / m, v[3] / m, nz / m] }; quad([a[0],a[1],zp], [b[0],b[1],zp], [c[0],c[1],zq], [d[0],d[1],zq], [n(a), n(b), n(c), n(d)], mat) });
    const tampa = (P, z, s, mat, tex) => { const uv = v => [s * v[0] / LARG + .5, .5 - v[1] / ALT]; for (let i = 1; i < P.length - 1; i++) { const a = P[0], b = P[i], c = P[i + 1]; tri([a[0],a[1],z], [b[0],b[1],z], [c[0],c[1],z], [0,0,s], [0,0,s], [0,0,s], mat, 0, [...uv(a), ...uv(b), ...uv(c)], tex) } };
    const frente = textura(LARG, ALT, t => { const { txt, disco, arco, fio } = t;
      txt('U-PHORIA UMC22', -46, 16.5, '#f3eefb'); marca(t, 65, 13, '#d9dfee'); txt('behringer', 63.5, 5, '#d9dfee');
      txt('MIC/LINE 1', -59.5, -16.8); txt('INST 2', -35.5, -16.8); txt('GAIN 1', -14, -16.8); txt('GAIN 2', 12.2, -16.8); txt('OUTPUT', 43.5, -16.8);
      for (const x of [-27, .3]) { txt('CLIP', x, -1.6, '#b9b2cc'); txt('SIG', x, -8.2, '#b9b2cc') } txt('DIRECT', 29.4, 2.2, '#b9b2cc'); txt('MONITOR', 29.4, -1.8, '#b9b2cc'); txt('POWER', 56, -1.6, '#b9b2cc'); txt('+48V', 56.3, -8.2, '#b9b2cc');
      for (const x of [-14, 12.2, 43.5]) arco('#8f97b0', x, -8.6, 7.9, -135, 135); fio('#6f6888', -5.4, 3, -19); fio('#6f6888', 20.2, 3, -19);
      const [a, b] = [t.X(67.5), t.Y(-16.8)]; [[-2,-2,5,1],[-3,-1,1,2],[3,-1,1,2],[-3,1,2,2],[2,1,2,2]].forEach(q => t.p('#d9dfee', a + q[0], b + q[1], q[2], q[3]));   // fone
      disco(BURACO, -58.6, 0, 9.4); disco(BURACO, -35.5, -8.6, 3.3); disco(BURACO, 67.5, -8.6, 3.3) });
    const tras = textura(LARG, ALT, t => { const { txt, fio, disco } = t; txt('U-PHORIA UMC22', -50, 15.5, '#f3eefb'); txt('USB', -54, 1.5); txt('OUTPUTS', 47.2, 5); txt('2(R)', 38.4, .4); txt('1(L)', 56, .4); txt('+48V', -8.4, -2.5); txt('OFF', -19, -8); txt('ON', .4, -8);
      fio('#6f6888', -26, 5, -16); fio('#6f6888', 7, 5, -16); t.p('#050409', t.X(-12), t.Y(6.5), 10, 4); disco(BURACO, 38.4, -8.6, 3.3); disco(BURACO, 56, -8.6, 3.3); [[0,16.4],[-75.5,0],[75.5,0]].forEach(([a, b]) => { disco('#bcc4d8', a, b, 2); t.p('#3b3f54', t.X(a) - 2, t.Y(b), 4, 1); t.p('#3b3f54', t.X(a), t.Y(b) - 2, 1, 4) }) });
    const cima = textura(LARG - 14, PROF - 10, t => { marca(t, 0, 10, '#4f4768'); t.txt('behringer', 0, 1, '#4f4768'); t.txt('U-PHORIA UMC22', 0, -8, '#463f5d') });
    const P0 = perfil(0), P1 = perfil(1.1), P2 = perfil(2.9);
    faixa(P0, -F, P0, F - 4, 'preto'); faixa(P0, F - 4, P0, F - .8, 'prata'); faixa(P0, F - .8, P1, F + .3, 'prata', 1); faixa(P1, F + .3, P2, F + .3, 'prata', 6); faixa(P2, F + .3, P2, F - .6, 'fundo');
    tampa(P2, F - .6, 1, 'preto', frente); tampa(P0, -F, -1, 'preto', tras);
    { const a = LARG / 2 - 7, b = PROF / 2 - 5, y = ALT / 2 + .06; quad([-a,y,b], [a,y,b], [a,y,-b], [-a,y,-b], [0,1,0], 'preto', 0, cima) }
    for (const x of [-57, 57]) for (const z of [-36, 36]) { const q = (g, r, y) => [x + Math.sin(g) * r, y, z + Math.cos(g) * r], b = -ALT / 2; volta(14, (a, c) => { quad(q(a, 5.5, b), q(c, 5.5, b), q(c, 5, b - 4), q(a, 5, b - 4), [[Math.sin(a),0,Math.cos(a)], [Math.sin(c),0,Math.cos(c)], [Math.sin(c),0,Math.cos(c)], [Math.sin(a),0,Math.cos(a)]], 'borracha'); tri(q(a, 5, b - 4), q(c, 5, b - 4), [x, b - 4, z], [0,-1,0], [0,-1,0], [0,-1,0], 'borracha', 0) }) }
    const Z = F - .6, jaque = (x, y, z, s, peca, mat) => { tubo(x, y, z, z + 1.6 * s, 5, 4.8, mat, peca); anel(x, y, z + 1.6 * s, 3.2, 4.8, mat, peca, s); tubo(x, y, z + 1.6 * s, z - 13 * s, 3.2, 3.2, 'fundo', peca, 16); anel(x, y, z - 6 * s, 2.3, 3.2, 'prata', peca, s, 16); anel(x, y, z - 12 * s, 0, 3.2, 'fundo', peca, s, 12) };
    // entrada de microfone: aro, miolo afundado, três furos e parafusos
    { const x = -58.6, y = 0; tubo(x, y, Z, Z + 1.4, 11, 10.7, 'prata', 1, 28); anel(x, y, Z + 1.4, 9.9, 10.7, 'prata', 1, 1, 28); anel(x, y, Z + 1.4, 9, 9.9, 'botao', 1, 1, 28); tubo(x, y, Z + 1.4, Z - 6, 9, 9, 'fundo', 1, 24); anel(x, y, Z - 3, 0, 8, 'botao', 1, 1, 24); tubo(x, y, Z - 6, Z - 3, 8, 8, 'botao', 1, 24); anel(x, y, Z - 6, 0, 9.5, 'fundo', 1, 1, 24);
      for (const [a, b, r] of [[0,0,3.3], [-4.6,.8,1.6], [4.6,.8,1.6], [0,-5.1,1.5]]) anel(x + a, y + b, Z - 2.9, 0, r, 'vazio', 1, 1, 14); anel(x, y, Z - 2.85, 3.3, 3.9, 'prata', 1, 1, 18); bloco(x, y + 7.2, Z - 3, 4, 1.8, 3.4, 'prata', 1);
      for (const [a, b] of [[-9.6, 10.2], [9.6, -10.2]]) { tubo(x + a, y + b, Z, Z + 1.6, 2.6, 2.3, 'prata', 1, 14); anel(x + a, y + b, Z + 1.6, 1, 2.3, 'prata', 1, 1, 14); anel(x + a, y + b, Z + 1.5, 0, 1, 'vazio', 1, 1, 6) } }
    jaque(-35.5, -8.6, Z, 1, 2, 'prata'); jaque(67.5, -8.6, Z, 1, 8, 'branco');
    for (const [x, peca, g] of [[-14, 3, -125], [12.2, 4, -15], [43.5, 7, 35]]) { const y = -8.6, a = g * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), l = (u, v, z) => [x + s * u + c * v, y + c * u - s * v, z];
      tubo(x, y, Z, Z + 2, 7.2, 7, 'preto', peca, 24); anel(x, y, Z + 2, 6, 7, 'preto', peca, 1, 24); tubo(x, y, Z + 2, Z + 13, 6.4, 5.9, 'botao', peca, 32, 'preto'); tubo(x, y, Z + 13, Z + 14, 5.9, 5.1, 'botao', peca, 32); anel(x, y, Z + 14, 0, 5.1, 'botao', peca, 1, 24);
      quad(l(1.4, -.6, Z + 14.1), l(1.4, .6, Z + 14.1), l(5.2, .6, Z + 14.1), l(5.2, -.6, Z + 14.1), [0,0,1], 'brilho', peca); quad(l(5.3, -.6, Z + 14), l(5.3, .6, Z + 14), l(6.3, .6, Z + 9), l(6.3, -.6, Z + 9), [s, c, .3], 'brilho', peca) }
    for (const [x, y, m, peca] of [[-27,-4.8,'vermelhoOff',5], [-27,-11.6,'verdeOff',5], [.3,-4.8,'vermelhoOff',5], [.3,-11.6,'verde',5], [56,-4.8,'vermelho',9], [56,-11.6,'amareloOff',9]]) bloco(x, y, Z, 3, 1.6, .9, m, peca);
    bloco(30, -10.2, Z, 8.8, 8.2, .4, 'prata', 6); bloco(30, -10.2, Z + .4, 7.4, 6.8, 2.6, 'botao', 6);
    // traseira (x espelhado)
    { const x = 54, y = -9.4, z = -F; bloco(x, y, z, 13, 12, .8, 'prata', 10, -1); const r = (a, b, w, h, d, m) => bloco(x + a, y + b, z - .8, w, h, d, m, 10, -1); r(0, 0, 9.4, 8.6, .05, 'vazio'); r(0, .2, 5.6, 3.4, .5, 'branco'); r(0, -.3, 4, 1.2, .6, 'vazio') }
    jaque(-38.4, -8.6, -F, -1, 11, 'botao'); jaque(-56, -8.6, -F, -1, 11, 'botao');
    bloco(8.4, -7.9, -F, 11, 5, .2, 'vazio', 12, -1); bloco(11, -7.9, -F - .2, 5, 4, 1.6, 'branco', 12, -1); for (const a of [9.8, 11, 12.2]) bloco(a, -7.9, -F - 1.8, .5, 3.4, .3, 'prata', 12, -1);
  }
  const LUZ = { vazio:'#030206', brilho:'#ffffff', vermelho:'#ff3b52', vermelhoOff:'#5a1626', verde:'#4dff9a', verdeOff:'#17442f', amareloOff:'#5c4716' }, LUZ32 = Object.fromEntries(Object.entries(LUZ).map(([n, c]) => [n, cor32(c)]));

  /* ---------- desenho ---------- */
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16 - .5);
  let cv3, k3, W, H, im, pix, zb, pb, fundoPix, rel, u = 0, yaw = 0, pit = 0, zoom = 1, px = 0, py = 0, alvo = null, solta = true, vy = 0, vp = 0, arrasta = null, sobre = 0, escolhida = 0, fase = 0, origem = [0, 0];
  function medir() {
    const c = $('maquina').getBoundingClientRect(), e = Math.max(1, Math.floor(c.width / 285)); W = Math.ceil(c.width / e); H = Math.ceil(c.height / e); cv3.width = W; cv3.height = H; cv3.style.width = W * e + 'px'; cv3.style.height = H * e + 'px';
    im = k3.createImageData(W, H); pix = new Uint32Array(im.data.buffer); zb = new Float32Array(W * H); pb = new Uint8Array(W * H); fundoPix = new Uint32Array(W * H);
    const C = ['#171030','#1f1540','#2b1c58','#3f2878','#5c3796','#8246ae'].map(cor32);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - W / 2) / (W * .62), (y - H * .47) / (H * .46)), l = (1 - d) * 5.6 + BAYER[(y & 3) * 4 + (x & 3)]; fundoPix[y * W + x] = C[Math.max(0, Math.min(5, Math.round(l)))] }
    for (let i = 0; i < 70; i++) { const x = Math.floor(rnd(i + 5) * W), y = Math.floor(rnd(i + 90) * H); if (Math.hypot((x - W / 2) / W, (y - H / 2) / H) > .36) fundoPix[y * W + x] = cor32(i % 3 ? '#8f7fc0' : '#ffffff') }
  }
  function desenha(sombra = true) {
    const s = Math.sin, c = Math.cos, cy = c(yaw), sy = s(yaw), cp = c(pit), sp = s(pit), D = 560, esc = Math.min(W / 206, H / 150) * zoom * (.13 + .87 * u), ox = W / 2 + origem[0] * (1 - u), oy = H * .47 + origem[1] * (1 - u);
    const gira = (x, y, z) => { const a = x * cy + z * sy, b = -x * sy + z * cy; return [a, y * cp - b * sp, y * sp + b * cp] };
    zb.fill(0); pb.fill(0); pix.set(fundoPix); if (u < 1) for (let i = 0; i < pix.length; i++) if (BAYER[((i / W | 0) & 3) * 4 + (i % W & 3)] + .5 > u * 1.6) pix[i] = 0;
    // sombra oval no "chão"
    if (sombra && pit > -.1) { const w = 98 * esc * (Math.abs(cy) + .65 * Math.abs(sy)) * .92, h = 9 * esc + 30 * esc * Math.max(0, sp), b = oy - py * esc + (30 * cp + 8) * esc, a0 = ox - px * esc; for (let y = Math.max(0, Math.floor(b - h)); y < Math.min(H, b + h); y++) for (let x = Math.max(0, Math.floor(a0 - w)); x < Math.min(W, a0 + w); x++) { const d = ((x - a0) / w) ** 2 + ((y - b) / h) ** 2; if (d < .75 + BAYER[(y & 3) * 4 + (x & 3)] * .5) pix[y * W + x] = 0xff3a1424 } }
    const lx = -.42, ly = .68, lz = .6, P = new Float32Array(12);
    for (const t of T) {
      const n = t.n, p = t.p, l = [0, 0, 0];
      if (!t.peca && t.mat !== 'fundo') { let costas = true; for (let i = 0; i < 3 && costas; i++) { const a = gira(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]), b = gira(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); costas = -a[0] * b[0] - a[1] * b[1] + a[2] * (D - b[2]) < 0 } if (costas) continue }   // lado que não aparece
      for (let i = 0; i < 3; i++) { const [a, b, e] = gira(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), iz = D / (D - e); P[i * 4] = ox + (a - px) * iz * esc; P[i * 4 + 1] = oy - (b + py) * iz * esc; P[i * 4 + 2] = iz; }
      const [ax, ay, , , bx, by, , , gx, gy] = P, area = (bx - ax) * (gy - ay) - (by - ay) * (gx - ax); if (Math.abs(area) < .02) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, gx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, gx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, gy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, gy))); if (x0 > x1 || y0 > y1) continue;
      const fixa = LUZ32[t.mat], rampa = RAMPA[t.mat], aceso = t.peca && (t.peca === sobre || t.peca === escolhida) ? 1 : 0;
      if (!fixa) for (let i = 0; i < 3; i++) { let [a, b, e] = gira(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); if (e < 0) { a = -a; b = -b; e = -e } const d = a * lx + b * ly + e * lz, r = Math.max(0, 2 * d * e - lz); l[i] = .16 + .62 * Math.max(0, d) + .5 * r ** 10 + .12 * (1 - e) }
      const tx = t.tex, uv = t.uv, q0 = P[2], q1 = P[6], q2 = P[10];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + .5, Y = y + .5, w0 = ((bx - X) * (gy - Y) - (by - Y) * (gx - X)) / area, w1 = ((gx - X) * (ay - Y) - (gy - Y) * (ax - X)) / area, w2 = 1 - w0 - w1; if (w0 < -.0001 || w1 < -.0001 || w2 < -.0001) continue;
        const z = w0 * q0 + w1 * q1 + w2 * q2, i = y * W + x; if (z <= zb[i]) continue; let cor = fixa;
        if (!cor) { const luz = w0 * l[0] + w1 * l[1] + w2 * l[2];
          if (tx) { const a = (w0 * uv[0] * q0 + w1 * uv[2] * q1 + w2 * uv[4] * q2) / z, b = (w0 * uv[1] * q0 + w1 * uv[3] * q1 + w2 * uv[5] * q2) / z, v = tx.d[Math.min(tx.h - 1, Math.max(0, b * tx.h | 0)) * tx.w + Math.min(tx.w - 1, Math.max(0, a * tx.w | 0))];
            if (v >>> 24) { if (v === 0xffff00ff) continue; const f = Math.min(1, .55 + Math.round(luz * 3) / 4); cor = (255 << 24 | (v >> 16 & 255) * f << 16 | (v >> 8 & 255) * f << 8 | (v & 255) * f) >>> 0 } }
          if (!cor) cor = rampa[Math.max(0, Math.min(5, Math.round(luz * 5 + aceso + BAYER[(y & 3) * 4 + (x & 3)] * .8)))] }
        zb[i] = z; pix[i] = cor; pb[i] = t.peca;
      }
    }
    // contorno escuro em volta de tudo e dourado na peça escolhida
    const esc0 = 0xff1a0a10, ouro = 0xff4fc7f9, foco = sobre || escolhida;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x;
      if (foco && pb[i] !== foco && (pb[i - 1] === foco || pb[i + 1] === foco || pb[i - W] === foco || pb[i + W] === foco)) pix[i] = ouro;
      else if (!zb[i] && (zb[i - 1] || zb[i + 1] || zb[i - W] || zb[i + W])) pix[i] = esc0 }
    k3.putImageData(im, 0, 0);
  }
  /* Um retrato dela com fundo transparente e `larg` pixels de largura, para a abertura do presente. */
  function foto(larg, giro, inclina) {
    if (!T) modelo(); const antes = [cv3, k3, W, H, im, pix, zb, pb, fundoPix, u, yaw, pit, zoom, px, py, sobre, escolhida];
    W = Math.max(8, Math.round(larg * 206 / LARG)); H = Math.round(W * 150 / 206); const c = cv3 = document.createElement('canvas'); c.width = W; c.height = H; k3 = c.getContext('2d');
    im = k3.createImageData(W, H); pix = new Uint32Array(im.data.buffer); zb = new Float32Array(W * H); pb = new Uint8Array(W * H); fundoPix = new Uint32Array(W * H);
    u = zoom = 1; px = py = sobre = escolhida = 0; yaw = giro; pit = inclina; desenha(false);
    [cv3, k3, W, H, im, pix, zb, pb, fundoPix, u, yaw, pit, zoom, px, py, sobre, escolhida] = antes; return c;
  }
  const suave = (a, b, f) => a + (b - a) * f, perto = (a, b) => { const v = 2 * Math.PI; return a + Math.round((b - a) / v) * v };
  function passo() {
    fase++; if (u < 1) { u = Math.min(1, u + .035); const e = 1 - (1 - u) ** 3; yaw = -.5 + (1 - e) * 5.8; pit = .2 * e }
    else if (alvo) { yaw = suave(yaw, perto(alvo.yaw, yaw) , .16); pit = suave(pit, alvo.pit, .16); zoom = suave(zoom, alvo.zoom, .16); px = suave(px, alvo.px, .16); py = suave(py, alvo.py, .16) }
    else if (!arrasta) { if (solta) yaw += .006 * Math.sin(fase / 45) * 1.6; else { yaw += vy; pit = limita(pit + vp); vy *= .9; vp *= .9 } }
    desenha();
  }
  const limita = p => Math.max(-.7, Math.min(1.35, p));
  function mira(i) {   // vira a máquina para a peça e chega perto
    escolhida = i; sobre = 0; const p = PECAS[i]; if (!p) { alvo = { yaw:-.5, pit:.2, zoom:1, px:0, py:0 }; return painel() }
    const lado = p.atras ? -1 : 1, tela = W / 3.2; // de frente, com 2 pixels por ponto de letra
    alvo = { yaw:p.atras ? Math.PI : 0, pit:.05, zoom:2 * TX * (560 - F) / 560 / Math.min(W / 206, H / 150), px:lado * Math.sign(p.x) * Math.min(Math.abs(p.x), Math.max(0, LARG / 2 + 5 - tela / 2)), py:0 };
    Som.fx('clica'); painel();
  }
  function painel() {
    const p = PECAS[escolhida], botao = (i, q) => el('button', { className:'peca' + (i === escolhida ? ' on' : '') + (q.ouro ? ' ouro' : ''), textContent:q.nome, onclick:() => mira(i), onmouseenter:() => sobre = i, onmouseleave:() => sobre = 0 });
    const grupo = atras => el('div', { className:'pecas' }, ...PECAS.map((q, i) => q && !!q.atras === atras ? botao(i, q) : '').filter(Boolean));
    $('painel').replaceChildren(el('button', { className:'fraco', textContent:'◀ Voltar para a árvore', onclick:inicio }), el('h1', { textContent:'Conheça a sua interface', style:'margin-top:12px' }), el('p', { className:'fraco', textContent:'Behringer U-PHORIA UMC22' }),
      el('div', { className:'fala', style:'min-height:168px' }, ...(p ? [el('h1', { textContent:p.nome }), el('p', { style:'margin-top:8px', textContent:p.texto }), el('p', { style:'margin-top:8px;color:var(--ouro)', textContent:p.dica })] : [el('p', { textContent:'Ela é a ponte entre a sua guitarra e o Mac.' }), el('p', { style:'margin-top:8px', textContent:'Arraste para girar, use a rodinha para chegar perto e clique numa peça para saber o que ela faz.' }), el('p', { style:'margin-top:8px;color:var(--ouro)', textContent:'As douradas são as que você vai usar para tocar.' })])),
      el('h2', { textContent:'Na frente' }), grupo(false), el('h2', { textContent:'Atrás' }), grupo(true),
      el('div', { className:'linha', style:'margin-top:18px' }, el('button', { className:'botao sec', textContent:'Ver inteira', onclick:() => mira(0) }), el('button', { className:'botao', textContent:'Como começar', onclick:() => tutorial(0) })));
  }
  function peca(e) {   // a peça embaixo do mouse, com uma folga em volta
    const b = cv3.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * W), y = Math.floor((e.clientY - b.top) / b.height * H);
    for (let r = 0; r < 5; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r) { const a = x + i, c = y + j; if (a >= 0 && c >= 0 && a < W && c < H && pb[c * W + a]) return pb[c * W + a] } return 0;
  }
  function abre() {
    if (rel) return; if (!T) modelo(); if (atual) app('parar'); if (ligada || preparando) app('desligar'); atual = null; Som.musica(true); $('acoes').hidden = true; $('dica').style.display = 'none';
    const M = $('maquina'); M.hidden = false; cv3 = cv3 || M.querySelector('canvas'); k3 = cv3.getContext('2d'); medir();
    const b = cv.getBoundingClientRect(), m = M.getBoundingClientRect(); origem = [((b.left - m.left + 131 / 200 * b.width) / m.width - .5) * W, ((b.top - m.top + 170 / cv.height * b.height) / m.height - .47) * H];   // nasce de onde ela está na neve
    u = calmo ? 1 : 0; yaw = -.5; pit = .2; zoom = 1; px = py = 0; alvo = null; solta = !calmo; sobre = escolhida = 0; Som.fx('acende'); painel(); passo(); rel = setInterval(passo, 33);
  }
  function fecha() { if (!rel) return; clearInterval(rel); rel = null; arrasta = null; $('maquina').hidden = true; $('dica').style.display = 'none' }
  function prepara() {
    const M = $('maquina'), c = M.querySelector('canvas'), D = $('dica');
    c.onmousedown = e => { if (u < 1) return; arrasta = { x:e.clientX, y:e.clientY, foi:0 }; vy = vp = 0 };
    addEventListener('mousemove', e => { if (!rel) return;
      if (arrasta) { const dx = e.clientX - arrasta.x, dy = e.clientY - arrasta.y; arrasta.foi += Math.abs(dx) + Math.abs(dy); arrasta.x = e.clientX; arrasta.y = e.clientY; if (arrasta.foi > 4) { alvo = null; solta = false; sobre = 0; D.style.display = 'none'; vy = dx * .009; vp = dy * .007; yaw += vy; pit = limita(pit + vp) } return }
      const i = e.target === c && u >= 1 ? peca(e) : 0; if (e.target === c) sobre = i; c.style.cursor = i ? 'pointer' : 'grab'; const b = $('cena').getBoundingClientRect(); if (e.target === c) { D.style.display = i ? 'block' : 'none'; if (i) { D.textContent = PECAS[i].nome; D.style.left = Math.max(70, Math.min(b.width - 70, e.clientX - b.left)) + 'px'; D.style.top = e.clientY - b.top + 'px' } } });
    addEventListener('mouseup', e => { if (!arrasta) return; const a = arrasta; arrasta = null; if (a.foi <= 4) { const i = peca(e); if (i) mira(i) } });
    c.onmouseleave = () => { sobre = 0; D.style.display = 'none' };
    c.onwheel = e => { e.preventDefault(); if (u < 1) return; if (alvo) { zoom = alvo.zoom; px = alvo.px; py = alvo.py; alvo = null } solta = false; zoom = Math.max(.7, Math.min(2.6, zoom * Math.exp(-e.deltaY * .003))) };
    addEventListener('resize', () => rel && medir()); addEventListener('keydown', e => { if (rel && e.key === 'Escape') inicio() });
  }
  return { LETRA, foto, abre, fecha, prepara, mira, get aberta() { return !!rel } };
})();

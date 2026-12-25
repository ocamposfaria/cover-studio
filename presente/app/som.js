// Trilha e efeitos 8-bit. "Carol of the Bells" (Leontovych, 1916, domínio público), arranjo próprio.
const Som = (() => {
  let ctx, mestre, geral, trilha, licenca, quer = false, mudo = !!window.MUDO;
  const FUNDO = .42;   // volume da trilha em relação aos efeitos
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function liga() {
    if (!ctx) { ctx = new AudioContext(); mestre = ctx.createGain(); mestre.gain.value = mudo ? 0 : .5; mestre.connect(ctx.destination); geral = ctx.createGain(); geral.connect(mestre); trilha = ctx.createGain(); trilha.gain.value = 0; licenca = ctx.createGain(); trilha.connect(licenca); licenca.connect(mestre) }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  function nota(f, t, d, tipo, v, para = geral, f2) {
    const x = para.context, o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(para); o.start(t); o.stop(t + d + .02);
  }
  let chiado;
  function ruido(t, d, v, corte, para = geral) {
    if (!chiado) { chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const x = chiado.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = i % 3 ? x[i - 1] : Math.random() * 2 - 1 }
    const c = para.context, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = chiado; q.type = 'highpass'; q.frequency.value = corte; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q).connect(g).connect(para); s.start(t, 0, d + .02);
  }
  // compassos de 3 tempos em colcheias (6); 0 = segue a nota. Sol menor.
  const M = [82, 0, 81, 82, 79, 0], m3 = [86, 0, 84, 86, 82, 0], alto = [91, 0, 89, 91, 86, 0], fa = [89, 0, 87, 89, 84, 0], re = [86, 0, 84, 86, 81, 0];
  const corrida = [74, 76, 78, 79, 81, 82], fim = [84, 81, 78, 74, 0, 0];
  // Arranjo da trilha: piano velho e meio desafinado num castelo mal-assombrado. O baixo desce de meio em meio tom (sol, fá#, fá, mi).
  const baixa = (m, n) => m.map(x => x && x - n), giro = (a, b, c) => [a, 0, b, a, c, 0];
  const AC = { // [baixo, notas do acorde]
    Gm:[43, 55, 58, 62, 67], GmFs:[42, 55, 58, 62, 66], GmF:[41, 55, 58, 62, 67], GmE:[40, 55, 58, 62, 67], GmD:[38, 55, 58, 62, 67], Eb:[39, 55, 58, 63, 67], Cm:[36, 55, 60, 63, 67], Am:[45, 55, 60, 63, 67], F:[41, 57, 60, 65, 69], D7:[38, 57, 60, 62, 66], Dd:[38, 57, 60, 63, 66], Ab:[44, 56, 60, 63, 68] };
  const mel = baixa(M, 12), T3 = baixa(m3, 12), TA = baixa(alto, 12), TF = baixa(fa, 12), TR = baixa(re, 12), nE = giro(67, 65, 63), nC = giro(75, 74, 72);
  const PARTITURA = [ // [acorde, melodia, volume dela, mão esquerda [nota, duração], cheio]
    ['Gm', mel, 1], ['GmFs', mel, 1], ['GmF', mel, 1], ['GmE', mel, 1], ['Eb', mel, 1], ['Cm', mel, 1], ['Am', mel, .9], ['Dd', 0, 0, [[72, 2], [69, 2], [66, 2]]],
    ['Gm', mel, .7, [[74, 3], [70, 3]]], ['GmFs', mel, .7, [[74, 3], [69, 3]]], ['GmF', mel, .7, [[72, 3], [70, 3]]], ['GmE', mel, .7, [[70, 3], [67, 3]]], ['Eb', nE, .6, [[75, 3], [74, 3]]], ['Cm', nC, .6, [[72, 3], [67, 3]]], ['Am', 0, 0, [[75, 3], [72, 3]]], ['Dd', 0, 0, [[75, 2], [72, 2], [66, 2]]],
    ['Eb', T3, 1, 0, 1], ['GmD', T3, 1, 0, 1], ['Cm', T3, 1, 0, 1], ['D7', T3, 1, 0, 1], ['Gm', TA, 1, [[70, 6]], 1], ['GmF', TA, 1, [[74, 6]], 1], ['F', TF, 1, [[72, 6]], 1], ['D7', TR, 1, [[69, 6]], 1],
    ['Eb', TA, .9, [[70, 6]], 1], ['Cm', TA, .9, [[67, 6]], 1], ['D7', baixa(corrida, 12), .9, 0, 1], ['Dd', baixa(fim, 12), .9],
    ['Eb', 0, 0, [[67, 6]]], ['Ab', 0, 0, [[68, 3], [72, 3]]], ['Gm', mel, .6], ['GmE', mel, .5], ['Eb', 0, 0, [[75, 6]]], ['Cm', 0, 0, [[72, 6]]], ['Am', 0, 0, [[69, 3], [72, 3]]], ['Dd', 0, 0, [[66, 6]]]];
  // A trilha é renderizada de uma vez e toca em loop: nada depende de timer, que o macOS freia com a janela minimizada.
  const C = .22, VOLTA = PARTITURA.length * 6 * C, CAUDA = 4; let pronta, fonte;
  const teclas = {}, SR = 24000;
  function tecla(m) {   // piano: parciais levemente esticados, duas cordas que não batem certinho e o toque do martelo
    if (teclas[m]) return teclas[m]; const n = SR * 3, d = new Float32Array(n), f = hz(m), peso = 60 / m;
    for (let k = 1; k < 11; k++) for (const df of [.9988, 1.0012]) { const w = 2 * Math.PI * f * df * k * Math.sqrt(1 + .0005 * k * k) / SR; if (w > 2.6) continue;
      const c = 2 * Math.cos(w), queda = Math.exp(-(.9 + .42 * k) / (peso * peso * SR)), v = (Math.abs(Math.sin(Math.PI * k / 7.3)) + .08) / k ** 1.05; let a = 0, b = Math.sin(w), e = v;
      for (let i = 0; i < n; i++) { d[i] += a * e; const x = c * b - a; a = b; b = x; e *= queda } }
    let y = 0, pico = 0; for (let i = 0; i < SR * .03; i++) { y += .3 * (Math.random() * 2 - 1 - y); d[i] += y * .5 * (1 - i / (SR * .03)) }
    for (let i = 0; i < 48; i++) d[i] *= i / 48; for (let i = n - 2400; i < n; i++) d[i] *= (n - i) / 2400; for (const v of d) pico = Math.max(pico, Math.abs(v));
    for (let i = 0; i < n; i++) d[i] /= pico; return teclas[m] = d;
  }
  async function renderiza() {
    const sr = SR, off = new OfflineAudioContext(2, Math.ceil((VOLTA + CAUDA) * sr), sr), eco = off.createConvolver(), imp = off.createBuffer(2, sr * 3, sr), volta = off.createGain();
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { y += .35 * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-i / sr * 2) } }   // sala com som macio
    eco.buffer = imp; volta.gain.value = .6; eco.connect(volta).connect(off.destination);
    const canal = (pan, corte, molhado) => { const f = off.createBiquadFilter(), p = off.createStereoPanner(), w = off.createGain(); f.type = 'lowpass'; f.frequency.value = corte; f.Q.value = .3; p.pan.value = pan; w.gain.value = molhado; f.connect(p); p.connect(off.destination); p.connect(w).connect(eco); return f };
    const direita = canal(.18, 6500, .5), arpE = canal(-.4, 3000, .5), arpD = canal(.4, 3000, .5), esquerda = canal(-.2, 3800, .55), cama = canal(0, 900, .6), sino = canal(0, 4000, .9);
    const bufs = {}, piano = (m, t, d, v, para) => { if (!bufs[m]) { bufs[m] = off.createBuffer(1, tecla(m).length, sr); bufs[m].copyToChannel(tecla(m), 0) } const s = off.createBufferSource(), g = off.createGain(); s.buffer = bufs[m]; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .14); s.connect(g).connect(para); s.start(t); s.stop(t + d + 1) };
    const longa = (f, t, d, tipo, v, para, sobe, desce) => { const o = off.createOscillator(), g = off.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sobe); g.gain.setValueAtTime(v, Math.max(t + sobe, t + d - .05)); g.gain.linearRampToValueAtTime(0, t + d + desce); o.connect(g).connect(para); o.start(t); o.stop(t + d + desce + .02) };
    PARTITURA.forEach(([nome, m, vm, voz, cheio], j) => { const t = j * 6 * C, [b, ...ns] = AC[nome], F = j < 4 ? .55 : j < 8 ? .75 : j < 16 ? .85 : j < 28 ? 1.1 : .8;   // começa baixinho, cresce no meio e acalma
      for (const n of ns.slice(0, 3)) for (const df of [.997, 1.003]) longa(hz(n) * df, t, 6 * C, 'sawtooth', .008 * F, cama, .4, .4);          // um fundo de cordas, quase um vento
      piano(b, t, 5.5 * C, .34 * F, esquerda); piano(b + 12, t, 5 * C, .15 * F, esquerda);                                                       // baixo em oitavas
      if (j > 3) [0, 1, 2, 3, 2, 1].forEach((n, i) => { if (i) piano(ns[n], t + i * C, 1.6 * C, (cheio ? .15 : .11) * F, i % 2 ? arpD : arpE) }); else ns.slice(0, 3).forEach(n => piano(n, t + 3 * C, 2 * C, .09, arpE));
      if (m) m.forEach((n, i) => { if (n) { const a = t + i * C + Math.random() * .008, v = vm * (i ? .8 : 1); piano(n, a, 1.8 * C, .34 * v, direita); piano(n + 12, a, 1.8 * C, .13 * v, direita); if (!i) nota(hz(n + 24), a, .9, 'sine', .018 * v, sino) } });
      let a = t; if (voz) for (const [n, d] of voz) { piano(n - 12, a, d * C * .95, .30, esquerda); piano(n, a, d * C * .95, m ? .12 : .26, direita); a += d * C }
      if ([0, 16, 28].includes(j)) [[1, .055, 4], [2, .05, 3], [2.4, .04, 2.6], [3, .025, 2], [4.1, .018, 1.4], [5.3, .01, 1]].forEach(([k, v, d]) => nota(98 * k, t, d, 'sine', v, sino)) });   // o sino da torre
    const x = await off.startRendering(), n = Math.round(VOLTA * sr), y = ctx.createBuffer(2, n, sr); let pico = 0;
    for (let c = 0; c < 2; c++) { const de = x.getChannelData(c), pa = y.getChannelData(c); pa.set(de.subarray(0, n)); for (let i = n; i < de.length; i++) pa[i - n] += de[i]; for (const v of pa) pico = Math.max(pico, Math.abs(v)) }   // a cauda do fim soa no começo
    for (let c = 0; c < 2; c++) { const pa = y.getChannelData(c); for (let i = 0; i < n; i++) pa[i] *= .95 / pico } return y;
  }
  async function toca() {
    const b = await (pronta ??= renderiza()); if (!quer || fonte) return;
    fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.loop = true; fonte.connect(trilha); fonte.start();
  }
  function musica(on) {
    quer = on; liga(); trilha.gain.cancelScheduledValues(ctx.currentTime); trilha.gain.setTargetAtTime(on ? FUNDO : 0, ctx.currentTime, on ? .4 : .15);
    clearTimeout(musica.fim); if (on) toca(); else { pronta ??= renderiza(); musica.fim = setTimeout(() => { fonte?.stop(); fonte = null }, 700) }
  }
  // guitarra: corda pulsada (Karplus-Strong) com um pouco de distorção
  const cordas = {}, ACORDES = [[40,47,52,55,59,64], [43,47,50,55,59,67], [48,52,55,60,64], [50,57,62,66]];   // Em G C D
  let amp, vez = 0, soa = [];
  function corda(m) {
    if (cordas[m]) return cordas[m]; const sr = ctx.sampleRate, b = ctx.createBuffer(1, sr * 2.4, sr), d = b.getChannelData(0), N = sr / hz(m) - .5, n = Math.floor(N), f = N - n;
    for (let i = 0; i <= n + 1; i++) d[i] = Math.random() * 1.4 - .7; for (let i = 1; i <= n + 1; i++) d[i] = (d[i] + d[i - 1]) / 2;
    for (let i = n + 2; i < d.length; i++) d[i] = .4982 * (d[i-n] * (1-f) + d[i-n-1] * f + d[i-n-1] * (1-f) + (d[i-n-2] || 0) * f);
    return cordas[m] = b;
  }
  function ligaAmp() {
    if (!amp) { amp = ctx.createWaveShaper(); amp.curve = Float32Array.from({ length:1025 }, (_, i) => Math.tanh((i / 512 - 1) * 3.2)); amp.oversample = '2x'; const q = ctx.createBiquadFilter(), g = ctx.createGain(); q.type = 'lowpass'; q.frequency.value = 3600; g.gain.value = .42; amp.connect(q).connect(g).connect(geral) }
  }
  function acorde(t, sobe) {
    ligaAmp();
    soa.forEach(g => g.gain.setTargetAtTime(0, t, .02)); const ns = ACORDES[vez++ % ACORDES.length].slice(); if (sobe) ns.reverse();
    soa = ns.map((m, i) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = corda(m); g.gain.value = .3; s.connect(g).connect(amp); s.start(t + i * .022); return g });
  }
  function abafa(t, d) { const g = licenca.gain; g.cancelScheduledValues(0); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .12); g.setValueAtTime(0, t + d); g.linearRampToValueAtTime(1, t + d + 1.5) }   // a trilha some de vez e depois volta; nó próprio, para musica() não desfazer
  const pluga = (m, t, d, v) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = corda(m); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .02); s.connect(g).connect(amp); s.start(t); s.stop(t + d + .15) };
  const FX = {
    dueto: t => { ligaAmp(); abafa(t, 8.6); const c = .15, raiz = [43, 41, 39, 38, 43, 41, 39, 38], mel = [M, M, M, M, alto, fa, m3, corrida];   // Carol of the Bells: guitarra (ela) e baixo (ele)
      const bumbo = a => nota(150, a, .16, 'sine', .4, geral, 42), caixa = a => { ruido(a, .12, .18, 1600); nota(210, a, .07, 'triangle', .15, geral, 130) };
      const grave = (m, a, d, v = .5) => { const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = corda(m); q.type = 'lowpass'; q.frequency.value = 1100; g.gain.setValueAtTime(v, a); g.gain.setTargetAtTime(0, a + d, .02); s.connect(q).connect(g).connect(geral); s.start(a); s.stop(a + d + .15); nota(hz(m), a, d * 1.1, 'triangle', .24) };
      raiz.forEach((b, j) => { const a = t + j * 6 * c;
        [0, 0, 12, 0, 7, 12].forEach((n, i) => grave(b - 12 + n, a + i * c, c * .92));                                          // baixo em colcheias
        if (j !== 7) for (const n of [0, 7]) { pluga(b + 12 + n, a, c * 2.6, .16); pluga(b + 12 + n, a + 3 * c, c * 1.6, .13) }     // base da guitarra
        mel[j].forEach((n, i) => { if (n) { const d = (mel[j][i + 1] === 0 ? 2 : 1) * c; pluga(n - 12, a + i * c, d, .42); nota(hz(n - 12), a + i * c, d, 'square', .04) } if (j < 7) ruido(a + i * c, .03, .05, 6500) });
        if (j < 7) { bumbo(a); caixa(a + 3 * c); if (j % 2) bumbo(a + 5 * c) } else for (let i = 3; i < 6; i++) caixa(a + i * c) });
      const f = t + 48 * c; [43, 50, 55, 62, 67].forEach(n => pluga(n, f, 1.3, .3)); grave(31, f, 1.3); bumbo(f); ruido(f, 1.2, .14, 4000) },
    fone: t => { abafa(t, 7); const c = .29; [[48,64,67,71,76], [45,64,67,72,76], [41,60,65,69,76], [43,62,65,71,74]].forEach((ac, j) => { const a = t + j * 6 * c; nota(hz(ac[0]), a, c * 5, 'triangle', .30);
      [1, 2, 3, 4, 3, 2].forEach((n, i) => { nota(hz(ac[n]), a + i * c, c * 2.2, 'triangle', .15); if (i % 2) ruido(a + i * c, .03, .03, 6000) }) }) },
    risada: t => {   // "muahahaha": voz grave feita de serra + formantes da vogal, com eco
      const sai = ctx.createGain(), eco = ctx.createDelay(1), volta = ctx.createGain(); sai.gain.value = 1; eco.delayTime.value = .17; volta.gain.value = .38; sai.connect(geral); sai.connect(eco); eco.connect(volta); volta.connect(eco); volta.connect(geral); setTimeout(() => { sai.disconnect(); volta.disconnect(); eco.disconnect() }, 5000);
      const voz = (a, d, f0, f1, formantes, v) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .03); g.gain.setValueAtTime(v, a + d * .55); g.gain.exponentialRampToValueAtTime(.001, a + d); g.connect(sai);
        for (const solta of [1, 1.012, .5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * solta, a); o.frequency.exponentialRampToValueAtTime(f1 * solta, a + d);
          for (const [x0, x1, q, n] of formantes) { const b = ctx.createBiquadFilter(), h = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(x0, a); b.frequency.linearRampToValueAtTime(x1, a + d * .6); h.gain.value = n; o.connect(b).connect(h).connect(g) } o.start(a); o.stop(a + d + .02) } };
      voz(t, .46, 112, 168, [[290, 740, 4, 1], [700, 1120, 6, .6], [2300, 2450, 8, .2]], .8);
      [[.50, 172], [.70, 162], [.90, 152], [1.10, 141], [1.32, 128], [1.58, 112]].forEach(([a, f], i) => { const d = i === 5 ? .7 : .17; ruido(t + a - .035, .06, .10, 900, sai); voz(t + a, d, f, f * (i === 5 ? .68 : .86), [[760, 700, 4, 1], [1150, 1080, 6, .6], [2450, 2400, 8, .2]], .85) }) },
    puf: t => { ruido(t, .28, .28, 350); nota(520, t, .22, 'triangle', .22, geral, 90); [86, 91, 98].forEach((n, i) => nota(hz(n), t + .08 + i * .05, .18, 'triangle', .08)) },
    voo: t => { abafa(t, 7.4); for (let i = 0; i < 40; i++) ruido(t + i * .15, .035, .045 + (i % 2) * .02, 1500);
      [67, 70, 74, 79, 78, 74, 70, 74, 79, 82, 86, 84, 82, 79, 82, 86, 91, 90, 86, 91, 94, 98, 94, 91, 86, 82, 79, 74].forEach((n, i) => { nota(hz(n), t + i * .235, .42, 'triangle', .13); nota(hz(n + 12), t + i * .235 + .11, .2, 'sine', .035) });
      [43, 39, 36, 38, 43, 39, 38].forEach((n, i) => nota(hz(n + 12), t + i * .94, .85, 'triangle', .20)) },
    caiQueijo: t => { nota(1500, t, 1, 'triangle', .10, geral, 380); [1.05, 1.28, 1.42].forEach((a, i) => { nota(260 - i * 30, t + a, .09, 'triangle', .3 - i * .08, geral, 120); ruido(t + a, .05, .12 - i * .03, 800) }) },
    opa: t => { nota(880, t, .07, 'square', .10); nota(1320, t + .07, .2, 'square', .10) },
    passinho: t => { ruido(t, .03, .07, 2500); nota(700, t, .03, 'triangle', .08, geral, 500) },
    mastiga: t => { for (let i = 0; i < 3; i++) { ruido(t + i * .11, .05, .20, 1400); nota(330 - i * 30, t + i * .11, .05, 'square', .06, geral, 200) } },
    barriga: t => { let a = 0; while (a < 1.3) { const f = 70 + Math.random() * 60, d = .07 + Math.random() * .12; nota(f, t + a, d, 'sine', .55, geral, f * (Math.random() < .5 ? 1.9 : .6)); nota(f * 2, t + a, d, 'triangle', .16, geral, f * 3); a += d * .8 } },
    foge: t => { nota(400, t, .9, 'triangle', .14, geral, 2200); for (let i = 0; i < 16; i++) { ruido(t + i * .075, .03, .10, 2200); nota(i % 2 ? 620 : 520, t + i * .075, .04, 'square', .05) } },
    desastre: t => { let a = 0; while (a < 1.9) { const d = .018 + Math.random() * .03, f = (95 - a * 18) * (.7 + Math.random() * .6); nota(f, t + a, d, 'sawtooth', .30 * (.5 + Math.random() * .5)); nota(f / 2, t + a, d * 2, 'sine', .4); ruido(t + a, d, .09, 350); a += d * (Math.random() < .08 ? 4 : 1) } [2.0, 2.12, 2.2].forEach((b, i) => nota(330 + i * 160, t + b, .08, 'sine', .3, geral, 700 + i * 200)) },
    alivio: t => { nota(520, t, .5, 'triangle', .16, geral, 260); ruido(t, .4, .05, 1800); [72, 76, 79, 84, 88].forEach((n, i) => nota(hz(n), t + .6 + i * .08, .25, 'triangle', .16)) },
    sorriso: t => { nota(2600, t, .25, 'triangle', .12, geral, 3400); nota(3900, t + .08, .3, 'sine', .08); [67, 71, 74, 79, 83, 79, 83, 86, 91].forEach((n, i) => nota(hz(n), t + 1 + i * .13, .3, 'triangle', .15)); for (let i = 0; i < 4; i++) { nota(80, t + 1 + i * .62, .1, 'sine', .4, geral, 50); nota(72, t + 1.17 + i * .62, .12, 'sine', .32, geral, 45) } },
    pata: t => { nota(900, t, .05, 'square', .08, geral, 1500); [91, 98].forEach((n, i) => nota(hz(n), t + .05 + i * .05, .22, 'triangle', .16)) },
    toque: t => nota(hz(86 + Math.floor(Math.random() * 3) * 2), t, .09, 'triangle', .13),
    bolinha: (t, i) => {   // cada bolinha que surge na árvore é um sininho; sobe em ondas e a última fecha com um brilho
      const n = i % 8 + 2 * Math.floor(i / 8), m = 67 + [0, 3, 5, 7, 10][n % 5] + 12 * Math.floor(n / 5); nota(hz(m), t, .45, 'triangle', .17); nota(hz(m) * 2.76, t, .16, 'sine', .05);
      if (i === DADOS.musicas.length - 1) [79, 86, 91, 94, 98].forEach((k, j) => nota(hz(k), t + .16 + j * .07, .7, 'triangle', .13)) },
    pendura: t => [79, 83, 86, 91].forEach((n, i) => nota(hz(n), t + i * .06, .2, 'triangle', .2)),
    strum: acorde,
    beijo: t => { nota(420, t, .07, 'sine', .3, geral, 1500); ruido(t + .07, .035, .22, 2500); [79, 83, 86, 91].forEach((n, i) => nota(hz(n), t + .16 + i * .07, .16, 'triangle', .18)) },
    pum: t => { let a = 0; while (a < 1.25) { const d = .022 + Math.random() * .016, f = (125 - a * 45) * (.8 + Math.random() * .4); nota(f, t + a, d, 'sawtooth', .30); ruido(t + a, d * .7, .07, 500); a += d } },
    hunf: t => { ruido(t, .16, .16, 900); nota(230, t + .02, .2, 'square', .09, geral, 120); nota(200, t + .30, .3, 'square', .09, geral, 95) },
    ri: t => [0, .11, .22, .33].forEach((a, i) => nota(620 + (i % 2) * 90, t + a, .08, 'square', .06, geral, 480)),
    nhac: t => { nota(1500, t, .06, 'square', .10, geral, 300); ruido(t + .02, .08, .25, 1200); [67, 66, 65, 64].forEach((n, i) => nota(hz(n), t + .25 + i * .09, .12, 'square', .08)) },
    riff: t => { ligaAmp(); abafa(t, 3.8); [[0,40],[.17,40],[.34,43],[.68,40],[.85,40],[1.02,46],[1.19,45],[1.53,40],[1.70,40],[1.87,43],[2.21,45],[2.55,40]].forEach(([a, m], i, l) => { const d = (l[i + 1] ? l[i + 1][0] - a : .9) * .9;
      [m, m + 7, m + 12].forEach(n => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = corda(n); g.gain.setValueAtTime(.42, t + a); g.gain.setTargetAtTime(0, t + a + d, .015); s.connect(g).connect(amp); s.start(t + a); s.stop(t + a + d + .1) }); if (i % 2 === 0) ruido(t + a, .06, .12, 3000) }) },
    ronrona: t => { for (let i = 0; i < 14; i++) { nota(i % 2 ? 58 : 66, t + i * .04, .036, 'sawtooth', .20); ruido(t + i * .04, .025, .035, 300) } },
    mia: t => { nota(620, t, .13, 'square', .07, geral, 980); nota(980, t + .11, .30, 'square', .08, geral, 560); nota(1240, t + .02, .32, 'triangle', .08, geral, 820) },
    treme: t => { ruido(t, .05, .10, 1500); ruido(t + .09, .05, .07, 1800) },
    abre: t => { [55, 62, 67, 70, 74, 79, 82, 86, 91].forEach((n, i) => nota(hz(n), t + i * .06, .25, 'square', .13)); ruido(t, .5, .22, 900); [0, .22, .38, .6].forEach((a, i) => nota(2100 + i * 190, t + .35 + a, .07, 'square', .05, geral, 3300)) },
    letra: t => nota(hz(79 + Math.floor(Math.random() * 3) * 3), t, .03, 'square', .035),
    passa: (t, i) => nota(hz(67 + [0, 3, 5, 7, 10][i % 5] + 12 * (Math.floor(i / 5) % 2)), t, .09, 'triangle', .22),
    clica: t => { nota(hz(79), t, .07, 'square', .10); nota(hz(86), t + .07, .16, 'square', .10) },
    apaga: t => { nota(hz(79), t, .08, 'square', .09); nota(hz(74), t + .08, .14, 'square', .09) },
    acende: t => { [67, 71, 74, 79, 83, 86].forEach((n, i) => nota(hz(n), t + i * .08, i === 5 ? .5 : .13, 'square', .12)); nota(hz(55), t + .4, .5, 'triangle', .35) },
  };
  // o macOS pode segurar o áudio até o primeiro clique
  for (const n of ['pointerdown', 'touchend', 'click']) addEventListener(n, () => { if (ctx && ctx.state !== 'running') ctx.resume() });
  const cala = () => { if (!ctx) return; geral.disconnect(); geral = ctx.createGain(); geral.connect(mestre); amp = null; soa = []; licenca.gain.cancelScheduledValues(0); licenca.gain.setValueAtTime(1, ctx.currentTime) };   // corta os efeitos que ainda estão soando
  return { musica, cala, fx(n, i) { liga(); if (ctx.state === 'running') FX[n](ctx.currentTime + .01, i) }, get mudo() { return mudo }, get soando() { return !!fonte && !mudo },
    troca() { mudo = !mudo; liga(); mestre.gain.setTargetAtTime(mudo ? 0 : .5, ctx.currentTime, .03); return mudo }, estado: () => `${ctx?.state} tocando=${!!fonte}`, trilha: () => pronta, saida: () => licenca };
})();

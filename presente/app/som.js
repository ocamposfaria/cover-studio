// Trilha e efeitos 8-bit. "Carol of the Bells" (Leontovych, 1916, domínio público), arranjo próprio.
const Som = (() => {
  let ctx, geral, trilha, relogio, passo = 0, prox = 0, quer = false, mudo = !!window.MUDO;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function liga() {
    if (!ctx) { ctx = new AudioContext(); geral = ctx.createGain(); geral.gain.value = mudo ? 0 : .5; geral.connect(ctx.destination); trilha = ctx.createGain(); trilha.gain.value = 0; trilha.connect(geral) }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  function nota(f, t, d, tipo, v, para = geral, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(para); o.start(t); o.stop(t + d + .02);
  }
  let chiado;
  function ruido(t, d, v, corte, para = geral) {
    if (!chiado) { chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const x = chiado.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = i % 3 ? x[i - 1] : Math.random() * 2 - 1 }
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = chiado; q.type = 'highpass'; q.frequency.value = corte; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q).connect(g).connect(para); s.start(t, 0, d + .02);
  }
  // compassos de 3 tempos em colcheias (6); 0 = segue a nota. Sol menor.
  const M = [82, 0, 81, 82, 79, 0], m3 = [86, 0, 84, 86, 82, 0], alto = [91, 0, 89, 91, 86, 0], fa = [89, 0, 87, 89, 84, 0], re = [86, 0, 84, 86, 81, 0];
  const corrida = [74, 76, 78, 79, 81, 82], fim = [84, 81, 78, 74, 0, 0], Gm = [70, 74], Eb = [70, 75], Dm = [69, 74], F = [69, 72], Cm = [67, 72], D = [66, 72];
  const PARTITURA = [ // [melodia, baixo, acorde]
    [M, 0, 0], [M, 0, 0], [M, 55, 0], [M, 53, 0], [M, 51, 0], [M, 50, 0], [M, 55, Gm], [M, 53, F], [M, 51, Eb], [M, 50, Dm],
    [m3, 51, Eb], [m3, 50, Dm], [m3, 48, Cm], [m3, 50, D], [alto, 55, Gm], [alto, 55, Gm], [fa, 53, F], [re, 50, D],
    [alto, 51, Eb], [alto, 48, Cm], [corrida, 50, D], [fim, 50, D], [M, 43, Gm], [M, 0, 0]];
  function agenda() {
    while (prox < ctx.currentTime + .3) {
      const [mel, b, ac] = PARTITURA[Math.floor(passo / 6) % PARTITURA.length], i = passo % 6, c = .185, n = mel[i];
      if (n) { const d = mel[i + 1] === 0 ? c * 2 : c; nota(hz(n), prox, d * 1.3, 'square', .10, trilha); nota(hz(n + 12), prox, d * .8, 'triangle', .07, trilha) }
      if (b && i === 0) nota(hz(b - 12), prox, .42, 'triangle', .42, trilha);
      if (ac && (i === 2 || i === 4)) { ac.forEach(a => nota(hz(a - 12), prox, .09, 'square', .035, trilha)); ruido(prox, .03, .05, 6000, trilha) }
      passo++; prox += c;
    }
  }
  function musica(on) {
    quer = on; liga(); trilha.gain.cancelScheduledValues(ctx.currentTime); trilha.gain.setTargetAtTime(on ? .75 : 0, ctx.currentTime, on ? .4 : .15);
    clearTimeout(musica.fim); if (on && !relogio) { passo = 0; prox = ctx.currentTime + .1; relogio = setInterval(agenda, 90) }
    if (!on && relogio) musica.fim = setTimeout(() => { clearInterval(relogio); relogio = null }, 700);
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
  function abafa(t, d) { trilha.gain.cancelScheduledValues(t); trilha.gain.setTargetAtTime(0, t, .06); if (quer) trilha.gain.setTargetAtTime(.75, t + d, .5) }   // a trilha dá licença
  const pluga = (m, t, d, v) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = corda(m); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .02); s.connect(g).connect(amp); s.start(t); s.stop(t + d + .15) };
  const FX = {
    dueto: t => { ligaAmp(); abafa(t, 8.6); const c = .15, baixo = [43, 41, 39, 38, 43, 41, 39, 38], mel = [M, M, M, M, alto, fa, m3, corrida];   // Carol of the Bells versão rock
      const bumbo = a => nota(150, a, .16, 'sine', .55, geral, 42), caixa = a => { ruido(a, .13, .30, 1400); nota(210, a, .08, 'triangle', .25, geral, 130) };
      baixo.forEach((b, j) => { const a = t + j * 6 * c; [0, 7, 12].forEach(n => { pluga(b + n, a, c * 2.8, .34); pluga(b + n, a + 3 * c, c * 1.4, .30); pluga(b + n, a + 5 * c, c * .8, .30) });
        mel[j].forEach((n, i) => { if (n) nota(hz(n - 12), a + i * c, (mel[j][i + 1] === 0 ? 2 : 1) * c * 1.1, 'square', .10); if (j < 7) ruido(a + i * c, .03, .07, 6500) });
        if (j < 7) { bumbo(a); bumbo(a + 2 * c); caixa(a + 3 * c); if (j % 2) bumbo(a + 5 * c) } else for (let i = 0; i < 6; i++) caixa(a + i * c) });
      const f = t + 48 * c; [43, 50, 55, 62].forEach(n => pluga(n, f, 1.3, .36)); nota(hz(79), f, 1.1, 'square', .10); bumbo(f); ruido(f, 1.3, .22, 4000) },
    fone: t => { abafa(t, 7); const c = .29; [[48,64,67,71,76], [45,64,67,72,76], [41,60,65,69,76], [43,62,65,71,74]].forEach((ac, j) => { const a = t + j * 6 * c; nota(hz(ac[0]), a, c * 5, 'triangle', .30);
      [1, 2, 3, 4, 3, 2].forEach((n, i) => { nota(hz(ac[n]), a + i * c, c * 2.2, 'triangle', .15); if (i % 2) ruido(a + i * c, .03, .03, 6000) }) }) },
    pata: t => { nota(900, t, .05, 'square', .08, geral, 1500); [91, 98].forEach((n, i) => nota(hz(n), t + .05 + i * .05, .22, 'triangle', .16)) },
    toque: t => nota(hz(86 + Math.floor(Math.random() * 3) * 2), t, .09, 'triangle', .13),
    pendura: t => [79, 83, 86, 91].forEach((n, i) => nota(hz(n), t + i * .06, .2, 'triangle', .2)),
    strum: acorde,
    beijo: t => { nota(420, t, .07, 'sine', .3, geral, 1500); ruido(t + .07, .035, .22, 2500); [79, 83, 86, 91].forEach((n, i) => nota(hz(n), t + .16 + i * .07, .16, 'triangle', .18)) },
    pum: t => { let a = 0; while (a < 1.25) { const d = .022 + Math.random() * .016, f = (125 - a * 45) * (.8 + Math.random() * .4); nota(f, t + a, d, 'sawtooth', .30); ruido(t + a, d * .7, .07, 500); a += d } },
    hunf: t => { ruido(t, .16, .16, 900); nota(230, t + .02, .2, 'square', .09, geral, 120); nota(200, t + .30, .3, 'square', .09, geral, 95) },
    ri: t => [0, .11, .22, .33].forEach((a, i) => nota(620 + (i % 2) * 90, t + a, .08, 'square', .06, geral, 480)),
    nhac: t => { nota(1500, t, .06, 'square', .10, geral, 300); ruido(t + .02, .08, .25, 1200); [67, 66, 65, 64].forEach((n, i) => nota(hz(n), t + .25 + i * .09, .12, 'square', .08)) },
    riff: t => { ligaAmp(); [[0,40],[.17,40],[.34,43],[.68,40],[.85,40],[1.02,46],[1.19,45],[1.53,40],[1.70,40],[1.87,43],[2.21,45],[2.55,40]].forEach(([a, m], i, l) => { const d = (l[i + 1] ? l[i + 1][0] - a : .9) * .9;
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
  addEventListener('pointerdown', () => { if (ctx && ctx.state !== 'running') ctx.resume() });
  return { musica, fx(n, i) { liga(); if (ctx.state === 'running') FX[n](ctx.currentTime + .01, i) }, get mudo() { return mudo }, get soando() { return !!relogio && !mudo },
    troca() { mudo = !mudo; liga(); geral.gain.setTargetAtTime(mudo ? 0 : .5, ctx.currentTime, .03); return mudo }, estado: () => `${ctx?.state} tocando=${!!relogio} passo=${passo}` };
})();

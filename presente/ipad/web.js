// Versão de iPad/iPhone: faz no navegador o que o main.swift faz no Mac.
// As músicas e a carta chegam num pacote (.kit) que fica guardado no aparelho.
(() => {
  /* ---------- o que fica guardado ---------- */
  const banco = new Promise((ok, erro) => { const p = indexedDB.open('feliz-natal', 1); p.onupgradeneeded = () => p.result.createObjectStore('faixas'); p.onsuccess = () => ok(p.result); p.onerror = () => erro(p.error) });
  const faz = async (modo, f) => { const b = await banco; return new Promise((ok, erro) => { const t = b.transaction('faixas', modo), r = f(t.objectStore('faixas')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => erro(t.error) }) };
  const guardaLocal = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* ---------- pacote: tamanho do índice (4 bytes), índice em JSON, áudios ---------- */
  async function importar(arq, diz) {
    const ler = async (a, b) => arq.slice(a, b).arrayBuffer(), n = new DataView(await ler(0, 4)).getUint32(0, true);
    if (!(n > 0 && n < 4e6 && n < arq.size)) throw new Error('formato');
    let indice; try { indice = JSON.parse(new TextDecoder().decode(await ler(4, 4 + n))) } catch { throw new Error('formato') }
    if (!indice.dados?.musicas || !indice.faixas) throw new Error('formato');
    const ini = 4 + n, fim = Math.max(...indice.faixas.map(f => f.em + f.tam)); if (arq.size < ini + fim) throw new Error('incompleto');
    navigator.storage?.persist?.(); localStorage.removeItem('kit'); await faz('readwrite', s => s.clear());
    for (const [i, f] of indice.faixas.entries()) { diz(i / indice.faixas.length); const x = await ler(ini + f.em, ini + f.em + f.tam); await faz('readwrite', s => s.put(x, f.nome)) }
    guardaLocal('kit', indice.dados); diz(1);
  }
  function pedePacote(volta) {
    const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone, t = el('p', { id:'andaPacote', style:'margin-top:14px;font-weight:700;min-height:1.6em' });
    const arq = el('input', { type:'file', style:'display:none', onchange:async () => { const f = arq.files[0]; if (!f) return; b.disabled = true; b.style.opacity = .5;
      try { await importar(f, v => t.textContent = `Guardando as músicas… ${Math.round(v * 100)}%`); location.reload() }
      catch (e) { b.disabled = false; b.style.opacity = 1; t.textContent = e.message === 'formato' ? 'Esse não é o arquivo do presente. Procure o "Feliz Natal.kit".' : e.message === 'incompleto' ? 'O arquivo chegou incompleto. Peça para mandar de novo.' : 'Não consegui guardar. Veja se sobra espaço no aparelho (uns 700 MB) e tente de novo.' } } });
    const b = el('button', { className:'botao', textContent:'Escolher o arquivo do presente', onclick:() => arq.click() });
    const passos = el('ol', { style:'padding-left:22px;margin:10px 0' }); (instalado || volta ? [] : ['No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".', 'Abra o app pelo ícone novo e volte a esta tela.']).concat('Toque no botão e escolha o "Feliz Natal.kit". Ele costuma estar em Arquivos > Downloads.').forEach(x => passos.append(el('li', { textContent:x, style:'margin:8px 0' })));
    const caixa = el('div', { id:'pacote', style:'position:fixed;inset:0;z-index:10;background:#120d20;display:grid;place-items:center;overflow:auto;padding:20px' },
      el('div', { style:'max-width:520px' }, el('h1', { textContent:volta ? 'Carregar outro pacote' : 'Tem um presente para você' }), passos, b, arq, t,
        volta ? el('button', { className:'fraco', textContent:'◀ Voltar', style:'margin-top:14px', onclick:() => caixa.remove() }) : ''));
    document.body.append(caixa);
  }

  /* ---------- tocador ---------- */
  let ctx, manda, carregada = '', pedido = 0, estado = { on:false }, trava, dur_ = 0;
  function sessao(tipo) { try { if (navigator.audioSession) navigator.audioSession.type = tipo } catch {} }   // toca mesmo com a chave de silencioso
  let montado; const monta = () => montado ??= (async () => {
    sessao('playback'); const soube = m => { estado = m; if (m.acabou) { m.acabou = false; solta(); andamento(0, dur_, false) } };
    if (ctx.audioWorklet) { await ctx.audioWorklet.addModule('motor.js'); const n = new AudioWorkletNode(ctx, 'motor', { numberOfInputs:0, outputChannelCount:[2] }); n.port.onmessage = e => soube(e.data); n.connect(saida()); manda = (m, t = []) => n.port.postMessage(m, t) }
    else { await new Promise((ok, erro) => document.head.append(el('script', { src:'motor.js', onload:ok, onerror:erro }))); const m = new (0, eval)('Motor'), n = ctx.createScriptProcessor(4096, 0, 2); let antes = false;   // sem https
      n.onaudioprocess = e => { m.render(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1)); if (m.on || antes) soube({ pos:m.pos, on:m.on, acabou:m.acabou }); antes = m.on }; n.connect(saida()); window._no = n; manda = x => m.recebe(x) }
  })();
  const saida = () => { if (!window.TESTE) return ctx.destination; const g = window.TESTE.saida = ctx.createGain(), z = ctx.createGain(); z.gain.value = 0; g.connect(z).connect(ctx.destination); return g };
  async function inteiros(nome) {   // decodifica e guarda em 16 bits: metade da memória
    const x = await faz('readonly', s => s.get(nome)); if (!x) throw new Error('falta'); const b = await ctx.decodeAudioData(x);
    return [0, 1].map(c => { const f = b.getChannelData(Math.min(c, b.numberOfChannels - 1)), y = new Int16Array(f.length); for (let i = 0; i < f.length; i++) y[i] = Math.max(-1, Math.min(1, f[i])) * 32767; return y });
  }
  async function acorda() { try { trava ??= await navigator.wakeLock?.request('screen'); trava?.addEventListener('release', () => trava = null) } catch {} }
  const solta = () => { trava?.release(); trava = null };
  async function tocar(b) {
    ctx ??= new AudioContext(); ctx.resume(); const eu = ++pedido;
    try {
      await monta();
      if (carregada !== b.id) { aviso('Carregando a música…'); manda({ on:false }); carregada = '';
        const base = await inteiros(b.id + '/base'); if (eu !== pedido) return; const guit = await inteiros(b.id + '/guitarra'); if (eu !== pedido) return;
        dur_ = Math.min(base[0].length, guit[0].length) / ctx.sampleRate; const d = [...base, ...guit]; manda({ d }, d.map(y => y.buffer)); carregada = b.id; $('aviso').textContent = '' }
      if (eu !== pedido) return; manda({ vol:b.guitarra, vel:b.velocidade, ...(b.pos == null ? {} : { pos:b.pos }), on:true }); estado.on = true; acorda();
    } catch (e) { aviso(e.message === 'falta' ? 'Não achei o áudio desta música. Carregue o pacote de novo.' : 'Não consegui tocar esta música.') }
  }
  setInterval(() => { if (estado.on && atual) andamento(estado.pos / ctx.sampleRate || 0, dur_, true) }, 250);
  function pausar() { pedido++; manda?.({ on:false }); estado.on = false; solta(); if (dur_) andamento((estado.pos || 0) / ctx.sampleRate, dur_, false) }
  function parar() { pedido++; manda?.({ on:false, pos:0 }); estado = { on:false, pos:0 }; solta(); andamento(0, 0, false) }

  /* ---------- afinador pelo microfone (YIN, igual ao do Mac) ---------- */
  let mic, relogio;
  function altura(y, sr) {
    const f = Math.max(1, Math.floor(sr / 11025)), n = Math.floor(y.length / f), taxa = sr / f, x = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < f; j++) s += y[i * f + j]; x[i] = s / f }
    const maxT = Math.min(Math.floor(taxa / 45), n >> 1), minT = Math.floor(taxa / 500), w = n - maxT, d = new Float32Array(maxT + 1).fill(1); let soma = 0; if (maxT <= minT + 2 || w <= 50) return 0;
    for (let t = 1; t <= maxT; t++) { let s = 0; for (let i = 0; i < w; i++) { const e = x[i] - x[i + t]; s += e * e } soma += s; d[t] = soma > 0 ? s * t / soma : 1 }
    let t = minT; while (t < maxT && d[t] > .15) t++; if (t >= maxT) return 0; while (t + 1 < maxT && d[t + 1] < d[t]) t++;
    const a = d[t - 1], b = d[t], c = d[t + 1], den = a - 2 * b + c; return taxa / (t + (den ? (a - c) / (2 * den) : 0));
  }
  async function ligar() {
    if (mic) return guitarraLigada(true, 'microfone');
    if (!navigator.mediaDevices?.getUserMedia) { guitarraLigada(false, ''); return aviso('O afinador só funciona no app instalado.') }
    ctx ??= new AudioContext(); ctx.resume(); if (tocando) pausar();
    try { sessao('play-and-record'); mic = await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:false, noiseSuppression:false, autoGainControl:false } }) }
    catch { mic = null; sessao('playback'); guitarraLigada(false, ''); return aviso('Libere o microfone para usar o afinador.') }
    const no = ctx.createMediaStreamSource(mic), an = ctx.createAnalyser(), y = new Float32Array(4096); an.fftSize = 4096; no.connect(an);
    clearInterval(relogio); relogio = setInterval(() => { an.getFloatTimeDomainData(y); let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); ouvindo(p > .004 ? altura(y, ctx.sampleRate) : 0, Math.min(1, p)) }, 60);
    guitarraLigada(true, 'microfone');
  }
  function desligar() { clearInterval(relogio); mic?.getTracks().forEach(t => t.stop()); mic = null; sessao('playback'); guitarraLigada(false, '') }

  app = (acao, o = {}) => ({ tocar:() => { if (mic) desligar(); tocar(o) }, pausar, parar, guitarra:ligar, desligar,
    ajustar:() => { manda?.({ ...(o.guitarra == null ? {} : { vol:o.guitarra }), ...(o.velocidade == null ? {} : { vel:o.velocidade }), ...(o.pos == null ? {} : { pos:o.pos }) }); if (o.pos != null) estado.pos = o.pos * dur_ * (ctx?.sampleRate || 0) },
    tab:() => open('https://www.songsterr.com/?pattern=' + encodeURIComponent(o.busca), '_blank'),
    mudo:() => guardaLocal('mudo', o.valor), abriu:() => guardaLocal('abriu', true), aprendidas:() => guardaLocal('aprendidas', o.lista) }[acao]?.());

  /* ---------- dedo no lugar do mouse ---------- */
  const rato = (tipo, t, alvo, C = MouseEvent, o = {}) => alvo.dispatchEvent(new C(tipo, { bubbles:true, cancelable:true, clientX:t.clientX, clientY:t.clientY, ...o }));
  for (const c of [cv, $('maquina').querySelector('canvas')]) { let ini = null, andou = 0, pinca = 0; c.style.touchAction = 'none';
    const abertura = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    c.addEventListener('touchstart', e => { if (e.touches.length === 2) { pinca = abertura(e.touches); return } const t = e.changedTouches[0]; ini = t; andou = 0; if (c === cv) cv.onmouseleave(); rato('mousemove', t, c); if (c !== cv) rato('mousedown', t, c) }, { passive:true });
    c.addEventListener('touchmove', e => { e.preventDefault(); if (e.touches.length === 2) { const a = abertura(e.touches); if (c !== cv && pinca) rato('wheel', e.touches[0], c, WheelEvent, { deltaY:(pinca - a) * 2.5 }); pinca = a; return }
      const t = e.changedTouches[0]; if (!ini) return; andou = Math.max(andou, Math.hypot(t.clientX - ini.clientX, t.clientY - ini.clientY)); rato('mousemove', t, c) }, { passive:false });
    c.addEventListener('touchend', e => { e.preventDefault(); pinca = 0; const t = e.changedTouches[0]; if (!ini) return; ini = null;
      if (c !== cv) { rato('mouseup', t, c); return $('dica').style.display = 'none' }
      if (andou < 10) { rato('mousedown', t, c); rato('click', t, c) }
      foco = -1; $('dica').style.display = 'none' }, { passive:false });
    c.addEventListener('touchcancel', () => { ini = null; pinca = 0 }) }
  $('acoes').onmouseleave = null; document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (tocando) pausar(); if (mic) desligar(); Som.musica(false) } else if (!atual && $('presente').hidden) Som.musica(true) });

  /* ---------- textos ---------- */
  PASSOS.splice(0, PASSOS.length,
    ['Prepare o som', ['Use um fone ou aumente o volume do aparelho.', 'Toque a guitarra no seu amp, ou no Mac com a interface: é lá que ficam os timbres de cada música.', 'Quer só estudar? Dá para tocar com ela desligada.']],
    ['Escolha uma música', ['Cada bolinha da árvore é uma música.', 'Arraste o dedo pela árvore para ver os nomes.', 'Toque numa bolinha para abrir.']],
    ['Afine', ['Cada música mostra a afinação dela.', 'Toque em Ligar afinador e permita o microfone.', 'Toque uma corda solta por vez, perto do aparelho, até o ponteiro parar no verde.']],
    ['Escute antes', ['Aperte Tocar e suba a Guitarra para 100% para ouvir a parte dela.', 'Toque em Procurar a tab para ver onde pôr os dedos.', 'Escolha um pedacinho só, como o riff do começo.']],
    ['Toque devagar', ['Baixe a Velocidade para 50% ou 60%.', 'Marque o início e o fim do trecho para ele repetir sozinho.', 'Saiu limpo? Suba um pouco a velocidade e repita.']],
    ['Agora é com você', ['Volte a Guitarra para 0% e toque com a banda.', 'Aprendeu? Toque em Já sei tocar e a bolinha acende.']]);
  const inicio0 = inicio; inicio = () => { inicio0(); $('painel').append(el('button', { className:'fraco', textContent:'Carregar outro pacote', style:'margin-top:22px;text-decoration:underline;font-size:12px', onclick:() => pedePacote(true) })) };
  window.importarPacote = importar;
  if (!window.TEM_PACOTE) { Som.musica(false); pedePacote(false) } else if ($('presente').hidden) inicio();
  if ('serviceWorker' in navigator && isSecureContext && !window.TESTE) navigator.serviceWorker.register('sw.js');
})();

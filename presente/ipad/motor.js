// Toca a música e a guitarra lidas pelo mesmo contador: uma nunca atrasa em relação à outra.
// Velocidade sem mudar o tom: emenda pedaços de 21 ms, procurando onde a onda continua melhor (WSOLA).
const HOP = 1024, BUSCA = 512, SUBE = Float32Array.from({ length:HOP }, (_, i) => Math.sin((i + .5) / HOP * Math.PI / 2) ** 2);
class Motor {
  constructor() { this.d = null; this.n = 0; this.on = false; this.vel = 1; this.vol = this.alvoVol = 0; this.acabou = false; this.pos = 0; this.solta(); this.L = new Float32Array(HOP); this.R = new Float32Array(HOP) }
  solta() { this.cont = -1; this.usados = HOP }
  recebe(m) {
    if (m.d) { this.d = m.d; this.n = Math.min(...m.d.map(x => x.length)); this.pos = 0; this.on = false; this.solta() }
    if (m.vol != null) { this.alvoVol = m.vol; if (!this.on) this.vol = m.vol }
    if (m.vel != null && m.vel !== this.vel) { if (m.vel === 1 && this.cont >= 0) this.pos = this.cont - HOP + this.usados; if (this.vel === 1 || m.vel === 1) this.solta(); this.vel = m.vel }
    if (m.pos != null) { this.pos = Math.max(0, Math.min(1, m.pos)) * this.n; this.solta() }
    if (m.on != null) { this.on = m.on && !!this.d; this.acabou = false }
  }
  mono(p, i) { const [a, b, c, e] = this.d; return a[p + i] + b[p + i] + (c[p + i] + e[p + i]) * this.vol }
  busca(alvo) {
    const c = this.cont, ref = this.ref ??= new Float32Array(HOP / 4), x = this.x ??= new Float32Array((HOP + 2 * BUSCA) / 4 + 1), ini = Math.max(0, Math.min(this.n - HOP * 2 - BUSCA, alvo - BUSCA));
    for (let i = 0; i < ref.length; i++) ref[i] = this.mono(c, i * 4); for (let i = 0; i < x.length; i++) x[i] = this.mono(ini, i * 4);
    let melhor = -Infinity, p = alvo;
    for (let o = 0; o <= BUSCA / 2; o++) { let s = 0, e = 1; for (let i = 0; i < ref.length; i++) { const v = x[o + i]; s += ref[i] * v; e += v * v } s /= Math.sqrt(e); if (s > melhor) { melhor = s; p = ini + o * 4 } }
    const meio = p; melhor = -Infinity;
    for (let q = Math.max(0, meio - 3); q <= meio + 3; q++) { let s = 0, e = 1; for (let i = 0; i < ref.length; i++) { const v = this.mono(q, i * 4); s += ref[i] * v; e += v * v } s /= Math.sqrt(e); if (s > melhor) { melhor = s; p = q } }
    return p;
  }
  quadro() {
    const alvo = Math.floor(this.pos), [a, b, c, e] = this.d; if (this.cont < 0) this.cont = alvo; const k = this.cont, p = k === alvo ? alvo : this.busca(alvo);
    for (let i = 0; i < HOP; i++) { const w = SUBE[i], z = 1 - w; this.vol += (this.alvoVol - this.vol) * .002; const g = this.vol;
      this.L[i] = (a[k + i] + c[k + i] * g) * z + (a[p + i] + c[p + i] * g) * w; this.R[i] = (b[k + i] + e[k + i] * g) * z + (b[p + i] + e[p + i] * g) * w }
    this.cont = p + HOP; this.pos += HOP * this.vel; this.usados = 0;
  }
  render(L, R) {
    const n = L.length; if (!this.on) { L.fill(0); R.fill(0); return }
    const K = 1 / 32768, lim = this.n - HOP * 3 - BUSCA;
    if (this.vel === 1) { const [a, b, c, e] = this.d; let p = Math.floor(this.pos);
      for (let i = 0; i < n; i++, p++) { this.vol += (this.alvoVol - this.vol) * .002; const g = this.vol; L[i] = p < this.n ? (a[p] + c[p] * g) * K : 0; R[i] = p < this.n ? (b[p] + e[p] * g) * K : 0 }
      this.pos = p; if (p >= this.n) { this.on = false; this.acabou = true } }
    else for (let i = 0; i < n; i++) { if (this.usados >= HOP) { if (this.pos >= lim) { L.fill(0, i); R.fill(0, i); this.on = false; this.acabou = true; return } this.quadro() } L[i] = this.L[this.usados] * K; R[i] = this.R[this.usados++] * K }
  }
}
if (typeof registerProcessor === 'function') registerProcessor('motor', class extends AudioWorkletProcessor {
  constructor() { super(); const m = this.m = new Motor(); this.k = 0; this.port.onmessage = e => m.recebe(e.data) }
  process(_, [o]) { const m = this.m, antes = m.on; m.render(o[0], o[1] || new Float32Array(o[0].length)); if (++this.k % 32 === 0 || antes !== m.on) this.port.postMessage({ pos:m.pos, on:m.on, acabou:m.acabou }); return true }
});

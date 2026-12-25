import AVFoundation
import CoreAudio

/// Toca a base e a guitarra do disco como um som só: as duas são lidas na mesma posição, amostra por amostra,
/// então uma não tem como atrasar em relação à outra (com dois AVAudioPlayer isso acontecia).
final class Tocador {
    /// WAV PCM estéreo de 16 ou 24 bits, mapeado na memória.
    private final class Wav {
        let mapa: UnsafeMutableRawPointer, tamanho: Int
        var dados: UnsafePointer<UInt8>, quadros = 0, bytes = 0, sr = 0.0
        init?(_ url: URL) {
            let fd = open(url.path, O_RDONLY); guard fd >= 0 else { return nil }; defer { close(fd) }
            tamanho = Int(lseek(fd, 0, SEEK_END))
            guard tamanho > 44, let m = mmap(nil, tamanho, PROT_READ, MAP_PRIVATE, fd, 0), m != MAP_FAILED else { return nil }
            mapa = m; dados = UnsafePointer(m.assumingMemoryBound(to: UInt8.self))
            let b = dados, n = tamanho
            func u16(_ i: Int) -> Int { Int(b[i]) | Int(b[i + 1]) << 8 }
            func u32(_ i: Int) -> Int { u16(i) | u16(i + 2) << 16 }
            func nome(_ i: Int) -> String { String(decoding: UnsafeBufferPointer(start: b + i, count: 4), as: UTF8.self) }
            guard nome(0) == "RIFF", nome(8) == "WAVE" else { return nil }
            var o = 12, canais = 0
            while o + 8 <= n {
                let t = u32(o + 4)
                if nome(o) == "fmt ", o + 24 <= n { canais = u16(o + 10); sr = Double(u32(o + 12)); bytes = u16(o + 22) / 8 }
                if nome(o) == "data" { dados = b + o + 8; quadros = min(t, n - o - 8) / max(1, bytes * 2); break }
                o += 8 + t + t % 2
            }
            guard canais == 2, bytes == 2 || bytes == 3, sr > 0, quadros > 0 else { return nil }
        }
        deinit { munmap(mapa, tamanho) }
        /// Traz o arquivo para a memória antes de tocar, para o disco não atrasar o som.
        func aquecer() { madvise(mapa, tamanho, MADV_WILLNEED); var s: UInt8 = 0, i = 0; let p = mapa.assumingMemoryBound(to: UInt8.self); while i < tamanho { s &+= p[i]; i += 16384 }; Wav.lixo = s }
        static var lixo: UInt8 = 0
        @inline(__always) func amostra(_ quadro: Int, _ canal: Int) -> Float {
            let p = dados + (quadro * 2 + canal) * bytes
            let v = bytes == 3 ? UInt32(p[0]) << 8 | UInt32(p[1]) << 16 | UInt32(p[2]) << 24 : UInt32(p[0]) << 16 | UInt32(p[1]) << 24
            return Float(Int32(bitPattern: v)) / 2147483648
        }
    }
    /// O que a tela e o som dividem. `pular` < 0: nada pedido.
    private struct Estado { var quadro = 0, pular = -1; var guitarra: Float = 0, alvo: Float = 0 }

    private let base: Wav, guitar: Wav, total: Int
    private let e: UnsafeMutablePointer<Estado> = { let p = UnsafeMutablePointer<Estado>.allocate(capacity: 1); p.initialize(to: Estado()); return p }()
    private var engine: AVAudioEngine?, aparelho: AudioDeviceID = 0, vigia: NSObjectProtocol?
    private(set) var tempo = AVAudioUnitTimePitch()
    private(set) var tocando = false
    var mudo = false        // teste em silêncio
    var saida: String?      // UID da interface; nil = saída padrão do Mac

    init?(base: URL, guitarra: URL) {
        guard let b = Wav(base), let g = Wav(guitarra), b.sr == g.sr else { return nil }
        self.base = b; guitar = g; total = b.quadros
        DispatchQueue.global(qos: .userInitiated).async { b.aquecer(); g.aquecer() }
    }
    deinit { desmontar(); e.deallocate() }

    var duracao: Double { Double(total) / base.sr }
    var posicao: Double {
        get { Double(e.pointee.pular >= 0 ? e.pointee.pular : e.pointee.quadro) / base.sr }
        set { e.pointee.pular = max(0, min(total, Int(newValue * base.sr))) }
    }
    var acabou: Bool { e.pointee.pular < 0 && e.pointee.quadro >= total }
    var volumeGuitarra: Float { get { e.pointee.alvo } set { e.pointee.alvo = newValue } }
    var velocidade: Float = 1 { didSet { tempo.rate = velocidade; tempo.bypass = velocidade == 1 } }

    private static func aparelho(_ s: AudioObjectPropertySelector, _ uid: String = "") -> AudioDeviceID {
        var a = AudioObjectPropertyAddress(mSelector: s, mScope: kAudioObjectPropertyScopeGlobal, mElement: 0), id: AudioDeviceID = 0, n = UInt32(4)
        let u = uid as CFString
        withUnsafePointer(to: u) { p in
            _ = AudioObjectGetPropertyData(AudioObjectID(kAudioObjectSystemObject), &a, uid.isEmpty ? 0 : UInt32(MemoryLayout<CFString>.size), uid.isEmpty ? nil : UnsafeRawPointer(p), &n, &id)
        }
        return id
    }
    private func destino() -> AudioDeviceID {
        let id = saida.map { Tocador.aparelho(kAudioHardwarePropertyTranslateUIDToDevice, $0) } ?? 0
        return id != 0 ? id : Tocador.aparelho(kAudioHardwarePropertyDefaultOutputDevice)
    }
    private func desmontar() {
        if let v = vigia { NotificationCenter.default.removeObserver(v); vigia = nil }
        engine?.stop(); engine = nil
    }
    private func montar(_ id: AudioDeviceID) throws {
        desmontar()
        let en = AVAudioEngine(), f = AVAudioFormat(standardFormatWithSampleRate: base.sr, channels: 2)!
        if id != 0 { try en.outputNode.auAudioUnit.setDeviceID(id) }
        let b = base, g = guitar, e = self.e, total = self.total, fimG = guitar.quadros
        let fonte = AVAudioSourceNode(format: f) { _, _, n, lista in
            let l = UnsafeMutableAudioBufferListPointer(lista)
            guard l.count > 1, let esq = l[0].mData?.assumingMemoryBound(to: Float.self), let dir = l[1].mData?.assumingMemoryBound(to: Float.self) else { return noErr }
            if e.pointee.pular >= 0 { e.pointee.quadro = e.pointee.pular; e.pointee.pular = -1 }
            var i = e.pointee.quadro, v = e.pointee.guitarra; let alvo = e.pointee.alvo
            for k in 0..<Int(n) {
                guard i < total else { esq[k] = 0; dir[k] = 0; continue }
                v += (alvo - v) * 0.002; if abs(alvo - v) < 1e-4 { v = alvo }   // sobe e desce sem estalo
                var x = b.amostra(i, 0), y = b.amostra(i, 1)
                if v > 0, i < fimG { x += v * g.amostra(i, 0); y += v * g.amostra(i, 1) }
                esq[k] = x; dir[k] = y; i += 1
            }
            e.pointee.quadro = i; e.pointee.guitarra = v
            return noErr
        }
        tempo = AVAudioUnitTimePitch(); tempo.rate = velocidade; tempo.bypass = velocidade == 1
        en.attach(fonte); en.attach(tempo)
        en.connect(fonte, to: tempo, format: f); en.connect(tempo, to: en.mainMixerNode, format: f)
        if mudo { en.mainMixerNode.outputVolume = 0 }
        en.prepare(); engine = en; aparelho = id
        // fone que desliga, troca de saída: o motor para e a gente religa no lugar novo
        vigia = NotificationCenter.default.addObserver(forName: .AVAudioEngineConfigurationChange, object: en, queue: .main) { [weak self] _ in
            guard let s = self, s.tocando, s.engine?.isRunning != true else { return }
            s.engine = nil; _ = s.tocar()
        }
    }
    func tocar() -> Bool {
        let id = destino()
        do { if engine == nil || id != aparelho { try montar(id) }; if engine?.isRunning != true { try engine?.start() }; tocando = true }
        catch { desmontar(); tocando = false }
        return tocando
    }
    func pausar() { engine?.pause(); tocando = false }
    /// Se a saída do Mac mudou no meio da música, vai junto.
    func acompanhar() { if tocando, destino() != aparelho || engine?.isRunning != true { _ = tocar() } }
}

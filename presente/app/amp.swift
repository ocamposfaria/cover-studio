import AVFoundation
import CoreAudio

/// Guitarra ao vivo: interface de áudio -> NeuralAmpModeler (um por elo) -> saída da interface.
struct Elo { let nam: String; let ir: String }
struct Interface { let id: AudioDeviceID; let uid: String; let nome: String; var entrada: String? = nil }  // entrada: UID, se for um aparelho à parte

func codigo(_ s: String) -> OSType { s.utf8.reduce(0) { $0 << 8 | OSType($1) } }
let NAM_AU = AudioComponentDescription(componentType: codigo("aufx"), componentSubType: codigo("1YEo"),
                                       componentManufacturer: codigo("SDAa"), componentFlags: 0, componentFlagsMask: 0)
let P_GATE: AUParameterAddress = 1, P_OUTPUT: AUParameterAddress = 5

final class Amp {
    private var engine: AVAudioEngine?
    private var niveis: [String: Float] = [:]
    private var ultimo: AVAudioUnit?
    private var pedido = 0
    private var proc: AudioDeviceIOProcID?
    private var ativo: AudioDeviceID = 0
    private var relogio: Timer?
    private static let TAM = 16384
    private let anel: UnsafeMutablePointer<Float> = { let p = UnsafeMutablePointer<Float>.allocate(capacity: TAM); p.initialize(repeating: 0, count: TAM); return p }()
    private let conta: UnsafeMutablePointer<Int> = { let p = UnsafeMutablePointer<Int>.allocate(capacity: 1); p.initialize(to: 0); return p }()
    private var agregado: AudioDeviceID = 0
    var volume: Float = 0 { didSet { aplicaVolume() } }   // dB
    private var nivel: Float = 0
    var afinador: ((Double, Float) -> Void)?              // Hz (0 = sem nota), nível de entrada 0..1
    var caiu: (() -> Void)?

    // MARK: dispositivos
    private static func addr(_ s: AudioObjectPropertySelector, _ e: AudioObjectPropertyScope = kAudioObjectPropertyScopeGlobal) -> AudioObjectPropertyAddress {
        AudioObjectPropertyAddress(mSelector: s, mScope: e, mElement: 0)
    }
    private static func canais(_ id: AudioDeviceID, _ escopo: AudioObjectPropertyScope) -> Int {
        var a = addr(kAudioDevicePropertyStreamConfiguration, escopo), n: UInt32 = 0
        guard AudioObjectGetPropertyDataSize(id, &a, 0, nil, &n) == noErr, n > 0 else { return 0 }
        let p = UnsafeMutableRawPointer.allocate(byteCount: Int(n), alignment: 16); defer { p.deallocate() }
        guard AudioObjectGetPropertyData(id, &a, 0, nil, &n, p) == noErr else { return 0 }
        return UnsafeMutableAudioBufferListPointer(p.assumingMemoryBound(to: AudioBufferList.self)).reduce(0) { $0 + Int($1.mNumberChannels) }
    }
    private static func texto(_ id: AudioDeviceID, _ s: AudioObjectPropertySelector) -> String {
        var a = addr(s), v: Unmanaged<CFString>?, n = UInt32(MemoryLayout<Unmanaged<CFString>?>.size)
        guard AudioObjectGetPropertyData(id, &a, 0, nil, &n, &v) == noErr, let r = v else { return "" }
        return r.takeRetainedValue() as String
    }
    /// Só interfaces com entrada e saída: microfone + alto-falante do Mac dariam microfonia.
    /// Algumas (ex.: USB Audio CODEC) aparecem como dois aparelhos de mesmo nome.
    static func interfaces() -> [Interface] {
        var a = addr(kAudioHardwarePropertyDevices), n: UInt32 = 0
        let sys = AudioObjectID(kAudioObjectSystemObject)
        guard AudioObjectGetPropertyDataSize(sys, &a, 0, nil, &n) == noErr else { return [] }
        var ids = [AudioDeviceID](repeating: 0, count: Int(n) / MemoryLayout<AudioDeviceID>.size)
        guard AudioObjectGetPropertyData(sys, &a, 0, nil, &n, &ids) == noErr else { return [] }
        let usb = ids.filter { id in
            var t: UInt32 = 0, m = UInt32(4), b = addr(kAudioDevicePropertyTransportType)
            AudioObjectGetPropertyData(id, &b, 0, nil, &m, &t)
            guard [kAudioDeviceTransportTypeUSB, kAudioDeviceTransportTypeThunderbolt, kAudioDeviceTransportTypeFireWire, kAudioDeviceTransportTypePCI].contains(t) else { return false }
            return true
        }
        let uid = { texto($0, kAudioDevicePropertyDeviceUID) }, nome = { texto($0, kAudioObjectPropertyName) }
        let entra = usb.filter { canais($0, kAudioDevicePropertyScopeInput) > 0 }
        let sai = usb.filter { canais($0, kAudioDevicePropertyScopeOutput) > 1 }
        return sai.filter(entra.contains).map { Interface(id: $0, uid: uid($0), nome: nome($0)) }
            + sai.filter { !entra.contains($0) }.compactMap { s in
                entra.first { !sai.contains($0) && nome($0) == nome(s) }.map { Interface(id: s, uid: uid(s), nome: nome(s), entrada: uid($0)) }
            }
    }

    // MARK: NAM
    /// O estado do plugin é: "###NeuralAmpModeler###", versão, caminho do .nam, caminho do IR, parâmetros.
    static func estado(_ d: Data, _ e: Elo) -> Data? {
        guard let r = d.range(of: Data("###NeuralAmpModeler###".utf8)) else { return nil }
        var o = r.upperBound
        func pula() -> Bool {
            guard o + 4 <= d.endIndex else { return false }
            let n = Int(d[o]) | Int(d[o + 1]) << 8 | Int(d[o + 2]) << 16 | Int(d[o + 3]) << 24
            guard n >= 0, n < 5000, o + 4 + n <= d.endIndex else { return false }
            o += 4 + n; return true
        }
        guard pula() else { return nil }
        let cabeca = d[d.startIndex..<o]
        guard pula(), pula() else { return nil }
        func str(_ s: String) -> Data { let u = Data(s.utf8); var n = UInt32(u.count).littleEndian; return Data(bytes: &n, count: 4) + u }
        return cabeca + str(e.nam) + str(e.ir) + d[o...]
    }

    private static func carregar(_ elos: [Elo], _ feitos: [AVAudioUnit] = [], _ fim: @escaping ([AVAudioUnit]?) -> Void) {
        guard feitos.count < elos.count else { return fim(feitos) }
        AVAudioUnit.instantiate(with: NAM_AU, options: []) { au, _ in
            DispatchQueue.main.async {
                guard let au = au, var st = au.auAudioUnit.fullState, let d = st["data"] as? Data,
                      let novo = estado(d, elos[feitos.count]) else { return fim(nil) }
                st["data"] = novo
                au.auAudioUnit.fullState = st
                carregar(elos, feitos + [au], fim)
            }
        }
    }
    private static func param(_ au: AVAudioUnit, _ p: AUParameterAddress, _ v: Float) {
        au.auAudioUnit.parameterTree?.parameter(withAddress: p)?.value = v
    }
    private static func ligar(_ e: AVAudioEngine, _ origem: AVAudioNode, _ aus: [AVAudioUnit], _ f: AVAudioFormat) {
        var antes = origem
        for au in aus { e.attach(au); e.connect(antes, to: au, format: f); antes = au }
        e.connect(antes, to: e.mainMixerNode, format: f)
    }

    /// Cada captura e caixa tem um volume; mede com um trecho da guitarra do disco e iguala (em dB).
    static func medir(_ elos: [Elo], _ stem: URL, _ fim: @escaping (Float?) -> Void) {
        carregar(elos) { aus in
            guard let aus = aus, let f = try? AVAudioFile(forReading: stem) else { return fim(nil) }
            let sr = f.processingFormat.sampleRate, e = AVAudioEngine(), p = AVAudioPlayerNode(), m = AVAudioMixerNode()
            guard let mono = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 1),
                  let b = AVAudioPCMBuffer(pcmFormat: mono, frameCapacity: 512) else { return fim(nil) }
            do {
                try e.enableManualRenderingMode(.offline, format: mono, maximumFrameCount: 512)
                e.attach(p); e.attach(m)
                e.connect(p, to: m, format: f.processingFormat)
                ligar(e, m, aus, mono)
                try e.start()
                p.scheduleSegment(f, startingFrame: f.length * 2 / 5, frameCount: AVAudioFrameCount(sr * 3), at: nil)
                p.play()
                var soma: Float = 0, n = 0
                for i in 0..<Int(sr * 3 / 512) {
                    guard try e.renderOffline(512, to: b) == .success, let c = b.floatChannelData?[0] else { continue }
                    if i > 20 { for j in 0..<Int(b.frameLength) { soma += c[j] * c[j]; n += 1 } }
                }
                e.stop()
                let rms = sqrt(soma / Float(max(n, 1)))
                fim(rms > 1e-5 ? min(30, max(-20, 20 * log10(0.09 / rms))) : nil)
            } catch { fim(nil) }
        }
    }

    // MARK: ao vivo
    func tocar(_ id: String, _ elos: [Elo], _ stem: URL, _ dev: Interface, _ fim: @escaping (String?) -> Void) {
        desligar(); pedido += 1; let meu = pedido
        let seguir = { [weak self] (db: Float) in
            Amp.carregar(elos) { aus in
                guard let s = self, meu == s.pedido else { return }
                guard let aus = aus else { return fim("Não consegui carregar o NeuralAmpModeler. Ele está instalado?") }
                guard let entrada = dev.entrada else { return fim(s.iniciar(aus, dev, db)) }
                guard let junto = s.juntar(dev, entrada) else { return fim("Não consegui juntar a entrada e a saída da interface.") }
                // o macOS leva um instante para publicar o aparelho novo
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { if meu == s.pedido { fim(s.iniciar(aus, junto, db)) } }
            }
        }
        if let n = niveis[id] { return seguir(n) }
        Amp.medir(elos, stem) { [weak self] db in
            guard let s = self, meu == s.pedido else { return }
            if let db = db { s.niveis[id] = db }
            seguir(db ?? 0)
        }
    }

    private func juntar(_ d: Interface, _ entrada: String) -> Interface? {
        let desc: [String: Any] = [
            kAudioAggregateDeviceNameKey: d.nome, kAudioAggregateDeviceUIDKey: "feliz-natal-" + UUID().uuidString,
            kAudioAggregateDeviceIsPrivateKey: 1, kAudioAggregateDeviceMainSubDeviceKey: d.uid,
            kAudioAggregateDeviceSubDeviceListKey: [[kAudioSubDeviceUIDKey: d.uid],
                                                    [kAudioSubDeviceUIDKey: entrada, kAudioSubDeviceDriftCompensationKey: 1]]]
        guard AudioHardwareCreateAggregateDevice(desc as CFDictionary, &agregado) == noErr else { agregado = 0; return nil }
        return Interface(id: agregado, uid: d.uid, nome: d.nome)
    }

    /// Fala direto com a interface (IOProc) e usa o AVAudioEngine só para processar os NAM.
    private func iniciar(_ aus: [AVAudioUnit], _ dev: Interface, _ db: Float) -> String? {
        let falha = { [self] (t: String) -> String in desligar(); return t }
        var quadros: UInt32 = 128, a = Amp.addr(kAudioDevicePropertyBufferFrameSize)
        AudioObjectSetPropertyData(dev.id, &a, 0, nil, 4, &quadros)
        var sr = 0.0, n = UInt32(8); a = Amp.addr(kAudioDevicePropertyNominalSampleRate)
        AudioObjectGetPropertyData(dev.id, &a, 0, nil, &n, &sr)
        let maximo: AVAudioFrameCount = 4096
        guard sr > 0, Amp.canais(dev.id, kAudioDevicePropertyScopeInput) > 0,
              let mono = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 1),
              let ent = AVAudioPCMBuffer(pcmFormat: mono, frameCapacity: maximo),
              let sai = AVAudioPCMBuffer(pcmFormat: mono, frameCapacity: maximo) else { return falha("A interface não está mandando som. Confira o cabo.") }
        ent.frameLength = maximo; sai.frameLength = maximo
        let e = AVAudioEngine()
        do {
            try e.enableManualRenderingMode(.realtime, format: mono, maximumFrameCount: maximo)
            guard e.inputNode.setManualRenderingInputPCMFormat(mono, inputBlock: { _ in ent.audioBufferList }) else { return falha("Formato de áudio não aceito.") }
            Amp.ligar(e, e.inputNode, aus, mono)
            Amp.param(aus[0], P_GATE, -65)
            try e.start()
        } catch { return falha("O amp não iniciou: \(error.localizedDescription)") }

        let processa = e.manualRenderingBlock, x = ent.floatChannelData![0], y = sai.floatChannelData![0], anel = self.anel, tam = Amp.TAM
        let st = AudioDeviceCreateIOProcIDWithBlock(&proc, dev.id, nil) { [conta] _, entrada, _, saida, _ in
            let ins = UnsafeMutableAudioBufferListPointer(UnsafeMutablePointer(mutating: entrada)), outs = UnsafeMutableAudioBufferListPointer(saida)
            guard let o0 = outs.first, o0.mNumberChannels > 0 else { return }
            let q = min(Int(maximo), Int(o0.mDataByteSize) / 4 / Int(o0.mNumberChannels))
            for i in 0..<q { x[i] = 0 }
            var usados = 0   // soma as entradas 1 e 2: a guitarra pode estar em qualquer uma
            for b in ins {
                guard let d = b.mData?.assumingMemoryBound(to: Float.self) else { continue }
                let c = Int(b.mNumberChannels)
                for k in 0..<c where usados < 2 { usados += 1; for i in 0..<min(q, Int(b.mDataByteSize) / 4 / c) { x[i] += d[i * c + k] } }
            }
            var w = conta.pointee
            for i in 0..<q { anel[w % tam] = x[i]; w += 1 }
            conta.pointee = w
            ent.mutableAudioBufferList.pointee.mBuffers.mDataByteSize = UInt32(q * 4)
            sai.mutableAudioBufferList.pointee.mBuffers.mDataByteSize = UInt32(q * 4)
            var erro: OSStatus = 0
            let ok = processa(AVAudioFrameCount(q), sai.mutableAudioBufferList, &erro) == .success
            var feitos = 0
            for b in outs {
                guard let d = b.mData?.assumingMemoryBound(to: Float.self) else { continue }
                let c = Int(b.mNumberChannels)
                for k in 0..<c { let toca = ok && feitos < 2; feitos += 1; for i in 0..<min(q, Int(b.mDataByteSize) / 4 / c) { d[i * c + k] = toca ? max(-1, min(1, y[i])) : 0 } }
            }
        }
        engine = e
        guard st == noErr, let p = proc, AudioDeviceStart(dev.id, p) == noErr else { return falha("A interface não iniciou.") }
        ativo = dev.id; ultimo = aus.last; nivel = db; aplicaVolume()
        var antes = -1, parado = 0
        relogio = Timer.scheduledTimer(withTimeInterval: 0.09, repeats: true) { [weak self] _ in
            guard let s = self else { return }
            let w = s.conta.pointee
            parado = w == antes ? parado + 1 : 0; antes = w
            if parado > 15 { s.desligar(); s.caiu?(); return }   // cabo desconectado
            guard w > 4096 else { return }
            let t = (0..<4096).map { s.anel[(w - 4096 + $0) % Amp.TAM] }, pico = t.reduce(0) { max($0, abs($1)) }
            s.afinador?(pico > 0.004 ? Amp.altura(t, sr) : 0, min(1, pico))
        }
        return nil
    }
    private func aplicaVolume() { if let u = ultimo { Amp.param(u, P_OUTPUT, min(40, max(-40, nivel + volume))) } }

    func desligar() {
        pedido += 1
        relogio?.invalidate(); relogio = nil
        if let p = proc { if ativo != 0 { AudioDeviceStop(ativo, p) }; AudioDeviceDestroyIOProcID(ativo != 0 ? ativo : agregado, p) }
        proc = nil; ativo = 0
        engine?.stop(); engine = nil; ultimo = nil
        if agregado != 0 { AudioHardwareDestroyAggregateDevice(agregado); agregado = 0 }
    }
    var ligado: Bool { engine != nil }

    /// Afinador (YIN): devolve a frequência em Hz, ou 0 se não houver nota clara.
    static func altura(_ y: [Float], _ sr: Double) -> Double {
        let fator = max(1, Int(sr / 11025)), n = y.count / fator, taxa = sr / Double(fator)
        var x = [Float](repeating: 0, count: n)
        for i in 0..<n { var s: Float = 0; for j in 0..<fator { s += y[i * fator + j] }; x[i] = s / Float(fator) }
        let maxT = min(Int(taxa / 45), n / 2), minT = Int(taxa / 500), w = n - maxT
        guard maxT > minT + 2, w > 50 else { return 0 }
        var d = [Float](repeating: 1, count: maxT + 1), soma: Float = 0
        for t in 1...maxT {
            var s: Float = 0
            for i in 0..<w { let e = x[i] - x[i + t]; s += e * e }
            soma += s; d[t] = soma > 0 ? s * Float(t) / soma : 1
        }
        var t = minT
        while t < maxT, d[t] > 0.15 { t += 1 }
        guard t < maxT else { return 0 }
        while t + 1 < maxT, d[t + 1] < d[t] { t += 1 }
        let a = d[t - 1], b = d[t], c = d[t + 1], den = a - 2 * b + c
        return taxa / (Double(t) + (den != 0 ? Double((a - c) / (2 * den)) : 0))
    }
}

import AVFoundation
import Cocoa
import WebKit

// Janela com a página (index.html) + o que o navegador não faz:
// abrir o GarageBand, mostrar arquivos no Finder e tocar os stems em sincronia.
final class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    let env = ProcessInfo.processInfo.environment
    lazy var music = URL(fileURLWithPath: env["KIT_MUSIC"] ?? NSHomeDirectory() + "/Music")
    var window: NSWindow!
    var web: WKWebView!
    let acordado = ProcessInfo.processInfo.beginActivity(options: .userInitiatedAllowingIdleSystemSleep, reason: "música tocando")  // sem App Nap ao minimizar
    var base: AVAudioPlayer?
    var guitar: AVAudioPlayer?
    var loaded = ""
    var timer: Timer?
    let amp = Amp()
    var padrao: String?  // nome da saída padrão do Mac
    var saida: String?   // UID da interface enquanto a guitarra está ligada

    func applicationDidFinishLaunching(_ n: Notification) {
        let menu = NSMenu(), item = NSMenuItem(), sub = NSMenu()
        sub.addItem(withTitle: "Encerrar", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.submenu = sub
        menu.addItem(item)
        NSApp.mainMenu = menu

        let cfg = WKWebViewConfiguration()
        let known = UserDefaults.standard.stringArray(forKey: "aprendidas") ?? []
        let json = String(data: try! JSONSerialization.data(withJSONObject: known), encoding: .utf8)!
        cfg.userContentController.addUserScript(WKUserScript(
            source: "window.APRENDIDAS = \(json); window.MUDO = \(UserDefaults.standard.bool(forKey: "mudo")); window.JA_ABRIU = \(UserDefaults.standard.bool(forKey: "abriu"));", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.userContentController.add(self, name: "app")
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1120, height: 720), configuration: cfg)
        web.navigationDelegate = self
        window = NSWindow(contentRect: web.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        amp.afinador = { [weak self] hz, nivel in self?.js("ouvindo", [hz, nivel]) }
        amp.caiu = { [weak self] in
            self?.saida = nil
            self?.js("guitarraLigada", [false, ""])
            self?.js("aviso", ["A interface foi desconectada."])
        }
        window.title = "Feliz Natal!"
        window.minSize = NSSize(width: 940, height: 620)
        window.contentView = web
        window.center()
        let page = Bundle.main.url(forResource: "index", withExtension: "html")!
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        if env["KIT_SNAP"] == nil {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ a: NSApplication) -> Bool { true }

    // Teste: KIT_SNAP=arquivo.png KIT_JS="..." grava uma imagem da janela e sai.
    func webView(_ w: WKWebView, didFinish nav: WKNavigation!) {
        guard let out = env["KIT_SNAP"] else { return }
        w.evaluateJavaScript(env["KIT_JS"] ?? "0") { _, err in
            if let err = err { print("JS:", err) }
            DispatchQueue.main.asyncAfter(deadline: .now() + (Double(self.env["KIT_SEG"] ?? "") ?? 2)) {
                w.evaluateJavaScript("document.getElementById('aviso').textContent + ' | ' + document.getElementById('tempo')?.textContent") { r, _ in
                    print("estado:", r ?? "-", "base", self.base?.currentTime ?? -1, "guitarra", self.guitar?.currentTime ?? -1, "vel", self.base?.rate ?? -1, "vol", self.guitar?.volume ?? -1)
                    w.takeSnapshot(with: nil) { img, _ in
                        if let t = img?.tiffRepresentation, let r = NSBitmapImageRep(data: t) {
                            try? r.representation(using: .png, properties: [:])?.write(to: URL(fileURLWithPath: out))
                        }
                        NSApp.terminate(nil)
                    }
                }
            }
        }
    }

    func js(_ fn: String, _ args: [Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: args), let s = String(data: d, encoding: .utf8) else { return }
        web.evaluateJavaScript("\(fn)(...\(s))")
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let b = m.body as? [String: Any], let acao = b["acao"] as? String else { return }
        let id = b["id"] as? String ?? ""
        let cover = music.appendingPathComponent("Covers").appendingPathComponent(id)
        switch acao {
        case "projeto":
            let dir = cover.appendingPathComponent("garageband project")
            let all = (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: [.contentModificationDateKey])) ?? []
            func date(_ u: URL) -> Date { (try? u.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? .distantPast }
            guard let band = all.filter({ $0.pathExtension == "band" }).max(by: { date($0) < date($1) })
            else { return js("aviso", ["Não achei o projeto desta música."]) }
            stop(); amp.desligar(); saida = nil; js("guitarraLigada", [false, ""])
            if !NSWorkspace.shared.open(band) { js("aviso", ["Não consegui abrir o GarageBand."]) }
        case "mostrar":
            let rel = b["arquivo"] as? String
            let url = rel.map { music.appendingPathComponent("NAM").appendingPathComponent($0) }
                ?? cover.appendingPathComponent("song and stems/stems/no_guitar.wav")
            guard FileManager.default.fileExists(atPath: url.path) else { return js("aviso", ["Não achei este arquivo em Música."]) }
            NSWorkspace.shared.activateFileViewerSelecting([url])
        case "tocar":
            if loaded != id, !load(cover, id) { return js("aviso", ["Não achei o áudio desta música."]) }
            apply(b)
            start()
        case "pausar": pause()
        case "parar": stop()
        case "ajustar":
            let playing = base?.isPlaying ?? false
            let rate = base?.rate
            apply(b)
            if playing, b["pos"] != nil || rate != base?.rate { pause(); start() }
        case "guitarra":
            let elos = (b["cadeia"] as? [[String: String]] ?? []).map { e -> Elo in
                func nam(_ k: String) -> String { e[k].map { music.path + "/NAM/" + $0 } ?? "" }
                return Elo(nam: nam("nam"), ir: nam("ir"))
            }
            ligarGuitarra(id, elos, cover.appendingPathComponent("song and stems/stems/guitar.wav"))
        case "desligar":
            amp.desligar(); saida = nil; js("guitarraLigada", [false, ""])
        case "volume": amp.volume = Float(b["db"] as? Double ?? 0)
        case "tab":
            var u = URLComponents(string: "https://www.songsterr.com/")!
            u.queryItems = [URLQueryItem(name: "pattern", value: b["busca"] as? String)]
            if let url = u.url { NSWorkspace.shared.open(url) }
        case "mudo": UserDefaults.standard.set(b["valor"] as? Bool ?? false, forKey: "mudo")
        case "abriu": UserDefaults.standard.set(true, forKey: "abriu")
        case "aprendidas":
            UserDefaults.standard.set(b["lista"] as? [String] ?? [], forKey: "aprendidas")
        default: break
        }
    }

    func ligarGuitarra(_ id: String, _ elos: [Elo], _ stem: URL) {
        func falha(_ t: String) { saida = nil; js("guitarraLigada", [false, ""]); js("aviso", [t]) }
        guard !elos.isEmpty, elos.allSatisfy({ FileManager.default.fileExists(atPath: $0.nam) }) else { return falha("Não achei os timbres desta música.") }
        guard let dev = Amp.interfaces().first else { return falha("Conecte a interface de áudio no Mac e tente de novo.") }
        AVCaptureDevice.requestAccess(for: .audio) { ok in
            DispatchQueue.main.async {
                guard ok else { return falha("Libere o microfone em Ajustes > Privacidade e Segurança > Microfone.") }
                self.amp.tocar(id, elos, stem, dev) { erro in
                    if let e = erro { return falha(e) }
                    self.saida = dev.uid
                    if let x = self.base, x.isPlaying { self.pause(); self.start() }
                    self.js("guitarraLigada", [true, dev.nome])
                }
            }
        }
    }

    func load(_ cover: URL, _ id: String) -> Bool {
        stop()
        let dir = cover.appendingPathComponent("song and stems/stems")
        guard let x = try? AVAudioPlayer(contentsOf: dir.appendingPathComponent("no_guitar.wav")),
              let y = try? AVAudioPlayer(contentsOf: dir.appendingPathComponent("guitar.wav")) else { return false }
        for p in [x, y] { p.enableRate = true; p.prepareToPlay() }
        padrao = x.currentDevice
        base = x; guitar = y; loaded = id
        return true
    }

    func apply(_ b: [String: Any]) {
        guard let x = base, let y = guitar else { return }
        if let v = b["guitarra"] as? Double { y.volume = Float(v) }
        if let v = b["velocidade"] as? Double { x.rate = Float(v); y.rate = Float(v) }
        if let v = b["pos"] as? Double { x.currentTime = v * x.duration; y.currentTime = x.currentTime }
    }

    func start() {
        guard let x = base, let y = guitar else { return }
        // nil não volta para a saída padrão: deixa o player mudo
        if let destino = saida ?? padrao { for p in [x, y] where p.currentDevice != destino { p.currentDevice = destino; p.prepareToPlay() } }
        y.currentTime = x.currentTime
        let t = x.deviceCurrentTime + 0.15
        guard x.play(atTime: t), y.play(atTime: t) else { stop(); return js("aviso", ["Não consegui tocar o áudio. Confira a saída de som do Mac."]) }
        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            guard let s = self, let x = s.base else { return }
            if !x.isPlaying { s.stop(); return }
            s.js("andamento", [x.currentTime, x.duration, true])
        }
    }

    func pause() {
        base?.pause(); guitar?.pause(); timer?.invalidate()
        if let x = base { js("andamento", [x.currentTime, x.duration, false]) }
    }

    func stop() {
        base?.stop(); guitar?.stop(); timer?.invalidate()
        base = nil; guitar = nil; loaded = ""
        js("andamento", [0, 0, false])
    }
}

let app = NSApplication.shared
let delegate = App()
app.setActivationPolicy(.regular)
app.delegate = delegate
app.run()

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
    var som: Tocador?
    var loaded = ""
    var timer: Timer?
    let amp = Amp()
    var saida: String?   // UID da interface enquanto a guitarra está ligada

    func applicationDidFinishLaunching(_ n: Notification) {
        let menu = NSMenu(), item = NSMenuItem(), sub = NSMenu()
        sub.addItem(withTitle: "Encerrar", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.submenu = sub
        menu.addItem(item)
        NSApp.mainMenu = menu

        let cfg = WKWebViewConfiguration()
        let knobs = String(data: try! JSONSerialization.data(withJSONObject: UserDefaults.standard.dictionary(forKey: "knobs") as? [String: [String: Double]] ?? [:]), encoding: .utf8)!
        let known = UserDefaults.standard.stringArray(forKey: "aprendidas") ?? []
        let json = String(data: try! JSONSerialization.data(withJSONObject: known), encoding: .utf8)!
        let trocas = String(data: try! JSONSerialization.data(withJSONObject: UserDefaults.standard.dictionary(forKey: "trocas") as? [String: [String: String]] ?? [:]), encoding: .utf8)!
        cfg.userContentController.addUserScript(WKUserScript(
            source: "window.APRENDIDAS = \(json); window.TROCAS = \(trocas); window.KNOBS = \(knobs); window.MUDO = \(env["KIT_SNAP"] != nil || UserDefaults.standard.bool(forKey: "mudo")); window.ENTRADA = \(UserDefaults.standard.integer(forKey: "entrada")); window.GATE = \(UserDefaults.standard.object(forKey: "gate") as? Float ?? -65); window.JA_ABRIU = \(UserDefaults.standard.bool(forKey: "abriu"));", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.userContentController.add(self, name: "app")
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1120, height: 720), configuration: cfg)
        web.navigationDelegate = self
        window = NSWindow(contentRect: web.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        amp.entrada = UserDefaults.standard.integer(forKey: "entrada")
        amp.gate = UserDefaults.standard.object(forKey: "gate") as? Float ?? amp.gate
        amp.afinador = { [weak self] hz, e1, e2, s in self?.js("ouvindo", [hz, e1, e2, s]) }
        amp.caiu = { [weak self] motivo in
            self?.saida = nil
            self?.js("guitarraLigada", [false, ""])
            self?.js("aviso", [motivo])
        }
        window.title = "Feliz Natal!"
        window.minSize = NSSize(width: 940, height: 620)
        window.contentView = web
        window.center()
        let page = Bundle.main.url(forResource: "index", withExtension: "html")!
        if env["KIT_SNAP"] != nil {   // teste automático: janela invisível por cima, senão o macOS freia a cena para 1 quadro por segundo
            if let t = env["KIT_TAM"]?.split(separator: "x").compactMap({ Double($0) }), t.count == 2 { window.setContentSize(NSSize(width: t[0], height: t[1])) }
            window.level = .floating; window.alphaValue = 0.01; window.ignoresMouseEvents = true; window.orderFrontRegardless()
        }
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
                    print("estado:", r ?? "-", "pos", self.som?.posicao ?? -1, "vel", self.som?.velocidade ?? -1, "vol", self.som?.volumeGuitarra ?? -1)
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
        case "ajustar": apply(b)
        case "guitarra":
            let elos = (b["cadeia"] as? [[String: String]] ?? []).map { e -> Elo in
                func nam(_ k: String) -> String { e[k].map { music.path + "/NAM/" + $0 } ?? "" }
                return Elo(nam: nam("nam"), ir: nam("ir"))
            }
            ligarGuitarra(id, elos, cover.appendingPathComponent("song and stems/stems/guitar.wav"))
        case "desligar":
            amp.desligar(); saida = nil; js("guitarraLigada", [false, ""])
        case "volume": amp.volume = Float(b["db"] as? Double ?? 0)
        case "entrada":
            amp.entrada = b["valor"] as? Int ?? 0
            UserDefaults.standard.set(amp.entrada, forKey: "entrada")
        case "timbres": js("chegaramTimbres", [timbres()])
        case "trocas": UserDefaults.standard.set(b["valor"] as? [String: [String: String]] ?? [:], forKey: "trocas")
        case "knobs":   // os da música aberta; "todos" guarda os de cada música
            amp.knobs = (b["valor"] as? [String: Double] ?? [:]).mapValues { Float($0) }
            if let t = b["todos"] as? [String: [String: Double]] { UserDefaults.standard.set(t, forKey: "knobs") }
        case "gate":
            amp.gate = Float(b["db"] as? Double ?? -65)
            UserDefaults.standard.set(amp.gate, forKey: "gate")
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

    /// Todos os pedais, amps e caixas de Música/NAM. As capturas da pasta "plugin TONE3000" não abrem no NeuralAmpModeler.
    func timbres() -> [String] {
        let raiz = music.appendingPathComponent("NAM")
        let todos = FileManager.default.enumerator(atPath: raiz.path)?.compactMap { $0 as? String } ?? []
        return todos.filter { ($0.hasSuffix(".nam") || $0.hasSuffix(".wav")) && !$0.contains("/plugin TONE3000/") }.sorted { $0.localizedStandardCompare($1) == .orderedAscending }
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
                    if self.som?.tocando == true { self.start() }
                    self.js("guitarraLigada", [true, dev.nome])
                }
            }
        }
    }

    func load(_ cover: URL, _ id: String) -> Bool {
        stop()
        let dir = cover.appendingPathComponent("song and stems/stems")
        guard let x = Tocador(base: dir.appendingPathComponent("no_guitar.wav"), guitarra: dir.appendingPathComponent("guitar.wav")) else { return false }
        x.mudo = env["KIT_SNAP"] != nil   // teste em silêncio
        som = x; loaded = id
        return true
    }

    func apply(_ b: [String: Any]) {
        guard let x = som else { return }
        if let v = b["guitarra"] as? Double { x.volumeGuitarra = Float(v) }
        if let v = b["velocidade"] as? Double, Float(v) != x.velocidade { x.velocidade = Float(v) }
        if let v = b["pos"] as? Double { x.posicao = v * x.duracao }
    }

    func start() {
        guard let x = som else { return }
        x.saida = saida
        guard x.tocar() else { stop(); return js("aviso", ["Não consegui tocar o áudio. Confira a saída de som do Mac."]) }
        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            guard let s = self, let x = s.som else { return }
            if x.acabou { s.stop(); return }
            x.saida = s.saida; x.acompanhar()
            if !x.tocando { s.stop(); return }
            s.js("andamento", [x.posicao, x.duracao, true])
        }
    }

    func pause() {
        som?.pausar(); timer?.invalidate()
        if let x = som { js("andamento", [x.posicao, x.duracao, false]) }
    }

    func stop() {
        som?.pausar(); timer?.invalidate()
        som = nil; loaded = ""
        js("andamento", [0, 0, false])
    }
}

let app = NSApplication.shared
let delegate = App()
app.setActivationPolicy(.regular)
app.delegate = delegate
app.run()

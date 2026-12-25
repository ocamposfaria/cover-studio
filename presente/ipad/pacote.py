"""Usado por monta.sh: página web e pacote com a carta e as músicas."""
import hashlib
import json
import struct
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
APP, SAIDA, COVERS = AQUI.parent / "app", AQUI / "saida", Path.home() / "Music/Covers"
site, modo = Path(sys.argv[1]), sys.argv[2]
js = (APP / "dados.js").read_text(encoding="utf-8")
dados = json.loads(js[js.index("{"):js.rindex("}") + 1])

# página: as músicas são só nomes; a carta vem no pacote
publico = {"para": "", "recado": "", "de": "", "musicas": dados["musicas"]}
(site / "dados.js").write_text("""const LOCAL = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } };
window.WEB = true; window.TEM_PACOTE = !!LOCAL('kit'); window.APRENDIDAS = LOCAL('aprendidas') || []; window.MUDO = !!LOCAL('mudo'); window.JA_ABRIU = !TEM_PACOTE || !!LOCAL('abriu');
const DADOS = LOCAL('kit') || """ + json.dumps(publico, ensure_ascii=False) + ";\n", encoding="utf-8")
html = (APP / "index.html").read_text(encoding="utf-8")
cabeca = """<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icone.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="Feliz Natal"><meta name="theme-color" content="#120d20"><meta name="robots" content="noindex">
"""
assert html.count("<style>") == 1 and html.count("</html>") == 1
html = html.replace("<style>", cabeca + "<style>").replace("</html>", '<script src="web.js"></script>\n</html>')
(site / "index.html").write_text(html, encoding="utf-8")
nomes = sorted(p.name for p in site.iterdir())
versao = hashlib.sha256(b"".join((site / n).read_bytes() for n in nomes)).hexdigest()[:12]
sw = (AQUI / "sw.js").read_text(encoding="utf-8")
(site / "sw.js").write_text(sw.replace("@VERSAO@", versao).replace("@ARQUIVOS@", ", ".join(f"'{n}'" for n in nomes)), encoding="utf-8")
for texto in (dados["recado"], dados["para"], dados["de"]):   # a carta nunca pode ir para a página
    assert not texto or f'"{texto}"' not in (site / "dados.js").read_text(encoding="utf-8")
if modo == "site":
    sys.exit()


def comprime(tarefa):
    origem, destino = tarefa
    if not destino.exists() or destino.stat().st_mtime < origem.stat().st_mtime:
        tmp = destino.with_suffix(".tmp.m4a")
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "160000", str(origem), str(tmp)], check=True)
        tmp.rename(destino)


faixas = []
for m in dados["musicas"]:
    for nome, wav in (("base", "no_guitar"), ("guitarra", "guitar")):
        faixas.append((f"{m['id']}/{nome}", COVERS / m["id"] / "song and stems/stems" / f"{wav}.wav", SAIDA / "audio" / f"{m['id']} - {nome}.m4a"))
with ThreadPoolExecutor(4) as t:
    list(t.map(comprime, [(o, d) for _, o, d in faixas]))
em, indice = 0, []
for nome, _, d in faixas:
    indice.append({"nome": nome, "em": em, "tam": d.stat().st_size})
    em += indice[-1]["tam"]
cab = json.dumps({"dados": dados, "faixas": indice}, ensure_ascii=False).encode()
with open(SAIDA / "Feliz Natal.kit", "wb") as f:
    f.write(struct.pack("<I", len(cab)) + cab)
    for _, _, d in faixas:
        f.write(d.read_bytes())
print(f"{len(faixas)} faixas no pacote")

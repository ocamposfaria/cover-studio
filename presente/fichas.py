#!/usr/bin/env python3
"""Dados do app de Natal: afinação, timbres e dica de cada música.

Para corrigir algo, edite aqui e rode presente/app/build.sh.
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
NAM = Path.home() / "Music/NAM"

# carta que sai do presente na abertura: fica em carta.json, fora do git ({"para", "recado", "de"})
CARTA = AQUI / "carta.json"
carta = json.loads(CARTA.read_text(encoding="utf-8")) if CARTA.is_file() else {}
PARA, RECADO, DE = carta.get("para", ""), carta.get("recado", "Feliz Natal!"), carta.get("de", "")

PADRAO = "Padrão: E A D G B E"
DROP_D = "Drop D: D A D G B E (só a corda mais grossa desce)"
MIB = "Mi bemol: Eb Ab Db Gb Bb Eb (todas meio tom abaixo)"
RE = "Ré padrão: D G C F A D (todas um tom abaixo)"
DO = "Dó padrão: C F Bb Eb G C (todas dois tons abaixo)"
DROP_C = "Drop C: C G C F A D (Ré padrão, com a corda mais grossa um tom abaixo)"
SI = "Si padrão: B E A D F# B (todas dois tons e meio abaixo)"
P, A, C = "1 - pedals (before amp)/", "2 - amps/", "3 - speaker cabs (IR)/"

Q, T, K = "Queens of the Stone Age - Like Clockwork", "Turnstile", "Kurt Cobain"
W, F, B, N = "Chelsea Wolfe", "Florence and the Machine", "David Bowie", "Nine Inch Nails"
S, M, U, FA = "Black Sabbath", "Megadeth", "Sepultura", "Fiona Apple"
D, X = "Fontaines D.C.", "Charli xcx"
DECADE = A + "Peavey Decade - Homme - "
RECTO = [(T, P + "Fulltone OCD v1.5 - LP drive 5 (base).nam"),
         (T, A + "Mesa Dual Rectifier MW - Ch3 Modern + OD808.nam"),
         (T, C + "Mesa 4x12 OS Recto - SM57.wav")]
BREAKER = [(W, A + "Fender Bassbreaker 18-30 - canal 30W Vol 4 (base) - amp only.nam"),
           (W, C + "Fender Bassbreaker 2x12 V-Type - SM57 5cm (base).wav")]
CAB_1960 = (N, C + "Marshall 1960A 4x12 G12T-75 - SM57 borda do cone (base).wav")
DELUXE = [(B, A + "Fender Deluxe Reverb 1966 - edge (base Rebel Rebel) - FULL RIG (no IR).nam")]
DOOKIE = (X, C + "Dookie IR - Welcome to Paradise.wav")

# pasta do cover: (afinação, confirmada?, [(pasta NAM, arquivo)...], dica)
MUSICAS = {
    "queens of the stone age - no one knows": (DO, True, [(Q, DECADE + "Saturation ch - Gain 5 - amp only.nam"), (Q, C + "QOTSA IR - AMPEG VT40.wav")], "Som seco e médio, quase sem reverb."),
    "queens of the stone age - go with the flow": (PADRAO, True, [(Q, DECADE + "Saturation ch - Gain 6.5 - amp only.nam"), (Q, C + "QOTSA IR - AMPEG VT40.wav")], "Algumas tabs usam Dó padrão, mas a guitarra da gravação não desce do Mi grave: em Padrão dá para tocar."),
    "queens of the stone age - my god is the sun": (PADRAO, True, [(Q, DECADE + "Normal ch - Gain 5 - amp only.nam"), (Q, DECADE + "Normal ch - Gain 8 - amp only.nam")], "O projeto já vem montado com estes timbres."),
    "turnstile - holiday": (PADRAO, True, RECTO, "Ao vivo a banda usa Ré padrão com capotraste na casa 2, que dá o mesmo som. Palhetada firme e paradas bem secas."),
    "turnstile - dreaming": (RE, False, RECTO, "Do disco Never Enough. Palhetada firme e paradas bem secas."),
    "turnstile - BLACKOUT": (RE, False, [(T, P + "Fulltone OCD v1.5 - HP drive 9 (max).nam"), (T, A + "Orange Rockerverb MK3 - Rock G6 (live rig).nam")], "Também dá para tocar em Padrão: não achei nota abaixo do Mi grave na gravação. O projeto já vem montado com estes timbres."),
    "nirvana - in bloom": (PADRAO, True, [(T, P + "Fulltone OCD v1.5 - HP drive 3.nam"), (T, A + "Orange Rockerverb MK3 - Rock G6 (live rig).nam")], "O projeto já vem montado. Os timbres são da pasta Turnstile mesmo."),
    "nirvana - lounge act": (PADRAO, True, [(K, P + "DS-1 Distortion T04 D08.nam"), (K, A + "RHYTHM - B1 - G8.0.nam"), CAB_1960], "Nos versos, desligue o pedal; no refrão, ligue."),
    "nirvana - sappy": (RE, True, [(K, P + "DS-1 Distortion T02 D08.nam")], "Muitas tabs usam Mi bemol (meio tom abaixo): se seguir uma delas, afine como ela pede. O projeto já vem montado com o pedal; o amp é o do GarageBand."),
    "chelsea wolfe - carrion flowers": (RE, True, [(W, P + "DBA Fuzz War (clone) - Sustain 5 Tone 5 (base Carrion Flowers).nam")] + BREAKER, "Boa parte do peso do disco é baixo e sintetizador. Toque junto com a faixa."),
    "chelsea wolfe - 16 psyche": (DROP_C, True, [(W, P + "EQD Acapulco Gold (clone) - 12h (base 16 Psyche).nam")] + BREAKER, "A gravação desce até o Dó grave. Se embolar, abaixe o Bass no NAM. Reverb grande no fim ajuda no clima."),
    "florence and the machine - dog days are over": (PADRAO, True, [(F, A + "Fender Hot Rod DeVille ML (Landau) - clean - FULL RIG (no IR).nam")], "Quase não tem guitarra em destaque: faça os acordes dos outros instrumentos."),
    "florence and the machine - what kind of man": (PADRAO, True, [(F, A + "Vox AC30 Top Boost - full gain SM57 (base What Kind of Man) - FULL RIG (no IR).nam")], "Captador da ponte e ataque firme no riff."),
    "david bowie - ziggy stardust": (PADRAO, True, [(B, A + "Marshall Major 200W 1968 - dimed - FULL RIG (no IR).nam")], "Volume da guitarra em 6-7 no riff, e tudo aberto nos acordes pesados."),
    "david bowie - rebel rebel": (PADRAO, True, DELUXE, "Captador da ponte. Se faltar sujeira, suba o Input do NAM."),
    "david bowie - heroes": (PADRAO, True, DELUXE, "A gravação soa um pouquinho acima do afinador. Esta é a base. Para a linha longa, ponha antes do amp o pedal Sola Sound Supa Tonebender e capriche no delay e no reverb."),
    "nine inch nails - the hand that feeds": (PADRAO, True, [(N, A + "Line 6 POD 2.0 - Modern Hi Gain FULL RIG (no IR).nam")], "Algumas tabs usam Drop D, mas não achei nota abaixo do Mi grave na gravação."),
    "nine inch nails - hurt": (DROP_D, True, [(N, A + "Marshall JMP-1 - Clean (preamp, ligar Normalize).nam"), CAB_1960], "Dá para tocar em Padrão também: na gravação quase não aparece o Ré grave. No final pesado, troque o amp por: Marshall JMP-1 - Rhythm 2 (preamp)."),
    "nine inch nails - march of the pigs": (PADRAO, True, [(N, A + "Marshall JMP-1 - Rhythm 2 (preamp).nam"), CAB_1960], "Algumas tabs usam Drop D, mas não achei nota abaixo do Mi grave na gravação. Noise Gate firme, por causa das paradas."),
    "black sabbath - paranoid": (PADRAO, True, [(S, A + "Laney TI15 Iommi - FULL RIG (no IR).nam")], "Captador da ponte. Boa para começar. O disco está um pouco acima do afinador: para tocar junto, afine cada corda uns 30 cents acima."),
    "black sabbath - iron man": (PADRAO, True, [(S, A + "Laney TI15 Iommi - (head).nam"), (S, C + "Laney LA412 - SM57 pos 1.wav")], "Se soar abafado, desligue a caixa (IR). O disco está um pouco acima do afinador: para tocar junto, afine cada corda uns 30 cents acima."),
    "black sabbath - war pigs": (PADRAO, True, [(S, P + "Massive FX Dallas - treble booster, voz Tony.nam"), (S, A + "Laney LA100BL 1969 - edge of breakup FULL RIG (no IR).nam")], "Se faltar ganho, use os timbres de Iron Man. O disco está um pouco acima do afinador: para tocar junto, afine cada corda uns 30 cents acima."),
    "megadeth - symphony of destruction": (PADRAO, True, [(M, A + "Marshall AFD100 + TS9 - Symphony of Destruction FULL RIG (no IR).nam")], "Riff lento e marcado: comece por esta."),
    "megadeth - a tout le monde": (MIB, True, [(M, A + "Marshall JVM410 + SD-1 - caixa Mustaine FULL RIG (no IR).nam")], "Lenta e quase toda em acordes. Deixe o solo para depois. Na parte limpa, abaixe o volume da guitarra. O disco está um tiquinho acima do afinador."),
    "sepultura - roots bloody roots": (SI, True, [(U, A + "Mesa Dual Rectifier - Red Modern 3 FULL RIG (no IR).nam")], "Pede cordas grossas (.062 na mais grave); com cordas comuns fica muito mole. O disco está um tiquinho abaixo do afinador."),
    "sepultura - refuse resist": (RE, True, [(U, A + "Mesa Triaxis - Lead 2 Yellow + EQ (preamp, ligar Normalize).nam"), (U, C + "Mesa Rectifier 4x12 V30.wav")], "Funciona com cordas comuns. O disco está um tiquinho acima do afinador."),
    "fiona apple - criminal": (PADRAO, True, [(FA, A + "Fender Deluxe Reverb 1966 - edge (base Criminal) - FULL RIG (no IR).nam")], "Toque leve para ficar limpo, forte para sujar."),
    "fiona apple - paper bag": (PADRAO, True, [(FA, A + "Fender Deluxe Reverb 1966 - clean (base Paper Bag) - FULL RIG (no IR).nam")], "Captador do braço e um pouco de reverb. Dá para tocar os acordes do piano."),
    "fontaines d.c. - boys in the better land": (PADRAO, True, [(D, A + "Fender Twin 68 Custom - Vintage, bright on (head, ligar Normalize).nam"), (D, C + "Fender Deluxe Reverb 1966 Jensen C12K - SM57.wav")], "Se ficar estridente, use a versão \"bright off\"."),
    "fontaines d.c. - starburster": (PADRAO, True, [(D, A + "Fender Deluxe Reverb 65 + Klon - SM57 FULL RIG (no IR).nam")], "Reverb do GarageBand depois do NAM."),
    "charli xcx - breaking up": (PADRAO, True, [(X, A + "Marshall 1959BJA - Billie Joe settings - amp only.nam"), DOOKIE], "Captador da ponte e palhetada para baixo."),
    "charli xcx - london queen": (PADRAO, True, [(X, A + "Marshall 1959BJA - High 6 - amp only.nam"), DOOKIE], "Captador da ponte e palhetada para baixo."),
    "charli xcx - rock music": (PADRAO, True, [(X, A + "Marshall 1959BJA - High 6 - amp only.nam"), DOOKIE], "Captador da ponte e palhetada para baixo."),
}

SIGLAS = {"d.c.": "D.C.", "xcx": "xcx"}
MINUSCULAS = {"a", "and", "for", "in", "of", "the", "with"}


def cadeia(timbres) -> list:
    """Timbres na ordem em que o app liga os NAM: pedal, depois um amp com caixa."""
    elos = [{"nam": f"{p}/{a}"} for p, a in timbres if a[0] == "1"]
    amps = [(p, a) for p, a in timbres if a[0] == "2"]
    pasta, amp = amps[0] if amps else (K, A + "RHYTHM - B1 - G8.0.nam")
    elos.append({"nam": f"{pasta}/{amp}"})
    caixas = [(p, a) for p, a in timbres if a[0] == "3"]
    if not caixas and "FULL RIG" not in amp:  # no GarageBand a caixa vem de outro plugin
        caixas = [{Q: (Q, C + "QOTSA IR - AMPEG VT40.wav"), T: RECTO[2]}.get(pasta, CAB_1960)]
    if caixas:
        elos[-1]["ir"] = "/".join(caixas[0])
    return elos


def montado(nome: str) -> bool:
    """O projeto do GarageBand já tem a música e os timbres, ou ainda é a cópia do modelo?"""
    dado = "Alternatives/000/ProjectData"
    modelo = (AQUI.parent / "templates/cover.band" / dado).read_bytes()
    projetos = (Path.home() / "Music/Covers" / nome / "garageband project").glob("*.band")
    return any((p / dado).read_bytes() != modelo and b"oEY1" in (p / dado).read_bytes() for p in projetos)


def cap(parte: str) -> str:
    return " ".join(SIGLAS.get(p, p if any(c.isupper() for c in p) or (i and p in MINUSCULAS)
                               else p[:1].upper() + p[1:]) for i, p in enumerate(parte.split()))


def main() -> int:
    lista = [l for l in (AQUI / "covers.txt").read_text().splitlines() if l]
    erros = [f"sem ficha: {n}" for n in lista if n not in MUSICAS]
    erros += [f"não existe: {p}/{a}" for m in MUSICAS.values() for p, a in m[2] if not (NAM / p / a).is_file()]
    if erros:
        print("\n".join(erros))
        return 1
    dados = []
    for nome, (afin, ok, timbres, dica) in MUSICAS.items():
        if nome not in lista:
            continue
        artista, musica = nome.split(" - ", 1)
        amps = [a for _, a in timbres if a[0] == "2"]
        notas = []
        if any("FULL RIG" in a for a in amps):
            notas.append("O amp já inclui a caixa: deixe o espaço IR vazio.")
        if any(a[0] == "1" for _, a in timbres) and amps:
            notas.append("Use dois NeuralAmpModeler seguidos: primeiro o pedal, depois o amp.")
        if any(a[0] == "3" for _, a in timbres):
            notas.append("A caixa vai no espaço IR do mesmo plugin do amp.")
        if any("ligar Normalize" in a for _, a in timbres):
            notas.append("Ligue o Normalize: esta captura é baixa.")
        dados.append({"id": nome, "artista": cap(artista), "musica": cap(musica),
                      "afinacao": afin, "confirmada": ok, "dica": dica, "notas": notas, "cadeia": cadeia(timbres), "montado": montado(nome),
                      "timbres": [{"tipo": a[0], "arquivo": f"{p}/{a}"} for p, a in timbres]})
    js = json.dumps({"para": PARA, "recado": RECADO, "de": DE, "musicas": dados}, ensure_ascii=False, indent=1)
    (AQUI / "app" / "dados.js").write_text(f"const DADOS = {js};\n", encoding="utf-8")
    print(f"{len(dados)} músicas em app/dados.js")
    return 0


if __name__ == "__main__":
    sys.exit(main())

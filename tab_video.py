#!/usr/bin/env -S uv run --script --quiet --python 3.11
# /// script
# requires-python = ">=3.10,<3.12"
# dependencies = [
#   "basic-pitch[onnx]>=0.4",
#   "pillow",
#   "numpy",
#   "setuptools<81",           # resampy (basic-pitch) ainda importa pkg_resources
# ]
# ///
"""
tab_video — transcreve a guitarra e monta um vídeo com a tablatura rolando embaixo.

Uso:
    ./tab_video.py <guitar.wav> <video.mp4> <pasta_saida> [--tuning E2,A2,D3,G3,B3,E4]

Gera na pasta:
    notes.json   notas com tempo, corda e casa (serve também para o futuro modo "tocar junto")
    tab.mp4      vídeo original em cima, tablatura rolando embaixo
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
W, H_VIDEO, H_TAB, FPS = 1920, 820, 260, 30
PX_PER_SEC = 220
PLAYHEAD_X = 480
MAX_FRET = 17


def note_to_midi(name: str) -> int:
    pitch, octave = name[:-1], int(name[-1])
    return NOTE_NAMES.index(pitch) + 12 * (octave + 1)


def transcribe(wav: Path) -> list[dict]:
    from basic_pitch import ICASSP_2022_MODEL_PATH
    from basic_pitch.inference import predict

    _, _, events = predict(
        str(wav), ICASSP_2022_MODEL_PATH,
        onset_threshold=0.6, frame_threshold=0.35,
        minimum_note_length=80, minimum_frequency=60, maximum_frequency=1400,
    )
    notes = [{"t": float(s), "end": float(e), "midi": int(p), "vel": float(a)}
             for s, e, p, a, _ in events]
    notes = [n for n in notes if n["vel"] > 0.3]
    return sorted(notes, key=lambda n: (n["t"], n["midi"]))


def assign_tab(notes: list[dict], tuning: list[int]) -> list[dict]:
    """Escolhe corda/casa de cada nota ficando perto da posição anterior."""
    hand = 5.0
    i = 0
    while i < len(notes):
        # notas que começam juntas (acorde) ganham cordas diferentes
        group = [notes[i]]
        while i + len(group) < len(notes) and notes[i + len(group)]["t"] - notes[i]["t"] < 0.03:
            group.append(notes[i + len(group)])
        used: set[int] = set()
        for n in group:
            options = [(s, n["midi"] - open_) for s, open_ in enumerate(tuning)
                       if 0 <= n["midi"] - open_ <= MAX_FRET and s not in used]
            if not options:
                n["string"] = None
                continue
            s, f = min(options, key=lambda o: abs((o[1] or hand) - hand) + 0.3 * o[1] / MAX_FRET)
            n["string"], n["fret"] = s, f
            n["name"] = NOTE_NAMES[n["midi"] % 12] + str(n["midi"] // 12 - 1)
            used.add(s)
            if f:
                hand = 0.6 * hand + 0.4 * f
        i += len(group)
    return [n for n in notes if n.get("string") is not None]


def power_chords(notes: list[dict], tuning: list[int], frets: set[int]) -> list[dict]:
    """Modo riff de drop tuning: cada ataque vira power chord nas 3 cordas graves.

    Só a nota mais grave de cada ataque importa; a casa sai da classe de altura
    em relação à corda solta mais grave, limitada às casas que a tablatura usa.
    """
    root = tuning[0]
    out, i = [], 0
    while i < len(notes):
        j = i
        while j < len(notes) and notes[j]["t"] - notes[i]["t"] < 0.05:
            j += 1
        group = notes[i:j]
        i = j
        low = min(group, key=lambda n: n["midi"])
        if low["midi"] > root + 11:  # sem fundamental na corda grave: era quinta/oitava
            continue
        fret = (low["midi"] - root) % 12
        if fret not in frets or (out and low["t"] - out[-1]["t"] < 0.09):
            continue
        for s in range(3):
            out.append({"t": low["t"], "end": low["end"], "midi": tuning[s] + fret,
                        "string": s, "fret": fret, "vel": low["vel"]})
    return out


def read_seq(path: Path) -> list[tuple[str, int]]:
    """Lê o .seq (linhas da corda grave, com 'xN') → [(seção, casa), …]."""
    import re
    seq, section = [], ""
    for line in path.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("["):
            section = line.strip("[]")
            continue
        m = re.search(r"\s+x(\d+)$", line)
        reps = int(m.group(1)) if m else 1
        frets = [int(f) for f in re.findall(r"10|\d", line[: m.start()] if m else line)]
        seq += [(section, f) for f in frets] * reps
    return seq


def align_seq(raw: list[dict], seq, tuning: list[int]) -> list[dict]:
    """Alinha a sequência da tab aos ataques detectados (Needleman-Wunsch).

    As casas vêm da tab; o áudio só diz *quando*. Ataques extras são ignorados,
    e notas da tab sem ataque casado ganham tempo interpolado.
    """
    root = tuning[0]
    attacks, i = [], 0  # [(t, classes de altura presentes)]
    while i < len(raw):
        j = i
        while j < len(raw) and raw[j]["t"] - raw[i]["t"] < 0.05:
            j += 1
        if not attacks or raw[i]["t"] - attacks[-1][0] > 0.07:
            attacks.append((raw[i]["t"], {(n["midi"] - root) % 12 for n in raw[i:j]}))
        i = j
    n, m = len(seq), len(attacks)
    GAP_TAB, GAP_ATK = 1.0, 0.35
    cost = np.full((n + 1, m + 1), np.inf)
    cost[0, :] = np.arange(m + 1) * GAP_ATK
    cost[:, 0] = np.arange(n + 1) * GAP_TAB
    move = np.zeros((n + 1, m + 1), dtype=np.int8)
    for a in range(1, n + 1):
        pc = seq[a - 1][1] % 12
        for b in range(1, m + 1):
            cls = attacks[b - 1][1]
            c = 0.0 if pc in cls else (0.4 if (pc + 7) % 12 in cls else 1.2)
            opts = (cost[a - 1, b - 1] + c, cost[a - 1, b] + GAP_TAB, cost[a, b - 1] + GAP_ATK)
            k = int(np.argmin(opts))
            cost[a, b], move[a, b] = opts[k], k
    times = [None] * n
    a, b = n, m
    while a > 0 and b > 0:
        k = move[a, b]
        if k == 0:
            times[a - 1] = attacks[b - 1][0]
            a, b = a - 1, b - 1
        elif k == 1:
            a -= 1
        else:
            b -= 1
    known = [k for k, t in enumerate(times) if t is not None]
    matched = len(known)
    times = np.interp(range(n), known, [times[k] for k in known]).tolist()
    print(f"{matched}/{n} notas da tab casadas com ataques ({m} ataques detectados)")
    out = []
    for (section, fret), t in zip(seq, times):
        for s in range(3):
            out.append({"t": t, "section": section, "midi": tuning[s] + fret,
                        "string": s, "fret": fret})
    return out


def render_strip(notes, duration, n_strings, font, small):
    width = int(duration * PX_PER_SEC) + W
    img = Image.new("RGB", (width, H_TAB), (18, 18, 22))
    d = ImageDraw.Draw(img)
    top, gap = 40, (H_TAB - 70) / (n_strings - 1)
    ys = [top + (n_strings - 1 - s) * gap for s in range(n_strings)]  # corda grave embaixo
    for y in ys:
        d.line([(0, y), (width, y)], fill=(90, 90, 100), width=2)
    for n in notes:
        x = PLAYHEAD_X + n["t"] * PX_PER_SEC
        y = ys[n["string"]]
        txt = str(n["fret"])
        tw = d.textlength(txt, font=font)
        d.rounded_rectangle([x - tw / 2 - 6, y - 17, x + tw / 2 + 6, y + 17], 6, fill=(18, 18, 22))
        d.text((x - tw / 2, y - 16), txt, font=font, fill=(245, 245, 245))
    return img, ys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("guitar")
    ap.add_argument("video")
    ap.add_argument("out")
    ap.add_argument("--tuning", default="E2,A2,D3,G3,B3,E4")
    ap.add_argument("--power-frets", help="ex.: 0,1,2,3,5,6,7,8,10 — só power chords nessas casas")
    ap.add_argument("--seq", help="arquivo .seq com a tab da corda grave: alinha a tab ao áudio")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    tuning = [note_to_midi(x) for x in a.tuning.split(",")]

    print("Transcrevendo a guitarra…")
    raw = transcribe(Path(a.guitar))
    if a.seq:
        notes = align_seq(raw, read_seq(Path(a.seq)), tuning)
    elif a.power_frets:
        notes = power_chords(raw, tuning, {int(f) for f in a.power_frets.split(",")})
    else:
        notes = assign_tab(raw, tuning)
    (out / "notes.json").write_text(json.dumps(
        {"tuning": a.tuning.split(","), "notes": notes}, indent=1, ensure_ascii=False))
    print(f"{len(notes)} notas → {out / 'notes.json'}")

    duration = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video]))
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 30)
        small = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 22)
    except OSError:
        font = small = ImageFont.load_default()
    strip, ys = render_strip(notes, duration, len(tuning), font, small)
    labels = [x[:-1] for x in a.tuning.split(",")]
    starts = np.array([n["t"] for n in notes])

    print("Renderizando…")
    cmd = ["ffmpeg", "-v", "error", "-y",
           "-i", a.video,
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H_TAB}", "-r", str(FPS), "-i", "-",
           "-filter_complex",
           f"[0:v]scale={W}:{H_VIDEO}:force_original_aspect_ratio=decrease,"
           f"pad={W}:{H_VIDEO}:(ow-iw)/2:(oh-ih)/2[v];[v][1:v]vstack[o]",
           "-map", "[o]", "-map", "0:a", "-c:v", "h264_videotoolbox", "-b:v", "10M",
           "-c:a", "copy", "-shortest", str(out / "tab.mp4")]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for k in range(int(duration * FPS)):
        t = k / FPS
        x0 = int(t * PX_PER_SEC)
        frame = strip.crop((x0, 0, x0 + W, H_TAB))
        d = ImageDraw.Draw(frame)
        # destaca a(s) nota(s) que acabaram de soar
        for j in np.nonzero((starts <= t) & (starts > t - 0.15))[0]:
            n = notes[j]
            y = ys[n["string"]]
            txt = str(n["fret"])
            x = PLAYHEAD_X + n["t"] * PX_PER_SEC - x0
            tw = d.textlength(txt, font=font)
            d.rounded_rectangle([x - tw / 2 - 8, y - 19, x + tw / 2 + 8, y + 19], 7, fill=(255, 196, 0))
            d.text((x - tw / 2, y - 16), txt, font=font, fill=(18, 18, 22))
        d.line([(PLAYHEAD_X, 20), (PLAYHEAD_X, H_TAB - 20)], fill=(255, 196, 0), width=3)
        d.rectangle([0, 0, 60, H_TAB], fill=(18, 18, 22))
        for lab, y in zip(labels, ys):
            d.text((20, y - 13), lab, font=small, fill=(150, 150, 160))
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    proc.wait()
    print(f"Pronto → {out / 'tab.mp4'}")


if __name__ == "__main__":
    main()

"""Onde os covers moram e como vão de um disco para o outro sem perder nada."""

from __future__ import annotations

import fcntl
import hashlib
import os
import plistlib
import subprocess
import sys
import unicodedata
from pathlib import Path

COVERS_DIR = Path.home() / "Music" / "Covers"
COVER_SUBDIRS = ("song and stems", "garageband project", "raw videos", "exported mixes", "final video")
AUDIO_SUBDIR = COVER_SUBDIRS[0]

DRIVE = Path("/Volumes/HD Externo")
ARCHIVE_DIR = DRIVE / "Covers"
CLOUD_DIR = Path.home() / "Library/CloudStorage/OneDrive-Pessoal/Música/Covers"
# o que não dá para refazer: vai também para a nuvem
ESSENTIALS = ("garageband project", "exported mixes", "final video")
# os outros stems saem de novo da música em ~2 min
KEEP_STEMS = {"guitar", "no_guitar"}

CHUNK = 8 << 20
F_NOCACHE, F_FULLFSYNC = 48, 51  # macOS


class CoverError(Exception):
    """Problema esperado: mostra a mensagem e não mexe em nada."""


def is_junk(name: str) -> bool:
    return name == ".DS_Store" or name.startswith("._")


def nfd(path: Path) -> Path:
    """Acento separado da letra, a forma em que o macOS lista os nomes no exFAT.

    Gravado na outra forma, o arquivo abre mas não apaga pelo nome listado.
    """
    return Path(unicodedata.normalize("NFD", str(path)))


def remove_tree(root: Path) -> None:
    """rmtree que dá conta do exFAT: nomes com acento e os "._" que somem sozinhos."""
    for folder, dirs, names in os.walk(root, topdown=False):
        for n in names + dirs:
            remove = os.rmdir if n in dirs else os.unlink
            for form in (n, unicodedata.normalize("NFC", n), unicodedata.normalize("NFD", n)):
                try:
                    remove(os.path.join(folder, form))
                    break
                except FileNotFoundError:
                    continue
    root.rmdir()


def list_covers(root: Path) -> list[str]:
    if not root.is_dir():
        return []
    return sorted(p.name for p in root.iterdir() if p.is_dir() and not p.name.startswith((".", "_")))


def pick(root: Path, wanted: str | None) -> str:
    """Acha o cover pelo nome ou por um pedaço dele; sem nome, pergunta."""
    names = list_covers(root)
    if not names:
        raise CoverError(f"Nenhum cover em {root}")
    if wanted is None:
        for i, n in enumerate(names, 1):
            print(f"  \033[36m{i}\033[0m  {n}")
        try:
            wanted = input("\n\033[1mNúmero ou nome:\033[0m ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            sys.exit(130)
        if wanted.isdigit() and 1 <= int(wanted) <= len(names):
            return names[int(wanted) - 1]
    key = wanted.strip().lower()
    exact = [n for n in names if n.lower() == key]
    found = exact or [n for n in names if key and key in n.lower()]
    if len(found) == 1:
        return found[0]
    if found:
        raise CoverError(f"'{wanted}' serve para mais de um: " + "; ".join(found))
    raise CoverError(f"Não achei '{wanted}' em {root}")


def check_ready() -> None:
    if not os.path.ismount(DRIVE):
        raise CoverError(f"HD não conectado ({DRIVE})")
    if subprocess.run(["pgrep", "-x", "GarageBand"], capture_output=True).returncode == 0:
        raise CoverError("Feche o GarageBand antes, para o projeto não mudar no meio da cópia.")


def list_files(root: Path) -> set[Path]:
    files = set()
    for folder, dirs, names in os.walk(root):
        here = Path(folder)
        for n in dirs + names:
            if (here / n).is_symlink():
                raise CoverError(f"Tem um atalho em {here / n}; resolva antes.")
        files |= {(here / n).relative_to(root) for n in names if not is_junk(n)}
    return files


def signature(path: Path) -> tuple[int, int]:
    st = path.stat()
    return st.st_size, st.st_mtime_ns


def copy_file(src: Path, dst: Path) -> None:
    """Copia e relê do disco de destino para conferir."""
    want = hashlib.sha256()
    with open(src, "rb") as i, open(dst, "wb") as o:
        while block := i.read(CHUNK):
            want.update(block)
            o.write(block)
        o.flush()
        fcntl.fcntl(o, F_FULLFSYNC)
    got = hashlib.sha256()
    with open(dst, "rb") as i:
        fcntl.fcntl(i, F_NOCACHE, 1)
        while block := i.read(CHUNK):
            got.update(block)
    if got.digest() != want.digest():
        raise CoverError(f"A cópia saiu diferente do original: {dst}")
    st = src.stat()
    os.utime(dst, ns=(st.st_atime_ns, st.st_mtime_ns))


def copy_cover(src: Path, dst: Path, skip: set[Path] = frozenset()) -> int:
    """Copia para uma pasta provisória e só troca pelo destino no fim. Devolve bytes."""
    dst = nfd(dst)
    before = {f: signature(src / f) for f in list_files(src)}
    incoming = dst.with_name(f".{dst.name}.incoming")
    previous = dst.with_name(f".{dst.name}.previous")
    if previous.exists():
        raise CoverError(f"Sobrou uma versão de uma troca interrompida, confira: {previous}")
    if incoming.exists():
        remove_tree(incoming)
    total = 0
    try:
        incoming.mkdir(parents=True)
        for folder, dirs, _ in os.walk(src):
            for d in dirs:
                (incoming / nfd(Path(folder).relative_to(src) / d)).mkdir(parents=True, exist_ok=True)
        for f in sorted(set(before) - skip):
            copy_file(src / f, incoming / nfd(f))
            total += before[f][0]
        if {f: signature(src / f) for f in list_files(src)} != before:
            raise CoverError("O cover mudou durante a cópia; tente de novo.")
    except BaseException:
        if incoming.exists():
            remove_tree(incoming)
        raise
    if dst.exists():
        dst.rename(previous)
    incoming.rename(dst)
    if previous.exists():
        remove_tree(previous)
    return total


def outside_audio(cover: Path) -> list[str]:
    """Áudios que algum projeto do GarageBand usa mas não guarda dentro dele."""
    missing = []
    for band in (cover / "garageband project").glob("*.band"):
        inside = {p.name for p in (band / "Media").rglob("*") if p.is_file()}
        for meta in band.glob("Alternatives/*/MetaData.plist"):
            for used in plistlib.loads(meta.read_bytes()).get("AudioFiles", []):
                if "/Apple Loops/" not in used and Path(used).name not in inside:
                    missing.append(f"{band.name}: {used}")
    return missing


def extra_stems(cover: Path) -> set[Path]:
    """Stems que podem ficar para trás; vazio se não der para refazê-los."""
    audio = cover / AUDIO_SUBDIR
    stems = audio / "stems"
    if not stems.is_dir() or outside_audio(cover):
        return set()
    files = [p for p in stems.iterdir() if p.is_file() and not is_junk(p.name)]
    song = any(p.is_file() and p.suffix.lower() in {".mp3", ".m4a", ".wav", ".flac", ".opus"}
               and not is_junk(p.name) for p in audio.iterdir())
    if not song or not KEEP_STEMS <= {p.stem for p in files}:
        return set()
    return {p.relative_to(cover) for p in files if p.stem not in KEEP_STEMS}


def confirm(question: str) -> bool:
    try:
        return input(f"{question} [s/N] ").strip().lower() in {"s", "sim", "y", "yes"}
    except (EOFError, KeyboardInterrupt):
        print()
        return False


def gb(n: int) -> str:
    return f"{n / 2**30:.2f} GB"

#!/usr/bin/env python3
"""
archive_cover — cover terminado sai do Mac e vai para o HD.

Uso:
    ./archive_cover.py                 # mostra os covers do Mac e pergunta
    ./archive_cover.py "lounge act"    # nome, ou um pedaço dele
    ./archive_cover.py "lounge act" --no-cloud

Copia para "HD Externo/Covers" conferindo cada arquivo, põe projeto, mixes e
vídeo final no OneDrive, e só então apaga do Mac. Dos stems, leva só guitar e
no_guitar; os outros saem de novo da música.
"""

from __future__ import annotations

import argparse
import shutil
import sys

import covers
from covers import CoverError, gb


def archive(wanted: str | None, cloud: bool = True, all_stems: bool = False, yes: bool = False) -> int:
    covers.check_ready()
    name = covers.pick(covers.COVERS_DIR, wanted)
    src, dst = covers.COVERS_DIR / name, covers.ARCHIVE_DIR / name
    if cloud and not covers.CLOUD_DIR.parent.is_dir():
        raise CoverError(f"OneDrive não encontrado ({covers.CLOUD_DIR.parent}); use --no-cloud.")

    skip = set() if all_stems else covers.extra_stems(src)
    if dst.exists():
        kept = {covers.nfd(f) for f in covers.list_files(src) - skip}
        lost = {covers.nfd(f) for f in covers.list_files(dst)} - kept
        print(f"⚠️  Já existe no HD: {name}")
        for f in sorted(lost)[:10]:
            print(f"     só no HD, vai sumir: {f}")
        if len(lost) > 10:
            print(f"     ... e mais {len(lost) - 10}")
        if not yes and not covers.confirm("Trocar pela versão do Mac?"):
            print("Nada mudou.")
            return 1

    before = {f: covers.signature(src / f) for f in covers.list_files(src)}
    for used in covers.outside_audio(src):
        print(f"⚠️  Áudio fora do projeto, levando todos os stems: {used}")
    print(f"📦 Copiando para o HD: {name}")
    size = covers.copy_cover(src, dst, skip)
    print(f"   {gb(size)} copiados e conferidos" + (f", {len(skip)} stems deixados para trás" if skip else ""))

    if cloud:
        print("☁️  Copiando o essencial para o OneDrive")
        for sub in covers.ESSENTIALS:
            if (src / sub).is_dir() and covers.list_files(src / sub):
                covers.copy_cover(src / sub, covers.CLOUD_DIR / name / sub)

    if {f: covers.signature(src / f) for f in covers.list_files(src)} != before:
        raise CoverError("O cover mudou durante a cópia. Está no HD, mas mantive no Mac.")
    shutil.rmtree(src)
    print(f"✅ Arquivado: {dst}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(prog="archive_cover", description="Manda um cover terminado para o HD.")
    p.add_argument("cover", nargs="?", help="nome ou pedaço do nome (vazio = pergunta)")
    p.add_argument("--no-cloud", action="store_true", help="não copia o essencial para o OneDrive")
    p.add_argument("--all-stems", action="store_true", help="leva todos os stems")
    p.add_argument("-y", "--yes", action="store_true", help="troca a versão do HD sem perguntar")
    a = p.parse_args()
    try:
        return archive(a.cover, not a.no_cloud, a.all_stems, a.yes)
    except (CoverError, OSError) as exc:
        print(f"❌ {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())

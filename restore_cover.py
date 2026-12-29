#!/usr/bin/env python3
"""
restore_cover — traz um cover do HD de volta para o Mac, para mexer nele.

Uso:
    ./restore_cover.py                 # mostra os covers do HD e pergunta
    ./restore_cover.py "lounge act"    # nome, ou um pedaço dele

A cópia do HD continua lá até você arquivar de novo com archive_cover.py.
"""

from __future__ import annotations

import argparse
import sys

import covers
from covers import CoverError, gb


def restore(wanted: str | None) -> int:
    covers.check_ready()
    name = covers.pick(covers.ARCHIVE_DIR, wanted)
    dst = covers.COVERS_DIR / name
    if dst.exists():
        raise CoverError(f"Já está no Mac: {dst}")
    print(f"📥 Trazendo para o Mac: {name}")
    size = covers.copy_cover(covers.ARCHIVE_DIR / name, dst)
    print(f"✅ Pronto ({gb(size)}): {dst}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(prog="restore_cover", description="Traz um cover do HD para o Mac.")
    p.add_argument("cover", nargs="?", help="nome ou pedaço do nome (vazio = pergunta)")
    a = p.parse_args()
    try:
        return restore(a.cover)
    except (CoverError, OSError) as exc:
        print(f"❌ {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Ícone do app: a ratinha vampira de capa e mãos para cima. Uso: icone.py saida.png"""
import struct
import sys
import zlib

N, Z, M = 32, 26, 96  # arte 32x32, cada pixel com 26, margem padrão dos ícones do macOS
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
arte = [[hexa(("#2a1b4d", "#352260", "#432d75", "#523a8a")[min(3, y // 8)]) for _ in range(N)] for y in range(N)]


def ret(cor, x, y, w=1, h=1):
    for j in range(y, y + h):
        for i in range(x, x + w):
            if 0 <= i < N and 0 <= j < N:
                arte[j][i] = hexa(cor)


def oval(cor, cx, cy, rx, ry):
    for y in range(N):
        for x in range(N):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                arte[y][x] = hexa(cor)


for x, y in ((3, 3), (28, 4), (15, 2), (2, 25), (29, 26), (24, 1), (7, 1)):
    ret("#cfc3ee", x, y)
K, V, G, S, C, P = "#120b22", "#d42f4c", "#c9b8d9", "#a792bd", "#5e4b78", "#ff9eb5"
for lado in (0, 1):
    e = lambda x, w=1: x if not lado else N - x - w
    # capa aberta, presa nas mãos erguidas, com a barra em pontas
    for i in range(11):
        base = (24, 27, 26, 24, 26, 28, 27, 26, 28, 29, 29)[i]
        topo = 14 + i // 2
        ret(K, e(3 + i), topo, 1, base - topo)
        ret(V, e(3 + i), topo + 2, 1, base - topo - 3)
    for i in range(6):                                                    # braço
        ret(C, e(4 + i, 3), 14 + i, 3, 3)
    for i in range(6):
        ret(G, e(5 + i, 2), 14 + i, 2, 2)
    oval(C, e(4) if not lado else e(4), 12.5, 2.9, 2.9)                   # mão
    oval(P, e(4), 12.5, 2.1, 2.1)
    for x, y in ((2, 9), (4, 8), (6, 9)):
        ret(P, e(x), y, 1, 2)
oval(C, 15.5, 25, 6, 5.6); oval(G, 15.5, 25, 5.2, 4.9); oval("#e6dcef", 15.5, 26, 3.2, 3.3)
for x in (11, 17):
    ret(P, x, 29, 4, 2)
for cx in (9, 22):                                                        # orelhas
    oval(C, cx, 7, 4.4, 4.4); oval(G, cx, 7, 3.6, 3.6); oval(P, cx, 7.3, 2.2, 2.2)
oval(C, 15.5, 13.5, 8.9, 7); oval(G, 15.5, 13.3, 8.2, 6.4)
for x in (10, 19):                                                        # olhos
    ret(K, x, 10, 3, 5); ret("#ffffff", x, 10, 1, 2); ret("#ffffff", x + 2, 13)
ret("#ff8fa8", 8, 15, 2, 1); ret("#ff8fa8", 22, 15, 2, 1); ret("#e8557a", 15, 14, 2, 1)
ret(K, 13, 16, 6, 1); ret("#ffffff", 13, 17, 1, 2); ret("#ffffff", 18, 17, 1, 2)
ret(V, 11, 20, 10, 1); ret("#f9c74f", 15, 20, 2, 2)

L, R = N * Z, 186
linhas = []
for y in range(1024):
    lin = bytearray(4 * 1024)
    v = y - M
    if 0 <= v < L:
        for u in range(L):
            dx, dy = max(R - u - .5, u + .5 - L + R, 0), max(R - v - .5, v + .5 - L + R, 0)
            a = 255 if not (dx and dy) else max(0, min(255, int((R - (dx * dx + dy * dy) ** .5 + .5) * 255)))
            if a:
                lin[4 * (u + M):4 * (u + M) + 4] = bytes((*arte[v // Z][u // Z], a))
    linhas.append(b"\0" + bytes(lin))
bloco = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
with open(sys.argv[1], "wb") as f:
    f.write(b"\x89PNG\r\n\x1a\n" + bloco(b"IHDR", struct.pack(">IIBBBBB", 1024, 1024, 8, 6, 0, 0, 0))
            + bloco(b"IDAT", zlib.compress(b"".join(linhas))) + bloco(b"IEND", b""))

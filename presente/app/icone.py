#!/usr/bin/env python3
"""Ícone do app: a ratinha vampira de capa e mãos para cima. Uso: icone.py saida.png"""
import struct
import sys
import zlib

N, Z, M = 36, 23, 98  # arte 36x36, cada pixel com 23, margem padrão dos ícones do macOS
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
arte = [[hexa(("#2a1b4d", "#352260", "#432d75", "#523a8a")[y // 9]) for _ in range(N)] for y in range(N)]
for x, y in ((3, 4), (32, 5), (17, 2), (27, 1), (8, 1), (18, 6)):
    arte[y][x] = hexa("#cfc3ee")


def camada(desenho, contorno=.36):
    """o mesmo que pinta() em bichos.js: desenha, contorna no tom da própria cor e põe na arte"""
    c = {}

    def r(cor, x, y, w=1, h=1):
        c.update({(i, j): hexa(cor) for i in range(x, x + w) for j in range(y, y + h)})

    def forma(cores, linhas):
        m = {(i, j) for y, x, w, *h in linhas for i in range(x, x + w) for j in range(y, y + (h[0] if h else 1))}
        for x, y in m:
            sombra = not {(x + 1, y), (x, y + 1), (x + 1, y + 1)} <= m
            r(cores[2] if sombra else cores[1] if not {(x - 1, y), (x, y - 1)} <= m else cores[0], x, y)
    desenho(r, forma)
    borda = {}
    for (x, y), (R_, G_, B_) in c.items():
        for p in ((x, y + 1), (x + 1, y), (x - 1, y), (x, y - 1)):
            if p not in c:
                borda[p] = (int(R_ * contorno + 12), int(G_ * contorno * .8 + 8), int(B_ * contorno + 24))
    for (x, y), cor in {**borda, **c}.items():
        if 0 <= x < N and 0 <= y < N:
            arte[y][x] = cor


# as mesmas cores e medidas de ratinha() em bichos.js, com o desenho 5 px para a direita e 2 para baixo
G, P, K, V = ("#c4b1d9", "#dfd3ee", "#a28dbf"), "#ff9eb5", "#1b1230", "#d42f4c"
DX, DY = 5, 2
LADOS = (lambda x, w=1: x, lambda x, w=1: N - x - w)      # no ícone inteiro
PAR = (lambda x, w=1: x + DX, lambda x, w=1: 26 - x - w + DX)   # no desenho dela


def capa(r, forma):   # aberta, presa nas mãos, preta por fora e vermelha por dentro
    fundo = (30, 29, 28, 28, 29, 31, 30, 29, 29, 30, 32, 31, 31)
    for m in LADOS:
        for x in range(1, 14):
            topo = 17 if x < 5 else 17 + (x - 4) * 2 // 3
            r("#241940", m(x), topo, 1, fundo[x - 1] - topo)
            if x > 2:
                r("#8f1c36" if x in (6, 10) else "#ef5570" if x in (3, 7) else V, m(x), topo + 1, 1, fundo[x - 1] - topo - 3)
        r("#43326e", m(1), 18, 1, 10)


def bracos(r, forma):
    for m in LADOS:
        for i in range(8):
            r(G[0], m(5 + i, 3), 17 + i, 3, 2)
        for i in range(8):
            r(G[1], m(6 + i, 2), 17 + i, 2, 1)


def maos(r, forma):
    for m in LADOS:
        forma((P, "#ffc2d1", "#d9708c"), [(14, m(2, 5), 5, 3), (17, m(3, 3), 3)])
        for x, y in ((2, 12), (4, 11), (6, 12)):
            r(P, m(x), y, 1, 14 - y); r("#ffc2d1", m(x), y)


def corpo(r, forma):
    f = lambda cores, linhas: forma(cores, [(y + DY, x + DX, *t) for y, x, *t in linhas])
    q = lambda cor, x, y, w=1, h=1: r(cor, x + DX, y + DY, w, h)
    f(G, [(21, 9, 8, 2), (23, 8, 10, 6), (29, 9, 8)])
    q("#f3ebf9", 11, 24, 4, 1); q("#f3ebf9", 10, 25, 6, 4); q("#ddcfe9", 11, 29, 4, 1)
    for m in PAR:
        r(P, m(8, 4), 30 + DY, 4, 2); r("#ffc2d1", m(8, 4), 30 + DY, 3, 1)
        r("#d9708c", m(9), 31 + DY); r("#d9708c", m(11), 31 + DY)


def cabeca(r, forma):
    f = lambda cores, linhas: forma(cores, [(y + DY, x + DX, *t) for y, x, *t in linhas])
    q = lambda cor, x, y, w=1, h=1: r(cor, x + DX, y + DY, w, h)
    for m in PAR:                                                          # orelhas
        o = lambda x, w: m(x, w) - DX
        f(G, [(2, o(4, 4), 4), (3, o(3, 6), 6), (4, o(2, 8), 8, 4), (8, o(3, 7), 7, 2)])
        q("#e97f9d", o(4, 4), 4, 4, 4); q(P, o(4, 4), 5, 4, 3); q("#ffc2d1", o(4, 2), 6, 2, 2)
    f(G, [(7, 7, 12), (8, 5, 16, 2), (10, 4, 18, 7), (17, 5, 16, 2), (19, 7, 12)])
    q(G[1], 11, 6, 2, 2); q(G[1], 14, 7, 1, 2); q(G[1], 7, 9, 4, 1)
    for x in (7, 16):                                                      # olhos
        q(K, x, 11, 3, 5); q("#ffffff", x, 11, 1, 2); q("#ffffff", x + 2, 14)
    q("#e8557a", 12, 15, 2, 1)
    q(K, 9, 16); q(K, 16, 16); q(K, 10, 17, 6, 1)                          # sorriso e presas
    for m in PAR:
        r("#ff9fb8", m(4, 3), 16 + DY, 3, 2); r("#ff86a4", m(5), 17 + DY); r("#ffffff", m(10), 18 + DY, 1, 2)
        r("#241940", m(5, 2), 19 + DY, 2, 3); r("#241940", m(4), 18 + DY, 1, 3); r(V, m(7, 2), 20 + DY, 2, 2)   # gola
    q(V, 9, 21, 8, 1); q("#f9c74f", 12, 21, 2, 3); q("#ff5d7a", 12, 22, 2, 1)
    f((V, "#ff6d86", "#8f1c36"), [(4, 14, 3), (5, 14, 3, 3), (4, 19, 3), (5, 19, 3, 3)])                      # laço
    q("#8f1c36", 17, 5, 2, 2); q("#ff6d86", 17, 5)


for parte in (capa, bracos, corpo, cabeca, maos):
    camada(parte)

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

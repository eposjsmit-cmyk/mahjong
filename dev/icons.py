"""Draws the app icons. Run with: python dev/icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path(__file__).resolve().parent.parent / 'icons'
S = 2048

def tile(size, turn, flower):
    w, h = size, int(size * 1.3)
    im = Image.new('RGBA', (w * 2, h * 2))
    d = ImageDraw.Draw(im)
    x, y, r = w // 2, h // 2, int(w * .15)
    for off, c in ((.15, '#127a51'), (.10, '#1fa672'), (.045, '#e2d2ab'), (0, '#fffaf0')):
        o = int(w * off)
        d.rounded_rectangle((x + o // 2, y + o, x + w + o // 2, y + h + o), r, fill=c)
    cx, cy = x + w / 2, y + h / 2
    if flower:
        import math
        for i in range(5):
            a = math.radians(72 * i - 90)
            px, py, q = cx + math.cos(a) * w * .2, cy + math.sin(a) * w * .2, w * .17
            d.ellipse((px - q, py - q, px + q, py + q), fill='#ee4f86')
        d.ellipse((cx - w * .11, cy - w * .11, cx + w * .11, cy + w * .11), fill='#ffd34d')
    else:
        for q, c in ((.36, '#c9202f'), (.24, '#fff6dd'), (.14, '#c9202f')):
            d.ellipse((cx - w * q, cy - w * q, cx + w * q, cy + w * q), fill=c)
    return im.rotate(turn, Image.BICUBIC)

def icon(scale):
    im = Image.new('RGBA', (S, S), '#5fc6ea')
    d = ImageDraw.Draw(im)
    d.ellipse((-S * .3, S * .62, S * .8, S * 1.7), fill='#5cbb74')
    d.ellipse((S * .3, S * .7, S * 1.5, S * 1.9), fill='#36a05c')
    d.ellipse((S * .66, S * .07, S * .9, S * .31), fill='#ffe27a')
    w = int(S * .42 * scale)
    for t, dx in ((tile(w, 13, False), -.15), (tile(w, -9, True), .14)):
        im.alpha_composite(t, (int(S * (.5 + dx * scale) - t.width / 2), int(S * (.5 - dx * .12) - t.height / 2)))
    return im.convert('RGB')

OUT.mkdir(exist_ok=True)
full = icon(1.12)
for n in (180, 192, 512):
    full.resize((n, n), Image.LANCZOS).save(OUT / f'icon-{n}.png', optimize=True)
icon(.86).resize((512, 512), Image.LANCZOS).save(OUT / 'icon-mask.png', optimize=True)

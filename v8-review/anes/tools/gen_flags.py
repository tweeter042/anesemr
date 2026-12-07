#!/usr/bin/env python3
"""Draws the 14 national flags used by the patient language picker as small inline SVGs (viewBox 30 x 20) and writes src/flags.js.
Simplified for icon size: Spain without the coat of arms, Cambodia with a three-tower outline of Angkor Wat, the Union Flag cropped to 3:2."""
import math, os

def f(x):
    s = ('%.2f' % x).rstrip('0').rstrip('.')
    return s if s != '-0' else '0'

def star(cx, cy, R, rot=-90.0, n=5, ratio=0.381966):
    pts = []
    for i in range(n * 2):
        r = R if i % 2 == 0 else R * ratio
        a = math.radians(rot + i * 180.0 / n)
        pts.append(f(cx + r * math.cos(a)) + ',' + f(cy + r * math.sin(a)))
    return ' '.join(pts)

def band_h(colors, weights):
    tot, y, out = float(sum(weights)), 0.0, ''
    for c, w in zip(colors, weights):
        h = 20.0 * w / tot
        out += '<rect y="%s" width="30" height="%s" fill="%s"/>' % (f(y), f(h + 0.02), c)
        y += h
    return out

F = {}
F['th'] = band_h(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1])
F['gb'] = ('<svg viewBox="7.5 0 45 30" width="30" height="20" preserveAspectRatio="none"><defs><clipPath id="fgb"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath></defs>'
           '<path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>'
           '<path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#fgb)" stroke="#C8102E" stroke-width="4"/>'
           '<path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></svg>')
cn = '<rect width="30" height="20" fill="#EE1C25"/><polygon fill="#FFFF00" points="%s"/>' % star(5, 5, 3)
for (x, y) in [(10, 2), (12, 4), (12, 7), (10, 9)]:
    rot = math.degrees(math.atan2(5 - y, 5 - x))
    cn += '<polygon fill="#FFFF00" points="%s"/>' % star(x, y, 1, rot)
F['cn'] = cn
F['es'] = band_h(['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1])
F['jp'] = '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>'
F['mm'] = band_h(['#FECB00', '#34B233', '#EA2839'], [1, 1, 1]) + '<polygon fill="#fff" points="%s"/>' % star(15, 10.7, 7.2)
my = '<rect width="30" height="20" fill="#fff"/>'
for i in range(0, 14, 2):
    my += '<rect y="%s" width="30" height="%s" fill="#CC0001"/>' % (f(i * 20 / 14.0), f(20 / 14.0))
my += '<rect width="15" height="%s" fill="#010066"/>' % f(8 * 20 / 14.0)
my += '<circle cx="6.1" cy="5.71" r="4.1" fill="#FFCC00"/><circle cx="7.25" cy="5.71" r="3.55" fill="#010066"/>'
my += '<polygon fill="#FFCC00" points="%s"/>' % star(10.3, 5.71, 2.7, -90, 14, 0.46)
F['my'] = my
F['la'] = band_h(['#CE1126', '#002868', '#CE1126'], [1, 2, 1]) + '<circle cx="15" cy="10" r="4" fill="#fff"/>'
kh = band_h(['#032EA1', '#E00025', '#032EA1'], [1, 2, 1])
kh += ('<g fill="#fff"><rect x="7.6" y="13.2" width="14.8" height="1.1"/><rect x="8.6" y="12.2" width="12.8" height="1.1"/>'
       '<path d="M15,6 l1.05,1.5 v0.8 h0.45 v1.2 h0.45 v2.8 h-3.9 v-2.8 h0.45 v-1.2 h0.45 v-0.8 z"/>'
       '<path d="M10.6,8 l0.85,1.25 v0.7 h0.4 v2.35 h-2.5 v-2.35 h0.4 v-0.7 z"/><path d="M19.4,8 l0.85,1.25 v0.7 h0.4 v2.35 h-2.5 v-2.35 h0.4 v-0.7 z"/>'
       '<rect x="11.8" y="10.9" width="1.3" height="1.4"/><rect x="16.9" y="10.9" width="1.3" height="1.4"/></g>')
F['kh'] = kh
F['vn'] = '<rect width="30" height="20" fill="#DA251D"/><polygon fill="#FFFF00" points="%s"/>' % star(15, 10.4, 6)
F['ru'] = band_h(['#fff', '#0039A6', '#D52B1E'], [1, 1, 1])
F['fr'] = '<rect width="10.02" height="20" fill="#0055A4"/><rect x="10" width="10.02" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/>'
ang = math.degrees(math.atan2(20, 30))
def trigram(side, rot, pattern):
    # three bars stacked along the radius; pattern lists, from the outside in, 1 = whole bar, 0 = broken bar
    cx = 15 - 9.17 if side < 0 else 15 + 9.17
    order = pattern if side < 0 else pattern[::-1]
    out = ''
    for i, whole in enumerate(order):
        x = cx + (i - 1) * 1.25 - 0.4167
        if whole:
            out += '<rect x="%s" y="7.5" width="0.83" height="5"/>' % f(x)
        else:
            out += '<rect x="%s" y="7.5" width="0.83" height="2.29"/><rect x="%s" y="10.21" width="0.83" height="2.29"/>' % (f(x), f(x))
    return '<g transform="rotate(%s 15 10)">%s</g>' % (f(rot), out)
kr = '<rect width="30" height="20" fill="#fff"/>'
kr += '<g transform="rotate(%s 15 10)"><circle cx="15" cy="10" r="5" fill="#0047A0"/><path fill="#CD2E3A" d="M10,10 A5,5 0 0 1 20,10 A2.5,2.5 0 0 0 15,10 A2.5,2.5 0 0 1 10,10 Z"/></g>' % f(ang)
kr += '<g fill="#000">' + trigram(-1, ang, [1, 1, 1]) + trigram(1, ang, [0, 0, 0]) + trigram(1, -ang, [0, 1, 0]) + trigram(-1, -ang, [1, 0, 1]) + '</g>'
F['kr'] = kr
F['id'] = '<rect width="30" height="10.02" fill="#FF0000"/><rect y="10" width="30" height="10" fill="#fff"/>'

FRAME = '<rect x=".25" y=".25" width="29.5" height="19.5" fill="none" stroke="#17262B" stroke-opacity=".45" stroke-width=".5"/>'
out = ["/* ===== v5 — national flags for the patient language picker. GENERATED by tools/gen_flags.py — edit the generator, not this file. =====",
       "   Decoration only: every use is aria-hidden and sits next to the language's own name. */",
       "const FLAG_ART = {"]
for k in ['th', 'gb', 'cn', 'es', 'jp', 'mm', 'my', 'la', 'kh', 'vn', 'ru', 'fr', 'kr', 'id']:
    out.append("  %s: '%s'," % (k, F[k].replace("'", "\\'")))
out.append("};")
out.append("const flagSVG = k => `<svg class=\"ptflag\" viewBox=\"0 0 30 20\" aria-hidden=\"true\" focusable=\"false\">${FLAG_ART[k] || ''}%s</svg>`;" % FRAME.replace('"', '\\"'))
open(os.path.join(os.path.dirname(__file__), '..', 'src', 'flags.js'), 'w', encoding='utf8').write('\n'.join(out) + '\n')
print('flags.js written,', sum(len(v) for v in F.values()), 'chars of art')

"""Genera src/icons/simbolos.js con los íconos de Lucide que usa la app (licencia ISC)."""
import json, re, sys
dir_, salida, nombres = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
out = {}
for n in nombres:
    svg = open(f'{dir_}/{n}.svg', encoding='utf-8').read()
    cuerpo = svg[svg.index('>', svg.index('<svg')) + 1: svg.rindex('</svg>')]
    elems = []
    for m in re.finditer(r'<(\w+)\s([^>]*?)/>', cuerpo):
        attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(2)))
        elems.append([m.group(1), attrs])
    out[n] = elems
js = ('// Íconos de Lucide (lucide.dev, licencia ISC, © Lucide Icons and Contributors).\n'
      '// Generado con scripts/iconos.py: solo los que usa la app. Cada uno: [etiqueta SVG, atributos].\n\n'
      f'export const SIMBOLOS = {json.dumps(out, ensure_ascii=False, separators=(',', ':'))};\n')
open(salida, 'w', encoding='utf-8').write(js)
print(len(out), 'íconos')

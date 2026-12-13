"""Genera src/data/fuentes.js desde docs/CONTENIDO.md: fuentes para "Acerca de" (sin direcciones web)."""
import json, re, sys
from urllib.parse import urlparse

doc, salida = sys.argv[1], sys.argv[2]
lineas = open(doc, encoding='utf-8').read().split('\n')

def dominio(url):
    h = urlparse(url).netloc
    return re.sub(r'^(www2?|pmc|pubmed)\.', '', h) if not h.startswith('pubmed') and not h.startswith('pmc') else h

def limpiar(l):
    l = l[2:].strip()
    l = re.sub(r'\*([^*]+)\*', r'\1', l)
    l = re.sub(r'\s*\((?:[a-z]{2}\d+[^)]*)\)', '', l)  # ids internos como (cf4, ma8)
    # ": https://..." o " — https://..." → " (dominio)"
    l = re.sub(r'\s*(?::|—)\s*(https?://\S+)', lambda m: f' ({dominio(m.group(1))})', l)
    return l.strip()

fuentes, aviso, en = [], None, False
for i, l in enumerate(lineas):
    if re.match(r'^(###\s+Fuentes|\*\*Fuentes)', l):
        en = True
        continue
    if en and (l.startswith('#') or l.startswith('---') or l.startswith('>')):
        en = False
    if en and l.startswith('- ') and 'http' in l:
        t = limpiar(l)
        if t not in fuentes:
            fuentes.append(t)
    if l.startswith('> Aviso a mostrar en "Acerca de"'):
        partes = [l.split(':', 1)[1].strip()]
        j = i + 1
        while lineas[j].startswith('>'):
            partes.append(lineas[j][1:].strip())
            j += 1
        aviso = ' '.join(partes).strip().strip('"')

assert fuentes and aviso, 'faltan fuentes o aviso'
js = ('// Generado desde docs/CONTENIDO.md. Si querés cambiar un texto, cambialo allá y regenerá este archivo.\n\n'
      '/** Fuentes para "Acerca de" (sin enlaces: la app no abre nada en internet). */\n'
      f'export const FUENTES = {json.dumps(fuentes, ensure_ascii=False, indent=2)};\n\n'
      '/** Aviso de "Acerca de". */\n'
      f'export const AVISO_MEDICO = {json.dumps(aviso, ensure_ascii=False)};\n')
open(salida, 'w', encoding='utf-8').write(js)
print(len(fuentes), 'fuentes')

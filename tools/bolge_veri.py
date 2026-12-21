"""Oyun dosyalarindaki bolge sablonlarindan (ao-bin-dumps) her bolgenin ici: tile noktalari, aktif katmanlar, yollar."""
import re, math, xml.etree.ElementTree as ET
from functools import lru_cache
AOB = '/tmp/aob'
KLAS = ('GREEN', 'RED', 'DEAD', 'NONE')
@lru_cache(None)
def sablon(ref):
    for k in KLAS:
        try: kok = ET.parse(f'{AOB}/templates/{k}/{ref}.template.xml').getroot(); break
        except (FileNotFoundError, OSError): continue
    else: return [], []
    tl, yl = [], []
    def gez(e, katman):
        for ch in e:
            t = ch.tag
            if t == 'layer': gez(ch, (ch.get('id'), ch.get('name') or '')); continue
            if t == 'criticalscenemember':
                lid = ch.get('layerId') or None
                gez(ch, (lid, '') if lid else katman); continue
            if t in ('tile', 'compoundtile'):
                p = ch.get('pos', '0 0 0').split()
                tl.append((ch.get('name', '').upper(), float(p[0]), float(p[2]), katman, t == 'compoundtile', float(ch.get('roty') or 0)))
                continue
            if t == 'roads':
                n = [tuple(map(float, q.split())) for q in ch.get('nodes', '').split(';') if q.strip()]
                l = [tuple(map(int, q.split())) for q in ch.get('links', '').split(';') if q.strip()]
                yl.append((n, l, katman)); continue
            gez(ch, katman)
    gez(kok, None)
    return tl, yl
def bolge(dosya):
    """-> (tile listesi [(ad,x,z,bilesik,roty)], yol listesi [[(x,z),(x,z)]], sinir)"""
    k = ET.parse(f'{AOB}/cluster/{dosya}').getroot()
    out, yol = [], []
    for ti in k.iter('templateinstance'):
        p = ti.get('pos', '0 0 0').split(); ox, oz = float(p[0]), float(p[2]); r = math.radians(float(ti.get('rot') or 0))
        cs, sn = math.cos(r), math.sin(r)
        akt = {a.get('id') for a in ti.iter('activelayer')}
        ok = lambda kat: kat is None or kat[0] in akt
        T = lambda x, z: (ox + x*cs + z*sn, oz - x*sn + z*cs)
        tl, yl = sablon(ti.get('ref'))
        for ad, x, z, kat, bil, ry in tl:
            if ok(kat): out.append((ad,) + T(x, z) + (bil, ry + math.degrees(r)))
        for n, l, kat in yl:
            if ok(kat):
                q = [T(*a) for a in n]
                for a, b in l:
                    if a < len(q) and b < len(q): yol.append((q[a], q[b]))
    mn = [float(v) for v in (k.get('minimapBoundsMin') or '-415 -415').split()]; mx = [float(v) for v in (k.get('minimapBoundsMax') or '415 415').split()]
    return out, yol, (mn, mx)

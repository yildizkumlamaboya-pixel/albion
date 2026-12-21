"""Oyunun loot.xml dosyasindan balik tutma tablolari: arazi + bolge kademesi -> her atista beklenen balik (adet)."""
import xml.etree.ElementTree as ET, functools
YOL = '/tmp/loot.xml'
ARAZI = {'FR': 'FRESHWATER_BASE_FOREST', 'MN': 'FRESHWATER_BASE_MOUNTAIN', 'SW': 'FRESHWATER_BASE_SWAMP', 'ST': 'FRESHWATER_BASE_STEPPE',
         'HL': 'FRESHWATER_BASE_HIGHLANDS', 'OC': 'OCEAN_BASE_ALL'}
def tablolar():
    kok = ET.parse(YOL).getroot(); L = {l.get('name'): l for l in kok.iter('Lootlist')}
    def ilgili(ad): return 'FISH' in ad or 'SEAWEED' in ad
    @functools.lru_cache(None)
    def liste(ad):
        return dugum(L[ad]) if ad in L and ilgili(ad) and 'TRASH' not in ad and 'BLACKMARKET' not in ad else {}
    def topla(a, b, f):
        for k, v in b.items(): a[k] = a.get(k, 0) + v * f
    def tek(e):
        sans = float(e.get('chance') or 1)
        if e.tag == 'Item':
            t = e.get('type', '')
            return {t: sans * float(e.get('amount') or 1)} if ilgili(t) else {}
        if e.tag == 'LootListReference':
            o = {}; topla(o, liste(e.get('name')), sans); return o
        return dugum(e)
    def dugum(e):
        o = {}
        if e.tag == 'OR':
            ch = list(e); W = sum(float(c.get('weight') or 1) for c in ch) or 1
            for c in ch: topla(o, tek(c), float(c.get('weight') or 1) / W)
        else:
            for c in e: topla(o, tek(c), 1)
        return o
    out = {}
    for kod, ek in ARAZI.items():
        out[kod] = {}
        for t in range(1, 9):
            ad = f'T{t}_FISHING_ZONE_{ek}_LOOT'
            if ad in L:
                d = dugum(L[ad]); out[kod][t] = [[k, round(v, 5)] for k, v in sorted(d.items(), key=lambda x: -x[1]) if v > 1e-5]
    return out
if __name__ == '__main__':
    import json; d = tablolar()
    for k in d: print(k, json.dumps(d[k].get(6))[:400])

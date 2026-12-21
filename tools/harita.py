#!/usr/bin/env python3
"""Albion dunya haritasini oyun verisinden uretir: app/src/main/assets/harita.js
Kullanim: python3 tools/harita.py world_europe.xml world_europe_patch.xml resourcedistpresets.json randomdungeons.json rareresourcedistribution.json
Kaynak: ao-data/ao-bin-dumps (cluster/world_europe.xml, resourcedistpresets.json)"""
import sys, json, re
import xml.etree.ElementTree as ET

dunya, yama, preset_yol, rd_yol, nadir_yol = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
cl = ET.parse(dunya).getroot().find('clusters').findall('cluster')
kapali = set(re.findall(r"cluster\[@id='([^']*)'\]\">\s*<attribute name=\"enabled\" newvalue=\"false\"", open(yama).read()))
pre = {p['@name']: p for p in json.load(open(preset_yol))['presets']['preset']}

def acik(t):
    return t and (t in ('SAFEAREA', 'STARTAREA', 'STARTINGCITY') or t.startswith('OPENPVP') or t.startswith('PLAYERCITY'))

def renk(t):
    if t.startswith('OPENPVP_YELLOW'): return 's'
    if t.startswith('OPENPVP_RED') or t == 'PLAYERCITY_BLACK_ROYAL': return 'k'
    if t.startswith('OPENPVP_BLACK') or t.startswith('PLAYERCITY_BLACK'): return 'y'
    return 'm'

BIO = {'FR': 'FR', 'SW': 'SW', 'HL': 'HL', 'MN': 'MT', 'ST': 'ST'}
KAY = {'wood': 'o', 'rock': 't', 'ore': 'c', 'hide': 'd', 'fiber': 'l'}

def kaynaklar(p):
    """preset -> {tur: {kademe: miktar}}"""
    o = {}
    for seviye in ('high', 'medium', 'low'):
        b = p.get(seviye)
        if not isinstance(b, dict): continue
        for tur, v in b.items():
            if tur not in KAY: continue
            for x in (v if isinstance(v, list) else [v]):
                t, a = int(x['@tier']), int(x['@amount'])
                o.setdefault(KAY[tur], {})
                o[KAY[tur]][t] = o[KAY[tur]].get(t, 0) + a
    return {k: sorted([[t, a] for t, a in v.items()], key=lambda z: -z[0]) for k, v in o.items()}

secili = [c for c in cl if c.get('worldmapposition') and acik(c.get('type')) and c.get('enabled') == 'true' and c.get('id') not in kapali and '_TUT_' not in c.get('file')]
idx = {c.get('id'): n for n, c in enumerate(secili)}
Z, L = [], set()
for n, c in enumerate(secili):
    f = c.get('file').split('.')[0].split('_')
    # 1209_WRL_FR_AUTO_T6_MOR_ROY  /  2347_WRL_ST_AUTO_T7_UND_OUT_Q4
    bio = BIO.get(f[2], '')
    tier = int(f[4][1:]) if re.fullmatch(r'T\d', f[4]) else 0
    mob = f[5] if len(f) > 5 and f[5] in ('KPR', 'UND', 'HER', 'MOR') else ''
    q = int(f[7][1:]) if len(f) > 7 and re.fullmatch(r'Q\d', f[7]) else 0
    kita = 'OUT' if 'OUT' in f else 'ROY'
    ad = f'T{tier}_{bio}_{kita}_WLD' + (f'_Q{q}' if kita == 'OUT' else '')
    t = c.get('type')
    res = kaynaklar(pre[ad]) if ad in pre and tier >= 2 else {}
    tahmin = 0
    if not res and t == 'STARTINGCITY':
        # baslangic koylerinin kendi kaynak tablosu yok: ayni arazinin T3 bolgesindeki kaynak turleri, T1-T2 olarak
        b3 = pre.get(f'T3_{bio}_ROY_WLD')
        if b3:
            res = {k: [[2, v[0][1]], [1, v[0][1]]] for k, v in kaynaklar(b3).items()}; tahmin = 1
    x, y = map(float, c.get('worldmapposition').split())
    sehir = 1 if t.startswith('PLAYERCITY') or t == 'STARTINGCITY' else 0
    solo = [[e.get('targetid').split('-MAIN-')[-1], 1 if e.get('staticdungeonentrance') == 'Main' else 0] for e in c.iter('exit') if e.get('targettype') == 'DungeonSolo' and e.get('staticdungeonfaction')]
    grup = sum(1 for e in c.iter('exit') if e.get('targettype') == 'DungeonGroup')
    Z.append([c.get('displayname'), round(x, 1), round(-y, 1), renk(t), tier, f[2], mob, q, solo, sehir, res, grup, kita[0], c.get('rareresourcedistribution') or 'DEFAULT', tahmin])
    for e in c.iter('exit'):
        if e.get('targettype') == 'Cluster' and '@' in e.get('targetid', ''):
            h = e.get('targetid').split('@')[1]
            if h in idx and idx[h] != n: L.add(tuple(sorted((n, idx[h]))))

# bolge sekilleri: oyundaki gibi bosluksuz parcalar (Voronoi, kenarlarda yuvarlatilmis sinir)
import math
def kes(poly, a, b, c):
    """a*x+b*y<=c yari duzlemiyle kirp"""
    o = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        fp, fq = a*p[0]+b*p[1]-c, a*q[0]+b*q[1]-c
        if fp <= 0: o.append(p)
        if fp * fq < 0:
            t = fp / (fp - fq); o.append((p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])))
    return o
R = 18.5
for z in Z:
    x, y = z[1], z[2]
    poly = [(x+R*math.cos(math.pi/9*k), y+R*math.sin(math.pi/9*k)) for k in range(18)]
    for w in Z:
        if w is z: continue
        dx, dy = w[1]-x, w[2]-y
        if dx*dx+dy*dy > 4*R*R: continue
        # z'ye w'den yakin noktalar: 2(w-z).p <= |w|^2-|z|^2
        poly = kes(poly, 2*dx, 2*dy, (w[1]**2+w[2]**2)-(x*x+y*y))
    z.insert(12, poly)
# rastgele solo icerik: kita + kademe -> [(ad, agirlik)]
rd = json.load(open(rd_yol))['randomdungeons']
LL = lambda x: x if isinstance(x, list) else [x]
SOLO = {}
for c in LL(rd['RandomExitDistribution']['Continent']):
    if c['@name'] not in ('Royal', 'Outlands'): continue
    for st in LL(c['Subtype']):
        if st['@name'] != 'SOLO': continue
        for ct in LL(st['ClusterTier']):
            ex = [[e['@name'], int(e['@weight'])] for e in LL(ct.get('RandomExit', [])) if int(e['@weight']) > 0]
            SOLO.setdefault(c['@name'][0] + ct['@tier'], []).append(ex)
# sinirlari oyundaki gibi duzensiz yap: ortak kenar iki bolgede de ayni sekilde kivrilir
import hashlib, random
def anahtar(p): return (round(p[0]*2)/2, round(p[1]*2)/2)
def kivir(p, q):
    a, b = anahtar(p), anahtar(q); ters = a > b
    if ters: p, q = q, p
    a, b = anahtar(p), anahtar(q)
    rnd = random.Random(hashlib.md5(repr((a, b)).encode()).hexdigest())
    dx, dy = q[0]-p[0], q[1]-p[1]; L = math.hypot(dx, dy) or 1
    nx, ny = -dy/L, dx/L; ara = []
    n = 3 if L > 4 else 1
    for k in range(1, n+1):
        t = k/(n+1); o = (rnd.random()-.5)*L*0.28
        ara.append((p[0]+dx*t+nx*o, p[1]+dy*t+ny*o))
    return ara[::-1] if ters else ara
for z in Z:
    poly = z[12]; yeni = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i+1) % len(poly)]
        yeni.append(p); yeni += kivir(p, q)
    z[12] = [round(v, 1) for pt in yeni for v in pt]
# efsunlu (nadir) kaynak olasiliklari: dagitim -> kademe -> [%.1, %.2, %.3]
NADIR = {}
for r in LL(json.load(open(nadir_yol))['RareResourceDistributions']['RareResourceDistribution']):
    o = {}
    for t in LL(r['Tier']):
        w = {int(x['@state']): int(x['@weight']) for x in LL(t['RareState'])}; top = sum(w.values())
        o[t.get('@value', 'd')] = [round(w.get(k, 0) / top * 100, 2) for k in (1, 2, 3)]
    NADIR[r['@name']] = o
js = 'window.HR=' + json.dumps({'z': Z, 'l': sorted(L), 's': SOLO, 'r': NADIR}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('app/src/main/assets/harita.js', 'w').write('/* oyun verisinden uretildi: tools/harita.py */\n' + js)
print(len(Z), 'bolge', len(L), 'yol', sum(1 for z in Z if z[8]), 'solo zindanli bolge', len(js), 'bayt')

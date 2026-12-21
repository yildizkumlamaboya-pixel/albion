"""harita.js uretildikten sonra calisir: her bolgenin boyali resmini (assets/bolge/N.webp), dunya birlesik resmini (assets/dunya.webp)
uretir ve bolge ici yerleri (kapi, zindan, kaynak noktalari...) resimle ayni donusumle harita.js'e yazar.
Kullanim: python3 tools/bolge_resim.py /tmp/world.xml /tmp/patch.xml /tmp/resourcedistpresets.json /tmp/rd.json /tmp/rareresourcedistribution.json"""
import sys, os, json, math, statistics, re
sys.path.insert(0, os.path.dirname(__file__))
import bolge_ciz as C
from PIL import Image, ImageDraw
KOK = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets')
src = open(os.path.join(os.path.dirname(__file__), 'harita.py')).read()
g = {}; exec(src[:src.index('idx = {')], g)
secili = g['secili']
hj = open(f'{KOK}/harita.js').read(); bas = hj[:hj.index('window.HR=')]
D = json.loads(hj[hj.index('=') + 1:].rstrip().rstrip(';'))
Z = D['z']; assert len(Z) == len(secili)
idx = {c.get('id'): n for n, c in enumerate(secili)}
os.makedirs(f'{KOK}/bolge', exist_ok=True)
MK = {'dungeon_group': 'G', 'dungeon_elite': 'E', 'Castle': 'K', 'Castle_Outpost': 'k', 'Harbor': 'H', 'Bank': 'B', 'Blackmarket_Bank': 'B',
      'Marketplace': 'M', 'Blackmarket': 'R', 'Arena': 'A', 'Expedition': 'X'}
NOD = {'WOOD': 'o', 'ROCK': 't', 'ORE': 'c', 'HIDE': 'd', 'FIBER': 'l', 'BALIK': 'f'}; SEV = {'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'FISH': 1, 'SWARM': 2, 'TREASURE': 3, 'OCEAN': 4}
import numpy as np
from PIL import ImageFilter
def yar_ekle(im, ppu):
    """oyundaki gibi denizden yukselen kiyi: karanin altina toprak yar ve denize golge"""
    a = np.asarray(im.getchannel('A'), float) / 255; h = max(2, int(round(.9 * ppu))); g = max(3, int(round(2.2 * ppu)))
    def kay(x, d): o = np.zeros_like(x); o[d:] = x[:-d]; return o
    yar = np.clip(np.maximum.reduce([kay(a, i) for i in range(1, h + 1)]) - a, 0, 1)
    gol = np.asarray(Image.fromarray((kay(a, g) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(g * .8)), float) / 255
    gol = np.clip(gol - a - yar, 0, 1) * .55
    rgb = np.asarray(im.convert('RGB'), float)
    ust = np.zeros_like(rgb); ust[...] = (88, 72, 42)
    alt = np.zeros_like(rgb); alt[...] = (8, 18, 28)
    toplam = a + yar + gol
    renk = (rgb * a[..., None] + ust * yar[..., None] + alt * gol[..., None]) / np.maximum(toplam, 1e-6)[..., None]
    out = np.dstack([renk, np.clip(toplam, 0, 1) * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')
R315 = math.radians(315)
def isin(poly, cx, cy, ux, uy):
    en = 1e9
    for i in range(0, len(poly), 2):
        x1, y1, x2, y2 = poly[i], poly[i+1], poly[(i+2) % len(poly)], poly[(i+3) % len(poly)]
        ex, ey = x2-x1, y2-y1; de = ux*ey - uy*ex
        if abs(de) < 1e-9: continue
        t = ((x1-cx)*ey - (y1-cy)*ex) / de; v = ((x1-cx)*uy - (y1-cy)*ux) / de
        if t > 0 and -1e-6 <= v <= 1+1e-6: en = min(en, t)
    return en if en < 1e8 else 8
c3, s3 = math.cos(R315), math.sin(R315)
PX = 4.0
CATI = {'Lymhurst': (62, 118, 56), 'Bridgewatch': (204, 116, 44), 'Martlock': (52, 96, 168), 'Thetford': (118, 70, 158), 'Fort Sterling': (206, 212, 224),
        'Caerleon': (150, 38, 32), "Arthur's Rest": (206, 160, 44), "Merlyn's Rest": (40, 150, 136), "Morgana's Rest": (130, 24, 40), 'Brecilien': (70, 120, 120)}   # dunya resmi: birim basina piksel
xs = [v for z in Z for v in z[12][0::2]]; ys = [v for z in Z for v in z[12][1::2]]
X0, Y0 = min(xs) - 4, min(ys) - 4; DW, DH = int((max(xs) - X0 + 4) * PX), int((max(ys) - Y0 + 4) * PX)
dunya = Image.new('RGBA', (DW, DH), (0, 0, 0, 0))
DENIZ = (44, 86, 120)
for n, (z, c) in enumerate(zip(Z, secili)):
    bio = c.get('file').split('_')[2]
    sehir = bool(z[9]); M = 1024 if sehir else 512
    cati = CATI.get(z[0].replace(' Portal', ''), (128, 70, 44) if sehir else (96, 96, 110))
    mer = C.merkez(c.get('file')) if z[0] in CATI else None
    rgba, nokta, (cx, cz, yar) = C.ciz(c.get('file'), bio if bio in C.RENK else z[5], n * 17 + 3, N=1024 if sehir else 512, sehir=cati, mer=mer, kent=sehir)
    al = rgba.getchannel('A'); kiyi = 1 if sum(1 for v in al.getdata() if v < 128) > al.size[0] * al.size[1] * .04 else 0
    R = statistics.mean(math.hypot(z[12][i] - z[1], z[12][i + 1] - z[2]) for i in range(0, len(z[12]), 2))
    Rm = max(math.hypot(z[12][i] - z[1], z[12][i + 1] - z[2]) for i in range(0, len(z[12]), 2))
    s = max(R * 1.08, Rm * 1.02) / yar
    if mer: s = max(s, R * .92 / mer[2])
    yarim = yar * math.sqrt(2) * s
    don = C.dondur(rgba, M)
    don = yar_ekle(don, M / (2 * yarim))
    don.save(f'{KOK}/bolge/{n}.webp', 'WEBP', quality=72, method=6)
    def yer(x, zz):
        dx, dz = (x - cx) * s, (zz - cz) * s
        wx, wy = dx * c3 - dz * s3, dx * s3 + dz * c3
        X, Y = z[1] + wx, z[2] - wy; r = math.hypot(wx, wy)
        if r > 1e-6:
            sinir = isin(z[12], z[1], z[2], wx / r, -wy / r) * .94
            if r > sinir: X, Y = z[1] + wx / r * sinir, z[2] - wy / r * sinir
        return [round(X, 2), round(Y, 2)]
    oz = []
    for e in c.iter('exit'):
        tt, hd, p = e.get('targettype'), e.get('targetid', ''), e.get('pos')
        if not p: continue
        q = yer(*map(float, p.split()))
        if tt == 'Cluster' and '@' in hd and hd.split('@')[1] in idx: oz.append(['g'] + q + [idx[hd.split('@')[1]]])
        elif tt == 'DungeonSolo': oz.append(['S'] + q + [1 if e.get('staticdungeonfaction') else 0])
        elif tt == 'DungeonGroup': oz.append(['G'] + q + [0])
    for m in c.iter('marker'):
        t = m.get('type', ''); k = MK.get(t) or ('P' if t.startswith('Portal_') else None)
        if k and m.get('pos') and not (k == 'G' and any(o[0] == 'G' for o in oz)): oz.append([k] + yer(*map(float, m.get('pos').split())) + [0])
    for tur, sv, x, zz in nokta: oz.append([NOD[tur]] + yer(x, zz) + [SEV[sv]])
    z[16] = oz
    z[17:] = [[round(yarim, 2), kiyi]]
    # dunya resmine: bolge seklinde kirp, altini doldur
    w = int(2 * yarim * PX); kucuk = don.resize((w, w), Image.LANCZOS)
    taban = Image.new('RGBA', (w, w), DENIZ + (255,) if kiyi else tuple(C.RENK.get(bio, C.RENK['HL'])[0]) + (255,))
    taban.alpha_composite(kucuk)
    ox, oy = int((z[1] - yarim - X0) * PX), int((z[2] - yarim - Y0) * PX)
    mask = Image.new('L', (w, w), 0)
    ImageDraw.Draw(mask).polygon([((z[12][i] - X0) * PX - ox, (z[12][i + 1] - Y0) * PX - oy) for i in range(0, len(z[12]), 2)], fill=255)
    dunya.paste(taban, (ox, oy), mask)
    if n % 40 == 0: print(n, flush=True)
    if sehir: print(z[0], round(s, 4), mer and round(mer[2]), flush=True)
dunya = yar_ekle(dunya, PX)
dunya.save(f'{KOK}/dunya.webp', 'WEBP', quality=78, method=6)
D['d'] = [round(X0, 2), round(Y0, 2), PX, DW, DH]
import balik; D['b'] = balik.tablolar()
open(f'{KOK}/harita.js', 'w').write(bas + 'window.HR=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('bitti', DW, DH)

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
NOD = {'WOOD': 'o', 'ROCK': 't', 'ORE': 'c', 'HIDE': 'd', 'FIBER': 'l'}; SEV = {'LOW': 1, 'MEDIUM': 2, 'HIGH': 3}
R315 = math.radians(315); c3, s3 = math.cos(R315), math.sin(R315)
PX = 4.0   # dunya resmi: birim basina piksel
xs = [v for z in Z for v in z[12][0::2]]; ys = [v for z in Z for v in z[12][1::2]]
X0, Y0 = min(xs) - 4, min(ys) - 4; DW, DH = int((max(xs) - X0 + 4) * PX), int((max(ys) - Y0 + 4) * PX)
dunya = Image.new('RGBA', (DW, DH), (0, 0, 0, 0))
DENIZ = (44, 86, 120)
M = 384
for n, (z, c) in enumerate(zip(Z, secili)):
    bio = c.get('file').split('_')[2]
    rgba, nokta, (cx, cz, yar) = C.ciz(c.get('file'), bio if bio in C.RENK else z[5], n * 17 + 3)
    al = rgba.getchannel('A'); kiyi = 1 if sum(1 for v in al.getdata() if v < 128) > al.size[0] * al.size[1] * .04 else 0
    R = statistics.mean(math.hypot(z[12][i] - z[1], z[12][i + 1] - z[2]) for i in range(0, len(z[12]), 2))
    Rm = max(math.hypot(z[12][i] - z[1], z[12][i + 1] - z[2]) for i in range(0, len(z[12]), 2))
    s = max(R * 1.08, Rm * 1.02) / yar
    yarim = yar * math.sqrt(2) * s
    don = C.dondur(rgba, M)
    don.save(f'{KOK}/bolge/{n}.webp', 'WEBP', quality=72, method=6)
    def yer(x, zz):
        dx, dz = (x - cx) * s, (zz - cz) * s
        wx, wy = dx * c3 - dz * s3, dx * s3 + dz * c3
        return [round(z[1] + wx, 2), round(z[2] - wy, 2)]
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
dunya.save(f'{KOK}/dunya.webp', 'WEBP', quality=78, method=6)
D['d'] = [round(X0, 2), round(Y0, 2), PX, DW, DH]
open(f'{KOK}/harita.js', 'w').write(bas + 'window.HR=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('bitti', DW, DH)

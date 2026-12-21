"""Her bolge icin, oyunun bolge sablon verisinden (zemin, nehir, plato, yol, agac yerleri) kendi boyadigimiz ust-gorunum resmi.
Oyunun cizimleri kullanilmaz; sadece yerlesim verisi kullanilir. Cikti dunya haritasi yonune (45 derece) cevrilmis RGBA."""
import re, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import bolge_veri as B
N = 384   # yerel boyama cozunurlugu
def boyut(n):
    m = re.search(r'(\d+)X(\d+)', n); return (int(m.group(1)), int(m.group(2))) if m else None
def tur(n):
    if n.startswith(('XMAS', 'EASTER', 'HALLOWEEN', 'ANNIVERSARY', 'SPAWNPOINT', 'LOCATIONMARKER', 'INVISIBLE', 'REALESTATE', 'FWARFARE_FORTRESS_POINTLIGHT')): return None
    if 'SEALEVEL' in n: return 'deniz'
    if n.startswith('FISHINGZONE_') and '_SPOT_' in n: return 'balik'
    if n.startswith('FISHINGZONE_OCEAN'): return None
    if 'FILL_ROCK' in n or 'NOCOL' in n and 'WATER' in n: return None
    if 'FISHINGZONE_FRESHWATER_BASE' in n or ('WATER' in n and 'FORD' not in n and 'VEG_WATER' not in n and 'TREE' not in n) or ('RIVER' in n and 'GROUND' not in n): return 'su'
    if 'FORD' in n: return 'sig'
    if 'NODE' in n: return 'nokta'
    if 'ROAD' in n or 'PATH' in n or 'BRIDGE' in n: return 'yol'
    if 'TREE' in n or 'PINETREES' in n: return 'agac'
    if 'PLATEAU' in n or 'CLIFF' in n or ('HILL' in n and 'BASE' in n): return 'duvar'
    if n.startswith('BLOCK_'): return 'blok'
    if any(k in n for k in ('CASTLE', 'FORT_GROUND_BUILD', 'CITYWALL', 'STOCKADE', 'TOWER', 'HOUSE', 'CITY_', 'CONSTRUCTION', 'RUIN', 'BUILD')): return 'yapi'
    if n.startswith('_') and '_SUB' in n: return 'alt'
    if n.startswith('_'): return 'ust'
    if 'GROUND' in n or 'FILL' in n: return 'zemin'
    if 'VEG' in n or 'BUSH' in n or 'GRASS' in n or 'MOSS' in n: return 'ot'
    if 'ROCK' in n or 'STONE' in n: return 'kaya'
    return None
RENK = {  # oyun dunya haritasi gibi duz renkler: zemin, alcak zemin, yuksek zemin, agac koyu, agac acik, kaya, (kullanilmaz)
    'FR': ((84, 98, 48), (70, 84, 40), (94, 108, 54), (46, 62, 30), (88, 110, 52), (96, 92, 70), (0, 0, 0)),
    'SW': ((158, 148, 72), (126, 118, 54), (168, 158, 80), (96, 90, 40), (140, 132, 62), (110, 102, 60), (0, 0, 0)),
    'HL': ((134, 136, 68), (112, 116, 56), (146, 148, 76), (70, 84, 40), (118, 132, 62), (122, 118, 96), (0, 0, 0)),
    'MN': ((188, 194, 204), (158, 164, 176), (206, 212, 220), (58, 74, 52), (86, 104, 74), (126, 132, 146), (0, 0, 0)),
    'ST': ((204, 166, 104), (180, 144, 88), (214, 178, 116), (120, 110, 56), (150, 140, 74), (164, 136, 98), (0, 0, 0)),
}
YOG = {'FR': .30, 'SW': .07, 'HL': .06, 'MN': .07, 'ST': .02}
NEHIR = np.array([30, 50, 74], float); GOL = np.array([116, 158, 190], float)
def gur(n, olc, tohum):
    r = np.random.default_rng(tohum); out = np.zeros((n, n))
    for o in olc:
        k = max(2, n // o); g = r.random((k + 1, k + 1))
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)
        out += np.asarray(im, float) / 255 / len(olc)
    return out
def bulanik(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, float) / 255
def merkez(dosya):
    """sehirlerde yapilarin (sur, ev arsasi) ortasi ve yaricapi"""
    tl = B.bolge(dosya)[0]
    p = [(x, z) for n, x, z, b, ry in tl if n == 'REALESTATE' or 'CASTLE_WALL' in n or 'CITYWALL' in n or 'CITY_WALL' in n]
    if len(p) < 10: return None
    cx = sum(a for a, b in p) / len(p); cz = sum(b for a, b in p) / len(p)
    r = sorted(math.hypot(a - cx, b - cz) for a, b in p)
    return cx, cz, r[int(len(r) * .85)]
def ciz(dosya, bio, tohum, N=N, sehir=None, mer=None, kent=None):
    if kent is None: kent = bool(sehir)
    tl, yollar, (mn, mx) = B.bolge(dosya)
    cx, cz = (mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2
    yar = max(mx[0] - mn[0], mx[1] - mn[1]) / 2 * 1.02
    if mer: yar += max(abs(mer[0] - cx), abs(mer[1] - cz)); cx, cz = mer[0], mer[1]
    res = 2 * yar / N
    P = lambda x, z: ((x - cx + yar) / res, (cz + yar - z) / res)
    mask = {k: Image.new('L', (N, N), 0) for k in ('hep', 'zemin', 'alt', 'ust', 'su', 'deniz', 'sig', 'duvar', 'yol', 'agac', 'yapi', 'ot', 'kaya')}
    dr = {k: ImageDraw.Draw(v) for k, v in mask.items()}
    nokta = []
    for n, x, z, bil, ry in tl:
        t = tur(n)
        if t is None: continue
        if t == 'blok':
            a, b = P(x, z); dr['hep'].rectangle([a - 6 / res, b - 6 / res, a + 6 / res, b + 6 / res], fill=255); continue
        if t == 'balik':
            m = re.match(r'FISHINGZONE_(FRESHWATER|OCEAN)_SPOT_(FISH|SWARM|TREASURE)', n)
            if m: nokta.append(('BALIK', 'OCEAN' if m.group(1) == 'OCEAN' else m.group(2), x, z))
            continue
        if t == 'nokta':
            m = re.match(r'(WOOD|ROCK|ORE|HIDE|FIBER)_(LOW|MEDIUM|HIGH)_NODE', n)
            if m: nokta.append((m.group(1), m.group(2), x, z))
            continue
        s = boyut(n)
        if s is None: s = {'su': (10, 10), 'deniz': (30, 30), 'sig': (10, 10), 'duvar': (8, 8), 'yol': (8, 8), 'agac': (7, 7), 'yapi': (10, 10), 'ot': (6, 6), 'kaya': (5, 5)}.get(t, (10, 10))
        w, h = s
        if int(round(ry / 90)) % 2: w, h = h, w
        a, b = P(x, z); hw, hh = w / 2 / res, h / 2 / res
        if t in ('agac', 'ot', 'kaya'): dr[t].ellipse([a - hw, b - hh, a + hw, b + hh], fill=255)
        else: dr[t].rectangle([a - hw, b - hh, a + hw, b + hh], fill=255)
    for p, q in yollar: dr['yol'].line([P(*p), P(*q)], fill=255, width=max(2, int(7 / res)))
    M = {k: np.asarray(v, float) / 255 for k, v in mask.items()}
    R = RENK.get(bio, RENK['HL'])
    kara0 = np.clip(M['zemin'] + M['alt'] + M['ust'] + M['duvar'] + M['yol'] + M['su'] + M['sig'] + M['yapi'] + M['hep'] + M['agac'] + M['ot'], 0, 1)
    ic = (bulanik(kara0, 9) > .18).astype(float)                 # bolgenin dolu alani (bosluklar doldurulur)
    deniz = (bulanik(M['deniz'] * (1 - np.clip(M['zemin'] + M['alt'] + M['ust'], 0, 1)), 2.5) > .45).astype(float)
    # oynanan alanin disi: denize yakinsa deniz, degilse kara (komsu bolgeyle birlesen arazi)
    deniz = np.clip(deniz + (1 - ic) * (bulanik(deniz, 28) > .03), 0, 1)
    kara = (bulanik(1 - deniz, 1.5) > .5).astype(float)
    su = bulanik((bulanik(np.clip(M['su'] - M['sig'] * .3, 0, 1), 4 * N / 384) > .42).astype(float), 1) * kara
    sig = np.clip(bulanik(M['sig'], 2), 0, 1) * kara
    ust, alt = bulanik(M['ust'], 6), bulanik(M['alt'], 6)
    duvar = bulanik(M['duvar'], 1.2)
    g1, g2 = gur(N, (6, 18, 60), tohum), gur(N, (40, 120), tohum + 1)
    # yukseklik: ust zemin yuksek, alt zemin alcak, nehir en alcak; duvarlar kenar
    yuk = bulanik(np.clip(.45 + ust * .45 - alt * .35 - su * .6 + duvar * .3, 0, 1), 4) + (g1 - .5) * .12
    gy, gx = np.gradient(yuk)
    golge = np.clip(1 + (-gx - gy) * 6, .75, 1.25)
    taban = np.array(R[0], float)
    img = taban[None, None, :] * np.ones((N, N, 1))
    img = img * (1 - alt[..., None] * .8) + np.array(R[1])[None, None] * (alt[..., None] * .8)
    img = img * (1 - ust[..., None] * .5) + np.array(R[2])[None, None] * (ust[..., None] * .5)
    img *= (.96 + g1 * .08)[..., None]
    img *= golge[..., None]
    # kayalik ve plato kenarlari: koyu kaya + golge
    kay = np.clip(duvar * 1.6, 0, 1)
    img = img * (1 - kay[..., None] * .35) + np.array(R[5])[None, None] * (kay[..., None] * .35)
    # ot ve calilik
    ot = bulanik(M['ot'], 2) * .25
    img = img * (1 - ot[..., None] * .4) + np.array(R[4])[None, None] * (ot[..., None] * .4)
    # su: kiyida acik, ortada koyu, kenarda kopuk
    genis = np.clip((bulanik(su, 10 * N / 384) - .66) * 4, 0, 1)
    surenk = NEHIR[None, None] * (1 - genis[..., None]) + GOL[None, None] * genis[..., None]
    img = img * (1 - su[..., None]) + surenk * su[..., None]
    kenar = np.clip(bulanik(su, 1.2) - su, 0, 1) * 1.6
    img = img * (1 - np.clip(kenar, 0, .5)[..., None]) + np.array([60, 54, 30])[None, None] * np.clip(kenar, 0, .5)[..., None]
    img = img * (1 - sig[..., None] * .5) + (NEHIR * 1.6)[None, None] * (sig[..., None] * .5)
    # yollar
    yol = bulanik(M['yol'], 1.4)
    yk = np.clip((yol - .25) * 3, 0, 1); yd = np.clip((yol - .08) * 4, 0, 1) - yk
    if not kent: yk = yd = yk * 0
    img = img * (1 - yd[..., None] * .45) + np.array([70, 52, 30])[None, None] * (yd[..., None] * .45)
    img = img * (1 - yk[..., None] * .9) + (np.array([206, 182, 128])[None, None] * (.9 + g1[..., None] * .2)) * (yk[..., None] * .9)
    # yapilar
    yap = bulanik(M['yapi'], .8)
    yk_ = .85 if kent else .25
    img = img * (1 - yap[..., None] * yk_) + (np.array([150, 136, 118])[None, None] * (.8 + g2[..., None] * .4)) * (yap[..., None] * yk_)
    img = np.clip(img, 0, 255)
    # agaclar: tepe tepe yaprak kumeleri (biyoma gore yogunluk + verideki agac yerleri)
    rng = np.random.default_rng(tohum + 7)
    uygun = kara * (1 - su) * (1 - np.clip(yol * 3, 0, 1)) * (1 - np.clip(kay * 1.5, 0, 1)) * (1 - yap)
    yog = np.clip(YOG.get(bio, .2) * (.55 + g2 * .9) * (1 - alt * .35) + bulanik(M['agac'], 3) * 1.5, 0, 1) * uygun
    pil = Image.fromarray(img.astype(np.uint8)); d = ImageDraw.Draw(pil, 'RGBA')
    adet = int(N * N / 140 * (.6 if kent else 1))
    xs, ys = rng.integers(0, N, adet), rng.integers(0, N, adet)
    sec = rng.random(adet) < yog[ys, xs]
    xs, ys = xs[sec], ys[sec]; o = np.argsort(ys); xs, ys = xs[o], ys[o]
    ak, aa = R[3], R[4]
    for x, y in zip(xs, ys):
        r = rng.uniform(2.4, 4.2) * N / 384 * (1.15 if bio == 'FR' else 1)
        t = rng.uniform(.9, 1.1); c = tuple(int(v * t) for v in ak); c2 = tuple(int(v * t) for v in aa)
        d.ellipse([x - r * .2, y + r * .6, x + r * 1.6, y + r * 1.4], fill=(20, 18, 8, 80))          # golge
        d.rectangle([x - r * .14, y, x + r * .14, y + r * 1.25], fill=(84, 60, 34, 255))             # govde
        if bio == 'MN':
            d.polygon([(x, y - r * 1.5), (x + r * .9, y + r * .5), (x - r * .9, y + r * .5)], fill=c + (255,))
            d.polygon([(x, y - r * 1.5), (x - r * .9, y + r * .5), (x - r * .1, y + r * .5)], fill=c2 + (255,))
        else:
            d.ellipse([x - r, y - r * 1.1, x + r, y + r * .5], fill=c + (255,))
            d.ellipse([x - r * .75, y - r * 1.05, x + r * .3, y - r * .1], fill=c2 + (255,))
    if bio == 'MN' and not kent:   # alcak cokgen karli tepeler
        rp = np.random.default_rng(tohum + 11); tep = np.clip(yuk - .45, 0, 1) * kara * (1 - su)
        px_, py_ = rp.integers(0, N, 600), rp.integers(0, N, 600); s_ = rp.random(600) < tep[py_, px_] * 1.6
        px_, py_ = px_[s_], py_[s_]; o_ = np.argsort(py_)
        for x, y in zip(px_[o_], py_[o_]):
            w = rp.uniform(11, 24) * N / 384; h = w * rp.uniform(.7, 1.05); tx = x + rp.uniform(-.25, .25) * w
            d.polygon([(x - w, y + h * .35), (tx, y - h), (x + w, y + h * .35)], fill=(20, 24, 34, 70))
            d.polygon([(x - w, y + h * .3), (tx, y - h), (tx + w * .1, y + h * .3)], fill=(236, 240, 246, 255))
            d.polygon([(tx, y - h), (x + w, y + h * .3), (tx + w * .1, y + h * .3)], fill=(150, 158, 174, 255))
            d.polygon([(tx, y - h), (tx - w * .35, y - h * .45), (tx + w * .3, y - h * .5)], fill=(255, 255, 255, 255))
    if sehir: sehir_ciz(pil, tl, P, res, sehir, tohum)
    a = (bulanik(kara, 1) * 255).astype(np.uint8)
    rgba = Image.merge('RGBA', (*pil.split(), Image.fromarray(a)))
    return rgba, nokta, (cx, cz, yar)
def dondur(rgba, M):
    """yerel (x saga, z yukari) -> dunya haritasi (45 derece), M x M; cikti yarim genisligi = yar*sqrt2 yerel birim"""
    n = rgba.size[0]; k = math.sqrt(2) * n / M   # cikti pikselinde yerel piksel
    c45 = math.cos(math.radians(45)); s45 = math.sin(math.radians(45))
    # cikti (c,r) -> u=(c-M/2)k, v=(r-M/2)k [yerel piksel, asagi]; dunya wx=u, wy=-v; yerel x=c45*wx - s45*wy, z=s45*wx + c45*wy
    # kaynak kolon = n/2 + x, satir = n/2 - z
    a = c45 * k; b = s45 * k; c0 = n / 2 - (a + b) * M / 2
    d_ = -s45 * k; e = c45 * k; f0 = n / 2 - (d_ + e) * M / 2
    # kolon = n/2 + c45*u + s45*v ; satir = n/2 - (s45*u - c45*v)
    return rgba.transform((M, M), Image.AFFINE, (c45 * k, s45 * k, n / 2 - (c45 + s45) * k * M / 2, -s45 * k, c45 * k, n / 2 - (-s45 + c45) * k * M / 2), Image.BICUBIC)

# ---- sehirler: oyunun sehir yerlesiminden (sur, kule, ev arsasi, sokak) kendi cizimimiz ----
def _dortgen(P, x, z, L, W, ry):
    a = math.radians(ry); ux, uz = math.cos(a), -math.sin(a); vx, vz = -uz, ux
    return [P(x + ux * L / 2 * i + vx * W / 2 * j, z + uz * L / 2 * i + vz * W / 2 * j) for i, j in ((1, 1), (1, -1), (-1, -1), (-1, 1))]
def _ton(c, f): return tuple(max(0, min(255, int(v * f))) for v in c)
def sehir_ciz(pil, tl, P, res, cati, tohum):
    rng = np.random.default_rng(tohum)
    d = ImageDraw.Draw(pil, 'RGBA'); px = 1 / res
    sok = lambda n: any(k in n for k in ('ROAD_CITY', 'STREET', 'BOARDWALK', 'CASTLE_GROUND', 'BUILD_GROUND', 'BUILD_PATCH', 'WALKWAY', 'CENTER_CITY'))
    duv = lambda n: any(k in n for k in ('CASTLE_WALL', 'CITYWALL', 'CITY_WALL')) and 'RAILING' not in n
    kor = lambda n: 'RAILING' in n and 'STAIRS' not in n and 'PILLAR' not in n
    kule = lambda n: 'TOWER' in n or ('CASTLE_CORNER_ROUNDED' in n and 'RAILING' not in n and 'EXTENSION' not in n)
    # 1) tas doseli sokaklar
    for n, x, z, b, ry in tl:
        if sok(n):
            q = _dortgen(P, x, z, 10.6, 10.6, ry); t = rng.uniform(.92, 1.06)
            d.polygon(q, fill=_ton((178, 168, 148), t) + (235,))
    # 2) golgeler (evler ve surler), sonra yapilar
    evler = [(x, z, ry) for n, x, z, b, ry in tl if n == 'REALESTATE']
    for x, z, ry in evler:
        d.polygon([(a + 2.6 * px, b + 3.4 * px) for a, b in _dortgen(P, x, z, 15, 13, ry)], fill=(20, 14, 8, 90))
    for n, x, z, b, ry in tl:
        if duv(n): d.polygon([(a + 1.6 * px, b + 2.2 * px) for a, b in _dortgen(P, x, z, 10.8, 3.4, ry)], fill=(20, 14, 8, 80))
    for x, z, ry in evler:
        t = rng.uniform(.85, 1.12); c = _ton(cati, t)
        a = math.radians(ry); ux, uz = math.cos(a), -math.sin(a); vx, vz = -uz, ux
        L, W = 15, 13
        h1 = [P(x + ux * L / 2 * i + vx * W / 2 * j, z + uz * L / 2 * i + vz * W / 2 * j) for i, j in ((1, 0), (1, 1), (-1, 1), (-1, 0))]
        h2 = [P(x + ux * L / 2 * i + vx * W / 2 * j, z + uz * L / 2 * i + vz * W / 2 * j) for i, j in ((1, 0), (1, -1), (-1, -1), (-1, 0))]
        d.polygon(h1, fill=_ton(c, 1.18) + (255,)); d.polygon(h2, fill=_ton(c, .78) + (255,))
        d.line([h1[0], h1[3]], fill=_ton(c, .55) + (255,), width=max(1, int(1.1 * px)))
        d.polygon(_dortgen(P, x, z, L, W, ry), outline=(40, 26, 16, 220))
        if rng.random() < .5:  # baca
            cx_, cz_ = x + ux * L * .25 + vx * W * .22, z + uz * L * .25 + vz * W * .22; q = P(cx_, cz_)
            d.rectangle([q[0] - 1.3 * px, q[1] - 1.3 * px, q[0] + 1.3 * px, q[1] + 1.3 * px], fill=(92, 84, 76, 255))
    # 3) surlar: acik tas, koyu kenar, mazgallar
    for n, x, z, b, ry in tl:
        if duv(n):
            q = _dortgen(P, x, z, 10.8, 3.4, ry); t = rng.uniform(.94, 1.04)
            d.polygon(q, fill=_ton((214, 206, 188), t) + (255,), outline=(86, 76, 64, 255))
            a = math.radians(ry); ux, uz = math.cos(a), -math.sin(a)
            for k in (-4, -1.3, 1.3, 4):
                m = P(x + ux * k, z + uz * k); r = .75 * px
                d.rectangle([m[0] - r, m[1] - r, m[0] + r, m[1] + r], fill=(110, 100, 86, 255))
    for n, x, z, b, ry in tl:
        if kor(n): d.polygon(_dortgen(P, x, z, 10.4, 1.3, ry), fill=(150, 140, 124, 230))
    # 4) kuleler: tas govde + sehir renginde konik cati
    for n, x, z, b, ry in tl:
        if kule(n):
            q = P(x, z); r = (5.2 if 'TOWER' in n else 3.6) * px
            d.ellipse([q[0] - r + 1.5 * px, q[1] - r + 2 * px, q[0] + r + 1.5 * px, q[1] + r + 2 * px], fill=(20, 14, 8, 90))
            d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=(196, 188, 170, 255), outline=(80, 70, 58, 255))
            if 'TOWER' in n:
                rr = r * .78
                for i in range(6, 0, -1):
                    f = i / 6; d.ellipse([q[0] - rr * f - .3 * px, q[1] - rr * f - .3 * px, q[0] + rr * f - .3 * px, q[1] + rr * f - .3 * px], fill=_ton(cati, .7 + .55 * (1 - f)) + (255,))
    # 5) sancaklar ve fenerler
    for n, x, z, b, ry in tl:
        q = P(x, z)
        if 'BANNER' in n:
            d.rectangle([q[0] - 1.2 * px, q[1] - 2.6 * px, q[0] + 1.2 * px, q[1] + 2.6 * px], fill=_ton(cati, 1.1) + (255,), outline=(40, 26, 16, 255))
        elif 'LANTERN' in n or 'TORCH' in n or 'CITY_LIGHT' in n:
            d.ellipse([q[0] - 1.6 * px, q[1] - 1.6 * px, q[0] + 1.6 * px, q[1] + 1.6 * px], fill=(255, 214, 120, 90))
            d.ellipse([q[0] - .6 * px, q[1] - .6 * px, q[0] + .6 * px, q[1] + .6 * px], fill=(255, 236, 170, 255))

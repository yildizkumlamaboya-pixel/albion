"""Esya aciklamalari ve yetenekler -> bilgi.js
Kullanim: python3 yetenek.py <ao-bin-dumps klasoru> <cikti bilgi.js>"""
import json, re, sys, collections
src = sys.argv[1]
J = lambda f: json.load(open(f'{src}/{f}', encoding='utf-8'))
al = lambda v: [] if v is None else v if isinstance(v, list) else [v]
L, E = {}, {}
for t in J('localization.json')['tmx']['body']['tu']:
    for x in al(t.get('tuv')):
        if x.get('@xml:lang') == 'TR-TR': L[t['@tuid']] = x.get('seg') or ''
        if x.get('@xml:lang') == 'EN-US': E[t['@tuid']] = x.get('seg') or ''
R = J('spells.json')['spells']
S = {x['@uniquename']: (k == 'passivespell', x) for k in ('passivespell', 'activespell', 'togglespell') for x in R[k]}
D = J('items.json')['items']
I = {i['@uniquename']: i for k in D if isinstance(D[k], list) for i in D[k] if isinstance(i, dict) and '@uniquename' in i}
TAKMA = {'channeling': 'channelingspell'}
GIZLI = object(); kotu = collections.Counter()
fl = lambda v: float(v)
def num(v):
    v = round(float(v), 2); s = f'{v:g}'; return s.replace('.', ',')
def ic(o, ad):                       # ic ice gecen ilk eleman (circle gibi)
    for k, v in o.items():
        if k.lower() == ad and not isinstance(v, str): return v
        for q in al(v):
            if isinstance(q, dict):
                r = ic(q, ad)
                if r is not None: return r
def yol(n, p):
    o = S.get(n); o = o and o[1]; ust = None; el = ''
    for k in p.split('.'):
        m = re.match(r'^(\w+)(?:\[([^\]]*)\])?$', k)
        if not m or not isinstance(o, dict): return None, ust, el, k
        a, i = m[1].lower(), m[2]; kk = {q.lower(): q for q in o}; ust = o
        if i is None and '@' + a in kk: return o[kk['@' + a]], ust, el, a
        if a == 'totalchange' and '@change' in o:
            return str(fl(o['@change']) * fl(o.get('@count') or 1)), ust, el, a
        if a == 'totalduration' or (a == 'time' and el in ('attributechangeovertime', 'pulsingspell')):
            try: return str(fl(o.get('@effectcount') or o.get('@count')) * fl(o.get('@effectinterval') or o.get('@interval'))), ust, el, 'time'
            except (TypeError, ValueError): return None, ust, el, a
        if a in ('radius_start', 'radius_max', 'radius_end'): return o.get('@' + a) or o.get('@radius'), ust, el, 'radius'
        if a not in kk and a in TAKMA: a = TAKMA[a]
        q = o.get(kk[a]) if a in kk else ic(o, a)
        if q is None: return None, ust, el, a
        q = al(q); j = int(i) if i and i.isdigit() else 0; el = a
        if j >= len(q): return None, ust, el, a
        o = q[j]
    return None, ust, el, ''
SANIYE = {'time', 'interval', 'duration', 'timewindow', 'hitdelay', 'initialinterval', 'effectinterval', 'recastdelay', 'standtime', 'castingtime'}
METRE = {'distance', 'maxdistance', 'castrange', 'expireafterdistance', 'radius', 'effectarearadius', 'auraradius', 'removeradius', 'aggroradius'}
def deger(n, tag):
    t = tag.strip('$'); sp = n
    if tag.startswith('$$'):
        if '.' not in t: kotu[tag] += 1; return GIZLI
        sp, t = t.split('.', 1)
    v, u, el, f = yol(sp, t)
    if 'change' in t.split('.')[-1].lower() or 'valueoverride' in t or f in ('damageabsorbed', 'totalchange'):
        try: x = fl(v)
        except (TypeError, ValueError): return GIZLI
        return '%' + num(abs(x) * 100) if abs(x) <= 1 and f != 'damageabsorbed' and x else GIZLI   # duz hasar/sifa esya gucune bagli
    if v is None: kotu[tag[:80]] += 1; return GIZLI
    try: x = fl(v)
    except ValueError: kotu[tag[:80]] += 1; return GIZLI
    if f in SANIYE: return num(x / 60) + ' dk' if x >= 120 else num(x) + ' sn'
    if f in METRE: return num(x) + ' m'
    if f in ('value', 'percentage', 'amountpercent', 'attributestealfactor', 'restoration', 'amount'):
        if el in ('changeaggro', 'dummy', 'dummypassive'): return num(abs(x))
        if el in ('buff', 'buffovertime', 'resourcegatheringbuff', 'resourcegatheringbuffovertime', 'weightbonus') or abs(x) <= 1: return '%' + num(abs(x) * 100)
    return num(abs(x))
def temiz(a):
    sat = []; tablo = any('\x00' in l and '|' in l for l in a.replace('\\n', '\n').split('\n'))
    for l in a.replace('\\n', '\n').split('\n'):
        if tablo and '|' in l or '\x00' in l and l.startswith('[#]'): continue
        l = re.sub(r'\x00(\[/\w+\])?\s*(yarıçaplı|genişliğinde|uzunluğunda)(\[/\w+\])?( bir)?', lambda m: (m[1] or '') + (m[3] or ''), l)
        l = re.sub(r'\$[\w\[\].]+', '', l)
        l = re.sub(r'\x00\s*(kadar(ını|lık)?|miktarında|değerinde)?', '', l)
        l = l.replace('[#]', '•')
        for _ in range(3): l = re.sub(r'\[(\w+)\]\s*\[/\1\]', '', l)
        l = re.sub(r'\[(\w+)\]\s+', r' [\1]', l); l = re.sub(r'\s+\[/', '[/', l)
        l = re.sub(r'\(\s*\)', '', l); l = re.sub(r' +([.,;:)])', r'\1', l); l = re.sub(r'[ \t]{2,}', ' ', l).strip()
        l = re.sub(r'^((?:\[\w+\])?)([a-zçğıöşü])', lambda m: m[1] + {'i': 'İ', 'ı': 'I'}.get(m[2], m[2].upper()), l)
        sat.append(l)
    return re.sub(r'\n{3,}', '\n\n', '\n'.join(sat)).strip()
def coz(n):
    p, x = S[n]; a = L.get(x.get('@descriptionlocatag') or f'@SPELLS_{n}_DESC') or ''
    refs = [r['@tag'] for r in al(((x.get('locareferences') or {}).get('description') or {}).get('locareference'))]
    g = lambda t: (lambda r: '\x00' if r is GIZLI else r)(deger(n, t))
    a = re.sub(r'\{(\d+)\}', lambda m: g(refs[int(m[1])]) if int(m[1]) < len(refs) else '\x00', a)
    a = re.sub(r'\$\$?[^$\s]+\$', lambda m: g(m[0]), a)
    return temiz(a)
ad = lambda n, d: d.get(S[n][1].get('@namelocatag') or f'@SPELLS_{n}') or ''
def lst(u):
    c = I[u].get('craftingspelllist') or {}
    return lst(c['@reference']) if '@reference' in c else al(c.get('craftspell'))
SP, sid = [], {}
def ekle(n):
    if n in sid: return sid[n]
    p, x = S[n]; f = lambda k: fl(x.get(k) or 0)
    sid[n] = len(SP); ch = x.get('channelingspell') or {}
    SP.append([ad(n, L) or ad(n, E), coz(n), 1 if p else 0, round(f('@energyusage'), 1), round(f('@recastdelay'), 1), round(f('@castrange'), 1), x.get('@uisprite') or '', round(f('@castingtime'), 1), n])
    return sid[n]
# --- oneriler: silah hatti -> (zindan Q,W,pasif), (PvP/grup Q,W,pasif) ; Ingilizce adlarla
ON = {
 'bow': (('Multishot','Explosive Arrows','Energetic'),('Multishot','Ray of Light','Slow Poison')),
 'crossbow': (('Explosive Bolt','Caltrops','Well-Prepared'),('Auto Fire','Knockback Shot','Furious')),
 'cursestaff': (('Cursed Tar','Desecrate','Energetic'),('Vile Curse','Armor Piercer','Furious')),
 'firestaff': (('Burning Field','Wall of Flames','Furious'),('Fire Bolt','Flame Blast','Burn')),
 'froststaff': (('Ice Shard','Frost Bomb','Furious'),('Frostbite','Frost Nova','Frost')),
 'arcanestaff': (('Magic Shock','Empowering Beam','Energetic'),('Arcane Protection','Motivating Cleanse','Energetic')),
 'holystaff': (('Generous Heal','Holy Blessing','Energetic'),('Holy Flash','Holy Orb','Energetic')),
 'naturestaff': (('Thorn Growth','Brambleseed','Calmness'),('Rejuvenation','Cleanse Heal','Energetic')),
 'dagger': (('Sunder Armor','Chain Slash','Life Leech'),('Sunder Armor','Dash','Deep Cuts')),
 'spear': (('Lunging Strike','Forest of Spears','Life Leech'),('Spirit Spear','Inner Focus','Auto-Attack Speed')),
 'axe': (('Rending Spin','Raging Blades','Life Leech'),('Rending Rage','Adrenaline Boost','Life Leech')),
 'sword': (('Heroic Strike','Blade Cyclone','Heroic Fighting'),('Heroic Strike','Hamstring','Heroic Fighting')),
 'quarterstaff': (('Whirling Strikes','Forceful Swing','Life Leech'),('Cartwheel','Stun Run','Stunning Strike')),
 'hammer': (('Threatening Strike','Power Geyser','Life Leech'),('Powerful Swing','Slowing Charge','Energetic')),
 'mace': (('Threatening Smash','Air Compressor','Energetic'),('Defensive Slam','Guard Rune','Energetic')),
 'knuckles': (('Shockwave','Devastating Combo','Rage'),('Dragon Leap','Triple Kick','Fatal Fury')),
 'shapeshifterstaff': (('Pulse Shock','Distortion','Innate Power'),('Unstable Projectile','Tether Shift','Altered Beast'))}
PAS = {'cloth': 'Aggression', 'leather': 'Balanced Mind', 'plate': 'Toughness'}
MENU, mid = [], {}; IT = {}; ACK, aid = [''], {'': 0}; hata = []
F = {x['UniqueName']: x for x in J('formatted/items.json')}
def ack(u):
    d = (((F.get(u) or {}).get('LocalizedDescriptions')) or {}).get('TR-TR') or ''
    i = I.get(u) or {}
    d = re.sub(r'\{(\d)\}', lambda m: L.get(i.get('@descvariable' + m[1]) or '') or '', d)
    d = temiz(d)
    if d == 'Ekipman Eşyası' or '{' in d or '$' in d: d = ''
    if d not in aid: aid[d] = len(ACK); ACK.append(d)
    return aid[d]
for u, i in I.items():
    m = re.match(r'^T(\d)_(.+)$', u); fam = m[2] if m else u
    if u not in F and u + '@1' not in F: continue
    if fam in IT and int(m[1]) not in (4,) : continue
    sh, sb = i.get('@shopcategory'), i.get('@shopsubcategory1') or ''
    if sh in ('vanity', None) or i.get('@showinmarketplace') == 'false': continue
    menu = None; ls = lst(u) if sh in ('weapons', 'head', 'armors', 'shoes', 'capes', 'bags', 'gathering', 'offhands') else []
    if ls:
        g = collections.OrderedDict()
        for c in ls:
            n = c['@uniquename']
            if n not in S or not ad(n, L): continue
            s = c.get('@slots'); key = ('P' + (s or '') if S[n][0] else (s or 'A'))
            g.setdefault(key, []).append(n)
        rec = [[], []]
        if sb in ON:
            for z in (0, 1):
                q, w, p = ON[sb][z]
                for key, isim in (('1', q), ('2', w), ('P', p)):
                    b = [n for n in g.get(key, []) if ad(n, E) == isim]
                    if b: rec[z].append(b[0])
                    elif g.get(key) and m and int(m[1]) >= 4: hata.append((u, key, isim, [ad(n, E) for n in g.get(key, [])]))
                rec[z] += g.get('3', [])[:1]
        else:
            tur = next((t for t in PAS if t in sb), None); sec = []
            if g.get('A'): sec.append(g['A'][-1])                     # parcaya ozgu yetenek en sonda
            for key in g:
                if key.startswith('P'):
                    b = [n for n in g[key] if ad(n, E) == PAS.get(tur)]; sec.append(b[0] if b else g[key][-1 if 'GATHERER' in u else 0])
            rec = [sec, sec]
        t = [[k, [ekle(n) for n in v]] for k, v in g.items()]
        menu = [t, [ekle(n) for n in rec[0]], [ekle(n) for n in rec[1]]]
        k = json.dumps(menu)
        if k not in mid: mid[k] = len(MENU); MENU.append(menu)
        menu = mid[k]
    etki = None
    if i.get('@consumespell') in S: etki = ekle(i['@consumespell'])
    ip = int(i['@itempower']) - (int(i['@tier']) - 4) * 100 if i.get('@itempower') and i.get('@tier') else 0
    uu = u if u in F else u + '@1'
    IT[fam] = [ack(uu), -1 if menu is None else menu, ip, -1 if etki is None else etki]
# tuketilebilirlerin kademe/efsun etkileri ayri
ET = {}
for u, i in I.items():
    if i.get('@shopcategory') != 'consumables' or i.get('@consumespell') not in S: continue
    ET[u] = ekle(i['@consumespell'])
    for e in al((i.get('enchantments') or {}).get('enchantment')):
        if e.get('@consumespell') in S: ET[f"{u}@{e['@enchantmentlevel']}"] = ekle(e['@consumespell'])
if __name__ == '__main__':
    if hata: print('ONERI HATASI', hata[:8]); sys.exit(1)
    out = 'window.BL=JSON.parse(' + json.dumps(json.dumps(dict(sp=SP, menu=MENU, it=IT, ack=ACK, et=ET), ensure_ascii=False, separators=(',', ':')), ensure_ascii=False) + ');'
    assert '\x00' not in out
    open(sys.argv[2], 'w', encoding='utf-8').write(out)
    print(len(SP), 'yetenek', len(MENU), 'menu', len(IT), 'aile', len(ACK), 'aciklama', len(out)//1024, 'KB'); print('cozulemeyen', sum(kotu.values()), kotu.most_common(12))
    for n in ('HEROICSTRIKE2','SWORD_SPIN','MIGHTYBLOW','PASSIVE_BLEEDCHANCE','CALTROPS','BOLTSHOT','PASSIVE_CAPE_THETFORD','FOOD_BUFF_DMG_P5','POTION_HEAL_P5','GENEROUSHEAL','CURSEDOT','AXETHROW','INFERNO_SHIELD','PASSIVE_CAPE_UNDEAD','FROSTNOVA'):
        if n in sid: print('##', SP[sid[n]])
    for x in ('MAIN_SWORD','HEAD_CLOTH_SET3','MEAL_STEW','WOOD','ARTEFACT_2H_DUALSICKLE_UNDEAD','MOUNT_HORSE','FARM_PUMPKIN_SEED','ALCHEMY_RARE_PANTHER'): print(x, IT.get(x), ACK[IT[x][0]] if x in IT else '')

"""ao-data/ao-bin-dumps icindeki oyun verisinden uygulamanin data.js dosyasini uretir.
Kullanim: python3 build_data.py <ao-bin-dumps klasoru> <cikti data.js>"""
import json, sys, collections
src, out = sys.argv[1], sys.argv[2]
load = lambda p: json.load(open(f'{src}/{p}', encoding='utf-8'))
raw = load('items.json')['items']
F = {x['UniqueName']: x for x in load('formatted/items.json')}
aslist = lambda v: [] if v is None else v if isinstance(v, list) else [v]
def name(i, l):
    return ((F.get(i) or {}).get('LocalizedNames') or {}).get(l)
CATS = ['Silah','Kask','Zırh','Ayakkabı','Yan el','Pelerin','Çanta','Binek','Yemek','İksir','Ham madde','İşlenmiş madde',
        'Artefakt','Çiftlik','Toplayıcı ekipmanı','İşçi günlüğü','Simya ve balık','Rün, ruh ve jeton','Lüks mal','İlim kitabı']
def cat(i):
    a, b = i.get('@shopcategory'), i.get('@shopsubcategory1')
    t = {'weapons':0,'head':1,'armors':2,'shoes':3,'offhands':4,'capes':5,'bags':6,'mounts':7,'artefacts':12,'farming':13,'gathering':14}.get(a)
    if t is not None: return t
    if a == 'consumables': return {'food':8,'potions':9,'tomes':19}.get(b)
    if a == 'crafting': return {'resources':10,'refinedresources':11,'alchemy':16,'fish':16,'tokens':17,'cityresources':17}.get(b)
    if a == 'other': return {'luxurygoods':18}.get(b)
def mid(u, e):
    e = int(e or 0)
    return f'{u}@{e}' if e and f'{u}@{e}' in F else u
def recipes(node):
    r = []
    for c in aslist((node or {}).get('craftingrequirements')):
        if c.get('@swaptransaction') == 'true': continue
        ing = [(mid(x['@uniquename'], x.get('@enchantmentlevel')), int(x['@count']), 0 if x.get('@maxreturnamount') == '0' else 1)
               for x in aslist(c.get('craftresource'))]
        if not ing: continue
        if any('_FACTION_' in i[0] and 'TOKEN' in i[0] for i in ing) and r: continue     # kalp ile ucuzlatilmis ikinci tarif
        if any('TOKEN_FAVOR' in i[0] for i in ing): continue
        r.append(dict(i=ing, n=int(c.get('@amountcrafted') or 1), f=int(c.get('@craftingfocus') or 0),
                      s=int(c.get('@silver') or 0), p=1 if c.get('@returnproductnotresource') == 'true' else 0))
    return r
E = collections.OrderedDict()
def add(i, u, ench, node, kind):
    if u in E or u not in F: return
    tr, en = name(u, 'TR-TR'), name(u, 'EN-US')
    if not (tr or en): return
    c = cat(i)
    if c is None or i.get('@showinmarketplace') == 'false' or i.get('@tradable') == 'false': return
    if any(s in u for s in ('NONTRADABLE','_TUTORIAL','DEBUG','_TEST')): return
    E[u] = dict(u=u, tr=tr or en, en=en or tr, c=c, t=int(i.get('@tier') or 0), e=ench, v=float(i.get('@itemvalue') or 0),
                k=i.get('@craftingcategory') or '', w=float(i.get('@weight') or 0), q=1 if int(i.get('@maxqualitylevel') or 1) > 1 else 0,
                r=recipes(node), slot=i.get('@slottype') or '', h2=1 if i.get('@twohanded') == 'true' else 0)
farm = []
for kind, v in raw.items():
    if kind in ('shopcategories','mountskin'): continue
    for i in aslist(v):
        if not isinstance(i, dict) or '@uniquename' not in i: continue
        u = i['@uniquename']
        if kind == 'journalitem':
            for suf in ('_EMPTY','_FULL'):
                j = u + suf
                if j in F: E[j] = dict(u=j, tr=name(j,'TR-TR') or j, en=name(j,'EN-US') or j, c=15, t=int(i['@tier']), e=0, v=0., k='', w=float(i.get('@weight') or 0), q=0, r=[], slot='', h2=0)
            continue
        e0 = int(i.get('@enchantmentlevel') or 0)
        add(i, mid(u, e0), e0, i, kind)
        for en in aslist((i.get('enchantments') or {}).get('enchantment')):
            n = int(en['@enchantmentlevel']); m = f'{u}@{n}'
            add(i, m, n, en, kind)
        if kind == 'farmableitem' and i.get('@shopsubcategory1') in ('farm','herbgarden','pasture'):
            h, g, p = i.get('harvest'), i.get('grownitem'), (i.get('products') or {}).get('product')
            food = ((((i.get('consumption') or {}).get('food')) or {}).get('acceptedfood')) or {}
            fav = food.get('@favorite') if isinstance(food, dict) else None
            grp = {'farm':'Tarla','herbgarden':'Şifalı ot','pasture':'Hayvan'}[i['@shopsubcategory1']]
            if h: farm.append([u, grp, int(h['@growtime']), None])
            elif g: farm.append([u, grp, int(g['@growtime']), fav if food.get('@favoritebonus') == '1' else None])
            elif p: farm.append([u, 'Hayvan ürünü', int(p['@productiontime']), None])
# esya degeri: kendi degeri yoksa malzemelerinden
memo = {}
def val(u, d=0):
    if u in memo: return memo[u]
    x = E.get(u)
    if not x: return 0
    if x['v'] and not x['q']: memo[u] = x['v']; return x['v']
    if not x['r'] or d > 6: return x['v']
    r = x['r'][0]; memo[u] = sum(val(i, d+1)*n for i, n, _ in r['i'])/r['n']
    return memo[u]
ks = list(E); idx = {k: n for n, k in enumerate(ks)}
# tarifte gecen ama listede olmayan malzemeleri de ekle
extra = []
for x in list(E.values()):
    for r in x['r']:
        for i, _, _ in r['i']:
            if i not in idx and i not in extra: extra.append(i)
for u in extra:
    E[u] = dict(u=u, tr=name(u,'TR-TR') or name(u,'EN-US') or u, en=name(u,'EN-US') or u, c=-1, t=int(u[1]) if u[0]=='T' and u[1].isdigit() else 0, e=0, v=0., k='', w=0., q=0, r=[], slot='', h2=0)
ks = list(E); idx = {k: n for n, k in enumerate(ks)}
kk = sorted({x['k'] for x in E.values()}); slots = sorted({x['slot'] for x in E.values()})
rows = []
for x in E.values():
    rr = [[[[idx[i], n] if b else [idx[i], n, 0] for i, n, b in r['i']], r['n'], r['f'], r['s'], r['p']] for r in x['r']]
    rows.append([x['u'], x['tr'], 0 if x['en'] == x['tr'] else x['en'], x['c'], x['t'], x['e'], round(val(x['u']), 2), kk.index(x['k']), x['w'], x['q'], slots.index(x['slot']), x['h2'], rr])
mods = {}
cid = {'0000':'Thetford','1000':'Lymhurst','2000':'Bridgewatch','3004':'Martlock','4000':'Fort Sterling','3003':'Caerleon','5000':'Brecilien'}
for l in load('craftingmodifiers.json')['craftingmodifiers']['craftinglocation']:
    if l.get('@clusterid') in cid:
        mods[cid[l['@clusterid']]] = dict(ref=float(l['refiningbonus']['@value']), cr=float(l['craftingbonus']['@value']), m={m['@name']: float(m['@value']) for m in aslist(l['craftingmodifier'])})
g = load('gamedata.json')['AO-GameData']
tax = {t['@name']: float(t['@value']) for t in g['MarketPlace']['TaxValues']['TaxFactor']}
db = dict(cats=CATS, kk=kk, slots=slots, rows=rows, mods=mods, farm=farm, setup=tax['setupfee'], tax=tax['transactiontax'],
          focus=float(g['ActionFocus']['CraftingEfficiency']['@bonus']), nut=float(g['ItemValueToNutrition']['@factor']), fcr=float(g['ActionFocus']['@costreductionconstant']))
s = 'window.DB=JSON.parse(' + json.dumps(json.dumps(db, ensure_ascii=False, separators=(',', ':')), ensure_ascii=False).replace('\u2028', '').replace('\u2029', '') + ');'
open(out, 'w', encoding='utf-8').write(s)
print(len(rows), 'esya', len(s)//1024, 'KB', len(farm), 'ciftlik', len(extra), 'ek'); print(collections.Counter(CATS[x['c']] if x['c']>=0 else 'ek' for x in E.values())); print(mods.keys(), tax, slots)
print(extra[:25])
for q in ('T4_MAIN_SWORD','T4_MAIN_SWORD@1','T4_PLANKS_LEVEL1@1','T6_POTION_HEAL@1','T4_2H_DUALSICKLE_UNDEAD','T8_MEAT','T4_BAG','T4_WOOD'): print(q, rows[idx[q]] if q in idx else 'YOK')

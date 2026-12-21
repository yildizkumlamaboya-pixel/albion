import subprocess,re,time,sys,html
P='com.yildiz.kervan'; n=0; fails=[]
def sh(c):
    # bir adb komutu takilirsa testin tamami donmasin
    try: return subprocess.run(['adb','shell',c],capture_output=True,text=True,timeout=90).stdout
    except subprocess.TimeoutExpired:
        print('ZAMAN ASIMI adb:',c[:60],flush=True); return ''
def nodes():
    for _ in range(6):
        sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml'); x=sh('cat /sdcard/u.xml')
        if '<node' in x: break
        time.sleep(1)
    o=[]
    for m in re.finditer(r'<node [^>]*>',x):
        g=lambda k:html.unescape((re.search(r' '+k+r'="([^"]*)"',m[0]) or [0,''])[1])
        b=list(map(int,re.findall(r'\d+',g('bounds'))))
        if len(b)==4 and b[2]>b[0] and b[3]>b[1]: o.append((g('text') or g('content-desc'),b,g('class')))
    return o
def txt(): return '\n'.join(t for t,_,_ in nodes())
def shot(k):
    global n; n+=1
    open(f'shots/{n:02d}_{k}.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def tap(t,last=False,tries=6):
    for _ in range(tries):
        l=[b for s,b,_ in nodes() if s.strip()==t] or [b for s,b,_ in nodes() if s.strip().startswith(t)] or [b for s,b,_ in nodes() if t in s]
        if l:
            b=l[-1 if last else 0]; sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(1); return True
        time.sleep(1)
    fails.append('bulunamadi: '+t); print('BULUNAMADI',t); print(txt()[:1500]); shot('hata'); return False
def see(rx,sec=45,what=''):
    e=time.time()+sec
    while time.time()<e:
        if re.search(rx,txt()): print('TAMAM',what or rx); return True
        time.sleep(2)
    fails.append('gorunmedi: '+(what or rx)); print('GORUNMEDI',what or rx); print(txt()[:1500]); shot('hata'); return False
def yumusak(rx,sec,what):
    k=len(fails)
    if not see(rx,sec,what): del fails[k:]; print('UYARI (oyun sunucusu)',what)
def edit(i,v):
    l=[b for _,b,c in nodes() if c.endswith('EditText')]
    if i>=len(l): fails.append('giris yok'); return
    b=l[i]; sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(1.5); sh('input keyevent KEYCODE_MOVE_END '+'KEYCODE_DEL '*30); sh(f'input text {v}'); time.sleep(1.5)
surum=lambda: int((re.search(r'versionCode=(\d+)',sh(f'dumpsys package {P}')) or [0,'0'])[1])
import os
HEDEF=int(os.environ['GITHUB_RUN_NUMBER'])
# 1) eski surumden kendini guncelleme
print('eski surum',surum()); sh(f'am start -W -n {P}/.MainActivity'); see('Hangi sunucuda',60,'eski acilis'); tap('Avrupa'); tap('Başla'); see('Yeni sürüm hazır',150,'guncelleme bulundu'); shot('guncelleme')
tap('Şimdi güncelle',tries=2) if 'Şimdi güncelle' in txt() else None; time.sleep(4); shot('guncelleme_izin'); sh(f'appops set {P} REQUEST_INSTALL_PACKAGES allow'); sh('input keyevent 4'); time.sleep(5); shot('guncelleme_onay')
for _ in range(12):
    if surum()==HEDEF: break
    l=[b for s,b,_ in nodes() if s.strip().lower() in('update','güncelle','install')]
    if l: b=l[-1]; sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}')
    time.sleep(4)
print('yeni surum',surum(),'hedef',HEDEF)
if surum()!=HEDEF: fails.append('guncelleme kurulmadi'); subprocess.run(['adb','install','-r','out/Kervan.apk'])
else: print('TAMAM guncelleme kuruldu')
for _ in range(10):
    time.sleep(4); sh(f'am start -W -n {P}/.MainActivity'); time.sleep(4)
    if 'Eşya ara' in txt(): break
see('Eşya ara',30,'guncelleme sonrasi veri duruyor'); tap('Ayarlar'); time.sleep(1); shot('guncelleme_sonra')
sh(f'pm clear {P}'); time.sleep(2)
# 2) genel tur
sh(f'pm grant {P} android.permission.POST_NOTIFICATIONS')
print(sh(f'am start -W -n {P}/.MainActivity')); see('Hangi sunucuda',60,'acilis'); shot('acilis')
tap('Avrupa'); tap('Başla'); shot('pazar')
see('Bugünün önerileri|BUGÜNÜN ÖNERİLERİ',30,'pazar ana sayfa'); edit(0,'uzman%scanta'); see('eşya',10,'arama sonucu'); shot('arama'); sh('input keyevent 4'); time.sleep(1); time.sleep(1); tap('Uzman Çantası'); see(r'\d+ (dk|sa|gün) önce',60,'canli fiyat'); time.sleep(5); shot('fiyat')
sh('input swipe 540 1700 540 500 400'); time.sleep(3); shot('fiyat2')
sh('input swipe 540 600 540 2100 150'); sh('input swipe 540 600 540 2100 150'); time.sleep(1); tap('Fiyat alarmı'); see('Ne zaman haber',15,'alarm formu'); edit(0,'2000000000'); sh('input keyevent 111'); time.sleep(1); shot('alarm_form'); tap('Alarmı kur'); see('Fiyat alarmların|FİYAT ALARMLARIN',15,'alarm listesi'); time.sleep(4); shot('alarmlar')
tap('Fiyatları şimdi kontrol et'); ok=False
for _ in range(30):
    if 'Fiyat alarmı' in sh('dumpsys notification --noredact'): ok=True; break
    time.sleep(3)
print('TAMAM fiyat alarmi bildirimi' if ok else 'GORUNMEDI fiyat alarmi bildirimi'); fails+= [] if ok else ['fiyat alarmi bildirimi gelmedi']
sh('cmd statusbar expand-notifications'); time.sleep(2); shot('alarm_bildirim'); sh('cmd statusbar collapse'); time.sleep(1)
tap('Eşya ara'); edit(0,'genis%skilici'); time.sleep(1); sh('input keyevent 4'); time.sleep(1); time.sleep(2); shot('kategori'); sh('input swipe 540 1500 540 900 300'); time.sleep(2); tap('Ehil Geniş Kılıcı'); time.sleep(4); tap('Bilgi ve yetenekler'); see('Eşya gücü',15,'bilgi sayfasi'); sh('input swipe 540 1700 540 600 300'); time.sleep(2); tap('Kahraman Darbesi'); see('Hedeflenen düşmana',10,'yetenek aciklamasi'); time.sleep(3); shot('yetenek')
tap('Pazar'); time.sleep(2); see('Filtreleri sıfırla',10,'arama ekrani'); tap('Filtreleri sıfırla'); time.sleep(1)
tap('Üretim'); time.sleep(6)
for _y in range(8):
    if 'Malzemeleri al' in txt(): break
    sh('input swipe 540 1600 540 1100 300'); time.sleep(2)
see('Malzemeleri al',20,'yol plani'); time.sleep(5); sh('input swipe 540 1700 540 900 300'); time.sleep(2); shot('uretim')
for _ in range(3): sh('input swipe 540 1900 540 400 300'); time.sleep(1)
time.sleep(1); shot('uretim2')
sh('input swipe 540 400 540 2100 100'); sh('input swipe 540 400 540 2100 100'); time.sleep(1)
tap('En kârlılar')
see(r'(?i)en kârlılar \(\d',240,'karlilar otomatik'); time.sleep(4); sh('input swipe 540 1700 540 700 300'); time.sleep(3); shot('karlilar')
tap('Pazar'); time.sleep(1); tap('Pazar'); see(r'adet başı',240,'bugunun onerileri'); time.sleep(5); shot('oneriler_ana'); tap('adet başı'); see('Adet başı kâr',20,'ticaret ayrinti'); time.sleep(2); shot('ticaret_ayrinti'); sh('input keyevent 4'); time.sleep(1)
tap('Altın') ; see('3.750 altın',60,'altin'); shot('altin')
tap('Ticaret'); see(r'(?i)fırsatlar \(\d',180,'ticaret'); time.sleep(3); shot('ticaret'); sh('input swipe 540 1800 540 500 300'); time.sleep(3); shot('ticaret2')
sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); time.sleep(1); tap('Karaborsa'); see(r'(?i)fırsatlar \(\d|kârlı satış yok',60,'karaborsa'); time.sleep(3); sh('input swipe 540 1800 540 600 300'); time.sleep(2); shot('karaborsa')
sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); time.sleep(1); tap('Taşıma'); time.sleep(8); sh('input swipe 540 1800 540 700 300'); time.sleep(2); see(r'(?i)beklenen kâr|kârlı yük çıkmadı',60,'tasima plani'); shot('tasima')
sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); sh('input swipe 540 500 540 2100 100'); time.sleep(1); tap('Ucuz alış'); see(r'(?i)bulunanlar \(\d',180,'ucuz alis'); time.sleep(3); sh('input swipe 540 1800 540 500 300'); time.sleep(3); shot('ucuz')
tap('Harita'); see(r'(?i)albion haritası',20,'harita'); time.sleep(6); shot('harita'); 
for _k in range(16):
    if any(re.search(r'(?i)ne toplasam kazanırım|En bol:',t) for t,_b,_c in nodes()): break
    sh('input swipe 12 1900 12 700 400'); time.sleep(2)
see(r'(?i)ne toplasam kazanırım|En bol:',20,'kazanc listesi'); sh('input swipe 12 1700 12 500 300'); time.sleep(3); shot('harita_kazanc')
for _y in range(12):
    _b=[b for t,b,_ in nodes() if t.strip()=='Albion Free Market']
    if _b and 500<(_b[0][1]+_b[0][3])//2<1800: break
    if _b and (_b[0][1]+_b[0][3])//2>=1800: sh('input swipe 12 1500 12 1000 400')
    else: sh('input swipe 12 800 12 1300 400')
    time.sleep(1)
tap('Albion Free Market'); time.sleep(8)
_g='Gozat' in sh('dumpsys activity activities | grep -i -E "topResumedActivity|mResumedActivity"')
print('TAMAM uygulama ici tarayici' if _g else 'GORUNMEDI uygulama ici tarayici'); fails+= [] if _g else ['uygulama ici tarayici acilmadi']
yumusak(r'(?i)albion',30,'topluluk haritasi yuklendi'); shot('tarayici'); tap('Kapat'); time.sleep(2); see(r'(?i)gerçek görünümlü',10,'tarayicidan donus')
tap('Rehber'); see('Oyun rehberi|OYUN REHBERİ',15,'rehber'); tap('Üretim ve işleme kasma'); see('Cevher',15,'rehber konusu'); time.sleep(2); shot('rehber'); sh('input keyevent 4'); time.sleep(1); tap('Görevler'); see('Günlük yapılacaklar|GÜNLÜK YAPILACAKLAR',15,'gorevler'); tap('Odak puanını harca'); time.sleep(1); shot('gorevler')
tap('Oyuncular'); edit(0,'ali'); sh('input keyevent 111'); time.sleep(1); tap('Ara'); yumusak(r'PvP şöhreti',60,'oyuncu arama'); time.sleep(2); shot('oyuncu_ara')
if 'PvP şöhreti' in txt():
    tap('PvP şöhreti'); yumusak('Ölüm şöhreti',60,'oyuncu sayfasi'); time.sleep(6); shot('oyuncu'); sh('input keyevent 4'); time.sleep(1)
tap('Build'); tap('Yeni set'); time.sleep(1); tap('Ana el'); time.sleep(2); shot('silah'); sh('input keyevent 4'); time.sleep(1); shot('build')
sh('input keyevent 4'); time.sleep(1); tap('Set öner'); shot('oner'); sh('input swipe 540 1800 540 500 300'); time.sleep(1); tap('Set öner',last=True); see(r'(?i)uygun setler \(',120,'set onerisi'); see(r'toplam|bütçeni aşıyor',10,'set fiyati'); time.sleep(3); shot('oneriler')
tap('rehberi'); see('Setlerime ekle',10,'set ayrinti'); shot('set_detay'); tap('Setlerime ekle'); time.sleep(6); tap('Ana el'); see('Yeteneklerini seç',10,'yetenek secimi'); sh('input swipe 540 1600 540 700 300'); time.sleep(3); shot('yetenek_sec'); tap('Tamam'); shot('set_eklendi')
sh('input keyevent 4'); time.sleep(1); tap("PvP'de şu an"); see(r'(?i)öldürme incelendi',150,'canli pvp'); time.sleep(12); shot('canli'); tap('Küçük grup'); time.sleep(3); shot('canli_grup'); tap('Kalabalık'); time.sleep(3); tap('Küçük grup'); yumusak(r'güç ~',60,'grup liste')
if re.search(r'güç ~',txt()): tap('güç ~'); see('Setlerime ekle',60,'canli ayrinti'); time.sleep(3); shot('canli_detay'); sh('input keyevent 4'); time.sleep(1)
tap('Rehber'); time.sleep(1); tap('Rehber'); time.sleep(1); _d=any(a=='Defter' for a,_b,_c in nodes()); print('GORUNMEDI defter hala var' if _d else 'TAMAM defter yok'); fails+=['defter sekmesi duruyor'] if _d else []
tap('Ada'); tap('Yeni iş ekle'); tap('Özel'); edit(0,'deneme'); sh('input keyevent 111'); time.sleep(1); edit(4,'1'); shot('ada_yeni'); sh('input keyevent 111'); time.sleep(1); tap('Başlat'); time.sleep(2); shot('ada')
sh('input keyevent KEYCODE_HOME'); ok=False
for _ in range(50):
    if 'deneme hazır' in sh('dumpsys notification --noredact'): ok=True; break
    time.sleep(5)
print('bildirim',ok); fails+= [] if ok else ['bildirim gelmedi']
sh('cmd statusbar expand-notifications'); time.sleep(2); shot('bildirim'); sh('cmd statusbar collapse')
for k in range(5):
    sh(f'am force-stop {P}'); time.sleep(2); sh(f'am start -W -n {P}/.MainActivity'); t0=time.time(); see('Eşya ara',30,'acilis icerigi'); print('sure',round(time.time()-t0,1))
    l=nodes(); print('acilis',k,[(a,b) for a,b,_ in l if a.startswith('Ada') or a.startswith('T5 Uzman') or a=='Pazar'])
    if any('Hangi sunucuda' in a for a,_,_ in l): fails.append('ayar saklanmadi')
    shot(f'acilis{k}'); tap('Rehber'); tap('Ada'); see('deneme',15,f'kayit kaldi {k}'); print('sonra',[(a,b) for a,b,_ in nodes() if a.startswith('Ada')])
tap('Ayarlar'); time.sleep(1); shot('ayarlar')
# 3) tam otomatik: izin verilmisken eski surumu acinca dokunmadan kurmali
def bekle(t):
    for _ in range(t):
        if surum()==HEDEF: return True
        time.sleep(3)
    return False
sh('input keyevent KEYCODE_HOME'); print(subprocess.run(['adb','install','-r','-d','out/Eski.apk'],capture_output=True,text=True).stdout[-60:])
sh(f'appops set {P} REQUEST_INSTALL_PACKAGES allow'); print('geri yuklendi',surum()); sh(f'am start -W -n {P}/.MainActivity')
if bekle(60): print('TAMAM acikken otomatik kuruldu')
else: fails.append('acikken otomatik kurulmadi'); shot('oto_hata')
# 4) uygulama kapaliyken arka plan denetimi
subprocess.run(['adb','install','-r','-d','out/Eski.apk'],capture_output=True); sh(f'appops set {P} REQUEST_INSTALL_PACKAGES allow'); sh(f'am force-stop {P}')
subprocess.run(['adb','root'],capture_output=True); time.sleep(4); subprocess.run(['adb','wait-for-device'])
print(sh(f'am broadcast -n {P}/.Guncelle -a kervan.denetle'))
for _ in range(40):
    bl=sh('dumpsys notification --noredact')
    if surum()==HEDEF or 'güncellemesi hazır' in bl: break
    time.sleep(3)
if surum()==HEDEF: print('TAMAM kapaliyken sessizce kuruldu')
elif 'güncellemesi hazır' in bl: print('TAMAM kapaliyken indirildi, kurulum bildirimi geldi')
else: fails.append('kapaliyken guncelleme olmadi')
sh('cmd statusbar expand-notifications'); time.sleep(2); shot('guncellendi_bildirim'); sh('cmd statusbar collapse')
log=subprocess.run(['adb','logcat','-d'],capture_output=True,text=True,errors='replace').stdout
for l in log.splitlines():
    if 'Process: '+P in l or re.search(r'Kervan.*(ERROR).*(Uncaught|Error)',l): fails.append(l[-200:])
print('SONUC',fails or 'TAMAM'); sys.exit(1 if fails else 0)

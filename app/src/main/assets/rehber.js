'use strict';
/* ================= REHBER: oyun rehberi, gunluk isler, kasma hedefleri ================= */
const RT=[['rehber','Rehber'],['gorev','Görevler'],['ara','Oyuncular']];
if(!sub.oyuncu)sub.oyuncu='rehber';
const TBo=TABS.find(t=>t[0]==='oyuncu');TBo[1]='Rehber';TBo[2]='Rehber, görevler ve oyuncular';
ICO.oyuncu='M4 3h7q1 0 1 1v16q-1-1-2-1H4zm16 0h-7q-1 0-1 1v16q1-1 2-1h6zM6 6v2h4V6zm0 4v1.500h4V10zm8-4v2h4V6zm0 4v1.500h4V10z';
const vOyuncuAra=V.oyuncu;
V.oyuncu=()=>{if(OG||OP)return vOyuncuAra();return seg('sub',RT,sub.oyuncu)+(sub.oyuncu==='gorev'?vGorev():sub.oyuncu==='ara'?vOyuncuAra():vRehber())};

/* sehir bonuslari oyunun kendi verisinden: oyun guncellenince veri de guncellenir */
const KN={ore:'Cevher → Külçe',fiber:'Lif → Kumaş',wood:'Odun → Kalas',hide:'Deri → İşlenmiş deri',rock:'Taş → Blok',sword:'Kılıç',bow:'Yay',arcanestaff:'Arkana asası',axe:'Balta',quarterstaff:'Sopa',froststaff:'Buz asası',mace:'Gürz',naturestaff:'Doğa asası',firestaff:'Ateş asası',crossbow:'Arbalet',dagger:'Hançer',cursestaff:'Lanetli asa',hammer:'Çekiç',spear:'Mızrak',holystaff:'Kutsal asa',knuckles:'Savaş eldiveni',shapeshifterstaff:'Şekil değiştiren asa',
  plate_armor:'Plaka zırh',plate_helmet:'Plaka miğfer',plate_shoes:'Plaka bot',leather_armor:'Deri ceket',leather_helmet:'Deri kapüşon',leather_shoes:'Deri ayakkabı',cloth_armor:'Kumaş cübbe',cloth_helmet:'Kumaş başlık',cloth_shoes:'Kumaş çarık',offhand:'İkincil silah',cape:'Pelerin',bag:'Çanta',potion:'İksir',food:'Yemek',tools:'Alet',gatherergear:'Toplayıcı ekipmanı'};
function bonusTablo(ref){const o=[];for(const c in D.mods)for(const[k,v]of Object.entries(D.mods[c].m))if(v>0&&KN[k]&&(ref?REF.includes(k):!REF.includes(k)))o.push([KN[k],c,v]);o.sort((a,b)=>a[0].localeCompare(b[0],'tr'));
  return`<table><tr><th>${ref?'İşleme':'Üretim'}</th><th>En iyi şehir</th><th>Ek bonus</th></tr>${o.map(([k,c,v])=>`<tr><td>${k}</td><td><b>${c}</b></td><td>+%${F(v*100)}</td></tr>`).join('')}</table>`}
const git=(t,v,l)=>`<button class="b2 mt" style="width:100%" ${A('git2',{t,v})}>${l}</button>`;
const RH=[
 ['ilk','İlk adımlar','Bölgeler, ölüm kuralları, premium',()=>`
  <h3>Bölge renkleri</h3><ul class="ul"><li><b>Mavi:</b> PvP yok. Öğrenmek ve düşük kademe toplamak için güvenli.</li><li><b>Sarı:</b> PvP olabilir ama ölünce eşyan düşmez, sadece yıpranır. T4–T5 kasmak için iyi.</li><li><b>Kırmızı:</b> Tam kayıp PvP. Ölürsen üstündeki her şey düşer. Kaynaklar ve şöhret daha bol.</li><li><b>Siyah (dış bölgeler):</b> Tam kayıp, herkes saldırabilir. En yüksek ödül, en yüksek risk.</li></ul>
  <div class="note">Altın kural: Üstünde kaybetmeyi göze alamayacağın hiçbir şeyle kırmızıya ya da siyaha girme.</div>
  <h3>Premium ne kazandırır?</h3><p>Daha fazla şöhret ve toplama verimi, yarı yarıya pazar vergisi, odak puanı birikmesi ve öğrenme puanı. Ticaret ve üretim yapıyorsan vergi farkı bile çoğu zaman premiumu çıkarır. Kervan'ın kâr hesapları ayarlardaki premium seçimine göre yapılır.</p>
  <h3>İlk saatler için öneri</h3><ol class="ul"><li>Bir silah seç ve onda kal: şöhret o silahın ağacında birikir.</li><li>Toplayıcılıkta tek bir kaynak seç (örneğin cevher); dağılırsan hiçbirinde ilerleyemezsin.</li><li>Mavi bölgede yalnız zindanlarla T4 ekipmana ulaş, sonra sarıya geç.</li><li>Kazandığın gümüşü deftere yaz; neyin saatte daha çok getirdiğini Defter gösterir.</li></ol>`],
 ['kader','Kader Tahtası ve şöhret','Uzmanlık nasıl artar, öğrenme puanı',()=>`
  <p>Şöhret, <b>o an giydiğin</b> eşyaların ağacına yazılır. Kasmak istediğin parçayı giy; çantada durması işe yaramaz.</p>
  <ul class="ul"><li><b>Kademe açmak:</b> Bir ağaçta yeterli şöhret toplayınca sıradaki kademeyi (T5, T6…) giyebilirsin.</li><li><b>Uzmanlık (spec):</b> Her silah ve zırh türünün kendi 100 seviyesi vardır. Seviye arttıkça o eşyanın eşya gücü (IP) yükselir. Aynı ailedeki diğer eşyalar da biraz faydalanır.</li><li><b>Öğrenme puanı:</b> Premium ile birikir. Yavaş ilerleyen bir uzmanlığı atlatmak için sakla, dağıtma.</li><li><b>Bilgelik kitapları (Tome of Insight):</b> Kazandığın şöhreti istediğin ağaca aktarmana yarar; pazarda satılır.</li></ul>
  <div class="note">İpucu: Ucuz ama aynı ağaçtan bir set hazırla. Ölmek uzmanlığı düşürmez; kaybettiğin sadece eşyadır.</div>`],
 ['pve','Seviye kasma: PvE','En çok şöhret getiren işler, risk sırasıyla',()=>`
  <table><tr><th>Etkinlik</th><th>Risk</th><th>Not</th></tr>
  <tr><td>Yalnız zindanlar</td><td>Düşük</td><td>Mavi ve sarıda güvenli başlangıç.</td></tr>
  <tr><td>Sisler (Mists)</td><td>Orta</td><td>Tek ya da ikili girilir, sandık ve şöhret iyi.</td></tr>
  <tr><td>Grup ve statik zindanlar</td><td>Orta–yüksek</td><td>Grupla en hızlı şöhret. Siyahta ödül çok daha fazla.</td></tr>
  <tr><td>Avalon yolları</td><td>Orta–yüksek</td><td>Grup içerikleri ve sandıklar; yollar her gün değişir.</td></tr>
  <tr><td>Bozulmuş zindanlar</td><td>Yüksek</td><td>Yalnız PvP + PvE, iyi kazanç ama ölüm riski var.</td></tr>
  <tr><td>Cehennem kapıları</td><td>Yüksek</td><td>Küçük takım PvP; sette uyum şart.</td></tr></table>
  <ul class="ul"><li>Şöhret için yüksek kademe değil, <b>hızlı öldürebildiğin</b> içerik seç.</li><li>Uzun koşulara yemek ve iksir al; yemek etkisi ölümde düşmez ama süre dolar.</li><li>Hangi silahların şu an kazandığını Build › PvP'de şu an sekmesinde görebilirsin.</li></ul>${git('build','oner','Oyun tarzıma set öner')}`],
 ['topla','Toplama kasma','Kaynak seçimi, ekipman, bölgeler',()=>`
  <ol class="ul"><li><b>Tek kaynak seç.</b> Her kaynağın (odun, cevher, lif, deri, taş) ayrı ağacı var.</li><li><b>Toplayıcı ekipmanı giy.</b> O kaynağa ait şapka, ceket, ayakkabı ve pelerin verimi ve şöhreti artırır. Alet kademesi, toplayabileceğin kaynağı belirler.</li><li><b>Kademeye göre bölge:</b> T2–T3 mavide, T4–T5 sarıda, T6 ve üstü ile efsunlu (parlayan) kaynaklar kırmızı ve siyahta bol.</li><li><b>Sık bankala.</b> Ağır yükle yavaşlarsın; kırmızıda dolu çanta en büyük risk.</li></ol>
  <div class="note">Kaynağı ham satmak yerine işlemek çoğu zaman daha kârlıdır. Üretim sekmesi hangisinin kârlı olduğunu hesaplar.</div>${git('uretim','karli','Ne üretsem kazanırım?')}`],
 ['uret','Üretim ve işleme kasma','Hangi şehir neye bonus veriyor',()=>`
  <p>Her şehir bazı işlere ek bonus verir. Bonus, malzeme iadesini artırır: aynı malzemeyle daha çok ürün çıkar. Bu tablo oyunun kendi verisinden gelir.</p>${bonusTablo(1)}<h3>Eşya üretimi</h3>${bonusTablo(0)}
  <ul class="ul mt"><li><b>Odak:</b> Premium ile birikir, iadeyi ciddi artırır. Günlük odağı en pahalı işinde harca.</li><li><b>İşçi günlükleri:</b> Üretirken dolar; dolu günlüğü işçine ver ya da pazarda sat.</li><li><b>Şöhret:</b> Üretim şöhreti kademeye göre artar; kâr ederek kasmak için En kârlılar listesine bak.</li></ul>${git('uretim','hesap','Üretim kârını hesapla')}`],
 ['para','Para kazanma yolları','Kervan ile gümüş kasma',()=>`
  <ul class="ul"><li><b>Şehirler arası ticaret:</b> Ucuz şehirden al, pahalıya sat. Kırmızı yolları göze alırsan kâr artar.</li><li><b>Karaborsa:</b> Ekipmanı kraliyet şehirlerinden alıp Caerleon'daki Karaborsa'ya sat.</li><li><b>Ucuz ilanlar:</b> Piyasanın altına düşmüş ilanları kap, normal fiyattan sat.</li><li><b>Üretim:</b> Bonuslu şehirde, odakla üret.</li><li><b>Ada:</b> Ekin ve hayvanlar her gün az ama garanti gelir.</li><li><b>Fiyat alarmı:</b> İstediğin fiyat gelince telefonun haber versin.</li></ul>
  ${git('ticaret','yol','Ticaret fırsatları')}${git('ticaret','tasi','Taşıma planı')}${git('pazar','alarm','Fiyat alarmları')}`],
 ['pvp','PvP taktikleri ve hayatta kalma','Gank, kaçış, set seçimi',()=>`
  <ul class="ul"><li><b>Haritaya bak.</b> Kırmızı ve siyahta yakında oyuncu varsa harita gösterir; dar geçitlerde bekleyenlere dikkat.</li><li><b>Bineğinden erken in değil, erken bin.</b> Saldırı başladığında binmek zorlaşır; tehlikeli bölgede binekli dolaş.</li><li><b>Kaçış yeteneğin hazır olsun.</b> Setinde en az bir kaçış ya da hız yeteneği bulunsun; Build sayfasında yetenekleri seçebilirsin.</li><li><b>Görünmezlik ve hız iksirleri</b> gank'ten kurtarır.</li><li><b>Tek başına ağır yük taşıma.</b> Değerli yükü grupla ya da güvenli yoldan taşı.</li><li><b>Kaybetmeyi göze aldığın set:</b> Kırmızıya en pahalı setinle değil, toparlayabileceğin setle gir.</li></ul>${git('build','canli',"Şu an kazanan setler")}`],
 ['ada','Ada ve tarım','Günlük düzenli gelir',()=>`
  <ul class="ul"><li>Ekinler ve şifalı otlar yaklaşık bir günde olgunlaşır; her gün aynı saatte hasat et.</li><li>Ekime odakla su verirsen tohum geri gelme şansı artar.</li><li>Hayvanlar büyüyünce ürün verir; beslemeyi unutma.</li><li>İşçiler dolu günlüklerden gümüş ve kaynak getirir; her gün yeni günlük ver.</li></ul>
  ${git('defter','ada','Ada sayaçlarını aç')}`]];
let RA=null;
function vRehber(){if(RA){const r=RH.find(x=>x[0]===RA);return pap(esc(r[1]),r[3]()+'<p class="mut mt">Oyun güncellemeleriyle ayrıntılar değişebilir.</p>',`<button class="x" ${A('rkap')} aria-label="Kapat">×</button>`)}
  return pap('Oyun rehberi',`<p class="mut">Ne yapacağını, nasıl kasacağını ve nasıl kazanacağını kısaca anlatan konular.</p>${RH.map(r=>`<button class="it" ${A('rac',{v:r[0]})}><span class="slot rk">${r[1][0]}</span><div><div class="nm">${esc(r[1])}</div><div class="mut">${esc(r[2])}</div></div><div class="r">›</div></button>`).join('')}`)}

/* --- gunluk isler: oyunun gunu UTC gece yarisi yenilenir --- */
const GV=['Adada hasat et, yeniden ek','Hayvanları besle, ürünlerini topla','İşçilerden günlükleri al, yenisini ver','Odak puanını harca','Pazardaki emirlerini kontrol et','Fiyat alarmlarına bak'];
const gunKey=()=>new Date().toISOString().slice(0,10);
function gl(){if(!S.gl)S.gl={l:GV.map((t,k)=>({id:k+1,t})),d:'',ok:[]};if(S.gl.d!==gunKey()){S.gl.d=gunKey();S.gl.ok=[]}return S.gl}
const yeniGun=()=>{const n=new Date(),r=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1);return dur(r-Date.now())};
function vGorev(){const g=gl(),bit=g.l.filter(x=>g.ok.includes(x.id)).length;
  return pap('Günlük yapılacaklar',`<div class="row"><span class="mut">${bit}/${g.l.length} tamam</span><span class="r mut">Yenilenmesine ${yeniGun()}</span></div><div class="bar ${bit===g.l.length&&bit?'ok':''}"><i style="width:${g.l.length?bit/g.l.length*100:0}%"></i></div>
   ${g.l.map(x=>`<div class="gv"><button class="ck ${g.ok.includes(x.id)?'on':''}" ${A('gok',{id:x.id})} role="checkbox" aria-checked="${g.ok.includes(x.id)}"><i>${g.ok.includes(x.id)?'✓':''}</i><span>${esc(x.t)}</span></button><button class="gs" ${A('gsil',{id:x.id})} aria-label="Sil">×</button></div>`).join('')}
   <div class="row mt"><input class="in" id="gy" maxlength="60" placeholder="Yeni iş ekle" autocomplete="off"><button class="b2 fx" style="margin-top:4px;min-height:46px" ${A('gekle')}>Ekle</button></div>`)
  +pap('Kasma hedeflerin',`<p class="mut">Uzmanlık, toplama ya da üretim seviyeni hedefe bağla, ilerledikçe güncelle.</p>${S.ks.length?S.ks.map(h=>{const p=Math.max(0,Math.min(1,h.v/h.h));return`<div class="ks"><div class="row"><b class="nm">${esc(h.ad)}</b><span class="r"><b>${F(h.v)}</b> / ${F(h.h)}</span></div><div class="bar ${p>=1?'ok':''}"><i style="width:${p*100}%"></i></div><div class="row mt"><button class="b2" ${A('ksd',{id:h.id,v:-1})}>−1</button><button class="b2" ${A('ksd',{id:h.id,v:1})}>+1</button><button class="b2" ${A('ksd',{id:h.id,v:5})}>+5</button><button class="b2" ${A('ksed',{id:h.id})}>Düzenle</button></div>${h.not?`<p class="mut">${esc(h.not)}</p>`:''}</div>`}).join(''):'<div class="empty"><p>Henüz kasma hedefin yok.</p></div>'}
   <div class="lb mt">Hazır hedefler</div><div class="kay alt">${KH.map(([a,h,n],k)=>`<button ${A('kshaz',{v:k})}>${esc(a)}</button>`).join('')}</div><button class="btn mt" ${A('ksnew')}>Kendi hedefini ekle</button>`)}
const KH=[['Silah uzmanlığı 100',100,'Silahını giyip PvE ya da PvP yap; şöhret o silahın ağacına yazılır.'],['Zırh uzmanlığı 100',100,'Zırhın da giydiğin sürece şöhret alır.'],['Toplama T6 aç',6,'Tek kaynakta kal, toplayıcı ekipmanını giy.'],['İşleme T6 aç',6,'Bonuslu şehirde, odakla işle.'],['Üretim uzmanlığı 50',50,'En kârlılar listesinden kâr ederek kas.'],['Binek T8',8,'Binek bakıcılığı adada hayvan yetiştirerek ilerler.']];
let KF=null;
function ksForm(h){KF=Object.assign({},h);modal(h.id?'Hedefi düzenle':'Kasma hedefi',`<label class="f">Ne kasıyorsun?<input class="in" id="ka" maxlength="40" placeholder="örneğin Geniş Kılıç uzmanlığı" value="${esc(KF.ad)}"></label><div class="row"><label class="f">Şu anki seviye<input class="in" id="kv" inputmode="numeric" value="${KF.v||0}"></label><label class="f">Hedef<input class="in" id="kh" inputmode="numeric" value="${KF.h||100}"></label></div><label class="f">Not<input class="in" id="kn" maxlength="80" value="${esc(KF.not||'')}"></label><button class="btn" ${A('kssave')}>Kaydet</button>${h.id?`<button class="b2 dng mt" style="width:100%" ${A('ksdel')}>Hedefi sil</button>`:''}`)}
Object.assign(ACT,{rac:d=>{RA=d.v;draw(1)},rkap:()=>{RA=null;draw(1)},
  gok:d=>{const g=gl(),id=+d.id,k=g.ok.indexOf(id);k<0?g.ok.push(id):g.ok.splice(k,1);save();draw()},gsil:d=>{const g=gl();g.l=g.l.filter(x=>x.id!=d.id);save();draw()},
  gekle:()=>{const v=$('#gy').value.trim();if(!v){toast('Bir iş yaz');return}const g=gl();g.l.push({id:Date.now()%2e9,t:v});save();draw()},
  kshaz:d=>{const[a,h,n]=KH[+d.v];ksForm({id:0,ad:a,v:0,h,not:n})},ksnew:()=>ksForm({id:0,ad:'',v:0,h:100,not:''}),ksed:d=>{const h=S.ks.find(x=>x.id==d.id);h&&ksForm(h)},
  ksd:d=>{const h=S.ks.find(x=>x.id==d.id);if(!h)return;h.v=Math.max(0,h.v+ +d.v);save();draw();if(h.v>=h.h&&+d.v>0)toast('Hedefe ulaştın!')},
  kssave:()=>{const ad=$('#ka').value.trim();if(!ad){toast('Bir ad yaz');return}Object.assign(KF,{ad,v:Math.max(0,P($('#kv').value)),h:Math.max(1,P($('#kh').value)),not:$('#kn').value.trim()});if(KF.id)S.ks=S.ks.map(x=>x.id===KF.id?KF:x);else{KF.id=Date.now();S.ks.push(KF)}save();closeM();draw()},
  ksdel:()=>{const id=KF.id;ask('Hedefi sil','Bu kasma hedefi silinecek.','Sil',()=>{S.ks=S.ks.filter(x=>x.id!==id);save();closeM();draw()})}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='gy'){e.preventDefault();ACT.gekle()}});
/* geri tusu: rehber konusundan listeye */
const backEski=window.__back;window.__back=()=>{if(!$('#modal').classList.contains('on')&&tab==='oyuncu'&&RA&&!OP&&!OG){RA=null;draw(1);return true}if(!$('#modal').classList.contains('on')&&tab==='oyuncu'&&!OP&&!OG&&sub.oyuncu!=='rehber'){sub.oyuncu='rehber';draw(1);return true}return backEski()};
basla();

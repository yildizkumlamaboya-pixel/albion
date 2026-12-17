'use strict';
/* Hazır set önerileri. Parça kodları kademesizdir (T4_2H_BOW -> 2H_BOW); kademe ve efsun bütçeye göre seçilir.
   y: setin dayandığı rehberin yılı. Rehberde boş bırakılan parçalar (d listesi) tamamlanmıştır. */
const DO=[['solo','Tek zindan'],['grup','Grup zindanı'],['acik','Tek PvP'],['yoz','Yozlaşmış Zindan'],['gank','Baskın (gank)'],['zvz','Kalabalık savaş (ZvZ)'],['topla','Toplayıcılık']];
const ROL=[['yakin','Yakın hasar'],['uzak','Uzak hasar'],['tank','Tank'],['sifa','Şifacı'],['destek','Destek']];
const KAY=[['ORE','Cevher'],['WOOD','Odun'],['FIBER','Lif'],['HIDE','Kürk'],['ROCK','Taş'],['FISH','Balık']];
const ZOR=['','Kolay','Orta','Zor'];
const FO={s:'MEAL_STEW',o:'MEAL_OMELETTE',w:'MEAL_SANDWICH',r:'MEAL_ROAST',y:'MEAL_STEW_FISH',m:'MEAL_SOUP_FISH',p:'MEAL_PIE'},PO={h:'POTION_HEAL',z:'POTION_COOLDOWN',d:'POTION_STONESKIN',v:'POTION_REVIVE',a:'POTION_ACID',k:'POTION_MOB_RESET',g:'POTION_CLEANSE'};
const L=x=>'LEATHER_'+x,C_=x=>'CLOTH_'+x,PL=x=>'PLATE_'+x,FW=x=>'CAPEITEM_FW_'+x,CI=x=>'CAPEITEM_'+x;
/* iş, rol, zorluk, yıl, silah, ikincil, baş, gövde, ayak, pelerin, yiyecek, iksir, açıklama, yetenek, tamamlananlar */
const SETS=[
['solo','uzak',1,2026,'MAIN_1HCROSSBOW','OFF_HORN_KEEPER',C_('SET3'),L('SET1'),PL('SET1'),FW('LYMHURST'),'s','h','Alan hasarı yüksek, yaratıkları uzaktan toplu kesersin. Ceket can doldurur.','Q Patlayıcı Ok, W Demir Dikenler',''],
['solo','uzak',1,2026,'MAIN_NATURESTAFF_KEEPER','OFF_TORCH',C_('SET1'),L('SET1'),PL('SET1'),FW('THETFORD'),'s','z','Ucuz ve dayanıklı. Vururken kendini de iyileştirirsin, yeni başlayana uygun.','Q Dikenli Büyüme, W Diken Tohumu','pelerin ve iksir'],
['solo','yakin',1,2026,'2H_DUALSWORD','',PL('SET3'),L('SET1'),PL('SET1'),'CAPE','s','h','Uygun fiyatlı yakın dövüş. Hem zindanda hem yolda kendini savunur.','Q Kahraman Darbesi, W Kılıç Tufanı','yiyecek ve iksir'],
['solo','uzak',2,2026,'2H_BOW_HELL','',L('SET3'),C_('KEEPER'),L('MORGANA'),FW('BRECILIEN'),'m','k','Hızlı temizler, zırhı ince. Kadim Topraklar için de önerilen dizilim.','',''],
['solo','yakin',2,2024,'2H_AXE','',L('SET3'),L('MORGANA'),C_('ROYAL'),FW('THETFORD'),'m','z','Dönerek geniş alana vurur, kalabalık gruplarda çok hızlı.','',''],
['solo','uzak',2,2024,'2H_FROSTSTAFF','',C_('ROYAL'),C_('SET1'),L('SET3'),CI('MORGANA'),'s','z','Yaratıkları yavaşlatıp uzaktan eritir. Mesafeni korumalısın.','',''],
['grup','tank',2,2026,'MAIN_MACE_HELL','OFF_TOWERSHIELD_UNDEAD',L('SET3'),PL('SET3'),L('ROYAL'),FW('MARTLOCK'),'w','a','Yaratıkları bir araya çeker ve aldıkları hasarı artırır.','Q Tehditkâr Eziş, W Hava Kompresörü',''],
['grup','sifa',1,2026,'MAIN_HOLYSTAFF','OFF_HORN_KEEPER',PL('SET3'),C_('SET2'),C_('SET1'),FW('LYMHURST'),'o','d','Acil şifası güçlü, ucuz ve öğrenmesi rahat.','Acil durumda Umutsuz Dua',''],
['grup','sifa',2,2026,'MAIN_HOLYSTAFF_AVALON','OFF_HORN_KEEPER',PL('UNDEAD'),C_('ROYAL'),L('MORGANA'),FW('LYMHURST'),'o','k','Hızlı giden gruplar için hareketli şifacı.','',''],
['grup','sifa',2,2026,'2H_NATURESTAFF_HELL','',PL('SET3'),C_('SET2'),C_('SET1'),FW('LYMHURST'),'o','d','Sürekli iyileştirir. Şifayı hasar gelmeden önce bırakırsın.','Q Şifa, W Arındırma Şifası','yiyecek ve iksir'],
['grup','uzak',2,2026,'2H_INFERNOSTAFF_MORGANA','',L('SET3'),C_('ROYAL'),L('MORGANA'),FW('LYMHURST'),'s','z','Grup zindanının başlıca alan hasarı seti.','',''],
['grup','uzak',2,2026,'2H_ICECRYSTAL_UNDEAD','',L('SET3'),C_('SET1'),C_('ROYAL'),CI('MORGANA'),'o','z','Toplanmış yaratıklara büyük hasar verir ve dondurur.','','iksir'],
['grup','uzak',3,2026,'2H_BOW_KEEPER','',C_('KEEPER'),C_('KEEPER'),L('MORGANA'),FW('CAERLEON'),'s','z','Zırh kırarak gruba da hasar kazandırır.','',''],
['grup','yakin',2,2026,'2H_AXE_AVALON','',L('MORGANA'),L('ROYAL'),C_('MORGANA'),CI('AVALON'),'s','a','Düşmanı zayıflatır, herkesin vuruşu artar.','',''],
['grup','destek',2,2026,'2H_ARCANESTAFF','',L('SET3'),L('ROYAL'),C_('MORGANA'),FW('THETFORD'),'o','k','Yaratıkları dondurur, grubun daha rahat vurmasını sağlar.','',''],
['acik','yakin',1,2026,'MAIN_AXE','OFF_TORCH',L('SET2'),L('SET1'),PL('SET1'),FW('THETFORD'),'s','h','Vurdukça can doldurur, hata affeder. PvP öğrenmek için iyi.','Q Acı Öfke, W Adrenalin Takviyesi','pelerin'],
['acik','uzak',2,2026,'2H_WARBOW','',C_('AVALON'),L('SET3'),PL('SET1'),FW('THETFORD'),'s','z','Mesafeyi koruyarak yıprat. Yakıncılara karşı W için Ayaz Atışı seç.','Q Çoklu Atış, W Işık Işını','pelerin'],
['acik','yakin',3,2026,'2H_DUALSICKLE_UNDEAD','',L('MORGANA'),L('SET1'),L('SET3'),CI('UNDEAD'),'s','h','Ani hasar ve kaçış. Yük biriktirmeyi öğrenmek gerekir.','Q Zırh Koparma, W Zincirleme Biçme','pelerin'],
['acik','yakin',2,2026,'MAIN_RAPIER_MORGANA','OFF_HORN_KEEPER',L('SET1'),L('MORGANA'),C_('SET1'),CI('UNDEAD'),'y','h','Çok hareketli. Canı azalanı bitirir, zor durumda kaçar.','Q Ölümcül Darbe, W Atıl','yiyecek'],
['acik','tank',2,2026,'2H_HAMMER','',L('SET1'),PL('AVALON'),C_('AVALON'),CI('SMUGGLER'),'y','h','Dayanıklı, rakibi sürekli kontrol altında tutar.','Q Kuvvetli Savuruş, W Yavaşlatan Hücum',''],
['acik','uzak',2,2024,'MAIN_FIRESTAFF_KEEPER','OFF_BOOK',L('FEY'),C_('SET2'),PL('SET3'),CI('KEEPER'),'s','v','Kaçarken yakar, kovalayanı eritir.','',''],
['acik','yakin',2,2024,'2H_CLEAVER_HELL','',PL('AVALON'),L('AVALON'),PL('AVALON'),CI('UNDEAD'),'y','h','Dayanıklı kılıççı, kovalamada iyi.','',''],
['yoz','uzak',2,2024,'2H_BOW','',L('HELL'),L('SET1'),L('SET3'),FW('THETFORD'),'r','z','Uzaktan sürekli hasar, yaratıkları da hızlı keser.','',''],
['yoz','uzak',1,2024,'MAIN_FIRESTAFF','OFF_BOOK',L('SET2'),C_('SET2'),PL('SET3'),FW('THETFORD'),'o','z','Basit ve ucuz, yakarak yıpratır.','','ikincil'],
['yoz','yakin',2,2024,'2H_CLAYMORE','',C_('SET3'),C_('SET2'),PL('SET3'),FW('THETFORD'),'s','z','Yük biriktirip tek hamlede büyük vurur.','',''],
['yoz','uzak',2,2024,'MAIN_FROSTSTAFF','OFF_BOOK',C_('SET2'),C_('SET1'),PL('SET3'),CI('MORGANA'),'o','d','Dondurup mesafe açar, yakıncıyı bezdirir.','','ikincil'],
['yoz','yakin',2,2024,'2H_SPEAR','',C_('SET3'),C_('SET2'),C_('ROYAL'),CI('DEMON'),'s','z','Uzun menzilli yakın dövüş, vurdukça güçlenir.','',''],
['gank','yakin',1,2023,'MAIN_SPEAR','OFF_TORCH',L('SET2'),L('SET1'),PL('SET1'),FW('THETFORD'),'r','h','Yavaşlatıp yakalar. Ucuz, kaybetmesi dert değil.','',''],
['gank','yakin',2,2023,'MAIN_RAPIER_MORGANA','OFF_TORCH',C_('SET3'),L('SET3'),L('SET3'),CI('UNDEAD'),'s','h','Kaçan hedefi kovalamada çok iyi.','','pelerin'],
['gank','yakin',2,2023,'2H_DAGGERPAIR','',C_('HELL'),L('SET1'),C_('AVALON'),CI('UNDEAD'),'s','h','Kısa sürede çok hasar, ince zırhlı hedefler için.','',''],
['gank','uzak',2,2023,'MAIN_CURSEDSTAFF','OFF_BOOK',C_('SET1'),L('HELL'),PL('SET3'),FW('THETFORD'),'r','h','Kaçan hedefi lanetle eritir.','','ikincil'],
['zvz','uzak',2,2024,'2H_ICECRYSTAL_UNDEAD','',PL('SET2'),C_('SET1'),C_('SET2'),CI('MORGANA'),'o','d','Ön hatta toplanan düşmana alan hasarı.','',''],
['zvz','uzak',1,2024,'2H_CROSSBOWLARGE_MORGANA','',PL('SET2'),C_('SET2'),PL('SET1'),FW('THETFORD'),'o','d','Çok uzaktan geniş alana ateş eder, yeni başlayana uygun.','',''],
['zvz','yakin',3,2024,'2H_DUALSCIMITAR_UNDEAD','',L('ROYAL'),L('SET3'),C_('SET3'),FW('THETFORD'),'s','d','Doğru anda girersen toplu öldürür. Liderin sesini bekle.','',''],
['zvz','tank',2,2024,'2H_RAM_KEEPER','',C_('SET2'),PL('SET3'),L('SET2'),FW('FORTSTERLING'),'w','d','Zıplayıp kalabalığı sersemletir, saldırıyı başlatır.','',''],
['zvz','tank',1,2026,'2H_MACE','',PL('SET1'),PL('SET3'),PL('SET3'),FW('MARTLOCK'),'w','d','Savunma tankı, arkadaki şifacıları korur.','Q Savunma Darbesi, W Muhafız Rünü','ayakkabı ve yiyecek'],
['zvz','sifa',1,2026,'2H_HOLYSTAFF','',PL('SET3'),C_('SET2'),C_('SET1'),FW('LYMHURST'),'o','d','Toplu şifa verir, üstünüze atlayanı iter.','Q Cömert Şifa, W Kutsal Küre',''],
['zvz','sifa',2,2022,'2H_WILDSTAFF','',L('SET1'),C_('SET2'),C_('SET1'),FW('MARTLOCK'),'o','d','Kalabalık gruba geniş alan şifası.','',''],
['zvz','destek',2,2026,'2H_ENIGMATICSTAFF','',PL('SET3'),C_('SET2'),C_('SET1'),FW('LYMHURST'),'o','d','Gruba kalkan atar, engelleri temizler.','Q Arkana Koruması, W Motive Edici Arındırma','başlık ve yiyecek'],
['topla','yakin',1,2026,'2H_DOUBLEBLADEDSTAFF','','*','*','*','*','p','g','Hızlı kaçış silahı. Turta toplama verimini artırır.','',''],
['topla','yakin',2,2026,'MAIN_RAPIER_MORGANA','OFF_HORN_KEEPER','*','*','*','*','p','g','Atılarak uzaklaşır, sıkışırsan karşılık da verirsin.','Q Ölümcül Darbe, W Atıl',''],
['topla','yakin',2,2026,'2H_KNUCKLES_SET2','','*','*','*','*','p','d','Çok hareketli, peşindekini sersemletir.','','']
].map(a=>({a:a[0],r:a[1],l:a[2],y:a[3],w:a[4],o:a[5],head:a[6],armor:a[7],shoes:a[8],c:a[9],f:FO[a[10]],p:PO[a[11]],t:a[12],q:a[13],d:a[14]}));
/* set -> yuva: esya ailesi */
function aile(s,res){const g=s.head==='*';return{mainhand:s.w,offhand:s.o,head:g?'HEAD_GATHERER_'+res:'HEAD_'+s.head,armor:g?'ARMOR_GATHERER_'+res:'ARMOR_'+s.armor,shoes:g?'SHOES_GATHERER_'+res:'SHOES_'+s.shoes,cape:g?'BACKPACK_GATHERER_'+res:s.c,food:s.f,potion:s.p,bag:'BAG'}}
const FAM=new Map();for(const i of IT){const m=/^T(\d)_(.+?)(?:@(\d))?$/.exec(i.u);if(m&&i.slot){let a=FAM.get(m[2]);if(!a)FAM.set(m[2],a=[]);a.push(i)}}
const ADET={food:1,potion:5};
/* aile kodlari + fiyat(esya)->sayi|0 ; butceye sigan en guclu dizilim. Guc = kademe + efsun (her ikisi de esya gucunu 100 artirir) */
function diz(fam,max,butce,fiyat){const out={},ad={},sl=[];let top=0,miss=0;const tuk=[];
  for(const k in fam){if(!fam[k])continue;const l=(FAM.get(fam[k])||[]).filter(i=>i.slot===k&&(k==='food'||k==='potion'?i.e===0:i.t>=4&&i.t<=max&&i.e<=3));if(!l.length){miss++;continue}
    const o=l.map(i=>({i,p:fiyat(i),g:i.t+i.e})).filter(x=>x.p>0).sort((a,b)=>a.p-b.p||b.g-a.g);
    if(!o.length){out[k]=l.slice().sort((a,b)=>a.t-b.t||a.e-b.e)[0];miss++;continue}
    if(k==='food'||k==='potion'){tuk.push({k,o});continue}
    if(k==='bag'){out[k]=o[0].i;top+=o[0].p;continue}
    const u=[];let g=-1;for(const x of o)if(x.g>g){u.push(x);g=x.g}sl.push({k,u,n:0,w:k==='mainhand'&&u[0].i.h2?2:1});top+=u[0].p}
  for(const{k,o}of tuk){let n=ADET[k],c=o.filter(x=>x.p*n<=butce*.05).sort((a,b)=>b.g-a.g)[0];if(!c){c=o[0];n=Math.max(1,Math.min(n,Math.floor(butce*.05/c.p)))}out[k]=c.i;ad[k]=n;top+=c.p*n}
  for(;;){let b=null;for(const s of sl)for(let j=s.n+1;j<s.u.length;j++){const dp=s.u[j].p-s.u[s.n].p,v=(s.u[j].g-s.u[s.n].g)*s.w/Math.max(dp,1);if(top+dp<=butce&&(!b||v>b.v))b={s,j,dp,v}}if(!b)break;b.s.n=b.j;top+=b.dp}
  for(const s of sl)out[s.k]=s.u[s.n].i;const ws=sl.reduce((a,s)=>a+s.w,0);return{e:out,ad,top,miss,guc:ws?sl.reduce((a,s)=>a+s.u[s.n].g*s.w,0)/ws:0}}
const aday=(fam,max)=>{const o=[];for(const k in fam)for(const i of FAM.get(fam[k])||[])if(i.slot===k&&(k==='food'||k==='potion'?i.e===0:k==='bag'?i.t>=4&&i.t<=max&&i.e===0:i.t>=4&&i.t<=max&&i.e<=3))o.push(i.u);return o};
if(typeof module!=='undefined')Object.assign(module.exports,{SETS,FAM,aile,diz,aday,KAY,DO,ROL});

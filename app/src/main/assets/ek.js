'use strict';
/* Kervan 1.8 ekleri: esya bulucu, fiyat alarmi, karaborsa, tasima plani, oyuncu/lonca, hedefler */

/* ================= ESYA BUL: arama + kategori ================= */
const ESA={kask:['baslik','migfer','kapusan','kapuson','helmet','hood','cowl'],sapka:['baslik','migfer','kapuson'],ayakkabi:['ayakkabi','bot','carik','shoes','boots','sandals'],bot:['bot','boots'],zirh:['zirh','cubbe','ceket','armor','robe','jacket'],
  canta:['canta','bag'],at:['at ','horse'],oküz:['okuz','ox'],okuz:['okuz','ox'],kilic:['kilic','sword'],yay:['yay ','yayi','bow'],asa:['asa','staff'],kalkan:['kalkan','shield'],iksir:['iksir','potion'],yemek:['corba','salata','turta','omlet','guveç','sandvic','yahni','food']};
const BUI={};const bul=c=>BUI[c]||(BUI[c]={q:'',k:{a:'',b:'',g:''},t:0,e:0,s:0});
const KICO=[];
function katIkon(n){if(KICO[n]!==undefined)return KICO[n];let b=null;for(const i of IT)if(i.c===n&&!i.e){if(!b||(i.t===4&&b.t!==4))b=i;if(b.t===4)break}return KICO[n]=b}
function bulFiltre(c){return c==='pick'&&PK?pkF:(i=>i.c>=0)}
function bulAyr(q){q=fold(q.trim());let t=0,e=-1;const m=/(?:^|\s)(?:t|tier ?)?([1-8])(?:[.@]([0-4]))?(?=\s|$)/.exec(q);if(m){t=+m[1];if(m[2]!=null)e=+m[2];q=q.replace(m[0],' ')}
  return{w:q.split(/\s+/).filter(Boolean),t,e}}
/* bir harf eksik/fazla/yanlis yazilmissa da bulur */
function yakin(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,f=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++f>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return f+(a.length-i)+(b.length-j)<=1}
function bulSonuc(c){hazir();const s=bul(c),f=bulFiltre(c),p=bulAyr(s.q),yl=kAl(s.k),t=p.t||s.t,e=p.e>=0?p.e:s.e,w=p.w;
  const uy=(i,h)=>w.every(x=>{const al=ESA[x];return h.includes(x)||(al&&al.some(y=>h.includes(y)))});
  let r=[];for(const i of IT)if((i.e===e||!i.e&&e&&!variant(i,i.t,e))&&(!t||i.t===t)&&f(i)&&kUy(i,yl)&&uy(i,i.h))r.push(i);
  let tah=false;if(!r.length&&w.length){for(const i of IT){if(i.e!==e||(t&&i.t!==t)||!f(i)||!kUy(i,yl))continue;const k=i.h.split(/[\s'’()-]+/);if(w.every(x=>i.h.includes(x)||x.length>=4&&k.some(y=>yakin(x,y.slice(0,x.length+1))||yakin(x,y))))r.push(i)}tah=r.length>0}
  if(w.length){const puan=i=>{const k=i.h.split(/\s+/);let p=0;for(const x of w)p+=k.some(y=>y===x||y.startsWith(x)&&y.length-x.length<=2)?3:k.some(y=>y.startsWith(x))?2:1;return p};r.forEach(i=>{i._p=puan(i);const al=fold(altAd(i));if(w.some(x=>al.startsWith(x.slice(0,Math.max(3,x.length-1)))))i._p+=2});r.sort((a,b)=>b._p-a._p||a.c-b.c||a.b-b.b||a.t-b.t||a.e-b.e)}
  else r.sort((a,b)=>a.c-b.c||a.b-b.b||a.g-b.g||a.t-b.t);
  return{r,tah,t,e}}
const enUcuz=u=>{const b=CITIES.map(c=>pr(u,c,1).s).filter(Boolean);return b.length?Math.min(...b):0};
const bulSat=(c,i)=>{const p=enUcuz(i.u);return`<button class="it" ${A('bsec',{c,u:i.u})}>${slot(i)}<div><div class="nm">${esc(i.n)}</div>${tn(i)}<span class="mut">${altAd(i)}</span></div>${p?`<div class="r"><b>${K(p)}</b><div class="ag">en ucuz</div></div>`:''}</button>`};
const bosBul=c=>{const s=bul(c);return!s.q.trim()&&!s.k.a};
function bulKat(c){const s=bul(c),f=bulFiltre(c),uy=p=>{const z='bul'+(c==='pick'&&PK?(PK.opt.slot||'')+(PK.opt.craft?'c':''):'')+p.join();if(!KS.has(z))KS.set(z,IT.some(i=>i.c>=0&&kUy(i,p)&&f(i)));return KS.get(z)};
  const[a,b]=kAl(s.k),Ak=D.tree[a],se=(k,ops,v,dis)=>`<select class="bs${v!==''&&v!==0&&v!=null?' dolu':''}" data-bsel="${k}" data-c="${c}" ${dis?'disabled':''}>${ops.map(([x,l])=>`<option value="${esc(String(x))}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const kats=D.tree.map((x,n)=>[x,n]).filter(([x,n])=>uy([n,-1,-1])).map(([x])=>[x[0],x[1]]);
  const alts=Ak?Ak[2].map((x,n)=>[x,n]).filter(([x,n])=>uy([a,n,-1])).map(([x])=>[x[0],x[1]]):[];
  const turs=Ak&&b>=0?Ak[2][b][2].map((x,n)=>[x,n]).filter(([x,n])=>uy([a,b,n])).map(([x])=>[x[0],x[1]]):[];
  return`<div class="bfilt">${se('a',[['','Tüm kategoriler'],...kats],s.k.a)}${se('b',[['',Ak?'Tüm alt kategoriler':'Alt kategori'],...alts],s.k.b,!Ak||alts.length<2)}
  ${turs.length>1?`<div class="tam">${se('g',[['','Tüm türler'],...turs],s.k.g)}</div>`:''}
  ${se('t',[[0,'Tüm kademeler'],...[1,2,3,4,5,6,7,8].map(t=>[t,'Kademe '+t+' (T'+t+')'])],s.t)}${se('e',[[0,'Efsunsuz (.0)'],[1,'Efsun 1 (.1)'],[2,'Efsun 2 (.2)'],[3,'Efsun 3 (.3)'],[4,'Efsun 4 (.4)']],s.e)}</div>`}
const SAYFA=10;
const sayfaBar=(c,p,n)=>n>1?`<div class="sayfa"><button ${A('bsy',{c,v:p-1})} ${p>0?'':'disabled'} aria-label="Önceki sayfa">‹</button><span>Sayfa <b>${p+1}</b> / ${n}</span><button ${A('bsy',{c,v:p+1})} ${p<n-1?'':'disabled'} aria-label="Sonraki sayfa">›</button></div>`:'';
function bulListe(c){const s=bul(c);if(c==='pazar'&&bosBul(c))return'';
  let o=bulSonuc(c),dis='';if(!o.r.length&&s.k.a&&s.q.trim()){const k=s.k;s.k={a:'',b:'',g:''};const o2=bulSonuc(c);s.k=k;if(o2.r.length){o=o2;dis=`<div class="note">${esc((D.tree.find(x=>x[0]===k.a)||['',''])[1])} içinde yok; bütün kategorilerden sonuçlar.</div>`}}
  const r=o.r,n=Math.max(1,Math.ceil(r.length/SAYFA));if(s.s>=n)s.s=n-1;if(s.s<0)s.s=0;
  const fz=s.k.a||s.t||s.e;let h=dis+`<div class="bsay"><span class="mut">${o.tah?'Benzer adlar: ':''}<b>${F(r.length)}</b> eşya</span>${fz||s.q?`<button ${A('bsifir',{c})}>Filtreleri sıfırla</button>`:''}</div>`;
  if(!r.length)return h+`<div class="empty">Eşleşen eşya yok.${s.k.a&&s.q.trim()?`<button class="b2 mt" style="width:100%" ${A('bhepsi',{c})}>Bütün kategorilerde ara</button>`:s.t||s.e?' Kademe ya da efsun seçimini değiştirmeyi dene.':' Başka bir ad dene; Türkçe ya da İngilizce yazabilirsin.'}</div>`;
  return h+`<div class="blist">${r.slice(s.s*SAYFA,s.s*SAYFA+SAYFA).map(i=>bulSat(c,i)).join('')}</div>`+sayfaBar(c,s.s,n)}
function bulHtml(c,ph){const s=bul(c);return`<div class="bul"><div class="ara"><svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 015.600 11.200l5 5-1.600 1.600-5-5A7 7 0 1110 3zm0 2.200a4.800 4.800 0 100 9.600 4.800 4.800 0 000-9.600z"/></svg><input class="in" id="bq_${c}" data-bul="${c}" type="search" enterkeyhint="search" autocomplete="off" value="${esc(s.q)}" placeholder="${ph||'Ara: kılıç, t6 çanta, 5.1 yay'}">${s.q?`<button class="sil" ${A('bsil',{c})} aria-label="Aramayı sil">×</button>`:''}</div>
<div id="bk_${c}">${bulKat(c)}</div><div id="br_${c}">${bulListe(c)}</div></div>`}
function bulYenile(c,tam){const r=$('#br_'+c);if(!r)return;if(tam){const k=$('#bk_'+c);k&&(k.innerHTML=bulKat(c))}r.innerHTML=bulListe(c)}
/* secim degisince: pazar sayfasi bos/dolu gecis yapiyorsa tum sayfa, degilse sadece liste */
function bulDegis(c,once){if(c==='pick')bulYenile(c,1);else if(once!==bosBul(c))draw();else bulYenile(c,1)}
pick=function(title,f,opt){hazir();PK={f,opt:opt||{}};const s=bul('pick');s.q='';s.k={a:'',b:'',g:''};s.s=0;s.e=opt&&opt.e!=null?opt.e:0;s.t=opt&&opt.slot?0:S.pt||0;
  if(opt&&opt.slot){const cs=[...new Set(IT.filter(i=>i.c>=0&&i.slot===opt.slot).map(i=>i.c))];if(cs.length===1)s.k.a=D.tree[cs[0]][0]}
  modal(title,bulHtml('pick','Eşya adı yaz'),true)};
Object.assign(ACT,{
  bk:d=>{const s=bul(d.c),o=bosBul(d.c);s.k=s.k.a===d.v?{a:'',b:'',g:''}:{a:d.v,b:'',g:''};s.s=0;bulDegis(d.c,o)},
  bb:d=>{const s=bul(d.c);s.k={a:s.k.a,b:d.v,g:''};s.s=0;bulDegis(d.c,0)},bg:d=>{const s=bul(d.c);s.k.g=d.v;s.s=0;bulDegis(d.c,0)},
  btk:d=>{const s=bul(d.c);s.t=+d.v;if(d.c==='pick'){S.pt=s.t;save()}s.s=0;bulYenile(d.c,1)},bef:d=>{const s=bul(d.c);s.e=+d.v;s.s=0;bulYenile(d.c,1)},
  bsil:d=>{const s=bul(d.c),o=bosBul(d.c);s.q='';s.s=0;bulDegis(d.c,o);const i=$('#bq_'+d.c);i&&i.focus()},
  bsifir:d=>{const s=bul(d.c),o=bosBul(d.c);s.q='';s.k={a:'',b:'',g:''};s.t=0;s.e=0;s.s=0;bulDegis(d.c,o)},
  bhepsi:d=>{const s=bul(d.c);s.k={a:'',b:'',g:''};s.s=0;bulDegis(d.c,0)},
  bsy:d=>{bul(d.c).s=+d.v;bulYenile(d.c);const r=$('#br_'+d.c);r&&r.scrollIntoView({block:'start'})},bara:d=>{const s=bul(d.c);s.q=d.v;s.s=0;draw()},
  bsec:d=>{const s=bul(d.c),q=s.q.trim();if(q&&q.length>1){S.ara=[q,...S.ara.filter(x=>x!==q)].slice(0,6);save()}if(d.c==='pick')PK.f(IDX.get(d.u));else{M.q=1;openItem(d.u)}},
  find:()=>{tab='pazar';sub.pazar='fiyat';M.u=null;draw(1);setTimeout(()=>{const i=$('#bq_pazar');i&&i.focus()},60)}});
document.addEventListener('input',e=>{const c=e.target.dataset&&e.target.dataset.bul;if(!c)return;const s=bul(c),o=bosBul(c);s.q=e.target.value;s.s=0;clearTimeout(bulYenile.t);
  bulYenile.t=setTimeout(()=>{if(c==='pazar'&&o!==bosBul(c)){const el=e.target,p=el.selectionStart;draw();const n=$('#bq_pazar');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}else bulYenile(c)},130)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.bul)e.target.blur()});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.bsel;if(!k)return;const c=e.target.dataset.c,s=bul(c),o=bosBul(c),v=e.target.value;
  if(k==='a')s.k={a:v,b:'',g:''};else if(k==='b')s.k={a:s.k.a,b:v,g:''};else if(k==='g')s.k.g=v;else if(k==='t'){s.t=+v;if(c==='pick'){S.pt=s.t;save()}}else if(k==='e')s.e=+v;s.s=0;bulDegis(c,o)});

/* ================= PAZAR ================= */
V.pazar=()=>seg('sub',[['fiyat','Eşya ara'],['alarm','Alarmlar'+(almTut().length?' ('+almTut().length+')':'')],['altin','Altın']],sub.pazar)+(sub.pazar==='alarm'?vAlarm():sub.pazar==='altin'?vAltin():vFiyat());
const vFiyatEski=vFiyat;
vFiyat=function(){if(M.u)return vFiyatEski();const l=u=>{const i=IDX.get(u);if(!i)return'';const p=enUcuz(u);return`<button class="it" ${A('open',{u})}>${slot(i)}<div><div class="nm">${esc(i.n)}</div>${tn(i)}</div><div class="r">${p?`<b>${F(p)}</b><div class="ag">en ucuz</div>`:''}</div></button>`};
  const b=bosBul('pazar');return pap('Eşya ara',bulHtml('pazar'))+(b?oneriKart()+pap('Favorilerin',S.fav.length?S.fav.map(l).join(''):'<p class="mut">Bir eşyayı açıp yıldıza dokunursan burada durur.</p>',S.fav.length?`<button ${A('favref')}>Yenile</button>`:'')+(S.rec.length?pap('Son baktıkların',S.rec.slice(0,8).map(l).join('')):''):'')};

/* ================= FIYAT ALARMI ================= */
const almKos=a=>{const l=a.c?[a.c]:ALLC;let en=null;for(const c of l){const x=pr(a.u,c,1),p=a.tip==='alti'?x.s:x.b,d=a.tip==='alti'?x.sd:x.bd;if(!p||Date.now()-d>6*36e5)continue;if(a.tip==='alti'?p<=a.p&&(!en||p<en.p):p>=a.p&&(!en||p>en.p))en={p,c}}return en};
const almTut=()=>S.alm.filter(a=>IDX.get(a.u)&&almKos(a));
function almSync(){save();if(N&&N.setPriceAlarms)N.setPriceAlarms(JSON.stringify({srv:HOST[S.srv||'eu'],l:S.alm.filter(a=>IDX.get(a.u)).map(a=>({id:a.id,u:a.u,n:IDX.get(a.u).n,c:a.c,tip:a.tip,p:a.p}))}))}
let AF=null,AL={busy:0,t:0};
function almForm(a){const i=IDX.get(a.u),rows=ALLC.map(c=>({c,...pr(i.u,c,1)})),ss=rows.filter(r=>r.s),bb=rows.filter(r=>r.b);AF=Object.assign({},a);
  const mn=ss.length?ss.reduce((x,y)=>x.s<=y.s?x:y):null,mx=bb.length?bb.reduce((x,y)=>x.b>=y.b?x:y):null;
  modal(a.id?'Alarmı düzenle':'Fiyat alarmı kur',`<div class="row"><span class="fx">${slot(i,'big')}</span><div><div class="nm">${esc(i.n)}</div>${tn(i)}<div class="mut">${mn?`En ucuz ilan: <b>${F(mn.s)}</b> (${cn(mn.c)})`:'Satış ilanı görünmüyor'}<br>${mx?`En yüksek alım emri: <b>${F(mx.b)}</b> (${cn(mx.c)})`:''}</div></div></div>
  <div class="lb mt">Ne zaman haber vereyim?</div>${seg('atip',[['alti','Ucuzlayınca'],['ustu','Alım emri yükselince']],AF.tip)}
  <p class="mut">${AF.tip==='alti'?'Pazarda bu fiyattan ya da daha ucuza satan biri çıkınca haber veririm. Al, kâr et.':'Biri bu fiyattan ya da daha pahalıya alım emri verince haber veririm. Elindekini hemen satarsın.'}</p>
  <label class="f">Hangi şehirde${sel('acity',[['','Herhangi bir şehirde'],...ALLC.map(c=>[c,cn(c)])],AF.c)}</label>
  <label class="f">${AF.tip==='alti'?'Bu fiyatın altına düşerse':'Bu fiyatın üstüne çıkarsa'}<input class="in" id="ap" inputmode="text" autocomplete="off" placeholder="örneğin 5000 ya da 5k" value="${AF.p?F(AF.p):''}"></label>
  <button class="btn" ${A('asave')}>${a.id?'Kaydet':'Alarmı kur'}</button>${a.id?`<button class="b2 dng mt" style="width:100%" ${A('adel')}>Alarmı sil</button>`:''}
  <p class="mut mt">Uygulama kapalıyken de yaklaşık yarım saatte bir bakarım. Aynı alarm için en fazla 3 saatte bir bildirim gelir. Normal kalite fiyatlarına bakılır.</p>`)}
const yuvar=v=>{const k=v>=1e5?1000:v>=1e4?100:v>=1e3?10:1;return Math.round(v/k)*k};
function vAlarm(){if(S.alm.length&&!AL.busy&&Date.now()-AL.t>5*6e4)setTimeout(almYenile);
  const l=S.alm.filter(a=>IDX.get(a.u));
  return(N&&N.canNotify&&!N.canNotify()?`<div class="pap"><p><b>Bildirimler kapalı.</b> Alarm tutunca haber verebilmem için izin ver.</p><button class="btn" ${A('notif')}>Bildirime izin ver</button></div>`:'')
  +pap('Fiyat alarmların',`<p class="mut">Bir eşya istediğin fiyata düşünce ya da alım emri yükselince telefonuna bildirim gelir.</p>${AL.busy?spin:''}${l.length?l.map(a=>{const i=IDX.get(a.u),k=almKos(a),x=a.c?pr(a.u,a.c,1):null,simdi=a.tip==='alti'?(a.c?x.s:enUcuz(a.u)):(a.c?x.b:Math.max(0,...ALLC.map(c=>pr(a.u,c,1).b||0)));
    return`<button class="it" ${A('aedit',{id:a.id})}>${slot(i)}<div><div class="nm">${esc(i.n)}</div>${tn(i)}<div class="mut">${a.c?cn(a.c):'Her şehir'} · ${a.tip==='alti'?`<b>${F(a.p)}</b> altına inerse`:`alım emri <b>${F(a.p)}</b> üstüne çıkarsa`}</div>${k?`<span class="tag g">Tuttu: ${cn(k.c)} ${F(k.p)}</span>`:simdi?`<div class="ag">Şu an ${a.tip==='alti'?'en ucuz':'en yüksek alım'} ${F(simdi)}</div>`:''}</div><div class="r">${k?'<b class="pos big">✓</b>':''}</div></button>`}).join(''):`<div class="empty"><p>Henüz alarm yok. Bir eşyayı açıp "Fiyat alarmı kur" düğmesine dokun.</p></div>`}
  <button class="btn mt" ${A('anew')}>Yeni alarm kur</button>${l.length?`<button class="b2 mt" style="width:100%" ${A('aref')}>Fiyatları şimdi kontrol et</button>`:''}`)}
async function almYenile(){AL.busy=1;AL.t=Date.now();if(tab==='pazar'&&sub.pazar==='alarm')draw();try{await prices([...new Set(S.alm.map(a=>a.u))],[1],true)}catch(e){toast(e.message)}AL.busy=0;if(tab==='pazar'&&!$('#modal').classList.contains('on'))draw()}
Object.assign(ACT,{alarm:()=>{const i=IDX.get(M.u),mn=enUcuz(i.u);almForm({id:0,u:i.u,c:'',tip:'alti',p:mn?yuvar(mn*.9):0})},
  anew:()=>pick('Hangi eşya için?',i=>{closeM();prices([i.u],[1]).catch(()=>{}).then(()=>{const mn=enUcuz(i.u);almForm({id:0,u:i.u,c:'',tip:'alti',p:mn?yuvar(mn*.9):0})})}),
  aedit:d=>{const a=S.alm.find(x=>x.id==d.id);a&&almForm(a)},aref:()=>{AL.t=0;almYenile();N&&N.checkPriceAlarms&&N.checkPriceAlarms()},
  atip:d=>{AF.tip=d.v;AF.p=P($('#ap').value);AF.c=$('#modal [data-chg=acity]').value;const y=$('#modal .bd').scrollTop;almForm(Object.assign({},AF));$('#modal .bd').scrollTop=y},
  asave:()=>{const p=P($('#ap').value);if(p<=0){toast('Bir fiyat yaz');return}AF.p=p;AF.c=$('#modal [data-chg=acity]').value;if(AF.id)S.alm=S.alm.map(x=>x.id===AF.id?AF:x);else{AF.id=Date.now()%2e9;S.alm.push(AF)}almSync();closeM();sub.pazar='alarm';tab='pazar';M.u=null;draw(1);toast('Alarm kuruldu');if(N&&N.canNotify&&!N.canNotify())N.askNotify()},
  adel:()=>{const id=AF.id;ask('Alarmı sil','Bu fiyat alarmı silinecek.','Sil',()=>{S.alm=S.alm.filter(x=>x.id!==id);almSync();closeM();draw()})}});
CHM.acity=v=>{AF&&(AF.c=v)};
window.__git=t=>{if(t==='alarm'){closeM();tab='pazar';sub.pazar='alarm';M.u=null;AL.t=0;draw(1)}};


/* ================= SADE EKRAN YARDIMCILARI (2.2) ================= */
const AYR={};
const ayar=(id,ozet,h)=>`<details class="ayr" data-ayr="${id}" ${AYR[id]?'open':''}><summary><svg viewBox="0 0 24 24"><path d="M10.300 2h3.400l.5 2.600 1.800.8 2.200-1.500 2.400 2.400-1.500 2.200.8 1.800 2.600.5v3.400l-2.600.5-.8 1.800 1.500 2.200-2.400 2.400-2.200-1.500-1.800.8-.5 2.600h-3.400l-.5-2.600-1.800-.8-2.200 1.500-2.400-2.400 1.500-2.200-.8-1.800L2 13.700v-3.400l2.600-.5.8-1.800-1.500-2.200 2.400-2.400 2.200 1.500 1.800-.8zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z"/></svg><b>Ayarlar</b><span>${esc(ozet)}</span></summary><div class="ayi">${h}</div></details>`;
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.ayr)AYR[d.dataset.ayr]=d.open},true);
const filtOzet=(k,t,e)=>kAd(k)+', '+t.map(x=>'T'+x).join(' ')+(e.length===1&&e[0]===0?'':', '+e.map(x=>'.'+x).join(' '));
const filtHtml=(kat,ti,ei,s)=>`<h3>Hangi eşyalar</h3>${kat}<div class="lb">Kademe</div>${chips(ti,[3,4,5,6,7,8].map(t=>[t,'T'+t]),s.t)}<div class="lb">Efsun</div>${chips(ei,[0,1,2,3,4].map(e=>[e,'.'+e]),s.e)}`;
const cokFazla=n=>n>ENCOK?`<p class="neg">Çok fazla eşya seçili (${F(n)}). Ayarlar'dan kategori ya da kademe daralt.</p>`:!n?'<p class="mut">Bu seçimde eşya yok. Ayarlar\'dan değiştir.</p>':'';
const sRow=(r,k)=>`<button class="it" ${A('tdet',{v:k})}>${slot(r.i)}<div><div class="nm">${esc(r.i.n)}</div><div class="yl">Al: ${cn(r.a)} <b>${F(r.p1)}</b> → Sat: ${cn(r.b)} <b>${F(r.gr<r.g?r.av:r.p2)}</b></div><div class="ag">${r.vol!=null?`Günde ~${F(r.vol)} satış · `:''}${n1.format(r.i.w)} kg${kirmizi(r.a,r.b)?' · <b class="neg">kırmızı bölge</b>':''}</div></div><div class="r"><div class="pos big">+${K(r.gr)}</div><div class="ag">adet başı</div></div></button>`;
/* ================= TICARET ================= */
V.ticaret=()=>seg('sub',[['yol','Şehirler'],['bm','Karaborsa'],['ucuz','Ucuz alış'],['tasi','Taşıma']],sub.ticaret)+(sub.ticaret==='bm'?vKara():sub.ticaret==='ucuz'?vUcuz():sub.ticaret==='tasi'?vTasi():vTicaret());
const tRow=(r,k,s)=>`<button class="it" ${A('tdet',{v:k})}>${slot(r.i)}<div><div class="nm">${esc(r.i.n)}</div>${tn(r.i)}<div class="yol"><span>Al <b>${cn(r.a)}</b> ${F(r.p1)}</span><span>Sat <b>${cn(r.b)}</b> ${F(r.gr<r.g?r.av:r.p2)}</span></div><div>${age(Math.min(r.d1,r.d2))} <span class="ag">· ${n1.format(r.i.w)} kg</span></div>${yolTag(r)}</div><div class="r"><div class="pos big">+${K(r.gr)}</div>%${F(r.pr)}<div class="ag">adet başı</div>${s==='kg'?`<div class="ag">kg başı ${K(r.gr/(r.i.w||1))}</div>`:''}</div></button>`;
function vKara(){const s=S.tic,n=pool(s.k,s.t,s.e).length,key=S.srv+JSON.stringify([s.k,s.t,s.e]);if(Z.key!==key&&!Z.busy&&!Z.err&&n&&n<=ENCOK)setTimeout(ticaret);
  const o=Z.res&&Z.key===key?ticGoster('bm'):null;
  return pap('Karaborsa',`<p class="mut">Şehirden ekipman al, Caerleon'daki Karaborsa'ya hemen sat. Yol kırmızı bölgeden geçer.</p>
  <label class="f">Nereden alacaksın${sel('bfrom',[['','Her şehir'],...S.cities.filter(c=>c!=='Caerleon').map(c=>[c,c])],S.bmf||'')}</label>
  ${ayar('bm',filtOzet(s.k,s.t,s.e),`<label class="f">Nasıl alacaksın${sel('tbuy',[['now','Hemen al'],['order','Alım emri ver']],s.buy)}</label><div class="lb">Sırala</div>${chips('tsort',[['kar','En çok kâr'],['yuzde','Yüzde'],['kg','Kg başı kâr'],['hacim','Çok satılan']],s.sort)}${filtHtml(katSec('tc',s.k),'tt','te',s)}`)}
  ${cokFazla(n)}${Z.busy?cub(Z.p):''}`,Z.busy?'':`<button ${A('tara')}>Yenile</button>`)+(Z.err?errb(Z.err):'')
  +(o?pap(`Fırsatlar (${o.length})`,o.length?o.map((r,k)=>sRow(r,k)).join('')+`<p class="mut c mt">Karaborsa fiyatı hızlı değişir; yola çıkmadan oyunda bak.</p>`:'<div class="empty">Şu an Karaborsa\'ya kârlı satış yok. Ayarlar\'dan kademe değiştirebilirsin.</div>'):'')}
CHG.bfrom=v=>S.bmf=v;
/* --- tasima plani: bir seferde hangi esyadan kac tane --- */
let TP={sec:0};
function tasiHesap(){const s=S.tas,g=new Map();
  for(const x of Z.res){gk(x);if(!(x.gr>0)||x.vol<1||x.b===BM&&!S.tas.bm)continue;if(s.from&&x.a!==s.from)continue;const k=x.a+'|'+x.b;if(!g.has(k))g.set(k,[]);g.get(k).push(x)}
  const yol=[];const yog=x=>x.gr/Math.max(Math.max(.01,x.i.w)/s.kg,x.p1/s.bud);for(const[k,l]of g){l.sort((a,b)=>yog(b)-yog(a));let kg=s.kg,para=s.bud,kar=0;const al=[];
    for(const x of l){const tav=x.vol!=null?Math.max(1,Math.round(x.vol)):3,w=Math.max(.01,x.i.w),n=Math.min(tav,Math.floor(kg/w),Math.floor(para/x.p1));if(n<1)continue;al.push({x,n});kg-=n*w;para-=n*x.p1;kar+=n*x.gr;if(kg<1)break}
    if(al.length)yol.push({a:l[0].a,b:l[0].b,al,kar,kg:s.kg-kg,para:s.bud-para})}
  return yol.sort((a,b)=>b.kar-a.kar).slice(0,4)}
function vTasi(){const s=S.tic,n=pool(s.k,s.t,s.e).length,key=S.srv+JSON.stringify([s.k,s.t,s.e]);if(Z.key!==key&&!Z.busy&&!Z.err&&n&&n<=ENCOK)setTimeout(ticaret);
  const y=Z.res&&Z.key===key&&!Z.busy?tasiHesap():null,t=S.tas;
  if(y){const eks=[];y.slice(0,3).forEach(p=>p.al.forEach(z=>{if(z.x.vol==null&&!z.x.mq)eks.push(z.x)}));if(eks.length){eks.forEach(x=>x.mq=1);marks(eks,x=>x.i.u,x=>x.b,x=>x.p2,()=>1).then(()=>{if(tab==='ticaret'&&sub.ticaret==='tasi'&&!$('#modal').classList.contains('on'))draw()})}}
  const p=y&&y[Math.min(TP.sec,y.length-1)];
  return pap('Taşıma planı',`<p class="mut">Ne kadar taşıyabildiğini ve paranı yaz; tek seferde ne alıp nereye götüreceğini söyleyeyim.</p>
  <div class="row"><label class="f">Taşıma kapasiten (kg)${inp('skg',F(t.kg),'1000',1)}</label><label class="f">Bütçen${inp('sbud',F(t.bud),'1m')}</label></div>
  <p class="ag">Kapasite: oyunda envanterin altında yazan taşıma sınırı (binek ve çanta dahil).</p>
  ${ayar('tasi',(t.from||'Her şehirden')+(t.bm?', Karaborsa dahil':''),`<div class="row"><label class="f">Nereden yola çıkacaksın${sel('sfrom',[['','Fark etmez'],...S.cities.map(c=>[c,c])],t.from)}</label><label class="f">Karaborsa${sel('sbm',[['1','Dahil'],['0','Dahil değil']],t.bm?'1':'0')}</label></div><p class="mut">Her eşyadan en fazla bir günlük satış adedi kadar alınır.</p>`)}${Z.busy?cub(Z.p):Z.err?errb(Z.err):!y?spin:''}`)
  +(y?y.length?pap(`${cn(p.a)} → ${cn(p.b)}`,`${y.length>1?`<div class="kay alt">${y.map((q,k)=>`<button class="${q===p?'on':''}" ${A('tsec',{v:k})}>${cn(q.a)} → ${cn(q.b)} +${K(q.kar)}</button>`).join('')}</div>`:''}
    ${kirmizi(p.a,p.b)?'<div class="note err">Bu yol kırmızı bölgeden geçiyor. Öldürülürsen taşıdığını kaybedersin.</div>':''}
    <ol class="plan"><li><b>${cn(p.a)}'da al</b>${p.al.map(z=>`<div class="tl">${slot(z.x.i,'sm')}<div><b>${z.n} ×</b> ${esc(z.x.i.n)} ${tn(z.x.i)}<div class="ag">${S.tic.buy==='order'?'alım emri':'tanesi'} ${F(z.x.p1)} · ${n1.format(z.x.i.w*z.n)} kg${z.x.vol!=null?` · günde ~${F(z.x.vol)} satılıyor`:''}</div></div><b class="pos">+${K(z.n*z.x.gr)}</b></div>`).join('')}</li>
    <li><b>${cn(p.b)}'a götür</b><div>Toplam ${n1.format(p.kg)} kg / ${F(t.kg)} kg</div></li><li><b>${cn(p.b)}'da sat</b><div>${p.b===BM?'Karaborsa alım emirlerine hemen sat.':S.tic.mode==='now'?'Alım emirlerine hemen sat.':'Satış emri ver; satılması zaman alabilir.'}</div></li></ol>
    <div class="sum"><span>Harcayacağın</span><b>${F(p.para)}</b></div><div class="sum"><span>Ağırlık</span><b>${n1.format(p.kg)} kg</b></div>
    <div class="tot"><span>Beklenen kâr</span><span class="n">+${F(p.kar)}</span></div><p class="mut">Vergi düşülmüş; fiyatı şişkin ilanlarda 7 günlük ortalama kullanıldı. Alış ve satış şekli Şehirler sekmesindeki seçimdir.</p>`)
    :pap('Plan',`<div class="empty">Bu kapasite ve bütçeyle kârlı yük çıkmadı. Bütçeyi artır ya da başka şehir seç.</div>`):'')}
Object.assign(CHG,{skg:v=>{S.tas.kg=Math.max(1,P(v));TP.sec=0},sbud:v=>{S.tas.bud=Math.max(1000,P(v));TP.sec=0},sfrom:v=>{S.tas.from=v;TP.sec=0},sbm:v=>{S.tas.bm=v==='1';TP.sec=0}});
ACT.tsec=d=>{TP.sec=+d.v;draw()};

/* ================= OYUNCU VE LONCA ================= */
const gi=async p=>{let h;for(let k=0;k<2;k++)try{return JSON.parse(await raw(`https://${GH[S.srv||'eu']}.albiononline.com/api/gameinfo/${p}`))}catch(e){h=e;if(!k)await wait(1200)}throw new Error('Oyunun sunucusuna ulaşılamadı. Birazdan tekrar dene.')};
let OY={q:'',res:null,busy:0,err:''},OP=null,OG=null;
const eqI=x=>{if(!x||!x.Type)return null;return IDX.get(x.Type)||IDX.get(x.Type.replace(/@\d$/,''))||{u:x.Type,n:x.Type,t:+((/^T(\d)/.exec(x.Type)||[])[1]||0),e:+((/@(\d)$/.exec(x.Type)||[])[1]||0)}};
const eqRow=q=>q?`<div class="mini">${['MainHand','OffHand','Head','Armor','Shoes','Cape','Mount','Potion','Food'].map(k=>q[k]?slot(eqI(q[k]),'sm',q[k].Quality):'').join('')}</div>`:'';
const fame=(t,v)=>`<div>${t}<b>${K(v||0)}</b></div>`;
const zam=t=>{const m=(Date.now()-Date.parse(t))/6e4;return m<60?Math.max(1,Math.round(m))+' dk önce':m<2880?Math.round(m/60)+' sa önce':Math.round(m/1440)+' gün önce'};
V.oyuncu=()=>{if(OG)return vLonca();if(OP)return vOyuncu();
  return pap('Oyuncu ya da lonca ara',`<div class="row"><input class="in" id="oq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Oyuncu ya da lonca adı" value="${esc(OY.q)}"><button class="b2 fx" style="margin-top:4px;min-height:46px" ${A('oara')}>Ara</button></div><p class="mut">${SN[S.srv]||''} sunucusunda arar. Adın en az 3 harfini yaz.</p>
  ${OY.busy?spin:OY.err?errb(OY.err):OY.res?(()=>{const p=OY.res.players||[],g=OY.res.guilds||[];return(p.length?`<h3>Oyuncular</h3>${p.slice(0,20).map(x=>`<button class="it" ${A('oac',{id:x.Id,n:x.Name})}><span class="slot">⚔</span><div><div class="nm">${esc(x.Name)}</div><div class="mut">${esc(x.GuildName||'Loncasız')}${x.AllianceName?' · '+esc(x.AllianceName):''}</div></div><div class="r"><b>${K(x.KillFame)}</b><div class="ag">PvP şöhreti</div></div></button>`).join('')}`:'')
    +(g.length?`<h3>Loncalar</h3>${g.slice(0,10).map(x=>`<button class="it" ${A('ogac',{id:x.Id})}><span class="slot">⛨</span><div><div class="nm">${esc(x.Name)}</div><div class="mut">${esc(x.AllianceName||'İttifaksız')}</div></div><div class="r"><b>${K(x.KillFame)}</b><div class="ag">PvP şöhreti</div></div></button>`).join('')}`:'')||'<div class="empty">Bu adla oyuncu ya da lonca bulunamadı.</div>'})():''}`)
  +pap('Takip ettiklerin',S.tkp.length?S.tkp.map(x=>`<button class="it" ${A('oac',{id:x.id,n:x.n})}><span class="slot">${x.g?'⚔':'★'}</span><div><div class="nm">${esc(x.n)}</div><div class="mut">${x.g?esc(x.l||'Lonca'):esc(x.l||'Loncasız')}</div></div></button>`).join(''):'<p class="mut">Bir oyuncu ya da lonca sayfasında "Takip et"e dokunursan burada durur.</p>')};
async function oAra(){const q=($('#oq')||{}).value||OY.q;OY.q=q.trim();if(OY.q.length<3){toast('En az 3 harf yaz');return}OY.busy=1;OY.err='';OY.res=null;draw();try{OY.res=await gi('search?q='+encodeURIComponent(OY.q))}catch(e){OY.err=e.message}OY.busy=0;if(tab==='oyuncu')draw()}
async function oAc(id){OP={id,d:null,k:null,o:null,busy:1,err:'',s:'kill'};OG=null;tab='oyuncu';draw(1);const me=OP;
  try{me.d=await gi('players/'+id)}catch(e){me.err=e.message}if(OP!==me)return;me.busy=0;draw();
  try{const[k,o]=await Promise.all([gi(`players/${id}/kills`).catch(()=>[]),gi(`players/${id}/deaths`).catch(()=>[])]);me.k=k||[];me.o=o||[]}catch(e){me.k=me.k||[];me.o=me.o||[]}if(OP===me&&tab==='oyuncu')draw()}
const takipte=id=>S.tkp.some(x=>x.id===id);
function vOyuncu(){const o=OP,d=o.d,ls=s=>s&&s.Total||0;let h='';
  if(o.busy)h=spin;else if(o.err)h=errb(o.err);else if(d){const L=d.LifetimeStatistics||{},G=L.Gathering||{};
    h=`<div class="mut">${d.GuildName?`<button class="lnk" ${A('ogac',{id:d.GuildId})}>${esc(d.GuildName)}</button>`:'Loncasız'}${d.AllianceName?' · '+esc(d.AllianceName):''}</div>
    <div class="stat mt">${fame('PvP şöhreti',d.KillFame)}${fame('Ölüm şöhreti',d.DeathFame)}${fame('PvE şöhreti',ls(L.PvE))}${fame('Toplama',ls(G.All))}${fame('Üretim',ls(L.Crafting))}<div>Öldürme oranı<b>${d.FameRatio!=null?n2.format(d.FameRatio):'–'}</b></div></div>
    <button class="btn mt" ${A('otak')}>${takipte(o.id)?'Takibi bırak':'Takip et'}</button>`}
  const ev=o.s==='kill'?o.k:o.o;
  return pap(esc(d?d.Name:'Oyuncu'),h,`<button class="x" ${A('oback')} aria-label="Geri">×</button>`)
   +(d?pap('Son çatışmalar',`${seg('os',[['kill','Öldürdükleri'],['olum','Öldüğü']],o.s)}${ev==null?spin:ev.length?ev.slice(0,15).map((e,k)=>{const k2=o.s==='kill'?e.Victim:e.Killer;return`<button class="it" ${A('oev',{v:k})}>${slot(eqI(k2.Equipment&&k2.Equipment.MainHand))}<div><div class="nm">${o.s==='kill'?'':'Öldüren: '}${esc(k2.Name)}</div><div class="mut">${esc(k2.GuildName||'Loncasız')}</div><div class="ag">${zam(e.TimeStamp)} · güç ${F(k2.AverageItemPower)}${(e.numberOfParticipants||1)>1?` · ${e.numberOfParticipants} kişi`:' · teke tek'}</div></div><div class="r"><b>${K(e.TotalVictimKillFame)}</b><div class="ag">şöhret</div></div></button>`}).join(''):'<p class="mut">Son kayıtlarda çatışma yok.</p>'}`):'')}
function evDetay(e){const r=(t,p)=>`<h3>${t}: ${esc(p.Name)}</h3><div class="mut">${esc(p.GuildName||'Loncasız')} · güç ${F(p.AverageItemPower)}</div>${eqRow(p.Equipment)}`;
  modal('Çatışma',`<p>${new Date(e.TimeStamp).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})} · ${(e.numberOfParticipants||1)} katılımcı · ${F(e.TotalVictimKillFame)} şöhret</p>${r('Öldüren',e.Killer)}${r('Ölen',e.Victim)}
  <div class="row mt">${e.Killer.Id!==(OP&&OP.id)?`<button class="b2" ${A('oac',{id:e.Killer.Id,n:e.Killer.Name})}>${esc(e.Killer.Name)}</button>`:''}${e.Victim.Id!==(OP&&OP.id)?`<button class="b2" ${A('oac',{id:e.Victim.Id,n:e.Victim.Name})}>${esc(e.Victim.Name)}</button>`:''}</div>`)}
async function ogAc(id){OG={id,d:null,m:null,busy:1,err:''};tab='oyuncu';draw(1);const me=OG;try{const[d,m]=await Promise.all([gi('guilds/'+id),gi(`guilds/${id}/members`).catch(()=>[])]);me.d=d;me.m=(m||[]).sort((a,b)=>(b.KillFame||0)-(a.KillFame||0))}catch(e){me.err=e.message}me.busy=0;if(OG===me&&tab==='oyuncu')draw()}
function vLonca(){const o=OG,d=o.d;return pap(esc(d?d.Name:'Lonca'),o.busy?spin:o.err?errb(o.err):`<div class="mut">${d.AllianceName?esc(d.AllianceName)+(d.AllianceTag?' ['+esc(d.AllianceTag)+']':''):'İttifaksız'}${d.FounderName?' · Kurucu '+esc(d.FounderName):''}</div>
  <div class="stat mt">${fame('PvP şöhreti',d.killFame)}${fame('Ölüm şöhreti',d.DeathFame)}<div>Üye<b>${F(d.MemberCount||(o.m||[]).length)}</b></div><div>Kuruluş<b style="font-size:16px">${d.Founded?new Date(d.Founded).toLocaleDateString('tr-TR',{month:'short',year:'numeric'}):'–'}</b></div></div>
  <button class="btn mt" ${A('ogtak')}>${takipte(o.id)?'Takibi bırak':'Takip et'}</button>`,`<button class="x" ${A('oback')} aria-label="Geri">×</button>`)
  +(o.m&&o.m.length?pap(`Üyeler (${o.m.length})`,o.m.slice(0,100).map(x=>`<button class="it" ${A('oac',{id:x.Id,n:x.Name})}><div style="flex:1;min-width:0"><div class="nm">${esc(x.Name)}</div><div class="ag">PvE ${K(x.LifetimeStatistics&&x.LifetimeStatistics.PvE&&x.LifetimeStatistics.PvE.Total)}</div></div><div class="r"><b>${K(x.KillFame)}</b><div class="ag">PvP şöhreti</div></div></button>`).join('')):'')}
Object.assign(ACT,{oara:oAra,oac:d=>{closeM();oAc(d.id)},ogac:d=>{closeM();ogAc(d.id)},oback:()=>{if(OG&&OP&&OG.geri){OG=null}else{OP=null;OG=null}draw(1)},os:d=>{OP.s=d.v;draw()},oev:d=>{const l=OP.s==='kill'?OP.k:OP.o;l&&l[+d.v]&&evDetay(l[+d.v])},
  otak:()=>{const d=OP.d;if(takipte(OP.id))S.tkp=S.tkp.filter(x=>x.id!==OP.id);else S.tkp.unshift({id:OP.id,n:d.Name,l:d.GuildName||''});save();draw();toast(takipte(OP.id)?'Takip ediliyor':'Takip bırakıldı')},
  ogtak:()=>{const d=OG.d;if(takipte(OG.id))S.tkp=S.tkp.filter(x=>x.id!==OG.id);else S.tkp.unshift({id:OG.id,n:d.Name,g:1,l:d.AllianceName||'Lonca'});save();draw();toast(takipte(OG.id)?'Takip ediliyor':'Takip bırakıldı')}});
/* takip listesinde lonca da olabilir */
const oacEski=ACT.oac;ACT.oac=d=>{const x=S.tkp.find(y=>y.id===d.id);if(x&&x.g){closeM();ogAc(d.id)}else oacEski(d)};
/* loncadan oyuncuya gecince geri tusu loncaya donsun */
const oAcEski=oAc;oAc=function(id){const g=OG;oAcEski(id);if(g){OP.lonca=g}};
ACT.oback=()=>{if(OP&&OP.lonca){OG=OP.lonca;OP=null}else{OP=null;OG=null}draw(1)};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='oq'){e.preventDefault();oAra()}});

/* ================= DEFTER: hedefler ================= */
/* Defter sekmesi kaldırıldı (2.2); kayıtlar silinmedi */
let HF=null;
const hNet=h=>(h.m||0)+S.log.filter(x=>x.t>=h.bas).reduce((a,x)=>a+x.inc-x.exp,0);
function vHedef(){const l=S.hdf;return pap('Birikim hedeflerin',`<p class="mut">Almak istediğin bir set, binek ya da ada için hedef koy. Deftere yazdığın kazançlar hedefe eklenir.</p>${l.length?l.map(h=>{const v=hNet(h),p=Math.max(0,Math.min(1,v/h.p)),gun=Math.max(1,(Date.now()-h.bas)/864e5),hiz=(v-(h.m||0))/gun,kal=h.p-v;
  return`<button class="it" ${A('hed',{id:h.id})}><div style="flex:1;min-width:0"><div class="row"><b class="nm">${esc(h.ad)}</b><span class="r"><b>${K(v)}</b> / ${K(h.p)}</span></div><div class="bar ${p>=1?'ok':''}"><i style="width:${p*100}%"></i></div><div class="ag">${p>=1?'<b class="pos">Hedefe ulaştın!</b>':`Kalan ${F(kal)}${hiz>0&&gun>=1?` · bu hızla ~${Math.ceil(kal/hiz)} gün`:''}`}</div></div></button>`}).join(''):`<div class="empty"><p>Henüz hedef yok.</p></div>`}<button class="btn mt" ${A('hnew')}>Yeni hedef</button>`)}
function hForm(h){HF=Object.assign({},h);const bs=S.builds.map(b=>({b,t:bcost(b,'auto').t})).filter(x=>x.t>0);
  modal(h.id?'Hedefi düzenle':'Yeni hedef',`<label class="f">Ne için biriktiriyorsun?<input class="in" id="ha" maxlength="40" placeholder="örneğin T8 binek" value="${esc(HF.ad||'')}"></label>
  ${bs.length&&!h.id?`<div class="lb">Setlerinden seç</div><div class="kay alt">${bs.map(x=>`<button ${A('hset',{id:x.b.id})}>${esc(x.b.name)} · ${K(x.t)}</button>`).join('')}</div>`:''}
  <div class="row"><label class="f">Hedef tutar<input class="in" id="hp" autocomplete="off" placeholder="örneğin 2m" value="${HF.p?F(HF.p):''}"></label><label class="f">Şu an elinde olan<input class="in" id="hm" autocomplete="off" placeholder="0" value="${HF.m?F(HF.m):''}"></label></div>
  <button class="btn" ${A('hsave')}>Kaydet</button>${h.id?`<button class="b2 dng mt" style="width:100%" ${A('hdel')}>Hedefi sil</button>`:''}`)}
Object.assign(ACT,{hnew:()=>hForm({id:0,ad:'',p:0,m:0,bas:Date.now()}),hed:d=>{const h=S.hdf.find(x=>x.id==d.id);h&&hForm(h)},
  hset:d=>{const b=S.builds.find(x=>x.id==d.id);if(!b)return;$('#ha').value=b.name;$('#hp').value=F(bcost(b,'auto').t)},
  hsave:()=>{const ad=$('#ha').value.trim(),p=P($('#hp').value);if(!ad||p<=0){toast('Ad ve tutar yaz');return}Object.assign(HF,{ad,p,m:Math.max(0,P($('#hm').value))});if(HF.id)S.hdf=S.hdf.map(x=>x.id===HF.id?HF:x);else{HF.id=Date.now();S.hdf.push(HF)}save();closeM();draw()},
  hdel:()=>{const id=HF.id;ask('Hedefi sil','Bu hedef silinecek, defter kayıtların kalır.','Sil',()=>{S.hdf=S.hdf.filter(x=>x.id!==id);save();closeM();draw()})}});

/* ================= BASLAT ================= */

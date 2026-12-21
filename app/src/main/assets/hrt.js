'use strict';
/* ================= HARITA: bolgeler, kaynaklar, dusmanlar, sabit solo zindanlar ================= */
TABS.splice(TABS.findIndex(t=>t[0]==='oyuncu'),0,['harita','Harita','Bölgeler, kaynaklar ve zindanlar']);
ICO.harita='M9 3l6 2 6-2v16l-6 2-6-2-6 2V5zm1 2.400v12.800l4 1.300V6.700zm-5 .100v12.900l3-1V4.500zm11 1.200v12.800l3-1V4.700z';
const HZ=()=>window.HR.z, HL_=()=>window.HR.l;
const RK={m:['Mavi','PvP yok, güvenli','#3d74b8'],s:['Sarı','PvP var ama ölünce eşyan düşmez','#d9b23c'],k:['Kırmızı','Tam kayıp PvP; ölürsen üstündekiler düşer','#b8392b'],y:['Siyah','Herkes saldırabilir, tam kayıp','#2b2622']};
const KYN={o:['Odun','WOOD'],t:['Taş','ROCK'],c:['Cevher','ORE'],d:['Deri','HIDE'],l:['Lif','FIBER']};
const ARZ={FR:'#4d6a35',SW:'#3d5a4c',HL:'#7f8b4c',MN:'#8b857a',ST:'#b59c60'};
const BIY={FR:'Orman',SW:'Bataklık',HL:'Yayla',MN:'Dağ',ST:'Bozkır'};
const DUS={KPR:'Bekçiler (Keeper)',UND:'Ölümsüzler (Undead)',HER:'Sapkınlar (Heretic)',MOR:'Morgana'};
let HM={vb:null,sec:-1,f:{k:'',t:0,d:'',z:''},fiy:0};
const hzKay=(z,k,t)=>{const l=z[10][k];if(!l)return 0;return t?l.filter(x=>x[0]===t).reduce((a,x)=>a+x[1],0):l.reduce((a,x)=>a+x[1],0)};
const kFiy=(k,t)=>{const b=S.cities.map(c=>pr(`T${t}_${KYN[k][1]}`,c,1).s).filter(Boolean);return b.length?b.reduce((a,x)=>a+x,0)/b.length:0};
/* bolgedeki kaynagin tahmini degeri: kaynak noktasi sayisi x ortalama fiyat */
const hzDeger=(z,k)=>(z[10][k]||[]).reduce((a,[t,n])=>a+n*kFiy(k,t),0);
function hzUy(z){const f=HM.f;if(f.z==='solo'&&!z[8].length)return false;if(f.z==='rast'&&!soloIcerik(z).some(x=>x[2]))return false;if(f.z==='nadir'&&!nadirTop().has(HZ().indexOf(z)))return false;if(f.z==='av'&&!(HM.avSet&&HM.avSet.has(HZ().indexOf(z))))return false;if(f.d&&z[6]!==f.d)return false;
  if(f.k&&!hzKay(z,f.k,f.t))return false;if(!f.k&&f.t&&z[4]!==f.t)return false;return true}
const altiGen=(x,y,r)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k+30);return(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)}).join(' ');
const EFR=['#3fae49','#3d7fd6','#a04fd0'];
const nOran=(z,t)=>{if(t<4)return[0,0,0];const r=window.HR.r[z[14]]||window.HR.r.DEFAULT;return r[t===4?'4':t===5?'5':'d']||r.d||[0,0,0]};
const eId=(k,t,e)=>`T${t}_${KYN[k][1]}_LEVEL${e}@${e}`;
const eFiy=(k,t,e)=>{const b=S.cities.map(c=>pr(eId(k,t,e),c,1).s).filter(Boolean);return b.length?b.reduce((a,x)=>a+x,0)/b.length:0};
/* bolgedeki nadir kaynaklar: tur -> {n: beklenen efsunlu nokta, d: tahmini deger, e: en iyi efsun, t: kademe} */
const NADM=new Map();function nadir(z){const m=NADM.get(z);if(m&&m.f===HM.fiy)return m.o;const o=nadirHesap(z);NADM.set(z,{f:HM.fiy,o});return o}
function nadirHesap(z){const o={};for(const k in KYN){const l=z[10][k];if(!l)continue;let n=0,d=0,ne=[0,0,0],bt=0;
  for(const[t,a]of l){const p=nOran(z,t);p.forEach((x,i)=>{if(!x)return;n+=a*x/100;ne[i]+=a*x/100;d+=a*x/100*eFiy(k,t,i+1);if(t>bt)bt=t})}
  if(n>0)o[k]={n,d,ne,e:ne[2]>=1?3:ne[1]>=1?2:1,t:bt}}return o}
const nDeger=z=>Object.values(nadir(z)).reduce((a,x)=>a+x.d,0);
let NTOP=null;const nadirTop=()=>NTOP||(NTOP=new Set(HZ().map((z,n)=>[n,nDeger(z)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,25).map(x=>x[0])));
function soloIcerik(z){const l=window.HR.s[z[13]+z[4]];if(!l||z[9])return[];const v=l[l.length>1&&(z[3]==='k'||z[3]==='y')?1:0],top=v.reduce((a,x)=>a+x[1],0);
  const ad=n=>/PORTAL.*SOLO/.test(n)?`T${z[4]} solo zindan`:n==='MISTS_SOLO_YELLOW'?'Solo Sis (güvenli)':n==='MISTS_SOLO_BLACK'?'Solo Sis (tam kayıp)':n==='MISTS_DUO_BLACK'?'İkili Sis':n==='CORRUPTED_SOLO_NONLETHAL'?'Bozulmuş zindan (eşya düşmez)':n==='CORRUPTED_SOLO_LETHAL'?'Bozulmuş zindan (tam kayıp)':n;
  return v.map(([n,w])=>[ad(n),Math.round(w/top*100),/PORTAL.*SOLO/.test(n)])}
function hBilgi(){const z=HZ()[HM.sec];if(!z)return'<p class="mut c">Bilgi için haritada bir bölgeye dokun.</p>';const r=RK[z[3]];
  const kl=Object.keys(KYN).filter(k=>z[10][k]);
  return`<div class="row"><b class="nm big">${esc(z[0])}</b><span class="hetk" style="background:${r[2]}">${r[0]}</span></div><p class="mut">${r[1]}.</p>
  <div class="stat mt"><div>Kademe<b>${z[4]?'T'+z[4]:'–'}</b></div><div>Arazi<b style="font-size:16px">${BIY[z[5]]||'–'}</b></div><div>Düşman<b style="font-size:15px">${z[6]?DUS[z[6]].split(' (')[0]:'Yok'}</b></div></div>
  ${z[9]?'<p class="mt"><b>Şehir.</b> Pazar, banka ve tezgâhlar burada.</p>':''}
  ${(()=>{const l=z[16]||[],say={};const nk={},bs=bSay(z);l.forEach(o=>{if(o[0]==='f')return;if(KYN[o[0]]){const q=nk[o[0]]||(nk[o[0]]=[0,0]);q[0]++;if(o[3]>=3)q[1]++}else if(o[0]!=='g')say[o[0]]=(say[o[0]]||0)+1});const kom=[...new Set(l.filter(o=>o[0]==='g').map(o=>HZ()[o[3]][0]))];
    const p=Object.entries(say).map(([t,n])=>ISIM[t]?`<span class="isim"><i style="color:${ISIM[t][1]};background:${ISIM[t][2]}">${ISIM[t][0]}</i>${n>1?n+' ':''}${ISIM[t][3]}</span>`:KYN[t]?`<span class="isim"><i style="background:${KRENK[t]}"></i>${KYN[t][0]} alanı</span>`:'').join('');
    return (p||kom.length||Object.keys(nk).length||bs.top)?`<h3>Bölgenin içinde</h3>${p?`<div class="isiml">${p}</div>`:''}${bs.top?`<p class="mt"><b>Balık:</b> ${bs.f+bs.s?`${bs.f+bs.s} tatlı su balık alanı${bs.s?` (${bs.s} tanesinde sürü)`:''}`:''}${bs.h?`, ${bs.h} hazine`:''}${bs.o?`${bs.f+bs.s?', ':''}${bs.o} deniz sürüsü`:''}${(()=>{const b=bEnIyi(z);return b?`. En değerli nadir balık: ${esc(b[0])} (her yakalamada %${n1.format(b[1]*100)})`:''})()}.</p>`:''}${Object.keys(nk).length?`<p class="mt"><b>Toplama noktaları:</b> ${Object.entries(nk).sort((a,b)=>b[1][0]-a[1][0]).map(([k,q])=>`${KYN[k][0]} ${q[0]}${q[1]?` (${q[1]} yoğun)`:''}`).join(', ')}. Haritada "Toplama noktaları"nı açıp yakınlaş.</p>`:''}${kom.length?`<p class="mt"><b>${kom.length} kapı:</b> ${kom.map(esc).join(', ')}</p>`:''}<p class="ag">Bölge resmi ve yerler oyunun kendi bölge yerleşim verisinden çizildi (nehir, plato, yol, kapı, zindan). Efsunlu kaynağın hangi noktada çıkacağı ise oyunda rastgeledir.</p>`:''})()}
  ${z[8].length?`<div class="note mt"><b>Sabit solo zindan:</b> ${z[8].map(([d,m])=>`Sapkın zindanı ${+d} (${m?'ana giriş':'yan giriş'})`).join(', ')}. Yeni başlayanlar için T3 zindan.</div>`:''}
  ${(()=>{const so=soloIcerik(z);return so.length?`<h3>Burada çıkabilecek solo içerik</h3>${so.map(([a,p,d])=>`<div class="hk"><span style="grid-column:1/3">${d?'<b>'+a+'</b>':a}</span><i style="width:${p}%"></i><b>%${p}</b></div>`).join('')}<p class="ag">Bu bölgede rastgele bir solo giriş çıktığında hangi türden olma ihtimali (oyun dosyasındaki oranlar).</p>`:''})()}
  ${(()=>{const na=nadir(z),l=Object.entries(na).sort((a,b)=>b[1].d-a[1].d);if(!l.length)return'';return`<h3>Nadir (efsunlu) kaynaklar</h3>${l.map(([k,v])=>{const p=nOran(z,v.t);return`<div class="nk"><i style="background:${EFR[Math.max(0,v.e-1)]}"></i><div><b>${KYN[k][0]}</b> <span class="mut">T${v.t}.${v.e}'e kadar</span><div class="ag">T${v.t}'te ${p.map((x,i)=>x?`.${i+1} %${n1.format(x)}`:'').filter(Boolean).join(' · ')}</div></div><b class="r">${v.d?'~'+K(v.d):''}</b></div>`}).join('')}<p class="ag">Yüzde: bu bölgede çıkan bir kaynak noktasının efsunlu olma ihtimali (oyun dosyası). Sağdaki sayı: bölgeleri karşılaştırmak için değer puanı (kaynak miktarı × efsun ihtimali × pazar fiyatı). Yakınlaşınca haritada renkli taşlarla görünür; oyunda tam yerleri her seferinde değişir.</p>`})()}
  ${kl.length?`<h3>Toplanabilecek kaynaklar</h3>${z[15]?'<p class="ag">Başlangıç köyünün kendi kaynak tablosu oyun dosyasında yok; türler aynı arazideki T3 bölgelerinden alındı, kademeler T1–T2 olarak gösterildi.</p>':''}${kl.map(k=>{const top=hzKay(z,k),en=Math.max(...kl.map(x=>hzKay(z,x)));return`<div class="hk"><span>${KYN[k][0]}</span><span class="mut">${z[10][k].map(x=>'T'+x[0]).join(' ')}</span><i style="width:${top/en*100}%"></i><b>${HM.fiy?K(hzDeger(z,k)):''}</b></div>`}).join('')}<p class="ag">Çubuk: bölgedeki kaynak noktası miktarı. ${HM.fiy?'Sağdaki sayı: bölgeleri karşılaştırmak için değer puanı (kaynak miktarı × pazar fiyatı).':''}</p>`:''}
  ${z[6]&&!z[9]?`<p class="ag mt">Bu bölgede ${DUS[z[6]]} kampları bulunur; bölgenin kademesinde rastgele zindanlar çıkabilir.</p>`:''}`}
function hKazanc(){const l=[];for(const k in KYN)for(const t of[4,5,6,7,8]){const p=kFiy(k,t);if(p)l.push([k,t,p])}l.sort((a,b)=>b[2]-a[2]);
  if(!HM.fiy)return spin;if(!l.length)return'<p class="mut">Kaynak fiyatı gelmedi.</p>';
  return`<p class="mut">Ham kaynağın kraliyet şehirlerindeki ortalama satış fiyatı. Birine dokun, haritada en bol olduğu bölgeler parlasın.</p>${l.slice(0,10).map(([k,t,p])=>{const yer=HZ().map(z=>[z,hzKay(z,k,t)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0][0]);
    return`<button class="it" ${A('hkaz',{k,t})}>${slot(IDX.get(`T${t}_${KYN[k][1]}`)||{u:`T${t}_${KYN[k][1]}`,n:'',t,e:0})}<div><div class="nm">T${t} ${KYN[k][0]}</div><div class="ag">En bol: ${yer.map(esc).join(', ')}</div></div><div class="r"><b class="pos big">${F(p)}</b><div class="ag">adet</div></div></button>`}).join('')}<p class="ag">Yüksek kademe kaynaklar çoğunlukla kırmızı ve siyah bölgelerde çıkar; riskini hesaba kat.</p>`}
V.harita=()=>{setTimeout(hBaslat,0);if(!HM.fiy&&!HM.yuk){HM.yuk=1;prices(Object.keys(KYN).flatMap(k=>[4,5,6,7,8].flatMap(t=>[`T${t}_${KYN[k][1]}`,eId(k,t,1),eId(k,t,2),eId(k,t,3)])).concat(BALIKLAR()),[1]).catch(()=>{}).then(()=>{HM.fiy=1;HM.yuk=0;HM.nk=null;NTOP=null;if(tab==='harita')draw()})}
  const f=HM.f,se=(k,ops,v)=>`<select class="bs${v!==''&&v!==0?' dolu':''}" data-hsel="${k}">${ops.map(([x,l])=>`<option value="${x}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const n=HZ().filter(hzUy).length;
  return pap('Albion haritası',`<div class="bfilt">${se('k',[['','Bütün kaynaklar'],...Object.entries(KYN).map(([k,v])=>[k,v[0]])],f.k)}${se('t',[[0,'Bütün kademeler'],...[2,3,4,5,6,7,8].map(t=>[t,'Kademe '+t])],f.t)}
    ${se('d',[['','Bütün düşmanlar'],...Object.entries(DUS)],f.d)}${se('z',[['','Bütün bölgeler'],['rast','Rastgele solo zindan çıkan'],['nadir','Nadir kaynağı en değerli 25'],['av','Efsunlu kaynak avı sonuçları'],['solo','Sabit solo zindanlı']],f.z)}</div>
    <div class="hcer"><div class="hkut" id="hkut"><canvas id="hcv"></canvas></div><div class="hbtn"><button ${A('hzoom',{v:1})} aria-label="Yakınlaştır">+</button><button ${A('hzoom',{v:-1})} aria-label="Uzaklaştır">−</button><button ${A('hsifir')} aria-label="Haritayı sıfırla">⟲</button></div></div>
    <div class="hkat"><span>Göster:</span>${[['ad','İsimler'],['rk','Risk renkleri'],['k','Kademe'],['i','Bölge içi'],['o','Toplama noktaları'],['b','Balık noktaları'],['r','Kaynaklar'],['n','Nadir taşlar'],['y','Yollar']].map(([k,l])=>`<button class="${HM.kat[k]?'on':''}" ${A('hkat',{v:k})} aria-pressed="${!!HM.kat[k]}">${l}</button>`).join('')}</div><div class="hlej">${Object.values(RK).map(r=>`<span><i style="background:${r[2]}"></i>${r[0]}</span>`).join('')}<span><i class="z">Z</i>Solo zindan</span><span><i class="gem" style="background:${EFR[0]}"></i><i class="gem" style="background:${EFR[1]}"></i><i class="gem" style="background:${EFR[2]}"></i>Nadir kaynak .1/.2/.3</span>${f.k?'<span><b class="yldz">★</b>En kazançlı 5</span>':''}</div>
    <p class="ag c">${n} bölge${f.k||f.t||f.d||f.z?' seçimine uyuyor':''} · sürükle, iki parmakla yakınlaştır, bölgeye dokun. Nadir kaynak taşları yakınlaşınca görünür.</p>`)
  +vAv()+vBalik()+pap('Gerçek görünümlü haritalar',`<p class="mut">Topluluk sitelerindeki haritalar uygulamanın içinde açılır; Kapat ile buraya dönersin.</p><div class="row mt"><button class="b2" ${A('hsite',{v:'https://www.albionfreemarket.com/albion-map'})}>Albion Free Market</button><button class="b2" ${A('hsite',{v:'https://guildorder.com/maps'})}>GuildOrder</button></div><p class="ag mt">Bu siteler Kervan'a ait değildir; Sandbox Interactive ile de bağlantıları yoktur.</p>`)
  +pap('Bölge',`<div id="hbil">${hBilgi()}</div>`)+pap('Ne toplasam kazanırım?',hKazanc())
  +pap('Solo zindanlar hakkında',`<p>Yeri değişmeyen solo zindanlar yalnızca mavi bölgelerde, yeni başlayanlar için 5 Sapkın (Heretic) zindanıdır; haritada <b>Z</b> ile işaretli.</p>${(()=>{const sat=[['R',3,'m'],['R',4,'m'],['R',5,'s'],['R',6,'k'],['R',7,'k'],['O',5,'y'],['O',6,'y'],['O',7,'y'],['O',8,'y']].map(([k,t,r])=>{const z=[0,0,0,0,0,0,0,0,0,0,0,0,[],k];z[4]=t;z[3]=r;const so=soloIcerik(z),d=so.find(x=>x[2]);return d?`<tr><td><span class="hetk" style="background:${RK[r][2]}">${RK[r][0]}</span> T${t}</td><td><b>%${d[1]}</b> T${t} solo zindan</td></tr>`:''}).join('');return`<h3>Rastgele solo zindanlar hangi kademede?</h3><table>${sat}</table><p class="ag">Her kademedeki bölgelerde o kademenin solo zindanı rastgele çıkar. Yüzde: çıkan solo girişlerin ne kadarının zindan olduğu (gerisi Sis ve bozulmuş zindan).</p>`})()}<p class="mt">Ödülü yüksek solo zindanlar oyunda <b>rastgele</b> çıkar ve bir süre sonra kaybolur; oyunun açık verisinde yerleri yoktur. Bölgenin kademesi ve rengi, orada çıkacak zindanın ödülünü belirler: kırmızı ve siyah, yüksek kademeli bölgelerde daha değerli sandıklar çıkar.</p>`)};
Object.assign(ACT,{hkat:d=>{HM.kat[d.v]=HM.kat[d.v]?0:1;HC.surum++;draw()},hsite:d=>{if(N&&N.browse){if(!N.browse(d.v))toast('Bu site açılamadı')}else window.open(d.v,'_blank')},hzoom:d=>{hYak(+d.v>0?1.430:1/1.430)},hsifir:()=>{HM.v=null;hBaslat()},
  hkaz:d=>{HM.f={k:d.k,t:+d.t,d:'',z:''};HM.nk=null;draw();const k=$('#hkut');k&&k.scrollIntoView({block:'center'})}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.hsel;if(!k)return;HM.f[k]=k==='t'?+e.target.value:e.target.value;HM.sec=-1;HM.nk=null;draw()});
/* ================= SEHIR CIZIMLERI: kale, Caerleon, Rest kaleleri, portal, koy ================= */
const SRK={Martlock:'#3566b5',Bridgewatch:'#d9822b','Fort Sterling':'#e9e6de',Lymhurst:'#4f9a3a',Thetford:'#7b4fa8',Caerleon:'#b8392b',"Arthur's Rest":'#c9a227',"Merlyn's Rest":'#3aa39a',"Morgana's Rest":'#8a1c2c'};
const sehirTur=n=>n==='Caerleon'?'caer':/Rest$/.test(n)?'rest':/Portal$/.test(n)?'portal':/Cross$/.test(n)?'koy':'kale';
function kuleCiz(c,x,y,w,h,cati,tas,kenar){c.fillStyle=tas;c.fillRect(x-w/2,y-h,w,h);c.strokeRect(x-w/2,y-h,w,h);
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,y-h,w/2,h);
  c.fillStyle=cati;c.beginPath();c.moveTo(x-w/2-.35,y-h);c.lineTo(x,y-h-w*1.15);c.lineTo(x+w/2+.35,y-h);c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(x,y-h-w*1.15);c.lineTo(x+w/2+.35,y-h);c.lineTo(x,y-h);c.closePath();c.fill();
  c.fillStyle='#1d140c';c.fillRect(x-.25,y-h*.62,.5,.9)}
function bayrak(c,x,y,boy,renk){c.strokeStyle='#3a2a18';c.lineWidth=.25;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-boy);c.stroke();
  c.fillStyle=renk;c.beginPath();c.moveTo(x,y-boy);c.lineTo(x+2.200,y-boy+.55);c.lineTo(x+1.500,y-boy+1.100);c.lineTo(x+2.200,y-boy+1.700);c.lineTo(x,y-boy+1.700);c.closePath();c.fill();c.lineWidth=.18;c.stroke()}
function surCiz(c,x,y,w,h,tas,kenar){c.fillStyle=tas;c.fillRect(x-w/2,y-h,w,h);c.strokeRect(x-w/2,y-h,w,h);
  const n=Math.max(3,Math.round(w/1.300)),d=w/n;for(let i=0;i<n;i+=2){c.fillRect(x-w/2+i*d,y-h-.75,d,.75);c.strokeRect(x-w/2+i*d,y-h-.75,d,.75)}
  c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x-w/2,y-h*.35,w,h*.35)}
function kapi(c,x,y,w,h){c.fillStyle='#24180e';c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w/2);c.arc(x,y-h+w/2,w/2,Math.PI,0);c.lineTo(x+w/2,y);c.closePath();c.fill();
  c.strokeStyle='#6a5232';c.lineWidth=.18;for(let i=1;i<3;i++){c.beginPath();c.moveTo(x-w/2+i*w/3,y);c.lineTo(x-w/2+i*w/3,y-h+.6);c.stroke()}}
function golge(c,x,y,rx,ry){c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(x+.8,y+.6,rx,ry,0,0,6.283);c.fill()}
const SEHIRCIZ={
  kale(c,x,y,s,r){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='miter';c.strokeStyle='#3a2a18';c.lineWidth=.3;const tas='#d8cdb2';
    golge(c,0,3.200,7.200,1.800);
    c.fillStyle='#8f7f5c';c.beginPath();c.moveTo(-7.500,3.400);c.lineTo(-6.500,1.800);c.lineTo(6.500,1.800);c.lineTo(7.500,3.400);c.closePath();c.fill();
    surCiz(c,0,2.200,11,3.400,tas);kapi(c,0,2.200,2,2.800);
    kuleCiz(c,-5.600,2.200,2.300,6,r,'#cdbf9f');kuleCiz(c,5.600,2.200,2.300,6,r,'#cdbf9f');
    c.strokeStyle='#3a2a18';c.lineWidth=.3;kuleCiz(c,0,-1.100,3.200,4.800,r,'#e0d6be');bayrak(c,0,-5.900-3.200*1.150+.2,2.800,r);c.restore()},
  caer(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='miter';c.strokeStyle='#120c08';c.lineWidth=.32;const r='#b8392b',tas='#6d6359';
    golge(c,0,3.500,8.600,2.100);
    c.fillStyle='#4a4038';c.beginPath();c.moveTo(-9,3.600);c.lineTo(-8,1.900);c.lineTo(8,1.900);c.lineTo(9,3.600);c.closePath();c.fill();
    surCiz(c,0,2.300,13.500,3.800,tas);kapi(c,0,2.300,2.400,3.200);
    for(const dx of[-6.800,6.800])kuleCiz(c,dx,2.300,2.600,7,'#2a2220','#5e554c');
    for(const dx of[-3.300,3.300])kuleCiz(c,dx,-1,2.200,5,r,'#7a7066');
    c.strokeStyle='#120c08';c.lineWidth=.32;kuleCiz(c,0,-1.500,3.400,6.200,'#2a2220','#857a6e');bayrak(c,0,-7.700-3.400*1.150+.3,3,r);
    bayrak(c,-6.800,2.300-7-2.600*1.150+.2,2.200,r);bayrak(c,6.800,2.300-7-2.600*1.150+.2,2.200,r);c.restore()},
  rest(c,x,y,s,r){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='miter';c.strokeStyle='#1d140c';c.lineWidth=.3;const tas='#9a8f7c';
    golge(c,0,3,6.400,1.700);
    c.fillStyle='#5d5040';c.beginPath();c.moveTo(-6.600,3.200);c.lineTo(-5.600,1.700);c.lineTo(5.600,1.700);c.lineTo(6.600,3.200);c.closePath();c.fill();
    surCiz(c,0,2,9.400,3.200,tas);kapi(c,0,2,1.900,2.600);
    kuleCiz(c,-4.600,2,2.300,5.600,r,'#8e8372');kuleCiz(c,4.600,2,2.300,5.600,r,'#8e8372');
    c.strokeStyle='#1d140c';c.lineWidth=.3;kuleCiz(c,0,-1,2.800,4.200,r,'#a89c87');bayrak(c,0,-5.200-2.800*1.150+.2,2.600,r);c.restore()},
  portal(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#1d140c';c.lineWidth=.3;
    golge(c,0,2.700,4.800,1.300);
    const g=c.createRadialGradient(0,-1.200,.2,0,-1.200,3.200);g.addColorStop(0,'#e9fbff');g.addColorStop(.35,'#7fd8ff');g.addColorStop(1,'rgba(40,90,180,.15)');
    c.fillStyle=g;c.beginPath();c.ellipse(0,-.9,2.300,3.300,0,0,6.283);c.fill();
    c.fillStyle='#8d8577';for(const dx of[-3.300,3.300]){c.fillRect(dx-.9,-3.600,1.800,6);c.strokeRect(dx-.9,-3.600,1.800,6)}
    c.fillStyle='#a39a89';c.beginPath();c.moveTo(-4.300,-3.400);c.quadraticCurveTo(0,-7.600,4.300,-3.400);c.lineTo(3.300,-3.400);c.quadraticCurveTo(0,-6.200,-3.300,-3.400);c.closePath();c.fill();c.stroke();
    c.fillStyle='#6f685c';c.fillRect(-4.800,2.200,9.600,.9);c.strokeRect(-4.800,2.200,9.600,.9);c.restore()},
  koy(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#2a1c10';c.lineWidth=.25;golge(c,0,2.400,5.200,1.200);
    const ev=(ex,ey,w,h,cati)=>{c.fillStyle='#e2d3b0';c.fillRect(ex-w/2,ey-h,w,h);c.strokeRect(ex-w/2,ey-h,w,h);c.fillStyle=cati;c.beginPath();c.moveTo(ex-w/2-.4,ey-h);c.lineTo(ex,ey-h-w*.75);c.lineTo(ex+w/2+.4,ey-h);c.closePath();c.fill();c.stroke();
      c.fillStyle='#3a2616';c.fillRect(ex-.35,ey-1.100,.7,1.100)};
    ev(-2.600,2,2.600,1.800,'#9c4a2e');ev(2.300,2.300,2.400,1.700,'#a8582f');ev(0,.6,3,2.200,'#87402a');
    c.strokeStyle='#7a5a32';c.lineWidth=.35;c.beginPath();c.moveTo(-4.500,2.600);c.lineTo(4.500,2.600);c.stroke();c.restore()}};
function sehirTabela(c,ad,x,y,buyuk,k){const f=(buyuk?13:10.500)/Math.max(.8,k);c.font=`700 ${f}px Baslik, serif`;const w=c.measureText(ad).width+f*1.300,h=f*1.450;
  c.fillStyle='rgba(32,20,10,.55)';c.fillRect(x-w/2+.5,y-h/2+.6,w,h);
  c.fillStyle='#f3e0b8';c.strokeStyle='#5a381f';c.lineWidth=.45;c.beginPath();c.moveTo(x-w/2,y-h/2);c.lineTo(x+w/2,y-h/2);c.lineTo(x+w/2+f*.35,y);c.lineTo(x+w/2,y+h/2);c.lineTo(x-w/2,y+h/2);c.lineTo(x-w/2-f*.35,y);c.closePath();c.fill();c.stroke();
  c.fillStyle='#3a220f';c.fillText(ad,x,y+.15)}
function hSehir(c,z,k){const tur=sehirTur(z[0]),r=SRK[z[0]]||SRK[z[0].replace(' Portal','')]||'#c9a227',buyuk=tur==='kale'||tur==='caer'||tur==='rest';
  if(k>=4.500&&BIMG.get(HZ().indexOf(z))?.naturalWidth){c.textAlign='center';c.textBaseline='middle';sehirTabela(c,z[0].replace(' Portal',' Portalı'),z[1],z[2],buyuk,k);return}
  const hedef=(buyuk?(k<1?30:Math.min(58,40+k*3)):(k<1?18:30))*(tur==='caer'?1.150:1),s=hedef/((tur==='caer'?18:tur==='koy'||tur==='portal'?10:15)*k);
  SEHIRCIZ[tur](c,z[1],z[2],s,r);
  if(buyuk||k>=2){c.textAlign='center';c.textBaseline='middle';sehirTabela(c,z[0].replace(' Portal',' Portalı'),z[1],z[2]+(tur==='caer'?4.600:3.900)*s+(buyuk?13:10.500)/Math.max(.8,k)*.85,buyuk,k)}}

/* ================= OYUN GORUNUMU: arazi turune gore kesintisiz boyali dokular ================= */
const BDOKU={};
function aDoku(tur){if(BDOKU[tur])return BDOKU[tur];const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');
  let r=[...tur].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)%233280;const rnd=()=>(r=(r*9301+49297)%233280)/233280,R=(a,b)=>a+rnd()*(b-a),sec=l=>l[Math.floor(rnd()*l.length)];
  /* kenardan tasan sekil karsi kenarda da cizilir: doku dikis yeri gostermez */
  const sar=(x,y,m,f)=>{for(const dx of[0,-N,N])for(const dy of[0,-N,N])if(x+dx>-m&&x+dx<N+m&&y+dy>-m&&y+dy<N+m)f(x+dx,y+dy)};
  const daire=(x,y,rr,renk,a)=>sar(x,y,rr,(X,Y)=>{c.globalAlpha=a==null?1:a;c.fillStyle=renk;c.beginPath();c.arc(X,Y,rr,0,6.283);c.fill();c.globalAlpha=1});
  const leke=(x,y,rx,ry,renk,a)=>sar(x,y,Math.max(rx,ry),(X,Y)=>{c.globalAlpha=a;c.fillStyle=renk;c.beginPath();c.ellipse(X,Y,rx,ry,R(0,3),0,6.283);c.fill();c.globalAlpha=1});
  if(tur==='FR'){c.fillStyle='#2b4423';c.fillRect(0,0,N,N);for(let i=0;i<40;i++)leke(R(0,N),R(0,N),R(15,40),R(10,30),sec(['#3a5a2c','#24391d','#456b33']),.5);
    for(let i=0;i<1100;i++){const x=R(0,N),y=R(0,N),rr=R(3,7.500);daire(x+1.500,y+2,rr,'#16240f',.45);daire(x,y,rr,sec(['#2e4c24','#36592a','#3f6530','#2a4321','#4a7238']));daire(x-rr*.35,y-rr*.35,rr*.45,sec(['#5d8a45','#6a9850','#527d3d']),.55)}}
  else if(tur==='SW'){c.fillStyle='#3c4b33';c.fillRect(0,0,N,N);for(let i=0;i<50;i++)leke(R(0,N),R(0,N),R(12,30),R(8,22),sec(['#465a3b','#33412c','#4d5c3a']),.55);
    for(let i=0;i<34;i++){const x=R(0,N),y=R(0,N),rx=R(6,18),ry=rx*R(.45,.8);leke(x,y,rx+2.500,ry+2.500,'#6f8c6a',.7);leke(x,y,rx,ry,sec(['#2a4f4f','#2f5a57','#264646']),1);leke(x-rx*.3,y-ry*.3,rx*.4,ry*.25,'#7fb0a8',.35)}
    for(let i=0;i<500;i++){const x=R(0,N),y=R(0,N);daire(x,y,R(1.500,3.500),sec(['#2c3d26','#43572f','#55683a']),.85)}
    c.strokeStyle='#7f9a5c';c.lineWidth=1;for(let i=0;i<260;i++){const x=R(0,N),y=R(0,N);c.beginPath();c.moveTo(x,y);c.lineTo(x+R(-1.500,1.500),y-R(3,7));c.stroke()}}
  else if(tur==='HL'){c.fillStyle='#7a8b4b';c.fillRect(0,0,N,N);for(let i=0;i<45;i++){const x=R(0,N),y=R(0,N),rr=R(18,40);sar(x,y,rr,(X,Y)=>{const g=c.createRadialGradient(X-rr*.3,Y-rr*.3,1,X,Y,rr);g.addColorStop(0,'rgba(178,190,112,.55)');g.addColorStop(.6,'rgba(122,139,75,0)');g.addColorStop(1,'rgba(60,72,34,.28)');c.fillStyle=g;c.beginPath();c.arc(X,Y,rr,0,6.283);c.fill()})}
    c.strokeStyle='#5f7036';c.lineWidth=1.100;for(let i=0;i<500;i++){const x=R(0,N),y=R(0,N);c.beginPath();c.moveTo(x,y);c.lineTo(x+1.500,y-3);c.moveTo(x+2,y);c.lineTo(x+2.800,y-2.500);c.stroke()}
    for(let i=0;i<70;i++){const x=R(0,N),y=R(0,N),rr=R(3,5.500);daire(x+1,y+1.500,rr,'#1f2c12',.4);daire(x,y,rr,sec(['#3c5a2a','#486b33']));daire(x-1,y-1,rr*.45,'#6b9550',.6)}
    for(let i=0;i<40;i++){const x=R(0,N),y=R(0,N);daire(x,y,R(1.500,3),sec(['#8f8a7c','#a19c8c']))}}
  else if(tur==='MN'){c.fillStyle='#6f685a';c.fillRect(0,0,N,N);for(let i=0;i<60;i++)leke(R(0,N),R(0,N),R(15,35),R(10,25),sec(['#7d7666','#5f5a4e','#837b6a']),.5);
    for(let i=0;i<95;i++){const x=R(0,N),y=R(0,N),w=R(10,22),h=w*R(.8,1.300);sar(x,y,w,(X,Y)=>{c.fillStyle='#9b9384';c.beginPath();c.moveTo(X-w,Y+h*.5);c.lineTo(X-w*.1,Y-h*.5);c.lineTo(X+w*.15,Y+h*.5);c.fill();
      c.fillStyle='#4e493f';c.beginPath();c.moveTo(X-w*.1,Y-h*.5);c.lineTo(X+w,Y+h*.5);c.lineTo(X+w*.15,Y+h*.5);c.fill();
      if(rnd()<.45){c.fillStyle='#ebe8e1';c.beginPath();c.moveTo(X-w*.1,Y-h*.5);c.lineTo(X-w*.38,Y-h*.18);c.lineTo(X-w*.12,Y-h*.26);c.lineTo(X+w*.05,Y-h*.14);c.lineTo(X+w*.22,Y-h*.2);c.closePath();c.fill()}})}
    for(let i=0;i<300;i++)daire(R(0,N),R(0,N),R(.8,2),sec(['#57524a','#8a8373','#3f3b34']),.8)}
  else{c.fillStyle='#b39b5f';c.fillRect(0,0,N,N);for(let i=0;i<50;i++)leke(R(0,N),R(0,N),R(18,45),R(8,20),sec(['#c4ad70','#a58e55','#bea866']),.5);
    c.lineWidth=1.200;for(let i=0;i<70;i++){const x=R(0,N),y=R(0,N),w=R(14,34);sar(x,y,w,(X,Y)=>{c.strokeStyle=sec(['#d6c48c','#9a8550']);c.globalAlpha=.7;c.beginPath();c.moveTo(X-w,Y);c.quadraticCurveTo(X,Y-w*.25,X+w,Y);c.stroke();c.globalAlpha=1})}
    c.strokeStyle='#8f7b45';c.lineWidth=1;for(let i=0;i<420;i++){const x=R(0,N),y=R(0,N);c.beginPath();c.moveTo(x,y);c.lineTo(x-1.500,y-3);c.moveTo(x,y);c.lineTo(x+1.500,y-3.200);c.stroke()}
    for(let i=0;i<45;i++){const x=R(0,N),y=R(0,N);daire(x+.8,y+1,R(2,3.500),'#3a3518',.35);daire(x,y,R(2,3.500),sec(['#6f7038','#7d7a3c']))}}
  return BDOKU[tur]=cv}
function aDesen(c,tur){const p=c.createPattern(aDoku(tur==='MN'?'MN':tur),'repeat');if(p.setTransform)p.setTransform(new DOMMatrix().scale(.17));return p}
HM.kat=HM.kat||{ad:1,k:0,r:0,n:0,y:0,i:1,o:0,rk:0};
/* boyali bolge resimleri: oyunun bolge yerlesim verisinden tools/bolge_resim.py ile uretilir */
let BTIK=0;const BIMG=new Map();
function bYuklendi(){if(BTIK)return;BTIK=setTimeout(()=>{BTIK=0;HC.surum=(HC.surum||0)+1;hIste()},120)}
function bDunya(){if(!HC.dimg){HC.dimg=new Image();HC.dimg.onload=()=>{HC.surum=(HC.surum||0)+1;HC.on=null;hIste()};HC.dimg.src='dunya.webp'}return HC.dimg.complete&&HC.dimg.naturalWidth?HC.dimg:null}
function bResim(n){let im=BIMG.get(n);if(im){BIMG.delete(n);BIMG.set(n,im)}else{im=new Image();im.onload=bYuklendi;im.src=`bolge/${n}.webp`;BIMG.set(n,im);if(BIMG.size>70){const ilk=BIMG.keys().next().value;BIMG.delete(ilk)}}
  return im.complete&&im.naturalWidth?im:null}

/* ================= TUVAL (CANVAS) CIZIMI: akici kaydirma ve yakinlastirma ================= */
const DEKO={FR:['agac','agac','agac','agac','agac','agac','agac','agac','agac','agac'],SW:['saz','saz','agac','saz','agac','saz','agac'],HL:['tepe','tepe','agac','tepe','agac','tepe'],MN:['dag','dag','dag','dag','dag','dag','tepe'],ST:['kum','kum','kum','agac','kum']};
const HC={raf:0,W:0,H:0,dpr:1};
function hHazir(){if(HC.yol)return;const Z=HZ();
  HC.yol=Z.map(z=>{const p=new Path2D(),q=z[12];p.moveTo(q[0],q[1]);for(let k=2;k<q.length;k+=2)p.lineTo(q[k],q[k+1]);p.closePath();return p});
  HC.kut=Z.map(z=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;const q=z[12];for(let k=0;k<q.length;k+=2){if(q[k]<a)a=q[k];if(q[k]>c)c=q[k];if(q[k+1]<b)b=q[k+1];if(q[k+1]>d)d=q[k+1]}return[a,b,c,d]});
  HC.deko=[];Z.forEach((z,n)=>{if(z[9])return;let r=n*9301+49297;const rnd=()=>(r=(r*9301+49297)%233280)/233280;const l=DEKO[z[5]]||[];
    l.forEach((g,k)=>{const a=k/l.length*6.283+rnd()*.8,d=2.500+rnd()*5,s=(1.150+rnd()*.5)*(g==='dag'?1.250:1);HC.deko.push([n,g,z[1]+Math.cos(a)*d,z[2]+Math.sin(a)*d*.85,s])})});
  HC.yollar=new Path2D();const oz=n=>Z[n][16]||[];
  Z.forEach((z,n)=>{const hub=oz(n).find(o=>o[0]==='M')||oz(n).find(o=>o[0]==='B'&&z[9]);const hx=hub?hub[1]:z[1],hy=hub?hub[2]:z[2];let r=n*7919+13;const rnd=()=>(r=(r*9301+49297)%233280)/233280-.5;
    for(const g of oz(n)){if(g[0]!=='g')continue;const mx=(g[1]+hx)/2,my=(g[2]+hy)/2,dx=g[1]-hx,dy=g[2]-hy;const b=rnd()*.5;HC.yollar.moveTo(g[1],g[2]);HC.yollar.quadraticCurveTo(mx-dy*b,my+dx*b,hx,hy);
      const m=g[3];if(m<n)continue;let en=null,ed=1e9;for(const h of oz(m))if(h[0]==='g'&&h[3]===n){const d=(h[1]-g[1])**2+(h[2]-g[2])**2;if(d<ed){ed=d;en=h}}
      if(en){const qx=(g[1]+en[1])/2,qy=(g[2]+en[2])/2,ex=en[1]-g[1],ey=en[2]-g[2],c=rnd()*.35;HC.yollar.moveTo(g[1],g[2]);HC.yollar.quadraticCurveTo(qx-ey*c,qy+ex*c,en[1],en[2])}}});
  const xs=Z.map(z=>z[1]),ys=Z.map(z=>z[2]);HC.sin=[Math.min(...xs)-22,Math.min(...ys)-26,Math.max(...xs)+22,Math.max(...ys)+22];
  const m=k=>{const l=Z.filter(z=>z[13]===k&&!z[9]),y=l.map(z=>z[2]).sort((a,b)=>a-b),x=l.map(z=>z[1]).sort((a,b)=>a-b);return[x[x.length>>1],y[Math.floor(y.length*.04)]-14]};HC.bas=[['KARA BÖLGELER',...m('O')],['KRALİYET KITASI',...m('R')]]}
/* nadir kaynak taslari: filtre ya da fiyat degisince yeniden hesaplanir */
function hNadirListe(){if(HM.nk&&HC.nad)return HC.nad;const o=[];HZ().forEach((z,n)=>{if(!hzUy(z))return;const na=nadir(z);let r=n*7919+104729;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  const l=Object.entries(na).filter(([k])=>!HM.f.k||HM.f.k===k).sort((a,b)=>(b[1].d||b[1].n)-(a[1].d||a[1].n)).slice(0,HM.f.k?1:2);
  for(const[k,v]of l){[Math.min(2,Math.round(v.ne[0]/30)),Math.min(2,Math.round(v.ne[1]/8)),v.ne[2]>=2?1:0].forEach((c,e)=>{for(let i=0;i<c;i++){const a=rnd()*6.283,d=2+rnd()*6.500;o.push([n,z[1]+Math.cos(a)*d,z[2]+Math.sin(a)*d*.85,EFR[e],KYN[k][0][0]])}})}});
  HM.nk=1;return HC.nad=o}
function doku(c){if(!HC.dk){const n=128,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),im=x.createImageData(n,n);
  const r=[];for(let i=0;i<34*34;i++)r.push(Math.random());const v=(a,b)=>r[(a%34)*34+(b%34)];
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){let t=0,amp=.55,f=1/16;for(let o=0;o<3;o++){const gx=X*f,gy=y*f,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
    t+=amp*((v(ix,iy)*(1-sx)+v(ix+1,iy)*sx)*(1-sy)+(v(ix,iy+1)*(1-sx)+v(ix+1,iy+1)*sx)*sy);amp*=.5;f*=2}
    const g=Math.max(0,Math.min(255,t*255*1.150)),p=(y*n+X)*4;im.data[p]=im.data[p+1]=im.data[p+2]=g;im.data[p+3]=255}
  x.putImageData(im,0,0);HC.dk=cv}const p=c.createPattern(HC.dk,'repeat');if(p.setTransform)p.setTransform(new DOMMatrix().scale(.35));return p}
function hIste(){if(!HC.raf)HC.raf=requestAnimationFrame(()=>{HC.raf=0;hCiz()})}
function hSigdir(){const s=HC.sin;return{cx:(s[0]+s[2])/2,cy:(s[1]+s[3])/2,k:Math.min(HC.W/(s[2]-s[0]),HC.H/(s[3]-s[1]))}}
function hBaslat(yalnizBoyut){const cv=$('#hcv');if(!cv)return;hHazir();HC.cv=cv;HC.ctx=cv.getContext('2d');HC.dpr=Math.min(2,window.devicePixelRatio||1);
  const r=cv.getBoundingClientRect();HC.W=r.width;HC.H=r.height;cv.width=Math.round(r.width*HC.dpr);cv.height=Math.round(r.height*HC.dpr);
  HC.k0=hSigdir().k;if(!HM.v)HM.v=hSigdir();
  if(!yalnizBoyut||!HC.surum)HC.surum=(HC.surum||0)+1;const Z=HZ(),f=HM.f;HC.uy=Z.map(hzUy);HC.ust5=f.k?Z.map((z,n)=>[n,HC.uy[n]?(f.t?hzKay(z,f.k,f.t)*kFiy(f.k,f.t):hzDeger(z,f.k)):0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]):[];hCiz()}
function hYak(s,sx,sy){const v=HM.v;if(!v)return;if(sx==null){sx=HC.W/2;sy=HC.H/2}const wx=v.cx+(sx-HC.W/2)/v.k,wy=v.cy+(sy-HC.H/2)/v.k,k=Math.max(HC.k0*.8,Math.min(14,v.k*s));
  v.cx=wx-(sx-HC.W/2)/k;v.cy=wy-(sy-HC.H/2)/k;v.k=k;hIste()}
const GLIF={
  agac(c,x,y,s){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+.3*s,y+1.9*s,1.3*s,.45*s,0,0,6.283);c.fill();c.fillStyle='#4a3220';c.fillRect(x-.25*s,y+.6*s,.5*s,1.3*s);
    c.fillStyle='#2c4a20';c.beginPath();c.arc(x,y-.3*s,1.4*s,0,6.283);c.fill();c.fillStyle='#4f7a34';c.beginPath();c.arc(x-.4*s,y-.7*s,.8*s,0,6.283);c.fill()},
  dag(c,x,y,s){c.fillStyle='#6d665d';c.beginPath();c.moveTo(x-3.4*s,y+2*s);c.lineTo(x-.2*s,y-3.2*s);c.lineTo(x+3.4*s,y+2*s);c.fill();c.fillStyle='#4c463f';c.beginPath();c.moveTo(x-.2*s,y-3.2*s);c.lineTo(x+3.4*s,y+2*s);c.lineTo(x+.8*s,y+2*s);c.fill();
    c.fillStyle='#f1eee8';c.beginPath();c.moveTo(x-1.3*s,y-1.4*s);c.lineTo(x-.2*s,y-3.2*s);c.lineTo(x+.9*s,y-1.4*s);c.lineTo(x+.3*s,y-1.7*s);c.lineTo(x-.2*s,y-1.3*s);c.fill()},
  tepe(c,x,y,s){c.fillStyle='#6c7a3e';c.beginPath();c.moveTo(x-3*s,y+1.6*s);c.quadraticCurveTo(x,y-2.8*s,x+3*s,y+1.6*s);c.fill();c.fillStyle='#55612f';c.beginPath();c.moveTo(x,y-.6*s);c.quadraticCurveTo(x+2*s,y-.2*s,x+3*s,y+1.6*s);c.lineTo(x+.6*s,y+1.6*s);c.fill()},
  saz(c,x,y,s){c.fillStyle='#2a4a46';c.beginPath();c.ellipse(x,y,2.4*s,s,0,0,6.283);c.fill();c.fillStyle='#4f7a74';c.beginPath();c.ellipse(x-.5*s,y-.2*s,s,.35*s,0,0,6.283);c.fill();
    c.strokeStyle='#7f9a5c';c.lineWidth=.3*s;c.beginPath();c.moveTo(x+1.8*s,y+.2*s);c.lineTo(x+1.8*s,y-2*s);c.moveTo(x-2*s,y+.3*s);c.lineTo(x-2*s,y-1.2*s);c.stroke()},
  kum(c,x,y,s){c.strokeStyle='#e2cf98';c.lineWidth=.5*s;c.beginPath();c.moveTo(x-2.6*s,y+s);c.quadraticCurveTo(x,y-s,x+2.6*s,y+s);c.stroke();c.strokeStyle='#8a7444';c.lineWidth=.4*s;c.beginPath();c.moveTo(x-1.6*s,y+1.9*s);c.quadraticCurveTo(x,y+.7*s,x+1.6*s,y+1.9*s);c.stroke()}};
function hDeniz(c){const{W,H,dpr}=HC;c.setTransform(dpr,0,0,dpr,0,0);if(!HC.dz||HC.dz.W!==W||HC.dz.H!==H){const g=c.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.max(W,H)*.8);g.addColorStop(0,'#2c5a80');g.addColorStop(.6,'#1e4262');g.addColorStop(1,'#11283a');HC.dz={g,W,H}}c.fillStyle=HC.dz.g;c.fillRect(0,0,W,H)}
/* donmayi onlemek icin: uzaktan bakarken butun harita bir kez resme cizilir, kaydirirken sadece o resim tasinir */
function hOnbellek(k){const s=HC.sin,dpr=HC.dpr,w=Math.ceil((s[2]-s[0])*k*dpr),h=Math.ceil((s[3]-s[1])*k*dpr);if(w*h>6e6||w>3000||h>3000)return null;
  if(HC.on&&Math.abs(HC.on.k/k-1)<.001&&HC.on.surum===HC.surum)return HC.on;const cv=HC.on&&HC.on.cv.width===w&&HC.on.cv.height===h?HC.on.cv:document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');c.clearRect(0,0,w,h);hDunya(c,k,dpr*k,0,0,-s[0]*k*dpr,-s[1]*k*dpr,s[0],s[2],s[1],s[3]);return HC.on={cv,k,surum:HC.surum}}
/* yakin gorunum: harita 256 piksellik karolara bir kez cizilip saklanir; kaydirirken sadece karolar kopyalanir */
const KARO=new Map();
function hKarolar(c,k){const v=HM.v,{W,H,dpr}=HC,kq=Math.pow(2,Math.round(Math.log2(k)*2)/2),T=256,tw=T/(kq*dpr);
  const x0=v.cx-W/2/k,x1=v.cx+W/2/k,y0=v.cy-H/2/k,y1=v.cy+H/2/k,i0=Math.floor(x0/tw),i1=Math.floor(x1/tw),j0=Math.floor(y0/tw),j1=Math.floor(y1/tw);
  c.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.cx*k),dpr*(H/2-v.cy*k));let butce=HC.etkin?2:6,eksik=0;
  const sira=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)sira.push([i,j]);const mx=(i0+i1)/2,my=(j0+j1)/2;sira.sort((a,b)=>Math.hypot(a[0]-mx,a[1]-my)-Math.hypot(b[0]-mx,b[1]-my));
  for(const[i,j]of sira){const key=kq+'|'+i+'|'+j+'|'+HC.surum;let t=KARO.get(key);
    if(!t){if(butce<=0){eksik=1;continue}butce--;
      t=document.createElement('canvas');t.width=t.height=T;const x=t.getContext('2d');hDunya(x,kq,dpr*kq,0,0,-i*T,-j*T,i*tw,(i+1)*tw,j*tw,(j+1)*tw,false);KARO.set(key,t);
      if(KARO.size>90)KARO.delete(KARO.keys().next().value)}else{KARO.delete(key);KARO.set(key,t)}
    c.drawImage(t,i*tw,j*tw,tw*1.004,tw*1.004)}
  if(eksik)hIste();
  const X0=x0-12,X1=x1+12,Y0=y0-12,Y1=y1+12,gor=[];for(let n=0;n<HZ().length;n++){const b=HC.kut[n];if(b[2]>=X0&&b[0]<=X1&&b[3]>=Y0&&b[1]<=Y1)gor.push(n)}
  c.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.cx*k),dpr*(H/2-v.cy*k));hUstKatman(c,k,gor,HC.uy,X0,X1,Y0,Y1)}
function hUstKatman(c,k,gor,uy,x0,x1,y0,y1){const Z=HZ();
  const ust5=HC.ust5;
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const u=1/Math.max(k,1);
  if(k>=2.800&&HM.kat.n){for(const t of hNadirListe()){if(t[1]<x0||t[1]>x1||t[2]<y0||t[2]>y1)continue;const g=4.500*u;c.fillStyle=t[3];c.strokeStyle='#fff';c.lineWidth=1.100*u;c.beginPath();c.moveTo(t[1],t[2]-g*1.350);c.lineTo(t[1]+g,t[2]);c.lineTo(t[1],t[2]+g*1.350);c.lineTo(t[1]-g,t[2]);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff';c.font=`900 ${6.500*u}px Govde, sans-serif`;c.fillText(t[4],t[1],t[2]+.3*u)}}
  if(k>=4&&HM.kat.i)for(const n of gor)if(uy[n])hIcSimge(c,n,u);
  const etiket=gor.filter(n=>Z[n][9]&&uy[n]).flatMap(n=>[[Z[n][1],Z[n][2]+12*u,40*u],[Z[n][1],Z[n][2]-14*u,22*u]]);
  for(const n of gor){const z=Z[n];if(!uy[n])continue;const[x,y]=[z[1],z[2]];
    if(z[9])hSehir(c,z,k);
    else if(z[4]&&k>=1.300&&HM.kat.k){c.font=`700 ${15*u}px Govde, sans-serif`;c.lineWidth=3*u;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText(z[4],x,y);c.fillStyle='#fff';c.fillText(z[4],x,y)}
    if(z[8].length&&!(k>=4&&HM.kat.i)){const zx=x+15*u,zy=y-15*u;c.fillStyle='#f6e7c6';c.strokeStyle='#5a1a10';c.lineWidth=1.600*u;c.beginPath();c.arc(zx,zy,8*u,0,6.283);c.fill();c.stroke();c.fillStyle='#7a1d12';c.font=`900 ${10*u}px Govde, sans-serif`;c.fillText('Z',zx,zy+.5*u)}
    if(ust5.includes(n)){c.font=`700 ${19*u}px Govde, sans-serif`;c.lineWidth=1.800*u;c.strokeStyle='#3a220f';c.strokeText('★',x-15*u,y-13*u);c.fillStyle='#ffd54a';c.fillText('★',x-15*u,y-13*u)}
    if(k>=1.800&&!z[9]&&HM.kat.ad){const ky=HM.kat.k?y-17*u:y;c.font=`italic 700 ${11*u}px Baslik, serif`;const w=c.measureText(z[0].toLocaleUpperCase('en')).width/2+2*u,h=7*u;
      if(!etiket.some(b=>Math.abs(b[0]-x)<b[2]+w&&Math.abs(b[1]-ky)<h*2)){etiket.push([x,ky,w]);const T=z[0].toLocaleUpperCase('en');c.fillStyle='rgba(30,16,4,.75)';c.fillText(T,x+1.300*u,ky+1.600*u);c.lineWidth=2.400*u;c.strokeStyle='#3a1f08';c.strokeText(T,x,ky);c.fillStyle='#f2a444';c.fillText(T,x,ky)}}
    if(k>=3.400&&(HM.kat.r||HM.f.k))hKaynakSira(c,z,x,z[9]?y-46*u:y+21*u,u)}
}
const ISIM={S:['Z','#7a1d12','#f6e7c6','Solo zindan'],G:['⚔','#4a2a6a','#efe2ff','Grup zindanı'],E:['☠','#3a0d0d','#ffd9d0','Elit zindan'],K:['♜','#6b4a12','#ffe39a','Kale'],k:['⚑','#5a3a12','#f3e0b8','Karakol'],
  H:['⚓','#16405a','#d8eefa','Liman'],B:['$','#5b4a1a','#fff0c0','Banka'],M:['⚖','#5b3517','#f3e0b8','Pazar'],P:['◎','#0f4a5a','#c9f4ff','Portal'],X:['✦','#3a4a1a','#eef7c8','Sefer'],A:['⚔','#5a1a1a','#ffe0d0','Arena'],R:['♠','#111','#e8e8e8','Kara Pazar']};
function hIcSimge(c,n,u){const z=HZ()[n],l=z[16];if(!l)return;
  if(HM.kat.b&&HM.v.k>=3.200)for(const k of bKume(n,HM.v.k)){const lv=k.h&&!k.n&&!k.s?3:k.o?4:k.s?2:1,r=(lv===2?4.600:3.800)*u,x=k.x,y=k.y,
      ren=lv===3?['#d8b13a','#4a3208']:lv===4?['#1d4f7a','#e8f4ff']:lv===2?['#2f8fc4','#ffffff']:['#6cc0e6','#0b3550'];
    if(lv===2){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.200*u;c.beginPath();c.arc(x,y,r+2.600*u,0,6.283);c.stroke()}
    c.fillStyle=ren[0];c.strokeStyle='rgba(10,24,36,.85)';c.lineWidth=1*u;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.stroke();
    if(lv===3){c.fillStyle=ren[1];c.fillRect(x-r*.5,y-r*.3,r,r*.65)}
    else{c.fillStyle=ren[1];c.beginPath();c.ellipse(x-r*.1,y,r*.48,r*.28,0,0,6.283);c.fill();c.beginPath();c.moveTo(x+r*.3,y);c.lineTo(x+r*.62,y-r*.26);c.lineTo(x+r*.62,y+r*.26);c.closePath();c.fill()}
    if(k.h&&lv!==3){c.fillStyle='#d8b13a';c.strokeStyle='#4a3208';c.lineWidth=.8*u;c.beginPath();c.arc(x+r*.8,y-r*.8,r*.38,0,6.283);c.fill();c.stroke()}}
  const kz=HM.v.k;for(const o of l){const[t,x,y]=o;
    if(t==='f')continue;
    if(KYN[t]&&o[3]){if(!(HM.kat.o||HM.f.k===t)||kz<5)continue;if(HM.f.k&&HM.f.k!==t)continue;const r=(1.400+o[3]*.900)*u;c.fillStyle=KRENK[t];c.strokeStyle='rgba(255,246,220,.9)';c.lineWidth=.800*u;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.stroke();continue}
    if(t==='g'){c.fillStyle='#2b1a0c';c.beginPath();c.arc(x,y,3.600*u,0,6.283);c.fill();c.fillStyle='#e9cf8f';c.beginPath();c.arc(x,y,2.200*u,0,6.283);c.fill();continue}
    if(KYN[t]){const im=kIkon(t,Math.max(2,z[4]||2));const r=8*u;c.fillStyle='rgba(30,18,8,.75)';c.beginPath();c.arc(x,y,r+1.500*u,0,6.283);c.fill();
      if(im.complete&&im.naturalWidth)c.drawImage(im,x-r*1.200,y-r*1.200,r*2.400,r*2.400);else{c.fillStyle=KRENK[t];c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}continue}
    const s=ISIM[t];if(!s)continue;if(z[9]&&'BMHA'.includes(t)&&HM.v.k<7)continue;const r=7.500*u;
    c.fillStyle=s[2];c.strokeStyle=s[1];c.lineWidth=1.600*u;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.stroke();c.fillStyle=s[1];c.font=`900 ${9.500*u}px Govde, sans-serif`;c.fillText(s[0],x,y+.5*u)}}
function hCiz(){const c=HC.ctx,v=HM.v;if(!c||!v||!HC.cv.isConnected)return;const{W,H,dpr}=HC,k=v.k;hDeniz(c);
  const s=HC.sin;let on=HC.etkin&&HC.on&&HC.on.surum===HC.surum?HC.on:hOnbellek(k);
  if(on){const o=on.k;c.setTransform(dpr*k/o,0,0,dpr*k/o,dpr*(W/2-v.cx*k),dpr*(H/2-v.cy*k));c.imageSmoothingEnabled=true;c.drawImage(on.cv,s[0]*o*dpr/dpr,s[1]*o*dpr/dpr,on.cv.width/dpr,on.cv.height/dpr)}
  else hKarolar(c,k);
  c.setTransform(dpr*k,0,0,dpr*k,dpr*(W/2-v.cx*k),dpr*(H/2-v.cy*k));const sec=HM.sec;if(sec>=0&&HC.yol[sec]){c.lineJoin='round';c.strokeStyle='#ffe27a';c.lineWidth=Math.max(1.200,3.600/k);c.stroke(HC.yol[sec])}
  c.setTransform(dpr,0,0,dpr,0,0);if(!HC.vn||HC.vn.W!==W||HC.vn.H!==H){const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,18,8,.45)');HC.vn={g,W,H}}c.fillStyle=HC.vn.g;c.fillRect(0,0,W,H);
  hPusula(c)}
function hDunya(c,k,a,b,cc,e,f,X0,X1,Y0,Y1,ustKatman){const Z=HZ();c.setTransform(a,b,cc,a,e,f);
  const x0=X0-12,x1=X1+12,y0=Y0-12,y1=Y1+12,gor=[];
  for(let n=0;n<Z.length;n++){const b=HC.kut[n];if(b[2]>=x0&&b[0]<=x1&&b[3]>=y0&&b[1]<=y1)gor.push(n)}
  const uy=HC.uy;
  c.lineJoin='round';c.strokeStyle='rgba(70,120,150,.28)';c.lineWidth=7;for(const n of gor)c.stroke(HC.yol[n]);
  for(const n of gor){c.fillStyle=ARZ[Z[n][5]]||'#7a7a5a';c.lineWidth=1.200;c.strokeStyle=c.fillStyle;c.stroke(HC.yol[n])}
  const DS={};for(const n of gor){const b=Z[n][5];c.fillStyle=DS[b]||(DS[b]=aDesen(c,b));c.fill(HC.yol[n])}
  const dr=bDunya();if(dr){const d=HR.d;c.drawImage(dr,d[0],d[1],d[3]/d[2],d[4]/d[2])}
  if(k>=3.200)for(const n of gor){const im=bResim(n),z=Z[n];if(!im)continue;const h=z[17][0];c.save();c.clip(HC.yol[n]);c.drawImage(im,z[1]-h,z[2]-h,2*h,2*h);c.restore()}
  c.globalAlpha=.07;for(const n of gor){c.fillStyle=RK[Z[n][3]][2];c.fill(HC.yol[n])}c.globalAlpha=1;
  if(HM.kat.rk){c.lineWidth=Math.min(1.600,3.400/k);for(const n of gor){c.strokeStyle=RK[Z[n][3]][2];c.globalAlpha=.85;c.stroke(HC.yol[n])}c.globalAlpha=1}
  c.lineWidth=Math.min(.5,1.300/k);c.strokeStyle='rgba(74,58,30,.85)';for(const n of gor)c.stroke(HC.yol[n]);c.lineWidth=Math.min(.35,.8/k);c.strokeStyle='rgba(20,12,6,0)';
  c.fillStyle='rgba(18,12,7,.62)';for(const n of gor)if(!uy[n])c.fill(HC.yol[n]);
  if(HM.kat.y&&k>=1.300){c.lineCap='round';c.strokeStyle='rgba(52,34,16,.55)';c.lineWidth=Math.max(.5,1.700/k);c.stroke(HC.yollar);c.strokeStyle='rgba(226,203,146,.95)';c.lineWidth=Math.max(.26,.9/k);c.stroke(HC.yollar);c.lineCap='butt'}
  /* yildizlar: secili kaynagin en kazancli 5 bolgesi */
  if(ustKatman!==false)hUstKatman(c,k,gor,uy,x0,x1,y0,y1);
  if(k<2){c.font='700 13px Baslik, serif';c.lineWidth=3;c.strokeStyle='#1c3a4c';c.fillStyle='rgba(243,224,184,.8)';for(const[t,x,y]of HC.bas){c.strokeText(t,x,y);c.fillText(t,x,y)}}
}
function hPusula(c){const dpr=HC.dpr;
  c.setTransform(dpr,0,0,dpr,0,0);c.translate(26,30);c.fillStyle='rgba(243,224,184,.85)';c.strokeStyle='#5a381f';c.lineWidth=1.200;c.beginPath();c.arc(0,0,15,0,6.283);c.fill();c.stroke();
  c.fillStyle='#5a381f';c.beginPath();c.moveTo(0,-12);c.lineTo(3.200,0);c.lineTo(0,12);c.lineTo(-3.200,0);c.fill();c.fillStyle='#b8392b';c.beginPath();c.moveTo(0,-12);c.lineTo(3.200,0);c.lineTo(-3.200,0);c.fill();
  c.font='800 9px Baslik, serif';c.fillStyle='#5a381f';c.fillText('K',0,-20+1);c.setTransform(1,0,0,1,0,0)}
/* bolgede cikan kaynaklar: oyunun kendi ikonlari, en yuksek kademe ve efsun halkasi */
const IKN={};
function kIkon(k,t){const a=`T${t}_${KYN[k][1]}`;if(IKN[a])return IKN[a];const im=new Image();im.onload=()=>{HC.surum=(HC.surum||0)+1;hIste()};im.src=`https://render.albiononline.com/v1/item/${a}.png?size=64`;return IKN[a]=im}
const KRENK={o:'#8a5a2b',t:'#8d8a80',c:'#5d6b7a',d:'#a0522d',l:'#6a8f3a'};
/* her kaynak rozeti bir kez kucuk resme cizilir, sonra sadece kopyalanir (hizli) */
const ROZ={};
function rozet(k,t,e){const key=k+t+e,im=kIkon(k,t),hazir=im.complete&&im.naturalWidth>0;let r=ROZ[key];if(r&&r.h===hazir)return r.cv;
  const d=Math.min(2,window.devicePixelRatio||1),P=34,cv=document.createElement('canvas');cv.width=cv.height=Math.round(P*d);const c=cv.getContext('2d');c.scale(d,d);
  const cx=P/2,cy=13,rr=10;c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='rgba(20,13,7,.8)';c.beginPath();c.arc(cx,cy,rr,0,6.283);c.fill();
  if(hazir)c.drawImage(im,cx-rr*1.100,cy-rr*1.100,rr*2.200,rr*2.200);else{c.fillStyle=KRENK[k];c.beginPath();c.arc(cx,cy,rr*.72,0,6.283);c.fill();c.fillStyle='#fff';c.font='800 9px Govde, sans-serif';c.fillText(KYN[k][0][0],cx,cy+.4)}
  c.lineWidth=2.200;c.strokeStyle=e?EFR[e-1]:'#c9a66b';c.beginPath();c.arc(cx,cy,rr,0,6.283);c.stroke();
  c.font='800 8.500px Govde, sans-serif';c.lineWidth=2.400;c.strokeStyle='#000';c.lineJoin='round';c.strokeText('T'+t,cx,cy+rr+5.500);c.fillStyle='#ffe2a0';c.fillText('T'+t,cx,cy+rr+5.500);
  ROZ[key]={cv,h:hazir};return cv}
function hKaynakSira(c,z,x,y,u){const l=Object.keys(KYN).filter(k=>z[10][k]).sort((a,b)=>hzKay(z,b)-hzKay(z,a)).filter(k=>!HM.f.k||HM.f.k===k).slice(0,3);if(!l.length)return;
  const na=z[4]>=4?nadir(z):{},w=23*u,bas=x-(l.length-1)*w/2,P=34*u;
  l.forEach((k,i)=>{const t=Math.max(...z[10][k].map(q=>q[0])),e=na[k]&&na[k].e||0;c.drawImage(rozet(k,t,e),bas+i*w-P/2,y-13*u,P,P)})}
/* ekran noktasindan bolge: Voronoi oldugu icin en yakin merkez */
function hBolgeBul(sx,sy){const v=HM.v,wx=v.cx+(sx-HC.W/2)/v.k,wy=v.cy+(sy-HC.H/2)/v.k;let en=-1,ed=1e9;HZ().forEach((z,n)=>{const d=(z[1]-wx)**2+(z[2]-wy)**2;if(d<ed){ed=d;en=n}});return ed<20*20?en:-1}
window.hEkran=n=>{const z=HZ()[n],v=HM.v,r=HC.cv.getBoundingClientRect();return[r.left+HC.W/2+(z[1]-v.cx)*v.k,r.top+HC.H/2+(z[2]-v.cy)*v.k]};
(()=>{const P=new Map();let bas=null,oynadi=0,ilk=null;
  const yerel=e=>{const r=HC.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  document.addEventListener('pointerdown',e=>{if(e.target.id!=='hcv')return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){oynadi=0;ilk=[e.clientX,e.clientY]}bas=P.size===2?[...P.values()]:null;if(P.size===2)HC.etkin=1;try{e.target.setPointerCapture(e.pointerId)}catch(x){}});
  document.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!HM.v)return;const o=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===1){if(Math.abs(e.clientX-ilk[0])+Math.abs(e.clientY-ilk[1])>8)oynadi=1;HM.v.cx-=(e.clientX-o[0])/HM.v.k;HM.v.cy-=(e.clientY-o[1])/HM.v.k;hIste()}
    else if(P.size===2&&bas){const[a,b]=[...P.values()],d0=Math.hypot(bas[0][0]-bas[1][0],bas[0][1]-bas[1][1]),d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>10&&d1>10){const r=HC.cv.getBoundingClientRect();
      const mx=(a[0]+b[0])/2-r.left,my=(a[1]+b[1])/2-r.top,ox=(bas[0][0]+bas[1][0])/2-r.left,oy=(bas[0][1]+bas[1][1])/2-r.top;HM.v.cx-=(mx-ox)/HM.v.k;HM.v.cy-=(my-oy)/HM.v.k;hYak(d1/d0,mx,my);bas=[a,b];oynadi=1}}
    e.preventDefault()},{passive:false});
  const bit=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)bas=null;if(!P.size&&HC.etkin){HC.etkin=0;hIste()}
    if(!P.size&&!oynadi&&HC.cv){const[x,y]=yerel(e),n=hBolgeBul(x,y);if(n>=0){HM.sec=n;hIste();const b=$('#hbil');if(b){b.innerHTML=hBilgi();if(b.getBoundingClientRect().top>innerHeight-120)b.scrollIntoView({block:'nearest',behavior:'smooth'})}}}};
  document.addEventListener('pointerup',bit);document.addEventListener('pointercancel',e=>{P.delete(e.pointerId);bas=null});
  document.addEventListener('wheel',e=>{if(e.target.id!=='hcv')return;e.preventDefault();const[x,y]=yerel(e);hYak(e.deltaY>0?1/1.150:1.150,x,y)},{passive:false});
  window.addEventListener('resize',()=>{if($('#hcv'))hBaslat(1)})})();

/* ================= EFSUNLU KAYNAK AVI: en iyi bolgeleri daralt ================= */
HM.av=HM.av||{k:'d',t:5,e:0,r:'msky'};
/* bolgeden en yakin pazar sehrine kac bolge gecilir (yollar uzerinden) */
let KOM=null;
function enYakinSehir(n){const Z=HZ();if(!KOM){KOM=Z.map(()=>[]);for(const[a,b]of HL_()){KOM[a].push(b);KOM[b].push(a)}}
  const pazar=i=>Z[i][9]&&!/Cross$|Portal$/.test(Z[i][0]);if(pazar(n))return[Z[n][0],0];const g=new Map([[n,0]]),q=[n];
  while(q.length){const a=q.shift();for(const b of KOM[a])if(!g.has(b)){g.set(b,g.get(a)+1);if(pazar(b))return[Z[b][0],g.get(b)];q.push(b)}}return['',0]}
function avSirala(){const v=HM.av,Z=HZ(),o=[];
  Z.forEach((z,n)=>{if(!v.r.includes(z[3]))return;const a=hzKay(z,v.k,v.t);if(!a)return;const p=nOran(z,v.t),sev=v.e?[v.e]:[1,2,3];
    let sans=0,deger=0;for(const e of sev){sans+=p[e-1];deger+=a*p[e-1]/100*eFiy(v.k,v.t,e)}if(!sans)return;o.push({n,a,sans,deger,puan:deger||a*sans})});
  o.sort((x,y)=>y.puan-x.puan);return o.slice(0,12)}
function vAv(){const v=HM.av,se=(k,ops,val)=>`<select class="bs dolu" data-avsel="${k}">${ops.map(([x,l])=>`<option value="${x}" ${String(x)===String(val)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const l=avSirala(),en=Math.max(1,...l.map(x=>x.a)),kar=v.r;
  return pap('Efsunlu kaynak avı',`<p class="mut">Efsunlu kaynağı en kolay bulacağın bölgeler. Sıralama: bölgedeki kaynak miktarı × efsunlu çıkma ihtimali × pazar fiyatı.</p>
  <div class="bfilt">${se('k',Object.entries(KYN).map(([k,x])=>[k,x[0]]),v.k)}${se('t',[4,5,6,7,8].map(t=>[t,'Kademe '+t]),v.t)}${se('e',[[0,'Her efsun (.1–.3)'],[1,'Sadece .1'],[2,'Sadece .2'],[3,'Sadece .3']],v.e)}
   <div class="avr">${Object.entries(RK).map(([r,x])=>`<button class="${kar.includes(r)?'on':''}" style="--r:${x[2]}" ${A('avrisk',{v:r})} aria-pressed="${kar.includes(r)}">${x[0]}</button>`).join('')}</div></div>
  ${l.length?`<div class="blist">${l.map((x,i)=>{const z=HZ()[x.n],[sh,ad]=enYakinSehir(x.n),bol=x.a/en>.66?'çok bol':x.a/en>.33?'bol':'az';
    return`<button class="it" ${A('avsec',{v:x.n})}><span class="avno">${i+1}</span><div><div class="nm">${esc(z[0])} <span class="hetk" style="background:${RK[z[3]][2]}">${RK[z[3]][0]}</span></div>
      <div class="ag">Efsunlu çıkma ihtimali <b>%${n1.format(x.sans)}</b> · kaynak ${bol}${sh?` · ${esc(sh)} ${ad?ad+' bölge ötede':'içinde'}`:''}</div></div><div class="r">${x.deger?`<b class="pos">${K(x.deger)}</b><div class="ag">değer puanı</div>`:''}</div></button>`}).join('')}</div>
   <button class="b2 mt" style="width:100%" ${A('avharita')}>Bu bölgeleri haritada göster</button>`:`<div class="empty">Bu seçimde efsunlu ${KYN[v.k][0].toLowerCase()} çıkan bölge yok. Kademeyi ya da riski değiştir.</div>`}
  <p class="ag mt">İhtimaller oyun dosyasından. Kaynağın bölge içindeki tam yeri oyunda her seferinde değişir; bölgeye gidince etrafta parlayan efsunlu kaynak ya da hayvanları ara.</p>`)}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.avsel;if(!k)return;HM.av[k]=k==='k'?e.target.value:+e.target.value;if(HM.f.z==='av')avUygula();else draw()});
function avUygula(){const l=avSirala();HM.avSet=new Set(l.map(x=>x.n));HM.f={k:HM.av.k,t:HM.av.t,d:'',z:'av'};HM.nk=null;draw()}
Object.assign(ACT,{avrisk:d=>{const v=HM.av;v.r=v.r.includes(d.v)?v.r.replace(d.v,''):v.r+d.v;if(!v.r)v.r=d.v;if(HM.f.z==='av')avUygula();else draw()},
  avharita:()=>{avUygula();setTimeout(()=>{const k=$('#hkut');k&&k.scrollIntoView({block:'center'})},50)},
  avsec:d=>{const n=+d.v,z=HZ()[n];if(HM.f.z!=='av')avUygula();HM.sec=n;if(HM.v){HM.v.cx=z[1];HM.v.cy=z[2];HM.v.k=Math.max(HM.v.k,3.600)}draw();setTimeout(()=>{const k=$('#hkut');k&&k.scrollIntoView({block:'center'})},50)}});

/* ================= BALIK TUTMA: oyunun balik noktalari (bolge kaliplarindan) ve loot tablosundan ================= */
HM.bl=HM.bl||{s:'t',r:'msk',t:0};
const BARZ={FR:'Orman',MN:'Dağ',SW:'Bataklık',ST:'Bozkır',HL:'Yayla'};
function BALIKLAR(){const o=new Set();for(const a of Object.values(HR.b||{}))for(const l of Object.values(a))for(const[i]of l)o.add(i);return[...o]}
function bSay(z){const o={f:0,s:0,h:0,o:0,top:0};for(const k of bKume(HZ().indexOf(z))){if(k.o)o.o++;else if(k.s)o.s++;else if(k.n)o.f++;o.h+=k.h;o.top++}return o}
function bKad(z){return Math.max(1,Math.min(8,z[4]||(z[9]?4:2)))}
function bTablo(z,su){const a=HR.b&&HR.b[su==='d'?'OC':z[5]];return a?a[bKad(z)]||[]:[]}
const bFiy=i=>{const b=S.cities.map(c=>pr(i,c,1).s).filter(Boolean);return b.length?b.reduce((a,x)=>a+x,0)/b.length:0};
function bDeger(z,su){let v=0;for(const[i,p]of bTablo(z,su))v+=p*bFiy(i);return v}
function bEnIyi(z,su){let en=null;for(const[i,p]of bTablo(z,su||(bSay(z).f+bSay(z).s?'t':'d'))){if(!/_RARE$/.test(i))continue;const d=p*(bFiy(i)||1);if(!en||d>en[2])en=[(IDX.get(i)||{}).n||i,p,d]}return en}
function bSirala(){const v=HM.bl,Z=HZ(),o=[];
  Z.forEach((z,n)=>{if(!v.r.includes(z[3])||bKad(z)<v.t)return;const c=bSay(z),nokta=v.s==='d'?c.o*2:c.f+2*c.s;if(!nokta)return;const d=bDeger(z,v.s);o.push({n,c,d,puan:(d||bKad(z))*nokta})});
  o.sort((a,b)=>b.puan-a.puan);return o.slice(0,12)}
function vBalik(){const v=HM.bl,l=bSirala(),se=(k,ops,val)=>`<select class="bs dolu" data-blsel="${k}">${ops.map(([x,y])=>`<option value="${x}" ${String(x)===String(val)?'selected':''}>${esc(y)}</option>`).join('')}</select>`;
  return pap('En iyi balık tutma yerleri',`<p class="mut">Balık noktalarının yeri ve sayısı oyunun bölge verisinden, hangi balığın çıktığı oyunun balık tablosundan. Sıralama: balık alanı sayısı (sürülü alanlar iki kat) × bir yakalamanın ortalama pazar değeri.</p>
  <div class="bfilt">${se('s',[['t','Tatlı su (göl, nehir)'],['d','Deniz (kıyı)']],v.s)}${se('t',[[0,'Bütün kademeler'],[3,'T3 ve üstü'],[4,'T4 ve üstü'],[5,'T5 ve üstü'],[6,'T6 ve üstü'],[7,'T7 ve üstü']],v.t)}
   <div class="avr">${Object.entries(RK).map(([r,x])=>`<button class="${v.r.includes(r)?'on':''}" style="--r:${x[2]}" ${A('blrisk',{v:r})} aria-pressed="${v.r.includes(r)}">${x[0]}</button>`).join('')}</div></div>
  ${l.length?`<div class="blist">${l.map((x,i)=>{const z=HZ()[x.n],[sh,ad]=enYakinSehir(x.n),b=bEnIyi(z,v.s),c=x.c;
    return`<button class="it" ${A('blsec',{v:x.n})}><span class="avno">${i+1}</span><div><div class="nm">${esc(z[0])} <span class="hetk" style="background:${RK[z[3]][2]}">${RK[z[3]][0]}</span></div>
      <div class="ag">T${bKad(z)} ${BARZ[z[5]]||''} · ${v.s==='d'?`${c.o} deniz sürüsü`:`${c.f+c.s} balık alanı${c.s?`, ${c.s} sürülü`:''}${c.h?`, ${c.h} hazine`:''}`}${b?` · nadir: ${esc(b[0])} %${n1.format(b[1]*100)}`:''}${sh?` · ${esc(sh)} ${ad?ad+' bölge ötede':'içinde'}`:''}</div></div>
      <div class="r">${x.d?`<b class="pos">${K(x.d)}</b><div class="ag">yakalama başı</div>`:''}</div></button>`}).join('')}</div>
   <button class="b2 mt" style="width:100%" ${A('blharita')}>Balık noktalarını haritada göster</button>`:`<div class="empty">Bu seçimde balık noktası olan bölge yok. Riski ya da kademeyi değiştir.</div>`}
  <p class="ag mt">Haritada mavi balık: balık alanı, beyaz halkalı: sürü çıkan alan (daha çok balık), altın: hazine çıkabilen yer, koyu mavi: deniz sürüsü. Balığın tam o anda hangi noktada köpürdüğü oyunda değişir; bu alanların çevresine bak.</p>`)}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.blsel;if(!k)return;HM.bl[k]=k==='s'?e.target.value:+e.target.value;draw()});
Object.assign(ACT,{blrisk:d=>{const v=HM.bl;v.r=v.r.includes(d.v)?v.r.replace(d.v,''):v.r+d.v;if(!v.r)v.r=d.v;draw()},
  blharita:()=>{HM.kat.b=1;HC.surum++;draw();setTimeout(()=>{const k=$('#hkut');k&&k.scrollIntoView({block:'center'})},50)},
  blsec:d=>{const n=+d.v,z=HZ()[n];HM.kat.b=1;HM.sec=n;if(HM.v){HM.v.cx=z[1];HM.v.cy=z[2];HM.v.k=Math.max(HM.v.k,5)}draw();setTimeout(()=>{const k=$('#hkut');k&&k.scrollIntoView({block:'center'})},50)}});

/* balik noktalari yakin olanlar tek alan: bir gol ya da nehir kivrimi */
const BKUME=new Map();
function bKume(n,k){const kb=k?Math.round(Math.log2(k)*2):0,key=n+'|'+kb;let l=BKUME.get(key);if(l)return l;l=[];const z=HZ()[n],R=k?30/Math.pow(2,kb/2):Math.max(1.8,(z[17]?z[17][0]:20)*.11);
  for(const o of z[16]||[]){if(o[0]!=='f')continue;let k=l.find(q=>Math.hypot(q.x-o[1],q.y-o[2])<R);
    if(!k){k={x:o[1],y:o[2],n:0,s:0,h:0,o:0,sx:0,sy:0,m:0};l.push(k)}
    if(o[3]===3)k.h++;else{if(o[3]===2)k.s++;else if(o[3]===4)k.o++;else k.n++;k.sx+=o[1];k.sy+=o[2];k.m++;k.x=k.sx/k.m;k.y=k.sy/k.m}}
  BKUME.set(key,l);return l}

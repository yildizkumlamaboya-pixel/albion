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
function hzUy(z){const f=HM.f;if(f.z==='solo'&&!z[8].length)return false;if(f.d&&z[6]!==f.d)return false;
  if(f.k&&!hzKay(z,f.k,f.t))return false;if(!f.k&&f.t&&z[4]!==f.t)return false;return true}
const altiGen=(x,y,r)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k+30);return(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)}).join(' ');
function hSvg(){const Z=HZ(),f=HM.f,filt=f.k||f.t||f.d||f.z;if(!HM.vb)HM.vb=[-240,-360,440,780];
  let h=`<svg id="hsvg" viewBox="${HM.vb.join(' ')}" class="${HM.vb[2]<170?'yakin':''}" preserveAspectRatio="xMidYMid meet"><g class="yollar">`;
  for(const[a,b]of HL_()){const p=Z[a],q=Z[b];h+=`<line x1="${p[1]}" y1="${p[2]}" x2="${q[1]}" y2="${q[2]}"/>`}
  h+='</g>';
  let ust=[];if(f.k){ust=Z.map((z,n)=>[n,hzUy(z)?(f.t?hzKay(z,f.k,f.t)*kFiy(f.k,f.t):hzDeger(z,f.k)):0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0])}
  Z.forEach((z,n)=>{const uy=hzUy(z),r=z[9]?10:9.4;const pts=[];for(let k=0;k<z[12].length;k+=2)pts.push(z[12][k]+','+z[12][k+1]);h+=`<g class="hz ${uy?'':'sol'} ${n===HM.sec?'sec':''} ${z[9]?'sh':''}" data-z="${n}"><polygon class="ar" points="${pts.join(' ')}" fill="${ARZ[z[5]]||'#7a7a5a'}"/><polygon class="kn" points="${pts.join(' ')}" stroke="${RK[z[3]][2]}" fill="${RK[z[3]][2]}"/>`
    +(z[9]?`<rect x="${z[1]-2.500}" y="${z[2]-2.500}" width="5" height="5" class="kale"/>`:`<text class="tk" x="${z[1]}" y="${z[2]+1.800}">${z[4]?z[4]:''}</text>`)
    +(z[8].length?`<circle cx="${z[1]+4.500}" cy="${z[2]-4.500}" r="2.600" class="zin"/><text class="zt" x="${z[1]+4.500}" y="${z[2]-3.500}">Z</text>`:'')
    +(ust.includes(n)?`<text class="yld" x="${z[1]-4.800}" y="${z[2]-3.200}">★</text>`:'')
    +`<text class="ad" x="${z[1]}" y="${z[2]+13.500}">${esc(z[0])}</text></g>`});
  return h+'</svg>'}
function hBilgi(){const z=HZ()[HM.sec];if(!z)return'<p class="mut c">Bilgi için haritada bir bölgeye dokun.</p>';const r=RK[z[3]];
  const kl=Object.keys(KYN).filter(k=>z[10][k]);
  return`<div class="row"><b class="nm big">${esc(z[0])}</b><span class="hetk" style="background:${r[2]}">${r[0]}</span></div><p class="mut">${r[1]}.</p>
  <div class="stat mt"><div>Kademe<b>${z[4]?'T'+z[4]:'–'}</b></div><div>Arazi<b style="font-size:16px">${BIY[z[5]]||'–'}</b></div><div>Düşman<b style="font-size:15px">${z[6]?DUS[z[6]].split(' (')[0]:'Yok'}</b></div></div>
  ${z[9]?'<p class="mt"><b>Şehir.</b> Pazar, banka ve tezgâhlar burada.</p>':''}
  ${z[8].length?`<div class="note mt"><b>Sabit solo zindan:</b> ${z[8].map(([d,m])=>`Sapkın zindanı ${+d} (${m?'ana giriş':'yan giriş'})`).join(', ')}. Yeni başlayanlar için T3 zindan.</div>`:''}
  ${kl.length?`<h3>Toplanabilecek kaynaklar</h3>${kl.map(k=>{const top=hzKay(z,k),en=Math.max(...kl.map(x=>hzKay(z,x)));return`<div class="hk"><span>${KYN[k][0]}</span><span class="mut">${z[10][k].map(x=>'T'+x[0]).join(' ')}</span><i style="width:${top/en*100}%"></i><b>${HM.fiy?K(hzDeger(z,k)):''}</b></div>`}).join('')}<p class="ag">Çubuk: bölgedeki kaynak noktası miktarı. ${HM.fiy?'Sağdaki sayı: kaynak noktaları × ortalama pazar fiyatı (tahmini değer).':''}</p>`:''}
  ${z[6]&&!z[9]?`<p class="ag mt">Bu bölgede ${DUS[z[6]]} kampları bulunur; bölgenin kademesinde rastgele zindanlar çıkabilir.</p>`:''}`}
function hKazanc(){const l=[];for(const k in KYN)for(const t of[4,5,6,7,8]){const p=kFiy(k,t);if(p)l.push([k,t,p])}l.sort((a,b)=>b[2]-a[2]);
  if(!HM.fiy)return spin;if(!l.length)return'<p class="mut">Kaynak fiyatı gelmedi.</p>';
  return`<p class="mut">Ham kaynağın kraliyet şehirlerindeki ortalama satış fiyatı. Birine dokun, haritada en bol olduğu bölgeler parlasın.</p>${l.slice(0,10).map(([k,t,p])=>{const yer=HZ().map(z=>[z,hzKay(z,k,t)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0][0]);
    return`<button class="it" ${A('hkaz',{k,t})}>${slot(IDX.get(`T${t}_${KYN[k][1]}`)||{u:`T${t}_${KYN[k][1]}`,n:'',t,e:0})}<div><div class="nm">T${t} ${KYN[k][0]}</div><div class="ag">En bol: ${yer.map(esc).join(', ')}</div></div><div class="r"><b class="pos big">${F(p)}</b><div class="ag">adet</div></div></button>`}).join('')}<p class="ag">Yüksek kademe kaynaklar çoğunlukla kırmızı ve siyah bölgelerde çıkar; riskini hesaba kat.</p>`}
V.harita=()=>{if(!HM.fiy&&!HM.yuk){HM.yuk=1;prices(Object.keys(KYN).flatMap(k=>[4,5,6,7,8].map(t=>`T${t}_${KYN[k][1]}`)),[1]).catch(()=>{}).then(()=>{HM.fiy=1;HM.yuk=0;if(tab==='harita')draw()})}
  const f=HM.f,se=(k,ops,v)=>`<select class="bs${v!==''&&v!==0?' dolu':''}" data-hsel="${k}">${ops.map(([x,l])=>`<option value="${x}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const n=HZ().filter(hzUy).length;
  return pap('Albion haritası',`<div class="bfilt">${se('k',[['','Bütün kaynaklar'],...Object.entries(KYN).map(([k,v])=>[k,v[0]])],f.k)}${se('t',[[0,'Bütün kademeler'],...[2,3,4,5,6,7,8].map(t=>[t,'Kademe '+t])],f.t)}
    ${se('d',[['','Bütün düşmanlar'],...Object.entries(DUS)],f.d)}${se('z',[['','Bütün bölgeler'],['solo','Sabit solo zindanlı']],f.z)}</div>
    <div class="hcer"><div class="hkut" id="hkut">${hSvg()}</div><div class="hbtn"><button ${A('hzoom',{v:1})} aria-label="Yakınlaştır">+</button><button ${A('hzoom',{v:-1})} aria-label="Uzaklaştır">−</button><button ${A('hsifir')} aria-label="Haritayı sıfırla">⟲</button></div></div>
    <div class="hlej">${Object.values(RK).map(r=>`<span><i style="background:${r[2]}"></i>${r[0]}</span>`).join('')}<span><i class="z">Z</i>Solo zindan</span>${f.k?'<span><b class="yldz">★</b>En kazançlı 5</span>':''}</div>
    <p class="ag c">${n} bölge${f.k||f.t||f.d||f.z?' seçimine uyuyor':''} · sürükle, iki parmakla yakınlaştır, bölgeye dokun</p>`)
  +pap('Bölge',`<div id="hbil">${hBilgi()}</div>`)+pap('Ne toplasam kazanırım?',hKazanc())
  +pap('Solo zindanlar hakkında',`<p>Yeri değişmeyen solo zindanlar yalnızca mavi bölgelerde, yeni başlayanlar için 5 Sapkın (Heretic) zindanıdır; haritada <b>Z</b> ile işaretli.</p><p class="mt">Ödülü yüksek solo zindanlar oyunda <b>rastgele</b> çıkar ve bir süre sonra kaybolur; oyunun açık verisinde yerleri yoktur. Bölgenin kademesi ve rengi, orada çıkacak zindanın ödülünü belirler: kırmızı ve siyah, yüksek kademeli bölgelerde daha değerli sandıklar çıkar.</p>`)};
function hGuncelle(){const k=$('#hkut');if(k){k.innerHTML=hSvg()}}
Object.assign(ACT,{hzoom:d=>{hYak(+d.v>0?.7:1/.7)},hsifir:()=>{HM.vb=null;hGuncelle()},
  hkaz:d=>{HM.f={k:d.k,t:+d.t,d:'',z:''};draw();const k=$('#hkut');k&&k.scrollIntoView({block:'center'})}});
function hYak(s,cx,cy){const v=HM.vb;if(cx==null){cx=v[0]+v[2]/2;cy=v[1]+v[3]/2}const w=Math.min(900,Math.max(45,v[2]*s)),h=v[3]*w/v[2];HM.vb=[cx-(cx-v[0])*w/v[2],cy-(cy-v[1])*h/v[3],w,h];const g=$('#hsvg');if(g){g.setAttribute('viewBox',HM.vb.join(' '));g.classList.toggle('yakin',w<170)}}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.hsel;if(!k)return;HM.f[k]=k==='t'?+e.target.value:e.target.value;HM.sec=-1;draw()});
/* surukleme, iki parmakla yakinlastirma, dokunma */
(()=>{const P=new Map();let bas=null,oynadi=0,ilk=0;
  const svgNok=(g,x,y)=>{const r=g.getBoundingClientRect(),v=HM.vb,s=Math.max(v[2]/r.width,v[3]/r.height),ox=(r.width-v[2]/s)/2,oy=(r.height-v[3]/s)/2;return[v[0]+(x-r.left-ox)*s,v[1]+(y-r.top-oy)*s,s]};
  document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('#hsvg');if(!g)return;P.set(e.pointerId,[e.clientX,e.clientY]);oynadi=0;ilk=P.size===1?[e.clientX,e.clientY]:ilk;bas=P.size===2?[...P.values()]:null;try{g.setPointerCapture(e.pointerId)}catch(x){}});
  document.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const g=$('#hsvg');if(!g)return;const o=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===1){const s=svgNok(g,0,0)[2],dx=e.clientX-o[0],dy=e.clientY-o[1];if(Math.abs(e.clientX-ilk[0])+Math.abs(e.clientY-ilk[1])>8)oynadi=1;HM.vb[0]-=dx*s;HM.vb[1]-=dy*s;g.setAttribute('viewBox',HM.vb.join(' '))}
    else if(P.size===2&&bas){const[a,b]=[...P.values()],d0=Math.hypot(bas[0][0]-bas[1][0],bas[0][1]-bas[1][1]),d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>10&&d1>10){const m=svgNok(g,(a[0]+b[0])/2,(a[1]+b[1])/2);hYak(d0/d1,m[0],m[1]);bas=[a,b];oynadi=1}}
    e.preventDefault()},{passive:false});
  const bit=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)bas=null;if(!P.size&&!oynadi){const z=document.elementFromPoint(e.clientX,e.clientY),h=z&&z.closest&&z.closest('.hz');if(h){HM.sec=+h.dataset.z;hGuncelle();const b=$('#hbil');if(b){b.innerHTML=hBilgi();if(b.getBoundingClientRect().top>innerHeight-120)b.scrollIntoView({block:'nearest',behavior:'smooth'})}}}};
  document.addEventListener('pointerup',bit);document.addEventListener('pointercancel',e=>{P.delete(e.pointerId);bas=null});
  document.addEventListener('wheel',e=>{const g=e.target.closest&&e.target.closest('#hsvg');if(!g)return;e.preventDefault();const m=svgNok(g,e.clientX,e.clientY);hYak(e.deltaY>0?1.15:1/1.15,m[0],m[1])},{passive:false})})();

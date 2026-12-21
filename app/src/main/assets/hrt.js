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
function hzUy(z){const f=HM.f;if(f.z==='solo'&&!z[8].length)return false;if(f.z==='rast'&&!soloIcerik(z).some(x=>x[2]))return false;if(f.z==='nadir'&&!nadirTop().has(HZ().indexOf(z)))return false;if(f.d&&z[6]!==f.d)return false;
  if(f.k&&!hzKay(z,f.k,f.t))return false;if(!f.k&&f.t&&z[4]!==f.t)return false;return true}
const altiGen=(x,y,r)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/180*(60*k+30);return(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)}).join(' ');
const DESEN=`<defs>
<radialGradient id="hdz" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#3f7690"/><stop offset="1" stop-color="#1c3a4c"/></radialGradient>
<pattern id="hdal" width="26" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q6.500-3 13 0t13 0" fill="none" stroke="#9fd0e0" stroke-width=".35" opacity=".35"/></pattern>
<pattern id="pFR" width="9" height="8" patternUnits="userSpaceOnUse"><circle cx="2.200" cy="2.400" r="1.600" fill="#2d4a22"/><circle cx="6.800" cy="6" r="1.500" fill="#33522a"/><circle cx="2.600" cy="2" r=".7" fill="#5f8a42"/><circle cx="7.100" cy="5.600" r=".6" fill="#6a9449"/></pattern>
<pattern id="pSW" width="10" height="8" patternUnits="userSpaceOnUse"><ellipse cx="3" cy="5.500" rx="2.200" ry=".9" fill="#2c4d48"/><path d="M7 6v-3.500M8 6v-2.600M6 6v-2" stroke="#6c8a54" stroke-width=".4"/></pattern>
<pattern id="pHL" width="8" height="7" patternUnits="userSpaceOnUse"><path d="M1 5l1-2 1 2M5 2.500l.8-1.600.8 1.600" fill="none" stroke="#a9b36c" stroke-width=".45"/><circle cx="6" cy="5.500" r=".8" fill="#6c7a3e"/></pattern>
<pattern id="pMN" width="11" height="9" patternUnits="userSpaceOnUse"><path d="M1 7.500l3-5 3 5z" fill="#6f6a62"/><path d="M3.200 3.900l.8-1.400.8 1.400z" fill="#e8e4dc"/><path d="M6 8.500l2.200-3.600 2.200 3.600z" fill="#7a756c"/></pattern>
<g id="sAgac"><ellipse cx=".3" cy="1.900" rx="1.300" ry=".45" fill="#0005"/><path d="M-.25 .6h.5v1.300h-.5z" fill="#4a3220"/><circle cy="-.3" r="1.400" fill="#2c4a20"/><circle cx="-.4" cy="-.7" r=".8" fill="#4f7a34"/><circle cx=".3" cy="-.9" r=".45" fill="#79a052"/></g>
<g id="sDag"><path d="M-3.400 2l3.200-5.200L3.400 2z" fill="#6d665d"/><path d="M-.2-3.200L3.400 2H.8z" fill="#4c463f"/><path d="M-1.300-1.400l1.100-1.800 1.100 1.800-.6-.3-.5.4z" fill="#f1eee8"/></g>
<g id="sTepe"><path d="M-3 1.600q3-4.400 6 0z" fill="#6c7a3e"/><path d="M0-.6q2 .4 3 2.200H.6z" fill="#55612f"/><path d="M-1.600.6q1-1.200 1.800-1.300" fill="none" stroke="#a9b36c" stroke-width=".3"/></g>
<g id="sSaz"><ellipse rx="2.400" ry="1" fill="#2a4a46"/><ellipse cx="-.5" cy="-.2" rx="1" ry=".35" fill="#4f7a74"/><path d="M1.800 .2v-2.200M2.400 .3v-1.700M-2 .3v-1.500" stroke="#7f9a5c" stroke-width=".3"/></g>
<g id="sKum"><path d="M-2.600 1q2.600-2 5.200 0" fill="none" stroke="#e2cf98" stroke-width=".5"/><path d="M-1.600 1.900q1.600-1.200 3.200 0" fill="none" stroke="#8a7444" stroke-width=".4"/><circle cx="2.300" cy="-.6" r=".45" fill="#6f7a3c"/></g>
<pattern id="pST" width="9" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".55" fill="#8a7444"/><circle cx="6.500" cy="4.500" r=".5" fill="#8a7444"/><path d="M3 6q1.500-1 3 0" fill="none" stroke="#d6c08a" stroke-width=".4"/></pattern></defs>`;
const DEKO={FR:['sAgac','sAgac','sAgac','sAgac','sAgac','sAgac'],SW:['sSaz','sSaz','sAgac','sSaz','sAgac'],HL:['sTepe','sTepe','sAgac','sTepe'],MN:['sDag','sDag','sDag','sDag','sTepe'],ST:['sKum','sKum','sKum','sAgac']};
function hDeko(){if(HM.deko)return HM.deko;let h='';HZ().forEach((z,n)=>{if(z[9])return;let r=n*9301+49297;const rnd=()=>(r=(r*9301+49297)%233280)/233280;const l=DEKO[z[5]]||[];
  l.forEach((g,k)=>{const a=k/l.length*6.283+rnd()*.8,d=2.500+rnd()*5,s=(1.150+rnd()*.5)*(g==='sDag'?1.250:1);h+=`<use href="#${g}" transform="translate(${(z[1]+Math.cos(a)*d).toFixed(1)} ${(z[2]+Math.sin(a)*d*.85).toFixed(1)}) scale(${s.toFixed(2)})"/>`})});return HM.deko='<g class="deko">'+h+'</g>'}
const EFR=['#3fae49','#3d7fd6','#a04fd0'];
const nOran=(z,t)=>{if(t<4)return[0,0,0];const r=window.HR.r[z[14]]||window.HR.r.DEFAULT;return r[t===4?'4':t===5?'5':'d']||r.d||[0,0,0]};
const eId=(k,t,e)=>`T${t}_${KYN[k][1]}_LEVEL${e}@${e}`;
const eFiy=(k,t,e)=>{const b=S.cities.map(c=>pr(eId(k,t,e),c,1).s).filter(Boolean);return b.length?b.reduce((a,x)=>a+x,0)/b.length:0};
/* bolgedeki nadir kaynaklar: tur -> {n: beklenen efsunlu nokta, d: tahmini deger, e: en iyi efsun, t: kademe} */
function nadir(z){const o={};for(const k in KYN){const l=z[10][k];if(!l)continue;let n=0,d=0,ne=[0,0,0],bt=0;
  for(const[t,a]of l){const p=nOran(z,t);p.forEach((x,i)=>{if(!x)return;n+=a*x/100;ne[i]+=a*x/100;d+=a*x/100*eFiy(k,t,i+1);if(t>bt)bt=t})}
  if(n>0)o[k]={n,d,ne,e:ne[2]>=1?3:ne[1]>=1?2:1,t:bt}}return o}
const nDeger=z=>Object.values(nadir(z)).reduce((a,x)=>a+x.d,0);
let NTOP=null;const nadirTop=()=>NTOP||(NTOP=new Set(HZ().map((z,n)=>[n,nDeger(z)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,25).map(x=>x[0])));
function hNadirKat(){if(HM.nk)return HM.nk;let h='';HZ().forEach((z,n)=>{if(z[9]||!hzUy(z))return;const na=nadir(z);let r=n*7919+104729;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  const l=Object.entries(na).filter(([k])=>!HM.f.k||HM.f.k===k).sort((a,b)=>(b[1].d||b[1].n)-(a[1].d||a[1].n)).slice(0,HM.f.k?1:2);
  for(const[k,v]of l){const say=[Math.min(2,Math.round(v.ne[0]/30)),Math.min(2,Math.round(v.ne[1]/8)),v.ne[2]>=2?1:0];say.forEach((c,e)=>{for(let i=0;i<c;i++){const a=rnd()*6.283,d=2+rnd()*6.500,x=(z[1]+Math.cos(a)*d).toFixed(1),y=(z[2]+Math.sin(a)*d*.85).toFixed(1);
    h+=`<g transform="translate(${x} ${y})"><path d="M0-1.900L1.400 0 0 1.900-1.400 0z" fill="${EFR[e]}" stroke="#fff" stroke-width=".35"/><text y=".75">${KYN[k][0][0]}</text></g>`}})}});return HM.nk='<g class="nadir">'+h+'</g>'}
const hPts=z=>{const p=[];for(let k=0;k<z[12].length;k+=2)p.push(z[12][k]+','+z[12][k+1]);return p.join(' ')};
function soloIcerik(z){const l=window.HR.s[z[13]+z[4]];if(!l||z[9])return[];const v=l[l.length>1&&(z[3]==='k'||z[3]==='y')?1:0],top=v.reduce((a,x)=>a+x[1],0);
  const ad=n=>/PORTAL.*SOLO/.test(n)?`T${z[4]} solo zindan`:n==='MISTS_SOLO_YELLOW'?'Solo Sis (güvenli)':n==='MISTS_SOLO_BLACK'?'Solo Sis (tam kayıp)':n==='MISTS_DUO_BLACK'?'İkili Sis':n==='CORRUPTED_SOLO_NONLETHAL'?'Bozulmuş zindan (eşya düşmez)':n==='CORRUPTED_SOLO_LETHAL'?'Bozulmuş zindan (tam kayıp)':n;
  return v.map(([n,w])=>[ad(n),Math.round(w/top*100),/PORTAL.*SOLO/.test(n)])}
function hSvg(){const Z=HZ(),f=HM.f;if(!HM.vb)HM.vb=[-240,-360,440,780];
  let h=`<svg id="hsvg" viewBox="${HM.vb.join(' ')}" class="${HM.vb[2]<170?'yakin':''} ${HM.vb[2]<120?'yakin2':''}" preserveAspectRatio="xMidYMid meet">${DESEN}<rect x="-700" y="-900" width="1400" height="1800" fill="url(#hdz)"/><rect x="-700" y="-900" width="1400" height="1800" fill="url(#hdal)"/>`;
  h+=`<g class="kiyi">${Z.map(z=>`<polygon points="${hPts(z)}"/>`).join('')}</g>`;
  let ust=[];if(f.k){ust=Z.map((z,n)=>[n,hzUy(z)?(f.t?hzKay(z,f.k,f.t)*kFiy(f.k,f.t):hzDeger(z,f.k)):0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0])}
  let ust2='';
  Z.forEach((z,n)=>{const uy=hzUy(z),p=hPts(z);h+=`<g class="hz ${uy?'':'sol'} ${n===HM.sec?'sec':''}" data-z="${n}"><polygon points="${p}" fill="${ARZ[z[5]]||'#7a7a5a'}"/><polygon points="${p}" fill="url(#p${z[5]==='MN'?'MN':z[5]})" class="ds"/><polygon class="kn" points="${p}" fill="${RK[z[3]][2]}" stroke="${RK[z[3]][2]}"/></g>`;
    if(!uy)return;
    ust2+=(z[9]?`<g class="sh" transform="translate(${z[1]} ${z[2]})"><path d="M-4 3v-4.500l1.300-1v-1.500h1.200v1h1v-1.500h1v1.500h1v-1h1.200v1.500l1.300 1V3z"/></g><text class="sad" x="${z[1]}" y="${z[2]+9}">${esc(z[0].replace(' Portal',''))}</text>`:`<text class="tk" x="${z[1]}" y="${z[2]+2}">${z[4]?z[4]:''}</text>`)
    +(z[8].length?`<circle cx="${z[1]+5}" cy="${z[2]-5}" r="2.800" class="zin"/><text class="zt" x="${z[1]+5}" y="${z[2]-3.900}">Z</text>`:'')
    +(ust.includes(n)?`<text class="yld" x="${z[1]-5}" y="${z[2]-3}">★</text>`:'')
    +(z[9]?'':`<text class="ad" x="${z[1]}" y="${z[2]+9.500}">${esc(z[0])}</text>`)});
  h+=hDeko();h+=hNadirKat();
  h+=`<g class="yollar">${HL_().map(([a,b])=>`<line x1="${Z[a][1]}" y1="${Z[a][2]}" x2="${Z[b][1]}" y2="${Z[b][2]}"/>`).join('')}</g>`;
  if(!HM.bas){const m=k=>{const l=Z.filter(z=>z[13]===k&&!z[9]),ys=l.map(z=>z[2]).sort((a,b)=>a-b),xs=l.map(z=>z[1]).sort((a,b)=>a-b);return[xs[xs.length>>1],ys[Math.floor(ys.length*.04)]]};HM.bas=[m('O'),m('R')]}
  h+=`<g class="bolgead"><text x="${HM.bas[0][0].toFixed(0)}" y="${(HM.bas[0][1]-14).toFixed(0)}">KARA BÖLGELER</text><text x="${HM.bas[1][0].toFixed(0)}" y="${(HM.bas[1][1]-14).toFixed(0)}">KRALİYET KITASI</text></g>`;
  h+=`<g class="pusula" transform="translate(-200 -318)"><circle r="11" fill="#f3e0b8" fill-opacity=".85" stroke="#5a381f" stroke-width=".8"/><path d="M0-9l2.400 9L0 9l-2.400-9z" fill="#5a381f"/><path d="M0-9l2.400 9h-4.800z" fill="#b8392b"/><text y="-11.500">K</text></g>`;
  return h+ust2+'</svg>'}
function hBilgi(){const z=HZ()[HM.sec];if(!z)return'<p class="mut c">Bilgi için haritada bir bölgeye dokun.</p>';const r=RK[z[3]];
  const kl=Object.keys(KYN).filter(k=>z[10][k]);
  return`<div class="row"><b class="nm big">${esc(z[0])}</b><span class="hetk" style="background:${r[2]}">${r[0]}</span></div><p class="mut">${r[1]}.</p>
  <div class="stat mt"><div>Kademe<b>${z[4]?'T'+z[4]:'–'}</b></div><div>Arazi<b style="font-size:16px">${BIY[z[5]]||'–'}</b></div><div>Düşman<b style="font-size:15px">${z[6]?DUS[z[6]].split(' (')[0]:'Yok'}</b></div></div>
  ${z[9]?'<p class="mt"><b>Şehir.</b> Pazar, banka ve tezgâhlar burada.</p>':''}
  ${z[8].length?`<div class="note mt"><b>Sabit solo zindan:</b> ${z[8].map(([d,m])=>`Sapkın zindanı ${+d} (${m?'ana giriş':'yan giriş'})`).join(', ')}. Yeni başlayanlar için T3 zindan.</div>`:''}
  ${(()=>{const so=soloIcerik(z);return so.length?`<h3>Burada çıkabilecek solo içerik</h3>${so.map(([a,p,d])=>`<div class="hk"><span style="grid-column:1/3">${d?'<b>'+a+'</b>':a}</span><i style="width:${p}%"></i><b>%${p}</b></div>`).join('')}<p class="ag">Bu bölgede rastgele bir solo giriş çıktığında hangi türden olma ihtimali (oyun dosyasındaki oranlar).</p>`:''})()}
  ${(()=>{const na=nadir(z),l=Object.entries(na).sort((a,b)=>b[1].d-a[1].d);if(!l.length)return'';return`<h3>Nadir (efsunlu) kaynaklar</h3>${l.map(([k,v])=>{const p=nOran(z,v.t);return`<div class="nk"><i style="background:${EFR[Math.max(0,v.e-1)]}"></i><div><b>${KYN[k][0]}</b> <span class="mut">T${v.t}.${v.e}'e kadar</span><div class="ag">T${v.t}'te ${p.map((x,i)=>x?`.${i+1} %${n1.format(x)}`:'').filter(Boolean).join(' · ')}</div></div><b class="r">${v.d?'~'+K(v.d):''}</b></div>`}).join('')}<p class="ag">Yüzde: bu bölgede çıkan bir kaynak noktasının efsunlu olma ihtimali (oyun dosyası). Sağdaki sayı: bölgeleri karşılaştırmak için değer puanı (kaynak miktarı × efsun ihtimali × pazar fiyatı). Yakınlaşınca haritada renkli taşlarla görünür; oyunda tam yerleri her seferinde değişir.</p>`})()}
  ${kl.length?`<h3>Toplanabilecek kaynaklar</h3>${kl.map(k=>{const top=hzKay(z,k),en=Math.max(...kl.map(x=>hzKay(z,x)));return`<div class="hk"><span>${KYN[k][0]}</span><span class="mut">${z[10][k].map(x=>'T'+x[0]).join(' ')}</span><i style="width:${top/en*100}%"></i><b>${HM.fiy?K(hzDeger(z,k)):''}</b></div>`}).join('')}<p class="ag">Çubuk: bölgedeki kaynak noktası miktarı. ${HM.fiy?'Sağdaki sayı: bölgeleri karşılaştırmak için değer puanı (kaynak miktarı × pazar fiyatı).':''}</p>`:''}
  ${z[6]&&!z[9]?`<p class="ag mt">Bu bölgede ${DUS[z[6]]} kampları bulunur; bölgenin kademesinde rastgele zindanlar çıkabilir.</p>`:''}`}
function hKazanc(){const l=[];for(const k in KYN)for(const t of[4,5,6,7,8]){const p=kFiy(k,t);if(p)l.push([k,t,p])}l.sort((a,b)=>b[2]-a[2]);
  if(!HM.fiy)return spin;if(!l.length)return'<p class="mut">Kaynak fiyatı gelmedi.</p>';
  return`<p class="mut">Ham kaynağın kraliyet şehirlerindeki ortalama satış fiyatı. Birine dokun, haritada en bol olduğu bölgeler parlasın.</p>${l.slice(0,10).map(([k,t,p])=>{const yer=HZ().map(z=>[z,hzKay(z,k,t)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0][0]);
    return`<button class="it" ${A('hkaz',{k,t})}>${slot(IDX.get(`T${t}_${KYN[k][1]}`)||{u:`T${t}_${KYN[k][1]}`,n:'',t,e:0})}<div><div class="nm">T${t} ${KYN[k][0]}</div><div class="ag">En bol: ${yer.map(esc).join(', ')}</div></div><div class="r"><b class="pos big">${F(p)}</b><div class="ag">adet</div></div></button>`}).join('')}<p class="ag">Yüksek kademe kaynaklar çoğunlukla kırmızı ve siyah bölgelerde çıkar; riskini hesaba kat.</p>`}
V.harita=()=>{if(!HM.fiy&&!HM.yuk){HM.yuk=1;prices(Object.keys(KYN).flatMap(k=>[4,5,6,7,8].flatMap(t=>[`T${t}_${KYN[k][1]}`,eId(k,t,1),eId(k,t,2),eId(k,t,3)])),[1]).catch(()=>{}).then(()=>{HM.fiy=1;HM.yuk=0;HM.nk=null;NTOP=null;if(tab==='harita')draw()})}
  const f=HM.f,se=(k,ops,v)=>`<select class="bs${v!==''&&v!==0?' dolu':''}" data-hsel="${k}">${ops.map(([x,l])=>`<option value="${x}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const n=HZ().filter(hzUy).length;
  return pap('Albion haritası',`<div class="bfilt">${se('k',[['','Bütün kaynaklar'],...Object.entries(KYN).map(([k,v])=>[k,v[0]])],f.k)}${se('t',[[0,'Bütün kademeler'],...[2,3,4,5,6,7,8].map(t=>[t,'Kademe '+t])],f.t)}
    ${se('d',[['','Bütün düşmanlar'],...Object.entries(DUS)],f.d)}${se('z',[['','Bütün bölgeler'],['rast','Rastgele solo zindan çıkan'],['nadir','Nadir kaynağı en değerli 25'],['solo','Sabit solo zindanlı']],f.z)}</div>
    <div class="hcer"><div class="hkut" id="hkut">${hSvg()}</div><div class="hbtn"><button ${A('hzoom',{v:1})} aria-label="Yakınlaştır">+</button><button ${A('hzoom',{v:-1})} aria-label="Uzaklaştır">−</button><button ${A('hsifir')} aria-label="Haritayı sıfırla">⟲</button></div></div>
    <div class="hlej">${Object.values(RK).map(r=>`<span><i style="background:${r[2]}"></i>${r[0]}</span>`).join('')}<span><i class="z">Z</i>Solo zindan</span><span><i class="gem" style="background:${EFR[0]}"></i><i class="gem" style="background:${EFR[1]}"></i><i class="gem" style="background:${EFR[2]}"></i>Nadir kaynak .1/.2/.3</span>${f.k?'<span><b class="yldz">★</b>En kazançlı 5</span>':''}</div>
    <p class="ag c">${n} bölge${f.k||f.t||f.d||f.z?' seçimine uyuyor':''} · sürükle, iki parmakla yakınlaştır, bölgeye dokun. Nadir kaynak taşları yakınlaşınca görünür.</p>`)
  +pap('Gerçek görünümlü haritalar',`<p class="mut">Topluluk sitelerindeki haritalar uygulamanın içinde açılır; Kapat ile buraya dönersin.</p><div class="row mt"><button class="b2" ${A('hsite',{v:'https://www.albionfreemarket.com/albion-map'})}>Albion Free Market</button><button class="b2" ${A('hsite',{v:'https://guildorder.com/maps'})}>GuildOrder</button></div><p class="ag mt">Bu siteler Kervan'a ait değildir; Sandbox Interactive ile de bağlantıları yoktur.</p>`)
  +pap('Bölge',`<div id="hbil">${hBilgi()}</div>`)+pap('Ne toplasam kazanırım?',hKazanc())
  +pap('Solo zindanlar hakkında',`<p>Yeri değişmeyen solo zindanlar yalnızca mavi bölgelerde, yeni başlayanlar için 5 Sapkın (Heretic) zindanıdır; haritada <b>Z</b> ile işaretli.</p>${(()=>{const sat=[['R',3,'m'],['R',4,'m'],['R',5,'s'],['R',6,'k'],['R',7,'k'],['O',5,'y'],['O',6,'y'],['O',7,'y'],['O',8,'y']].map(([k,t,r])=>{const z=[0,0,0,0,0,0,0,0,0,0,0,0,[],k];z[4]=t;z[3]=r;const so=soloIcerik(z),d=so.find(x=>x[2]);return d?`<tr><td><span class="hetk" style="background:${RK[r][2]}">${RK[r][0]}</span> T${t}</td><td><b>%${d[1]}</b> T${t} solo zindan</td></tr>`:''}).join('');return`<h3>Rastgele solo zindanlar hangi kademede?</h3><table>${sat}</table><p class="ag">Her kademedeki bölgelerde o kademenin solo zindanı rastgele çıkar. Yüzde: çıkan solo girişlerin ne kadarının zindan olduğu (gerisi Sis ve bozulmuş zindan).</p>`})()}<p class="mt">Ödülü yüksek solo zindanlar oyunda <b>rastgele</b> çıkar ve bir süre sonra kaybolur; oyunun açık verisinde yerleri yoktur. Bölgenin kademesi ve rengi, orada çıkacak zindanın ödülünü belirler: kırmızı ve siyah, yüksek kademeli bölgelerde daha değerli sandıklar çıkar.</p>`)};
function hGuncelle(){const k=$('#hkut');if(k){k.innerHTML=hSvg()}}
Object.assign(ACT,{hsite:d=>{if(N&&N.browse){if(!N.browse(d.v))toast('Bu site açılamadı')}else window.open(d.v,'_blank')},hzoom:d=>{hYak(+d.v>0?.7:1/.7)},hsifir:()=>{HM.vb=null;hGuncelle()},
  hkaz:d=>{HM.f={k:d.k,t:+d.t,d:'',z:''};HM.nk=null;draw();const k=$('#hkut');k&&k.scrollIntoView({block:'center'})}});
function hYak(s,cx,cy){const v=HM.vb;if(cx==null){cx=v[0]+v[2]/2;cy=v[1]+v[3]/2}const w=Math.min(900,Math.max(45,v[2]*s)),h=v[3]*w/v[2];HM.vb=[cx-(cx-v[0])*w/v[2],cy-(cy-v[1])*h/v[3],w,h];const g=$('#hsvg');if(g){g.setAttribute('viewBox',HM.vb.join(' '));g.classList.toggle('yakin',w<170);g.classList.toggle('yakin2',w<120)}}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.hsel;if(!k)return;HM.f[k]=k==='t'?+e.target.value:e.target.value;HM.sec=-1;HM.nk=null;draw()});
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

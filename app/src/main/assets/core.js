'use strict';
/* ---------- veri ---------- */
const D=window.DB, IT=D.rows.map((r,x)=>({x,u:r[0],n:r[1],en:r[2]||r[1],c:r[3],t:r[4],e:r[5],v:r[6],k:D.kk[r[7]],w:r[8],q:r[9],slot:D.slots[r[10]],h2:r[11],b:r[13],g:r[14],
  R:r[12]}));
const RP={get(){const v=this.R.map(a=>({i:a[0].map(z=>({x:z[0],n:z[1],ret:z[2]===0?0:1})),n:a[1],f:a[2],s:a[3],p:a[4]}));Object.defineProperty(this,'r',{value:v});return v},configurable:true};
class Esya{constructor(o){Object.assign(this,o)}}Object.defineProperty(Esya.prototype,'r',RP);for(let k=0;k<IT.length;k++)IT[k]=new Esya(IT[k]);
const IDX=new Map(IT.map(i=>[i.u,i]));
const CITIES=['Bridgewatch','Fort Sterling','Lymhurst','Martlock','Thetford','Caerleon','Brecilien'], BM='Black Market', ALLC=[...CITIES,BM];
const QN=['','Normal','İyi','Seçkin','Harika','Başyapıt'], REF=['fiber','ore','rock','wood','hide'];
/* pazar agaci: D.tree=[[id,ad,[[id,ad,[[id,ad]]]]]] */
const altAd=i=>i.c<0?'':(D.tree[i.c][2][i.b]||['',D.tree[i.c][1]])[1];
const kAl=k=>{const a=D.tree.findIndex(x=>x[0]===k.a),A=D.tree[a],b=A&&k.b?A[2].findIndex(x=>x[0]===k.b):-1,g=b>=0&&k.g?A[2][b][2].findIndex(x=>x[0]===k.g):-1;return[a,b,g]};
const kUy=(i,[a,b,g])=>(a<0?i.c>=0:i.c===a)&&(b<0||i.b===b)&&(g<0||i.g===g);
const cn=c=>c===BM?'Karaborsa':c;
const fold=s=>s.toLocaleLowerCase('tr').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c').replace(/i̇/g,'i').replace(/[’']/g,'');
/* arama metni ilk aramada hazirlanir, acilisi yavaslatmasin */
let hz=0;function hazir(){if(!hz){hz=1;for(const i of IT)i.h=fold(i.n+' '+i.en.toLowerCase())}}
function variant(i,t,e){const at=/@\d$/.test(i.u);let b=i.u.replace(/@\d$/,'');if(at)b=b.replace(/_LEVEL\d$/,'');b=b.replace(/^T\d/,'T'+t);
  return IDX.get(e?b+'@'+e:b)||(e?IDX.get(b+'_LEVEL'+e+'@'+e):null)||null}
/* ---------- sayilar ---------- */
const nf=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}),n1=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1}),n2=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
const F=n=>n==null||!isFinite(n)?'–':nf.format(Math.round(n)+0);
const K=n=>{if(n==null||!isFinite(n))return'–';const a=Math.abs(n);return a>=1e6?n2.format(n/1e6)+'m':a>=1e4?n1.format(n/1e3)+'k':F(n)};
function P(s){s=String(s==null?'':s).trim().toLowerCase().replace(/\s/g,'');const m=/^(-?)([\d.,]+)(k|b|bin|m|mn|milyon)?$/.exec(s);if(!m)return 0;let v;
  if(m[3]){v=m[2].replace(',','.');if((v.match(/\./g)||[]).length>1)v=v.replace(/\./g,'')}else v=m[2].replace(/[.,]/g,'');
  v=parseFloat(v)||0;if(m[3])v*=/^m/.test(m[3])?1e6:1e3;return Math.round(v)*(m[1]?-1:1)}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dur=ms=>{const m=Math.max(0,Math.ceil(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d} gün ${h} sa`:h?`${h} sa ${m%60} dk`:`${m} dk`};
/* ---------- hesap ---------- */
const taxOf=prem=>prem?D.tax/2:D.tax;
const netSell=(price,mode,prem)=>price*(1-taxOf(prem)-(mode==='order'?D.setup:0));
function bonusOf(item,city,focus,daily){const m=D.mods[city];if(!m)return 0;const ref=REF.includes(item.k);return(ref?m.ref:m.cr)+(m.m[item.k]||0)+(focus?D.focus:0)+(daily||0)/100}
const rrr=b=>1-1/(1+b);
function bestCity(item){let b='Caerleon',v=-1;for(const c of CITIES){const x=bonusOf(item,c,0,0);if(x>v+1e-9){v=x;b=c}}return b}
/* o:{qty,city,focus,daily,fee,eff,ri,prem,sellMode}; mat(x)->birim fiyat; sell->satis fiyati */
function craft(item,o,mat,sell){const r=item.r[o.ri||0];if(!r)return null;const rr=rrr(bonusOf(item,o.city,o.focus,o.daily)),runs=Math.ceil(o.qty/r.n);
  let cost=0,miss=0,weight=0;const mats=r.i.map(m=>{const it=IT[m.x],gross=m.n*runs,net=m.ret?gross*(1-rr):gross,p=mat(it);if(!p)miss++;cost+=net*(p||0);weight+=gross*it.w;return{it,gross,net,p,ret:m.ret}});
  const out=r.n*runs*(r.p?1+rr:1),fee=item.v*r.n*runs*D.nut*(o.fee||0)/100+r.s*runs,foc=o.focus?r.f*runs*Math.pow(D.fcr,-(o.eff||0)/100):0;
  const gross=out*(sell||0),rev=out*netSell(sell||0,o.sellMode,o.prem),profit=rev-cost-fee;
  return{rr,runs,mats,cost,miss,out,fee,foc,gross,rev,cut:gross-rev,profit,pct:cost+fee>0?profit/(cost+fee)*100:0,perFoc:foc?profit/foc:0,weight}}
if(typeof module!=='undefined')module.exports={D,IT,IDX,variant,F,K,P,fold,craft,rrr,bonusOf,bestCity,netSell,dur,CITIES,kAl,kUy,altAd};

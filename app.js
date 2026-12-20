/* Noxygamer – frontend. Ruting på #hash, lagring i localStorage, data fra data.js (window.NG). */
{
const {CATS,products,games,upcoming,upcomingSources,articles,polls,quizzes,builderExtra,setups}=window.NG;
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const nf=new Intl.NumberFormat('nb-NO');
const kr=v=>v===0?'Gratis':nf.format(Math.round(v))+' kr';
const MON=['jan','feb','mar','apr','mai','jun','jul','aug','sep','okt','nov','des'];
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const fdate=s=>{const d=pd(s);return d.getDate()+'. '+MON[d.getMonth()]+' '+d.getFullYear()};
const days=s=>Math.round((pd(s)-today())/864e5);
const catOf=id=>CATS.find(c=>c.id===id);
const prod=id=>products.find(p=>p.id===id);
const game=id=>games.find(g=>g.id===id);
const num=id=>parseInt(String(id).slice(1),10)||0;

/* ---------- lagring ---------- */
const DEF={fav:{p:[],g:[],a:[]},cmp:{cat:null,ids:[]},saved:[],votes:{},alerts:{},follow:[],recent:[],ratings:{},reviews:{},builds:[],cookie:false};
let S=JSON.parse(JSON.stringify(DEF));
try{const v=JSON.parse(localStorage.getItem('noxygamer')||'null');if(v)S=Object.assign(S,v)}catch(e){}
const save=()=>{try{localStorage.setItem('noxygamer',JSON.stringify(S))}catch(e){}badges()};

/* ---------- ikoner ---------- */
const P=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
 pad:P('<path d="M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.2 2L15 15H9l-1.8 2A3 3 0 0 1 2 15v-2a4 4 0 0 1 4-4z"/><path d="M7 12v3M5.5 13.5h3"/><circle cx="16" cy="12.5" r=".8" fill="currentColor"/><circle cx="18" cy="14.5" r=".8" fill="currentColor"/>'),
 pc:P('<rect x="2" y="4" width="13" height="10" rx="1.5"/><path d="M6 18h5M8.5 14v4"/><rect x="17" y="3" width="5" height="17" rx="1"/><path d="M19.5 7h0"/>'),
 laptop:P('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>'),
 gpu:P('<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M5 17v3"/>'),
 cpu:P('<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
 ssd:P('<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 11h5M6 13h3M18 10v4"/>'),
 monitor:P('<rect x="2" y="4" width="20" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>'),
 headset:P('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'),
 keyboard:P('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h0M10 10h0M14 10h0M18 10h0M6 14h12"/>'),
 mouse:P('<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>'),
 console:P('<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="11" r=".8" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".8" fill="currentColor"/>'),
 chair:P('<path d="M8 3h8l-1 9H9z"/><path d="M6 12h12M12 12v6M7 21l5-3 5 3"/>'),
 desk:P('<path d="M2 8h20M4 8v12M20 8v12M14 8v6h6"/>'),
 dots:P('<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>'),
 flame:P('<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>'),
 scale:P('<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>'),
 chart:P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
 news:P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>'),
 cal:P('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 bell:P('<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
 heart:P('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
 star:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>',
 arrow:P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
 back:P('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
 check:P('<path d="M4 12l5 5L20 6"/>'),
 warn:P('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v0"/>'),
 clock:P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 tag:P('<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/>'),
 quiz:P('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v0"/>'),
 wrench:P('<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 1-2-2z"/>'),
 users:P('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.5-5 7-5s6 1.5 7 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3.3 2.3 4 5"/>'),
 share:P('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
 save:P('<path d="M6 3h12v18l-6-4-6 4z"/>'),
 down:P('<path d="M6 9l6 6 6-6"/>'),
 trophy:P('<path d="M8 4h8v5a4 4 0 0 1-8 0zM4 5h4v3a3 3 0 0 1-3-3zM20 5h-4v3a3 3 0 0 0 3-3zM12 13v4M8 21h8M9 17h6"/>')
};
const CATICON={'gaming-pc':'pc','gaming-laptop':'laptop','skjermkort':'gpu','prosessorer':'cpu','lagring':'ssd','skjermer':'monitor','headset':'headset','tastatur':'keyboard','mus':'mouse','kontrollere':'pad','konsoller':'console','gamingstoler':'chair','gamingbord':'desk'};

/* ---------- produktillustrasjoner (SVG) ---------- */
let uidn=0;
const ACC=['#e3122d','#2f6fed','#7c3aed','#f97316','#0ea5a4'];
function art(type,seed=0){const u='a'+(uidn++),a=ACC[seed%ACC.length],dk='#151b2e',md='#2a3350',lt='#e9ecf4';
 const grad=`<defs><linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4466"/><stop offset="1" stop-color="${dk}"/></linearGradient><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#0b1533"/></linearGradient><radialGradient id="${u}g"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>`;
 const shadow=(cx,w)=>`<ellipse cx="${cx}" cy="112" rx="${w}" ry="5" fill="#000" opacity=".12"/>`;
 const fan=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${x}" cy="${y}" r="${r-3}" fill="none" stroke="#4b557a" stroke-width="${r*.55}" stroke-dasharray="${r*.5} ${r*.35}"/><circle cx="${x}" cy="${y}" r="${r*.28}" fill="${md}" stroke="${a}" stroke-width="2"/>`;
 const S={
 gpu:`${shadow(80,62)}<rect x="12" y="34" width="136" height="58" rx="9" fill="url(#${u}m)"/><rect x="12" y="34" width="136" height="6" rx="3" fill="#59648c"/>${fan(50,64,21)}${fan(108,64,21)}<path d="M18 88h124" stroke="${a}" stroke-width="3" opacity=".9"/><rect x="26" y="92" width="72" height="8" fill="#d4a017"/><rect x="146" y="30" width="8" height="66" rx="2" fill="#9aa3bd"/>`,
 cpu:`${shadow(80,40)}<g stroke="#b8a46a" stroke-width="3">${[46,58,70,82,94,106,118].map(p=>`<path d="M${p} 20v10M${p} 96v10M34 ${p-26}h10M116 ${p-26}h10"/>`).join('')}</g><rect x="42" y="28" width="76" height="70" rx="6" fill="#20283f"/><rect x="50" y="36" width="60" height="54" rx="4" fill="#c5cad6"/><rect x="50" y="36" width="60" height="10" fill="#e4e7ee"/><text x="80" y="72" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="15" fill="${a}">CPU</text>`,
 pc:`${shadow(80,40)}<rect x="44" y="10" width="72" height="100" rx="7" fill="url(#${u}m)"/><rect x="50" y="16" width="44" height="88" rx="4" fill="#0b1020" stroke="#3a4466"/><circle cx="72" cy="40" r="15" fill="none" stroke="${a}" stroke-width="4"/><circle cx="72" cy="78" r="15" fill="none" stroke="#7c3aed" stroke-width="4"/><circle cx="72" cy="40" r="22" fill="url(#${u}g)"/><circle cx="72" cy="78" r="22" fill="url(#${u}g)"/><rect x="99" y="18" width="11" height="4" rx="2" fill="${a}"/>`,
 laptop:`${shadow(80,66)}<rect x="30" y="14" width="100" height="66" rx="5" fill="${dk}"/><rect x="35" y="19" width="90" height="56" rx="2" fill="url(#${u}s)"/><path d="M35 62l24-18 14 10 18-16 34 26v11H35z" fill="#fff" opacity=".16"/><path d="M14 84h132l-10 16H24z" fill="#3a4466"/><rect x="66" y="86" width="28" height="4" rx="2" fill="${dk}"/>`,
 monitor:`${shadow(80,40)}<rect x="12" y="10" width="136" height="80" rx="5" fill="${dk}"/><rect x="17" y="15" width="126" height="70" rx="2" fill="url(#${u}s)"/><path d="M17 70c30-30 50 6 74-18s40 10 52-6v39H17z" fill="#fff" opacity=".14"/><path d="M70 90h20l5 16H65z" fill="#59648c"/><rect x="52" y="104" width="56" height="6" rx="3" fill="#3a4466"/>`,
 headset:`${shadow(80,44)}<path d="M38 72V58a42 42 0 0 1 84 0v14" fill="none" stroke="${dk}" stroke-width="10" stroke-linecap="round"/><rect x="26" y="60" width="28" height="44" rx="12" fill="url(#${u}m)"/><rect x="106" y="60" width="28" height="44" rx="12" fill="url(#${u}m)"/><rect x="32" y="70" width="6" height="24" rx="3" fill="${a}"/><rect x="122" y="70" width="6" height="24" rx="3" fill="${a}"/><path d="M40 98c8 10 26 10 36 6" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>`,
 keyboard:`${shadow(80,70)}<rect x="8" y="38" width="144" height="56" rx="8" fill="url(#${u}m)"/>${[0,1,2,3].map(r=>Array.from({length:12},(_,c)=>`<rect x="${15+c*11.3}" y="${45+r*11}" width="9" height="8" rx="1.5" fill="${r===0&&c<1?a:'#5a6488'}"/>`).join('')).join('')}<rect x="40" y="84" width="70" height="5" rx="2" fill="#5a6488"/><path d="M10 92h140" stroke="${a}" stroke-width="2" opacity=".8"/>`,
 mouse:`${shadow(80,30)}<path d="M80 12c-24 0-34 20-34 46 0 30 12 50 34 50s34-20 34-50c0-26-10-46-34-46z" fill="url(#${u}m)"/><path d="M80 12v36M47 48h66" stroke="#0b1020" stroke-width="2"/><rect x="76" y="22" width="8" height="16" rx="4" fill="${a}"/><path d="M58 96c10 8 34 8 44 0" stroke="${a}" stroke-width="3" fill="none" opacity=".8"/>`,
 pad:`${shadow(80,56)}<path d="M40 34h80c18 0 28 14 30 36l2 14c2 18-18 24-28 12l-12-14H48L36 96c-10 12-30 6-28-12l2-14c2-22 12-36 30-36z" fill="url(#${u}m)"/><path d="M46 56v20M36 66h20" stroke="${lt}" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="56" r="5" fill="${a}"/><circle cx="122" cy="68" r="5" fill="#2f6fed"/><circle cx="98" cy="68" r="5" fill="#f5a524"/><circle cx="110" cy="80" r="5" fill="#16a34a"/><circle cx="66" cy="80" r="8" fill="#0b1020"/><circle cx="94" cy="88" r="8" fill="#0b1020"/>`,
 console:`${shadow(80,40)}<path d="M56 8h30c8 0 12 4 12 12v88H52V16c0-6 2-8 4-8z" fill="#f5f6fa" stroke="#c9cfdd"/><path d="M76 8h10c8 0 12 4 12 12v88H76z" fill="${dk}"/><path d="M98 20c10 2 14 10 14 22v66H98z" fill="#e2e6ef"/><circle cx="64" cy="98" r="3" fill="${a}"/>`,
 chair:`${shadow(80,40)}<path d="M54 8h52c6 0 8 4 8 10l-6 52H52l-6-52c0-6 2-10 8-10z" fill="url(#${u}m)"/><path d="M66 14h28l-3 50H69z" fill="${a}" opacity=".85"/><rect x="42" y="68" width="76" height="14" rx="6" fill="${dk}"/><rect x="30" y="52" width="10" height="22" rx="4" fill="#3a4466"/><rect x="120" y="52" width="10" height="22" rx="4" fill="#3a4466"/><path d="M80 82v18M58 108l22-8 22 8" stroke="#59648c" stroke-width="5" stroke-linecap="round"/>`,
 desk:`${shadow(80,66)}<rect x="10" y="58" width="140" height="10" rx="3" fill="url(#${u}m)"/><path d="M22 68v42M138 68v42" stroke="${dk}" stroke-width="7"/><rect x="48" y="16" width="64" height="38" rx="3" fill="${dk}"/><rect x="52" y="20" width="56" height="30" rx="1" fill="url(#${u}s)"/><path d="M76 54h8v4h-8z" fill="#59648c"/><path d="M10 66h140" stroke="${a}" stroke-width="2"/>`,
 ssd:`${shadow(80,66)}<rect x="10" y="46" width="140" height="34" rx="4" fill="#1d6b45"/><rect x="40" y="50" width="34" height="26" rx="2" fill="${dk}"/><rect x="80" y="50" width="34" height="26" rx="2" fill="${dk}"/><rect x="120" y="54" width="18" height="18" rx="2" fill="#2a3350"/><g fill="#d4a017">${Array.from({length:7},(_,i)=>`<rect x="${13+i*3.2}" y="50" width="2" height="26"/>`).join('')}</g><circle cx="146" cy="63" r="3" fill="#0b1020"/><text x="57" y="67" text-anchor="middle" font-size="8" font-weight="700" fill="${a}" font-family="Manrope">NVMe</text>`
 };
 return `<svg viewBox="0 0 160 120" role="img" aria-hidden="true">${grad}${S[type]||S.gpu}</svg>`}

const GHUE=[['#e3122d','#3b0a1a'],['#2f6fed','#0b1533'],['#7c3aed','#1a0b33'],['#f97316','#3a1205'],['#0ea5a4','#062a2a'],['#db2777','#2a0618']];
function cover(g,w=300,h=400){const [c1,c2]=GHUE[num(g.id)%GHUE.length],u='c'+(uidn++),n=num(g.id);
 const shapes=[`<circle cx="${70+n*13%160}" cy="140" r="90" fill="${c1}" opacity=".55"/>`,`<path d="M0 ${300-n*7%60} L${150+n*9%80} 170 L300 ${280-n*5%40} V400 H0z" fill="#000" opacity=".35"/>`,`<path d="M0 330 L80 260 L140 300 L210 230 L300 290 V400 H0z" fill="#000" opacity=".5"/>`];
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(g.name)}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${u})"/>${shapes.join('')}<text x="20" y="${h-62}" font-family="Manrope,sans-serif" font-weight="800" font-size="30" fill="#fff">${esc(g.name.length>18?g.name.slice(0,17)+'…':g.name)}</text><text x="20" y="${h-34}" font-family="Inter,sans-serif" font-size="16" fill="#fff" opacity=".8">${esc(g.dev)}</text></svg>`}

/* ---------- beregninger (demo) ---------- */
function rnd(seed){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}
const HIST={};
function hist(p){if(HIST[p.id])return HIST[p.id];const r=rnd(num(p.id)+3),out=[p.price];let v=p.price;
 const deal=num(p.id)%4===1;
 for(let i=0;i<11;i++){v=v*(1+(r()-.42)*.06);if(deal&&i===0)v=p.price*(1.12+r()*.08);out.unshift(Math.round(v/10)*10)}
 out[out.length-1]=p.price;HIST[p.id]=out;return out}
const prevPrice=p=>{const h=hist(p);return h[h.length-2]};
const chg=p=>{const pr=prevPrice(p);return pr?Math.round((p.price-pr)/pr*100):0};
const isDeal=p=>chg(p)<=-8;
const IDX={};
function idx(p){if(IDX[p.id]!=null)return IDX[p.id];const c=catOf(p.cat),items=products.filter(x=>x.cat===p.cat);
 let t=0,n=0;c.specs.forEach(([k,,,d])=>{if(d===0)return;const vs=items.map(x=>x.s[k]);let v;
  if(d===2)v=p.s[k]?1:0;else{const mx=Math.max(...vs),mn=Math.min(...vs);v=d===1?p.s[k]/mx:mn/p.s[k]}t+=v*(k==='perf'?2:1);n+=k==='perf'?2:1});
 const mn=Math.min(...items.map(x=>x.price));const pv=mn/p.price;const sc=n?(t/n)*.75+pv*.25:pv;
 IDX[p.id]=Math.round((5.5+sc*4.4)*10)/10;return IDX[p.id]}
const merchants=p=>[['Butikk A',p.price,'På lager'],['Butikk B',Math.round(p.price*1.03/10)*10,'På lager'],['Butikk C',Math.round(p.price*1.06/10)*10,'2–5 dager']];
const fmtSpec=(v,u,d)=>d===2||typeof v==='boolean'?(v?'Ja':'Nei'):(typeof v==='number'?nf.format(v):esc(v))+(u?' '+u:'');

/* ---------- små byggeklosser ---------- */
const DEMO='<span class="demo" title="Demonstrasjonsdata – ikke verifisert">Demo</span>';
const isFav=(t,id)=>S.fav[t].includes(id);
const favBtn=(t,id,name)=>`<button class="fav" data-act="fav" data-t="${t}" data-id="${id}" aria-pressed="${isFav(t,id)}" aria-label="Favoritt: ${esc(name)}">${I.heart}</button>`;
const inCmp=id=>S.cmp.ids.includes(id);
const cmpBtn=p=>`<button class="cmpb" data-act="cmp" data-id="${p.id}" aria-pressed="${inCmp(p.id)}">${inCmp(p.id)?'✓ Valgt':'Sammenlign'}</button>`;
function pcard(p){const c=chg(p);return `<article class="pc">${favBtn('p',p.id,p.name)}<a class="art" href="#produkt-${p.id}" aria-label="${esc(p.name)}">${art(CATICON[p.cat],num(p.id))}</a>
 <div class="sm mute">${esc(p.brand)} · ${esc(catOf(p.cat).name)}</div><h3><a href="#produkt-${p.id}">${esc(p.name)}</a></h3>
 <div class="stars sm">${I.star}${idx(p).toFixed(1)} <span class="mute" style="font-weight:500">indeks</span></div>
 <div class="row"><span class="price">${kr(p.price)}</span>${c?`<span class="pchg${c>0?' rise':''}">${c>0?'+':''}${c} %</span>`:''}</div>
 <div class="row">${cmpBtn(p)}<a class="sm more" href="#produkt-${p.id}">Detaljer</a></div></article>`}
function gcard(g){return `<article class="gc">${favBtn('g',g.id,g.name)}<a href="#spill-${g.id}" class="cv">${cover(g)}</a><div class="gi"><h3><a href="#spill-${g.id}">${esc(g.name)}</a></h3><div class="sm mute">${g.year} · ${esc(g.genres.slice(0,2).join(', '))}</div><div class="plats">${g.plat.map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="row"><b>${kr(g.price)}</b>${g.f2p?'<span class="tag blue">Gratis å spille</span>':''}</div></div></article>`}
function acard(a,big){return `<a class="ac${big?' big':''}" href="#artikkel-${a.id}"><div class="aimg h-${a.hue}">${articleArt(a)}</div><div class="atx"><span class="tag${a.cat==='Hardware'?' blue':a.cat==='Spillutgivelser'?' or':''}">${esc(a.cat.toUpperCase())}</span><h3>${esc(a.title)}</h3>${big?`<p class="mute">${esc(a.lead)}</p>`:''}<div class="sm mute meta">${I.cal}${fdate(a.date)} · ${I.clock}${a.min} min</div></div></a>`}
function articleArt(a){const rel=(a.rel||[]).map(prod).filter(Boolean);if(rel.length)return `<div class="ad">${rel.slice(0,2).map(p=>art(CATICON[p.cat],num(p.id))).join('<b>VS</b>')}</div>`;return `<div class="ad">${I.cal}</div>`}
const crumbs=(arr)=>`<nav class="crumbs" aria-label="Brødsmuler"><a href="#hjem">Hjem</a>${arr.map(([t,h])=>` › ${h?`<a href="${h}">${esc(t)}</a>`:`<span>${esc(t)}</span>`}`).join('')}</nav>`;
function chart(vals,h=170){const mx=Math.max(...vals),mn=Math.min(...vals),pad=(mx-mn)*.15||mx*.05,hi=mx+pad,lo=Math.max(0,mn-pad),W=600;
 const pts=vals.map((v,i)=>[i*(W/(vals.length-1)),h-((v-lo)/(hi-lo))*(h-20)-10]);const line=pts.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ');
 const now=today();const labels=vals.map((_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-(vals.length-1-i),1);return MON[d.getMonth()]});
 return `<div class="chart"><div class="ylab"><span>${kr(hi)}</span><span>${kr(lo)}</span></div><svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" aria-label="Prisutvikling siste 12 måneder"><polygon points="0,${h} ${line} ${W},${h}" fill="var(--red)" opacity=".1"/><polyline points="${line}" fill="none" stroke="var(--red)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="xlab">${labels.map((l,i)=>`<span>${i%2===0||i===labels.length-1?l:''}</span>`).join('')}</div></div>`}
function spark(vals){const mx=Math.max(...vals),mn=Math.min(...vals),W=100,H=30;const pts=vals.map((v,i)=>`${(i*W/(vals.length-1)).toFixed(1)},${(H-((v-mn)/((mx-mn)||1))*(H-4)-2).toFixed(1)}`).join(' ');return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="spark"><polyline points="${pts}" fill="none" stroke="var(--grnk)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}

/* ---------- navigasjon ---------- */
const NAV=[['hjem','Hjem'],['produkter','Produkter','prod'],['spill','Spill','spill'],['sammenlign','Sammenlign'],['nyheter','Nyheter'],['anmeldelser','Anmeldelser'],['tester','Tester & guider'],['community','Community'],['tilbud','Tilbud']];
const SECT={hjem:'hjem',produkter:'produkter',kat:'produkter',produkt:'produkter',spill:'spill',kalender:'spill',sammenlign:'sammenlign',nyheter:'nyheter',artikkel:'nyheter',anmeldelser:'anmeldelser',tester:'tester',test:'tester','pc':'tester',community:'community',tilbud:'tilbud'};
const GENRES=['Action','Adventure','RPG','FPS','Strategi','Simulation','Racing','Horror','Survival','Indie','Open world','Multiplayer','Battle royale'];
const PLATS=['PC','PlayStation','Xbox','Nintendo Switch','Mobil'];
function nav(cur){
 const ddp=`<div class="dd">${CATS.map(c=>`<a href="#kat-${c.id}">${I[CATICON[c.id]]}${esc(c.name)}</a>`).join('')}<a href="#produkter">${I.dots}Alle kategorier</a></div>`;
 const dds=`<div class="dd"><a href="#spill">${I.pad}Alle spill</a><a href="#kalender">${I.cal}Utgivelseskalender</a>${['RPG','FPS','Racing','Indie','Simulation'].map(g=>`<a href="#spill" data-act="genre" data-g="${g}">${I.tag}${g}</a>`).join('')}<a href="#test-spill">${I.quiz}Finn ditt neste spill</a></div>`;
 $('mainnav').innerHTML=NAV.map(([h,t,dd])=>dd?`<div><a class="nl${cur===h?' on':''}" href="#${h}">${t} <span style="width:16px;display:inline-flex">${I.down}</span></a>${dd==='prod'?ddp:dds}</div>`:`<a class="nl${cur===h?' on':''}" href="#${h}">${t}</a>`).join('');
 $('drawernav').innerHTML=NAV.map(([h,t])=>`<a href="#${h}">${t}</a>`+(h==='produkter'?CATS.map(c=>`<a class="sub" href="#kat-${c.id}">${esc(c.name)}</a>`).join(''):'')+(h==='spill'?'<a class="sub" href="#kalender">Utgivelseskalender</a>':'')).join('')+'<a href="#pc-bygger">PC-bygger</a><a href="#favoritter">Favoritter</a>';
}
function badges(){const f=S.fav.p.length+S.fav.g.length+S.fav.a.length;$('favn').hidden=!f;$('favn').textContent=f;
 const n=Object.keys(S.alerts).length+S.follow.length;$('belln').hidden=!n;$('belln').textContent=n;tray()}
function tray(){const t=$('tray');if(!S.cmp.ids.length||location.hash.startsWith('#sammenlign')){t.classList.remove('open');return}
 t.classList.add('open');$('traythumbs').innerHTML=S.cmp.ids.map(id=>{const p=prod(id);return `<span title="${esc(p.name)}">${art(CATICON[p.cat],num(p.id))}</span>`}).join('');
 $('trayn').textContent=S.cmp.ids.length+' av 4 valgt';$('traycat').textContent=catOf(S.cmp.cat)?.name||''}

/* ---------- visninger ---------- */
const V={};

V.hjem=()=>{
 const slides=[
  {tag:'SAMMENLIGNING',title:'RTX 5080 eller RTX 5070 Ti: Hvilket skjermkort bør du velge?',lead:'De ligger nær hverandre i ytelse, men prisforskjellen er stor. Vi viser hva som lønner seg.',cta:['Les guiden','#artikkel-a1'],cta2:['Sammenlign','#sammenlign-p11-p12'],meta:[fdate('2026-12-18'),'6 min lesetid'],art:['gpu',0],art2:['gpu',1]},
  {tag:'SPILLUTGIVELSER',title:'Kommende spill i 2027: Datoene som er bekreftet',lead:'Fra Fable til God of War Laufey. Følg spillene og få nedtelling til lansering.',cta:['Se kalenderen','#kalender'],cta2:['Les saken','#artikkel-a5'],meta:[fdate('2026-12-20'),'3 min lesetid'],art:['pad',3],art2:['console',1]},
  {tag:'TEST',title:'Hvilken konsoll bør du kjøpe? Ta testen på ett minutt',lead:'Fem spørsmål om budsjett, spill og hvor du spiller, og du får et begrunnet svar.',cta:['Start testen','#test-konsoll'],cta2:['Sammenlign konsoller','#kat-konsoller'],meta:['5 spørsmål','1 min'],art:['console',0],art2:['pad',1]}];
 const pop=['p12','p52','p35','p31','p13','p42','p56','p18'];
 const poll=polls[0];
 const up=upcoming.filter(u=>days(u.date)>=0).slice(0,4);
 const deals=products.filter(isDeal).slice(0,4);
 return `<div class="wrap page home">
 <section class="herorow">
  <div class="hero" aria-roledescription="karusell">
   <div class="slides" id="slides">${slides.map((s,i)=>`<article class="slide" aria-label="${i+1} av ${slides.length}">${heroBg(s)}<div class="hx"><span class="tag">${s.tag}</span><h1>${esc(s.title)}</h1><p>${esc(s.lead)}</p><div class="hcta"><a class="btn" href="${s.cta[1]}">${s.cta[0]} ${I.arrow}</a><a class="btn ghostw" href="${s.cta2[1]}">${s.cta2[0]}</a></div><div class="hmeta">${I.cal}${s.meta[0]} <span>${I.clock}${s.meta[1]}</span></div></div></article>`).join('')}</div>
   <div class="dots" id="dots">${slides.map((_,i)=>`<button data-act="slide" data-i="${i}" aria-label="Vis sak ${i+1}"${i===0?' aria-current="true"':''}></button>`).join('')}</div>
  </div>
  <div class="side">
   <a class="sidec navyc" href="#sammenlign-p52-p54"><div><span class="tag">SAMMENLIGNING</span><h3>PlayStation 5 Pro eller Xbox Series X?</h3><span class="sm">Se forskjellene side om side ${I.arrow}</span></div><div class="sa">${art('console',0)}</div></a>
   <a class="sidec purc" href="#pc-bygger"><div><span class="tag">GUIDE</span><h3>Bygg din egen gaming-PC i 2027 – steg for steg</h3><span class="sm">Åpne PC-byggeren ${I.arrow}</span></div><div class="sa">${art('pc',2)}</div></a>
  </div>
 </section>

 <nav class="cats scroll" aria-label="Kategorier"><a href="#spill">${I.pad}<span>Spill</span></a>${CATS.filter(c=>c.id!=='lagring').map(c=>`<a href="#kat-${c.id}">${I[CATICON[c.id]]}<span>${esc(c.name)}</span></a>`).join('')}<a href="#produkter">${I.dots}<span>Alle kategorier</span></a></nav>

 <section class="row3">
  <div class="panel popular"><div class="ph"><h2>${I.flame}Populære produkter nå</h2><div class="seg" id="popseg">${['Alle','PC','Konsoll','Tilbehør'].map((t,i)=>`<button data-act="pop" data-g="${t}" aria-pressed="${i===0}">${t}</button>`).join('')}</div></div>
   <div class="hscroll" id="poplist">${pop.map(id=>pcard(prod(id))).join('')}</div><p class="sm mute" style="margin:10px 0 0">${DEMO} Priser og prisendring er eksempler, ikke verifiserte butikkpriser.</p></div>
  <div class="panel cmppromo"><div class="ph"><h2>${I.scale}Sammenlign produkter</h2></div><p class="mute" style="margin:0 0 10px">Velg opptil 4 produkter og se spesifikasjoner, priser og forskjeller side om side.</p>
   <div class="vs">${art('gpu',0)}<b>VS</b>${art('headset',1)}<b>VS</b>${art('mouse',2)}</div><a class="btn navy" style="width:100%" href="#sammenlign">Start sammenligning ${I.arrow}</a></div>
  <div class="panel" id="homepoll">${pollHTML(poll,true)}</div>
 </section>

 <section class="row2">
  <div class="panel"><div class="ph"><h2>${I.news}Siste nytt og guider</h2><a class="more" href="#nyheter">Se alle ${I.arrow}</a></div>
   <div class="newsgrid">${acard(articles.find(a=>a.id==='a5'),true)}<div class="nlist">${articles.filter(a=>a.id!=='a5').slice(0,3).map(a=>acard(a)).join('')}</div></div></div>
  <div class="panel"><div class="ph"><h2>${I.cal}Kommende spillutgivelser</h2><a class="more" href="#kalender">Hele kalenderen ${I.arrow}</a></div>
   <div class="uplist">${up.map(upRow).join('')}</div><p class="sm mute" style="margin:8px 0 0">Datoer fra offentlige utgivelseslister, sjekket ${fdate('2026-12-20')}.</p></div>
 </section>

 <section class="panel"><div class="ph"><h2>${I.quiz}Tester og produktfinnere</h2><a class="more" href="#tester">Alle tester ${I.arrow}</a></div>
  <div class="quizgrid">${quizzes.map(q=>qcard(q)).join('')}${pcbCard()}</div></section>

 <section class="row2b">
  <div class="panel"><div class="ph"><h2>${I.tag}Tilbud ${DEMO}</h2><a class="more" href="#tilbud">Alle tilbud ${I.arrow}</a></div><div class="deals">${deals.map(dealRow).join('')}</div></div>
  <div class="panel"><div class="ph"><h2>${I.users}Oppsett-inspirasjon</h2><a class="more" href="#community">Se flere ${I.arrow}</a></div><div class="setups">${setups.slice(0,3).map(setupCard).join('')}</div></div>
 </section>
 </div>`};

function heroBg(s){const u='h'+(uidn++);return `<svg class="hbg" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1533"/><stop offset=".55" stop-color="#3b1450"/><stop offset="1" stop-color="#e3122d"/></linearGradient><radialGradient id="${u}g" cx=".75" cy=".55" r=".45"><stop offset="0" stop-color="#ff6a3d" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient></defs><rect width="1000" height="420" fill="url(#${u})"/><rect width="1000" height="420" fill="url(#${u}g)"/><g fill="#0b1533" opacity=".55">${Array.from({length:26},(_,i)=>{const h=60+((i*53)%140);return `<rect x="${i*40}" y="${420-h}" width="34" height="${h}"/>`}).join('')}</g><g fill="#ffd27a" opacity=".5">${Array.from({length:40},(_,i)=>`<rect x="${(i*97)%1000}" y="${300+(i*37)%100}" width="4" height="6"/>`).join('')}</g></svg><div class="hart">${art(s.art[0],s.art[1])}<div class="hart2">${art(s.art2[0],s.art2[1])}</div></div>`}
function upRow(u){const d=days(u.date),f=S.follow.includes(u.name);return `<div class="up"><div class="ud"><b>${pd(u.date).getDate()}</b><span>${MON[pd(u.date).getMonth()]}</span></div><div><h4>${esc(u.name)}</h4><div class="sm mute">${u.plat.map(esc).join(' · ')}</div></div><div class="sm cd">${d>0?`om ${d} dager`:d===0?'i dag':'utgitt'}</div><button class="ib bellb" data-act="follow" data-n="${esc(u.name)}" aria-pressed="${f}" aria-label="Følg ${esc(u.name)}">${I.bell}</button></div>`}
function qcard(q){const ic={konsoll:'console',headset:'headset',laptop:'laptop',gamer:'trophy',spill:'pad',oppsett:'monitor',kunnskap:'quiz'}[q.id]||'quiz';return `<a class="qc" href="#test-${q.id}"><span class="qi">${I[ic]}</span><h3>${esc(q.title)}</h3><p class="sm mute">${esc(q.desc)}</p><span class="more sm">Start ${I.arrow}</span></a>`}
const pcbCard=()=>`<a class="qc dark" href="#pc-bygger"><span class="qi">${I.wrench}</span><h3>Bygg din ideelle gaming-PC</h3><p class="sm">Velg deler, sjekk kompatibilitet og strømbehov.</p><span class="more sm">Åpne ${I.arrow}</span></a>`;
function dealRow(p){const h=hist(p),pr=prevPrice(p);return `<a class="deal" href="#produkt-${p.id}"><span class="dth">${art(CATICON[p.cat],num(p.id))}</span><div><h4>${esc(p.name)}</h4><div class="sm mute"><s>${kr(pr)}</s> · Butikk A</div></div>${spark(h)}<div class="dp"><b>${kr(p.price)}</b><span class="pchg">${chg(p)} %</span></div></a>`}
function setupCard(s){const items=s.items.map(prod).filter(Boolean),tot=items.reduce((a,p)=>a+p.price,0);return `<div class="setup"><div class="sthumbs">${items.slice(0,4).map(p=>`<a href="#produkt-${p.id}" title="${esc(p.name)}">${art(CATICON[p.cat],num(p.id))}</a>`).join('')}</div><h4>${esc(s.name)}</h4><p class="sm mute">${esc(s.desc)}</p><div class="row sm"><span>${items.length} produkter</span><b>${kr(tot)}</b></div><details><summary class="sm more">Se produktene</summary><ul class="sm">${items.map(p=>`<li><a href="#produkt-${p.id}">${esc(p.name)}</a> – ${kr(p.price)}</li>`).join('')}</ul><button class="btn sm2 ghost" data-act="favall" data-ids="${s.items.join(',')}">Lagre alle som favoritter</button></details></div>`}

function pollHTML(p,compact){const my=S.votes[p.id];const v=p.v.map((n,i)=>n+(my===i?1:0)),tot=v.reduce((a,b)=>a+b,0),ended=days(p.ends)<0;
 return `<div class="ph"><h2>${I.chart}Avstemning</h2>${compact?`<a class="more sm" href="#community">Flere ${I.arrow}</a>`:`<span class="sm mute">${esc(p.cat)}</span>`}</div><h3 class="pq">${esc(p.q)}</h3>
 <div class="popts" role="${my==null&&!ended?'group':'list'}">${p.o.map((o,i)=>{const pc=Math.round(v[i]/tot*100);return my==null&&!ended?`<button class="popt" data-act="vote" data-p="${p.id}" data-i="${i}"><span class="rd"></span>${esc(o)}</button>`:`<div class="pres${my===i?' mine':''}" role="listitem"><div class="pl"><span>${esc(o)}${my===i?' ✓':''}</span><b>${pc} %</b></div><div class="pb"><i style="width:${pc}%"></i></div></div>`}).join('')}</div>
 <div class="sm mute pfoot"><span>${I.users}${nf.format(tot)} stemmer ${DEMO}</span><span>${ended?'Avsluttet':'Stenger '+fdate(p.ends)}</span></div>${my!=null?`<button class="sm linkb" data-act="unvote" data-p="${p.id}">Endre stemme</button>`:''}`}

V.produkter=()=>`<div class="wrap page">${crumbs([['Produkter']])}<h1 class="ptitle">Alle produktkategorier</h1><p class="mute" style="max-width:70ch">Utforsk gamingutstyr kategori for kategori, sammenlign spesifikasjoner og følg prisene. Databasen er bygget for å kunne vokse til tusenvis av produkter når butikkfeeder kobles til.</p>
 <div class="catgrid">${CATS.map(c=>{const n=products.filter(p=>p.cat===c.id);return `<a class="catcard" href="#kat-${c.id}"><span class="cai">${art(CATICON[c.id],num(n[0]?.id))}</span><div><h3>${esc(c.name)}</h3><p class="sm mute">${esc(c.desc)}</p><span class="sm"><b>${n.length}</b> produkter · fra ${kr(Math.min(...n.map(p=>p.price)))}</span></div></a>`}).join('')}</div>
 <div class="panel" style="margin-top:24px"><div class="ph"><h2>${I.flame}Høyest indeks i hver kategori</h2></div><div class="grid g4">${CATS.map(c=>products.filter(p=>p.cat===c.id).sort((a,b)=>idx(b)-idx(a))[0]).map(pcard).join('')}</div></div></div>`;

let KF={};
V.kat=(id)=>{const c=catOf(id);if(!c)return V.ikke();const all=products.filter(p=>p.cat===id);const brands=[...new Set(all.map(p=>p.brand))].sort();
 const f=KF[id]||(KF[id]={brands:[],max:Math.max(...all.map(p=>p.price)),sort:'idx',q:''});
 return `<div class="wrap page">${crumbs([['Produkter','#produkter'],[c.name]])}<div class="khead"><div><h1 class="ptitle">${esc(c.name)}</h1><p class="mute">${esc(c.desc)}</p></div><span class="kicon">${art(CATICON[id],1)}</span></div>
 <div class="klayout"><aside class="panel kf"><h3 style="font-size:17px;margin-bottom:10px">Filtrer</h3>
  <label class="field">Søk i ${esc(c.name.toLowerCase())}<input type="search" id="kq" value="${esc(f.q)}" data-kat="${id}" autocomplete="off"></label>
  <div class="field" style="margin-top:14px">Merke${brands.map(b=>`<label class="chk"><input type="checkbox" data-act="kbrand" data-kat="${id}" value="${esc(b)}"${f.brands.includes(b)?' checked':''}> ${esc(b)}</label>`).join('')}</div>
  <label class="field" style="margin-top:14px">Maks pris: <span id="kmaxv">${kr(f.max)}</span><input type="range" id="kmax" data-kat="${id}" min="${Math.min(...all.map(p=>p.price))}" max="${Math.max(...all.map(p=>p.price))}" step="100" value="${f.max}" style="accent-color:var(--red)"></label>
  <label class="field" style="margin-top:14px">Sorter<select id="ksort" data-kat="${id}">${[['idx','Høyest indeks'],['lo','Pris lav–høy'],['hi','Pris høy–lav'],['val','Mest for pengene'],['az','Navn A–Å']].map(([v,t])=>`<option value="${v}"${f.sort===v?' selected':''}>${t}</option>`).join('')}</select></label>
  <button class="btn ghost sm2" style="margin-top:14px;width:100%" data-act="kreset" data-kat="${id}">Nullstill filtre</button></aside>
  <div><div class="sm mute" id="kcount" style="margin-bottom:10px"></div><div class="grid g4" id="klist"></div><p class="sm mute" style="margin-top:14px">${DEMO} Priser er eksempler. «Indeks» er beregnet fra spesifikasjoner og pris innen kategorien, ikke en anmeldelse.</p></div></div></div>`};
function katList(id){const f=KF[id],q=f.q.toLowerCase();let l=products.filter(p=>p.cat===id&&p.price<=f.max&&(!f.brands.length||f.brands.includes(p.brand))&&(!q||(p.name+' '+p.brand).toLowerCase().includes(q)));
 const so={idx:(a,b)=>idx(b)-idx(a),lo:(a,b)=>a.price-b.price,hi:(a,b)=>b.price-a.price,val:(a,b)=>idx(b)/b.price-idx(a)/a.price,az:(a,b)=>a.name.localeCompare(b.name,'nb')}[f.sort];l.sort(so);
 $('klist').innerHTML=l.length?l.map(pcard).join(''):'<div class="empty" style="grid-column:1/-1">Ingen produkter passer filtrene.</div>';$('kcount').textContent=l.length+' av '+products.filter(p=>p.cat===id).length+' produkter';$('kmaxv').textContent=kr(f.max)}

V.produkt=(id)=>{const p=prod(id);if(!p)return V.ikke();const c=catOf(p.cat),h=hist(p),m=merchants(p),sim=products.filter(x=>x.cat===p.cat&&x.id!==p.id).sort((a,b)=>Math.abs(a.price-p.price)-Math.abs(b.price-p.price)).slice(0,4);
 const rel=articles.filter(a=>(a.rel||[]).includes(p.id)),al=S.alerts[p.id],my=S.ratings[p.id];
 return `<div class="wrap page">${crumbs([['Produkter','#produkter'],[c.name,'#kat-'+c.id],[p.name]])}
 <section class="pdtop"><div class="panel pdart">${favBtn('p',p.id,p.name)}${art(CATICON[p.cat],num(p.id))}</div>
  <div class="panel pdinfo"><div class="sm mute">${esc(p.brand)} · ${esc(c.name)}</div><h1 class="ptitle" style="font-size:clamp(28px,3.4vw,40px)">${esc(p.name)}</h1>
   <div class="stars">${I.star}${idx(p).toFixed(1)} <span class="mute sm" style="font-weight:500">Noxygamer-indeks (beregnet)</span></div>
   <div class="bigprice"><span class="sm mute">Laveste pris ${DEMO}</span><b>${kr(p.price)}</b>${chg(p)?`<span class="pchg${chg(p)>0?' rise':''}">${chg(p)>0?'+':''}${chg(p)} % siste måned</span>`:''}</div>
   <div class="pdact">${cmpBtn(p)}<button class="btn navy" data-act="alert" data-id="${p.id}">${I.bell}${al?'Prisvarsel: '+kr(al):'Sett prisvarsel'}</button><button class="btn ghost" data-act="share">${I.share}Del</button></div>
   <table class="spec merch"><thead><tr><th>Butikk ${DEMO}</th><th>Pris</th><th>Levering</th><th></th></tr></thead><tbody>${m.map(([n,pr,st],i)=>`<tr><td><b>${n}</b></td><td><b>${kr(pr)}</b></td><td class="sm">${st}</td><td><button class="btn sm2${i?' ghost':''}" data-act="merchant">Til butikk</button></td></tr>`).join('')}</tbody></table>
   <p class="sm mute" style="margin:8px 0 0">Butikklenker blir affiliate-lenker når butikkfeedene er koblet til. Sist oppdatert: ikke koblet til butikkdata.</p></div></section>
 <section class="pdgrid">
  <div class="panel"><div class="ph"><h2>Spesifikasjoner</h2></div><table class="spec"><tbody>${c.specs.map(([k,l,u,d])=>`<tr><th>${l}</th><td>${fmtSpec(p.s[k],u,d)}</td></tr>`).join('')}<tr><th>Merke</th><td>${esc(p.brand)}</td></tr></tbody></table></div>
  <div class="panel"><div class="ph"><h2>Prisutvikling ${DEMO}</h2><span class="sm mute">12 måneder</span></div>${chart(h)}<div class="pstat"><div><span class="sm mute">Laveste</span><b>${kr(Math.min(...h))}</b></div><div><span class="sm mute">Høyeste</span><b>${kr(Math.max(...h))}</b></div><div><span class="sm mute">Nå</span><b>${kr(p.price)}</b></div></div></div>
  <div class="panel"><div class="ph"><h2>Fordeler og ulemper</h2></div><div class="pros"><ul class="pl">${p.pros.map(x=>`<li>${I.check}${esc(x)}</li>`).join('')}</ul><ul class="cl">${p.cons.map(x=>`<li>${I.warn}${esc(x)}</li>`).join('')}</ul></div></div>
  <div class="panel"><div class="ph"><h2>Din vurdering</h2></div><p class="sm mute" style="margin-top:0">Ingen redaksjonell anmeldelse er publisert ennå. Gi din egen vurdering (lagres i nettleseren din).</p><div class="rate" role="group" aria-label="Gi stjerner">${[1,2,3,4,5].map(n=>`<button data-act="rate" data-id="${p.id}" data-n="${n}" aria-pressed="${my>=n}" aria-label="${n} stjerner">${I.star}</button>`).join('')}</div><p class="sm">${my?`Du ga ${my} av 5.`:''} <a class="more" href="#anmeldelser">Skriv en fullstendig vurdering ${I.arrow}</a></p></div>
 </section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Lignende ${esc(c.name.toLowerCase())}</h2><a class="more" href="#sammenlign-${[p.id,...sim.slice(0,2).map(x=>x.id)].join('-')}">Sammenlign med disse ${I.arrow}</a></div><div class="grid g4">${sim.map(pcard).join('')}</div></section>
 ${rel.length?`<section class="panel" style="margin-top:16px"><div class="ph"><h2>Relaterte artikler</h2></div><div class="grid g3">${rel.map(a=>acard(a)).join('')}</div></section>`:''}</div>`};

let GF={plat:'',genre:'',mp:false,f2p:false,sort:'new',q:''};
V.spill=()=>`<div class="wrap page">${crumbs([['Spill']])}<div class="khead"><div><h1 class="ptitle">Spilldatabase</h1><p class="mute">Finn spill etter plattform, sjanger og spillestil. Følg kommende spill i kalenderen.</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn navy" href="#kalender">${I.cal}Utgivelseskalender</a><a class="btn ghost" href="#test-spill">${I.quiz}Finn ditt neste spill</a></div></div>
 <div class="panel gfil"><label class="field">Søk<input type="search" id="gq" value="${esc(GF.q)}" autocomplete="off"></label><label class="field">Plattform<select id="gplat"><option value="">Alle</option>${PLATS.map(x=>`<option${GF.plat===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="field">Sjanger<select id="ggenre"><option value="">Alle</option>${GENRES.map(x=>`<option${GF.genre===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="field">Sorter<select id="gsort">${[['new','Nyeste'],['old','Eldste'],['az','Navn A–Å'],['lo','Pris lav–høy']].map(([v,t])=>`<option value="${v}"${GF.sort===v?' selected':''}>${t}</option>`).join('')}</select></label><div class="gchk"><label class="chk"><input type="checkbox" id="gmp"${GF.mp?' checked':''}> Flerspiller</label><label class="chk"><input type="checkbox" id="gf2p"${GF.f2p?' checked':''}> Gratis å spille</label></div></div>
 <div class="sm mute" id="gcount" style="margin:14px 0 10px"></div><div class="grid ggrid" id="glist"></div>
 <section class="panel" style="margin-top:24px"><div class="ph"><h2>${I.cal}Kommer snart</h2><a class="more" href="#kalender">Hele kalenderen ${I.arrow}</a></div><div class="uplist two">${upcoming.filter(u=>days(u.date)>=0).slice(0,6).map(upRow).join('')}</div></section>
 <p class="sm mute">${DEMO} Spillpriser er eksempler. Øvrige spillfakta er hentet fra offentlige kilder og bør kobles til et spill-API (f.eks. IGDB) i produksjon.</p></div>`;
function gameList(){const q=GF.q.toLowerCase();let l=games.filter(g=>(!GF.plat||g.plat.includes(GF.plat))&&(!GF.genre||g.genres.includes(GF.genre))&&(!GF.mp||g.mp)&&(!GF.f2p||g.f2p)&&(!q||(g.name+' '+g.dev).toLowerCase().includes(q)));
 l.sort({new:(a,b)=>b.year-a.year,old:(a,b)=>a.year-b.year,az:(a,b)=>a.name.localeCompare(b.name,'nb'),lo:(a,b)=>a.price-b.price}[GF.sort]);
 $('glist').innerHTML=l.length?l.map(gcard).join(''):'<div class="empty" style="grid-column:1/-1">Ingen spill passer filtrene.</div>';$('gcount').textContent=l.length+' spill'}

V.spillside=(id)=>{const g=game(id);if(!g)return V.ikke();const rel=games.filter(x=>x.id!==g.id&&x.genres.some(y=>g.genres.includes(y))).slice(0,5),my=S.ratings[g.id];
 return `<div class="wrap page">${crumbs([['Spill','#spill'],[g.name]])}<section class="gtop"><div class="gcov">${cover(g)}</div><div class="panel"><div class="sm mute">${esc(g.dev)} · ${g.year}</div><h1 class="ptitle">${esc(g.name)}</h1><div class="plats big">${g.plat.map(x=>`<span>${esc(x)}</span>`).join('')}</div><p style="max-width:65ch">${esc(g.desc)}</p>
  <div class="pdact"><button class="btn" data-act="fav" data-t="g" data-id="${g.id}" aria-pressed="${isFav('g',g.id)}">${I.heart}${isFav('g',g.id)?'Lagret':'Lagre spill'}</button><button class="btn ghost" data-act="share">${I.share}Del</button></div>
  <table class="spec"><tbody><tr><th>Utvikler</th><td>${esc(g.dev)}</td></tr><tr><th>Utgiver</th><td>${esc(g.pub)}</td></tr><tr><th>Utgitt</th><td>${g.year}</td></tr><tr><th>Sjangre</th><td>${g.genres.map(esc).join(', ')}</td></tr><tr><th>Flerspiller</th><td>${g.mp?'Ja':'Nei'}</td></tr><tr><th>Gratis å spille</th><td>${g.f2p?'Ja':'Nei'}</td></tr><tr><th>Aldersgrense</th><td>${g.pegi?'PEGI '+g.pegi:'Ikke registrert ennå'}</td></tr><tr><th>Pris</th><td>${kr(g.price)} ${DEMO}</td></tr></tbody></table></div></section>
  <section class="pdgrid"><div class="panel"><div class="ph"><h2>Skjermbilder og trailer</h2></div><div class="empty">Skjermbilder, trailer og kjøpslenker hentes fra spill-API og butikkfeeder når de er koblet til.</div></div>
  <div class="panel"><div class="ph"><h2>Din vurdering</h2></div><div class="rate" role="group" aria-label="Gi stjerner">${[1,2,3,4,5].map(n=>`<button data-act="rate" data-id="${g.id}" data-n="${n}" aria-pressed="${my>=n}" aria-label="${n} stjerner">${I.star}</button>`).join('')}</div><p class="sm mute">${my?`Du ga ${my} av 5. `:''}Lagres i nettleseren din. Fellesvurderinger kommer med brukerkontoer.</p></div></section>
  <section class="panel" style="margin-top:16px"><div class="ph"><h2>Lignende spill</h2></div><div class="grid ggrid">${rel.map(gcard).join('')}</div></section></div>`};

V.kalender=()=>{const list=upcoming.slice().sort((a,b)=>a.date.localeCompare(b.date));const byM={};list.forEach(u=>{const d=pd(u.date),k=d.getFullYear()*12+d.getMonth();(byM[k]||(byM[k]=[])).push(u)});
 return `<div class="wrap page">${crumbs([['Spill','#spill'],['Utgivelseskalender']])}<h1 class="ptitle">Utgivelseskalender</h1><p class="mute" style="max-width:70ch">Spill med bekreftet utgivelsesdato. Trykk på bjella for å følge et spill, så ser du nedtellingen under varsler.</p>
 ${Object.keys(byM).map(k=>{const y=Math.floor(k/12),m=k%12;return `<section class="panel" style="margin-top:16px"><div class="ph"><h2>${['Januar','Februar','Mars','April','Mai','Juni','Juli','August','September','Oktober','November','Desember'][m]} ${y}</h2></div><div class="uplist two">${byM[k].map(upRow).join('')}</div></section>`}).join('')}
 <p class="sm mute" style="margin-top:14px">Kilder, sjekket ${fdate('2026-12-20')}: ${upcomingSources.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}. Datoer kan bli endret av utgiverne.</p></div>`};

let CMPSHOW={diff:false};
V.sammenlign=(ids)=>{if(ids&&ids.length){const ps=ids.map(prod).filter(Boolean);if(ps.length){const c=ps[0].cat;S.cmp={cat:c,ids:ps.filter(p=>p.cat===c).slice(0,4).map(p=>p.id)};save()}}
 const cat=S.cmp.cat||'skjermkort',c=catOf(cat),items=S.cmp.ids.map(prod).filter(Boolean),pool=products.filter(p=>p.cat===cat);
 return `<div class="wrap page">${crumbs([['Sammenlign']])}<div class="khead"><div><h1 class="ptitle">Sammenlign produkter</h1><p class="mute">Velg kategori og opptil 4 produkter. Forskjeller og beste verdi markeres automatisk.</p></div></div>
 <div class="panel"><div class="cpick"><label class="field">Kategori<select id="ccat">${CATS.map(x=>`<option value="${x.id}"${x.id===cat?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label><div class="field" style="flex:1">Velg produkter (${items.length}/4)<div class="chips">${pool.map(p=>`<button class="chip" data-act="cmp" data-id="${p.id}" aria-pressed="${inCmp(p.id)}">${inCmp(p.id)?'✓ ':''}${esc(p.name)}</button>`).join('')}</div></div></div></div>
 ${items.length?cmpTable(c,items):`<div class="empty" style="margin-top:16px">Velg minst to produkter over for å sammenligne.</div>`}
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>${I.save}Lagrede sammenligninger</h2></div>${S.saved.length?`<div class="saved">${S.saved.map((s,i)=>`<div class="sv"><a href="#sammenlign-${s.ids.join('-')}"><b>${esc(catOf(s.cat)?.name)}</b>: ${s.ids.map(id=>esc(prod(id)?.name)).join(' vs ')}</a><span class="sm mute">${esc(s.date)}</span><button class="ib" style="color:var(--ink)" data-act="delsaved" data-i="${i}" aria-label="Slett">×</button></div>`).join('')}</div>`:'<p class="mute sm" style="margin:0">Ingen lagrede sammenligninger ennå.</p>'}</section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Populære sammenligninger</h2></div><div class="chips">${[['p11','p12'],['p13','p12'],['p18','p20'],['p52','p54'],['p56','p57'],['p42','p43'],['p34','p37']].map(a=>`<a class="chip" href="#sammenlign-${a.join('-')}">${a.map(id=>esc(prod(id).name)).join(' vs ')}</a>`).join('')}</div></section></div>`};
function cmpTable(c,items){const n=items.length;const ix=items.map(idx),val=items.map((p,i)=>ix[i]/(p.price/1000));
 const best=(vals,dir)=>{if(n<2)return -1;const t=dir===1?Math.max(...vals):Math.min(...vals);return vals.every(v=>v===vals[0])?-1:vals.indexOf(t)};
 const rows=[['Pris',items.map(p=>kr(p.price)),best(items.map(p=>p.price),-1),false],['Noxygamer-indeks',ix.map(v=>v.toFixed(1)),best(ix,1),false],['Prisverdi',val.map(v=>v.toFixed(2)+' per 1000 kr'),best(val,1),false]];
 c.specs.forEach(([k,l,u,d])=>{const vs=items.map(p=>p.s[k]);const same=vs.every(v=>v===vs[0]);let b=-1;if(d===1||d===-1)b=best(vs,d);else if(d===2&&!same)b=vs.indexOf(true);rows.push([l,vs.map(v=>fmtSpec(v,u,d)),b,same])});
 rows.push(['Tilgjengelighet',items.map(()=>'3 butikker'),-1,true]);
 const head=`<tr><th class="sth"></th>${items.map(p=>`<th><div class="chd"><button class="ib x2" data-act="cmp" data-id="${p.id}" aria-label="Fjern ${esc(p.name)}">×</button><a href="#produkt-${p.id}">${art(CATICON[p.cat],num(p.id))}</a><b>${esc(p.name)}</b><span class="sm mute">${esc(p.brand)}</span></div></th>`).join('')}</tr>`;
 const win=best(ix,1);
 return `<div class="panel" style="margin-top:16px"><div class="ph"><h2>${esc(c.name)}: ${n} produkter</h2><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label class="chk"><input type="checkbox" id="cdiff"${CMPSHOW.diff?' checked':''}> Vis bare forskjeller</label><button class="btn ghost sm2" data-act="savecmp">${I.save}Lagre</button><button class="btn ghost sm2" data-act="share">${I.share}Kopier lenke</button></div></div>
 ${n>1&&win>=0?`<div class="verdict">${I.trophy}<div><b>${esc(items[win].name)}</b> har høyest Noxygamer-indeks. Mest for pengene: <b>${esc(items[val.indexOf(Math.max(...val))].name)}</b>.</div></div>`:''}
 <div class="scroll"><table class="ctab"><thead>${head}</thead><tbody>${rows.map(([l,vs,b,same])=>`<tr class="${same?'same':''}"${CMPSHOW.diff&&same&&n>1?' hidden':''}><th class="sth">${l}</th>${vs.map((v,i)=>`<td class="${i===b?'best':''}">${v}${i===b?' <span class="bt">Best</span>':''}</td>`).join('')}</tr>`).join('')}
 <tr><th class="sth">Fordeler</th>${items.map(p=>`<td><ul class="mini pl">${p.pros.map(x=>`<li>${I.check}${esc(x)}</li>`).join('')}</ul></td>`).join('')}</tr><tr><th class="sth">Ulemper</th>${items.map(p=>`<td><ul class="mini cl">${p.cons.map(x=>`<li>${I.warn}${esc(x)}</li>`).join('')}</ul></td>`).join('')}</tr></tbody></table></div>
 <p class="sm mute" style="margin:10px 0 0">${DEMO} Priser og tilgjengelighet er eksempler. Indeks beregnes fra spesifikasjoner og pris innen kategorien.</p></div>`}

V.nyheter=()=>`<div class="wrap page">${crumbs([['Nyheter']])}<h1 class="ptitle">Nyheter og guider</h1><p class="mute" style="max-width:70ch">Hardware, spillutgivelser og kjøpsråd. Alle saker skal kunne spores til kilder og gjennomgås av redaksjonen før publisering.</p>
 <div class="newsgrid big" style="margin-top:16px">${acard(articles[4],true)}${acard(articles[0],true)}</div><div class="grid g3" style="margin-top:16px">${articles.slice(1,4).concat(articles[5]).map(a=>acard(a)).join('')}</div>
 <p class="sm mute" style="margin-top:14px">${DEMO} Artiklene er eksempelinnhold skrevet for forhåndsvisningen.</p></div>`;

V.artikkel=(id)=>{const a=articles.find(x=>x.id===id);if(!a)return V.ikke();const rel=(a.rel||[]).map(prod).filter(Boolean),more=articles.filter(x=>x.id!==a.id).slice(0,3);
 return `<div class="wrap page art-page">${crumbs([['Nyheter','#nyheter'],[a.cat]])}<article class="panel article"><span class="tag${a.cat==='Hardware'?' blue':a.cat==='Spillutgivelser'?' or':''}">${esc(a.cat.toUpperCase())}</span><h1 class="ptitle">${esc(a.title)}</h1><p class="lead">${esc(a.lead)}</p>
 <div class="sm mute meta">Redaksjonen ${DEMO} · ${I.cal}${fdate(a.date)} · ${I.clock}${a.min} min lesetid <button class="btn ghost sm2" data-act="fav" data-t="a" data-id="${a.id}" aria-pressed="${isFav('a',a.id)}" style="margin-left:auto">${I.save}${isFav('a',a.id)?'Lagret':'Lagre'}</button><button class="btn ghost sm2" data-act="share">${I.share}Del</button></div>
 <div class="aimg h-${a.hue} ahero">${articleArt(a)}</div>${a.body.map(([h,t])=>`<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('')}
 ${a.sources?`<h2>Kilder</h2><ul>${upcomingSources.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`:''}</article>
 ${rel.length?`<section class="panel" style="margin-top:16px"><div class="ph"><h2>Produkter i saken</h2><a class="more" href="#sammenlign-${rel.map(p=>p.id).join('-')}">Sammenlign ${I.arrow}</a></div><div class="grid g4">${rel.map(pcard).join('')}</div></section>`:''}
 <section class="panel news-box" style="margin-top:16px"><h3>Nyhetsbrev</h3><p class="mute sm" style="margin:6px 0 0">Ukentlig oppsummering av tilbud, guider og utgivelser kommer når e-posttjenesten er koblet til.</p></section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Les også</h2></div><div class="grid g3">${more.map(x=>acard(x)).join('')}</div></section></div>`};

V.anmeldelser=()=>{const rated=Object.keys(S.reviews);const opts=CATS.map(c=>`<optgroup label="${esc(c.name)}">${products.filter(p=>p.cat===c.id).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>`).join('')+`<optgroup label="Spill">${games.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</optgroup>`;
 return `<div class="wrap page">${crumbs([['Anmeldelser']])}<h1 class="ptitle">Anmeldelser og vurderinger</h1><p class="mute" style="max-width:72ch">Noxygamer skiller tydelig mellom redaksjonelle anmeldelser og brukernes vurderinger. Vi publiserer aldri oppdiktede anmeldelser eller karakterer.</p>
 <section class="row2" style="margin-top:16px"><div class="panel"><div class="ph"><h2>${I.trophy}Redaksjonelle anmeldelser</h2></div><div class="empty">Ingen redaksjonelle anmeldelser er publisert ennå. Når redaksjonen har testet et produkt, vises anmeldelsen her med karakterer for ytelse, byggekvalitet, prisverdi, funksjoner og brukeropplevelse.</div>
  <h3 style="margin:18px 0 8px;font-size:17px">Slik vurderer vi</h3><div class="crit">${[['Ytelse','Målt i våre egne tester'],['Byggekvalitet','Materialer og holdbarhet'],['Prisverdi','Hva du får for pengene'],['Funksjoner','Utstyr og programvare'],['Brukeropplevelse','Komfort og daglig bruk']].map(([t,d])=>`<div><b>${t}</b><span class="sm mute">${d}</span></div>`).join('')}</div></div>
  <div class="panel"><div class="ph"><h2>${I.users}Skriv din vurdering</h2></div><form id="revf" class="revf"><label class="field">Produkt eller spill<select id="revp" required>${opts}</select></label>
   ${[['perf','Ytelse'],['build','Byggekvalitet'],['value','Prisverdi'],['feat','Funksjoner'],['ux','Brukeropplevelse']].map(([k,l])=>`<label class="field rr">${l} <span><input type="range" id="rv-${k}" min="1" max="10" value="7" style="accent-color:var(--red)"><output id="ro-${k}">7</output></span></label>`).join('')}
   <label class="field">Fordeler<input type="text" id="revpro" maxlength="200"></label><label class="field">Ulemper<input type="text" id="revcon" maxlength="200"></label><button class="btn" type="submit">Lagre vurdering</button><p class="sm mute" style="margin:0">Lagres i nettleseren din. Publisering for alle krever konto og moderering (kommer).</p></form></div></section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Dine vurderinger</h2></div>${rated.length?`<div class="grid g3">${rated.map(id=>{const r=S.reviews[id],it=prod(id)||game(id);if(!it)return'';const avg=(r.perf+r.build+r.value+r.feat+r.ux)/5;return `<div class="rv"><div class="row"><a href="#${id[0]==='g'?'spill':'produkt'}-${id}"><b>${esc(it.name)}</b></a><span class="score">${avg.toFixed(1)}</span></div><div class="sm mute">Ytelse ${r.perf} · Bygg ${r.build} · Prisverdi ${r.value} · Funksjoner ${r.feat} · Bruk ${r.ux}</div>${r.pro?`<p class="sm">+ ${esc(r.pro)}</p>`:''}${r.con?`<p class="sm">− ${esc(r.con)}</p>`:''}<button class="sm linkb" data-act="delrev" data-id="${id}">Slett</button></div>`}).join('')}</div>`:'<p class="mute sm" style="margin:0">Du har ikke skrevet noen vurderinger ennå.</p>'}</section></div>`};

V.tester=()=>`<div class="wrap page">${crumbs([['Tester og guider']])}<h1 class="ptitle">Tester, quizer og produktfinnere</h1><p class="mute" style="max-width:70ch">Svar på noen spørsmål og få personlige anbefalinger med begrunnelse. Alle testene er laget med en gjenbrukbar quizmotor, så nye tester kan legges til uten ny kode.</p>
 <div class="quizgrid big" style="margin-top:16px">${quizzes.map(qcard).join('')}${pcbCard()}</div>
 <section class="panel" style="margin-top:20px"><div class="ph"><h2>${I.news}Guider</h2><a class="more" href="#nyheter">Alle ${I.arrow}</a></div><div class="grid g3">${articles.filter(a=>a.cat==='Guide').map(a=>acard(a)).join('')}</div></section></div>`;

let Q=null;
V.test=(id)=>{const q=quizzes.find(x=>x.id===id);if(!q)return V.ikke();if(!Q||Q.id!==id)Q={id,i:-1,ans:[]};
 return `<div class="wrap page">${crumbs([['Tester og guider','#tester'],[q.title]])}<div class="quiz panel" id="quizbox">${quizStep(q)}</div></div>`};
function quizStep(q){const n=q.q.length;
 if(Q.i<0)return `<div class="qstart"><span class="qi big">${I.quiz}</span><h1 class="ptitle">${esc(q.title)}</h1><p class="mute">${esc(q.desc)} ${n} spørsmål.</p><button class="btn" data-act="qstart">Start testen ${I.arrow}</button></div>`;
 if(Q.i<n){const [t,opts]=q.kind==='score'?[q.q[Q.i][0],q.q[Q.i][1].map(o=>[o])]:q.q[Q.i];
  return `<div class="qprog"><div class="sm mute">Spørsmål ${Q.i+1} av ${n}</div><div class="pb"><i style="width:${Q.i/n*100}%"></i></div></div><h2 class="qq">${esc(t)}</h2><div class="qopts">${opts.map((o,i)=>`<button class="qo" data-act="qans" data-i="${i}">${esc(o[0])}</button>`).join('')}</div>${Q.i>0?`<button class="linkb" data-act="qback">${I.back} Tilbake</button>`:''}`}
 if(q.kind==='score'){const right=Q.ans.filter((a,i)=>a===q.q[i][2]).length,lvl=right>=7?'Ekspert':right>=5?'Erfaren gamer':right>=3?'På god vei':'Nybegynner';
  return `<div class="qres"><span class="tag">RESULTAT</span><h1 class="ptitle">${right} av ${n} riktige</h1><p class="lead">Nivå: <b>${lvl}</b></p><div class="qrev">${q.q.map((x,i)=>`<div class="${Q.ans[i]===x[2]?'ok':'bad'}">${Q.ans[i]===x[2]?I.check:I.warn}<div><b>${esc(x[0])}</b><span class="sm">Riktig svar: ${esc(x[1][x[2]])}${Q.ans[i]!==x[2]?' · Du svarte: '+esc(x[1][Q.ans[i]]):''}</span></div></div>`).join('')}</div><div class="pdact"><button class="btn" data-act="qredo">Ta testen igjen</button><a class="btn ghost" href="#tester">Flere tester</a></div></div>`}
 const sc={},why={};Q.ans.forEach((a,i)=>{const [t,opts]=q.q[i];Object.entries(opts[a][1]).forEach(([k,v])=>{sc[k]=(sc[k]||0)+v;(why[k]||(why[k]=[])).push(opts[a][0])})});
 const keys=Object.keys(q.res).sort((a,b)=>(sc[b]||0)-(sc[a]||0)),top=keys[0],[title,desc,links]=q.res[top];const second=keys[1]&&sc[keys[1]]?q.res[keys[1]][0]:null;
 const its=links.map(id=>prod(id)||game(id)).filter(Boolean);
 return `<div class="qres"><span class="tag">DITT RESULTAT</span><h1 class="ptitle">${esc(title)}</h1><p class="lead">${esc(desc)}</p><div class="why"><b>Hvorfor?</b> Det passer best med svarene dine: ${(why[top]||[]).map(w=>'«'+esc(w)+'»').join(', ')||'samlet vurdering'}.${second?` Nest best: ${esc(second)}.`:''}</div>
  <div class="grid g4" style="margin-top:16px">${its.map(it=>it.id[0]==='g'?gcard(it):pcard(it)).join('')}</div>
  <div class="pdact" style="margin-top:16px">${its.length>1&&its[0].id[0]==='p'&&its.every(x=>x.cat===its[0].cat)?`<a class="btn navy" href="#sammenlign-${its.map(x=>x.id).join('-')}">Sammenlign anbefalingene</a>`:''}<button class="btn ghost" data-act="qredo">Ta testen igjen</button><a class="btn ghost" href="#tester">Flere tester</a></div></div>`}

const BP={budsjett:{cpu:'p24',mobo:'b650',ram:'r16',gpu:'p17',ssd:'p28',psu:'w650',case:'c1'},'1440p':{cpu:'p24',mobo:'b650',ram:'r32',gpu:'p13',ssd:'p26',psu:'w850',case:'c2'},'4k':{cpu:'p18',mobo:'x870',ram:'r32',gpu:'p11',ssd:'p25',psu:'w1000',case:'c2'}};
let B=Object.assign({},BP['1440p']);
V.pc=()=>`<div class="wrap page">${crumbs([['Tester og guider','#tester'],['PC-bygger']])}<h1 class="ptitle">PC-bygger</h1><p class="mute" style="max-width:70ch">Velg deler, så sjekker vi at de passer sammen og at strømforsyningen er stor nok. Start fra et forslag eller bygg fra bunnen.</p>
 <div class="seg" style="margin:10px 0 16px">${[['budsjett','Budsjett 1080p'],['1440p','1440p allround'],['4k','4K entusiast']].map(([k,t])=>`<button data-act="bpre" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
 <div class="pcb"><div class="panel" id="bparts"></div><aside class="panel bsum" id="bsum"></aside></div>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>${I.save}Dine lagrede bygg</h2></div><div id="bsaved"></div></section></div>`;
function bOpts(){const pr=products;return {
 cpu:['Prosessor',pr.filter(p=>p.cat==='prosessorer').map(p=>({id:p.id,name:p.name,price:p.price,sock:p.s.sock,tdp:p.s.tdp}))],
 mobo:['Hovedkort',builderExtra.mobo],ram:['Minne',builderExtra.ram],
 gpu:['Skjermkort',pr.filter(p=>p.cat==='skjermkort').map(p=>({id:p.id,name:p.name,price:p.price,tdp:p.s.tdp,perf:p.s.perf}))],
 ssd:['Lagring',pr.filter(p=>p.cat==='lagring').map(p=>({id:p.id,name:p.name,price:p.price}))],psu:['Strømforsyning',builderExtra.psu],case:['Kabinett',builderExtra.case]}}
function builder(){const O=bOpts(),pick=k=>O[k][1].find(x=>x.id===B[k]);
 $('bparts').innerHTML=Object.entries(O).map(([k,[l,list]])=>`<label class="field bpart"><span>${l}</span><select id="b-${k}" data-k="${k}">${list.map(x=>`<option value="${x.id}"${B[k]===x.id?' selected':''}>${esc(x.name)}${x.sock&&k!=='cpu'?' ('+x.sock+')':''} – ${kr(x.price)}</option>`).join('')}</select></label>`).join('');
 const cpu=pick('cpu'),mb=pick('mobo'),gpu=pick('gpu'),psu=pick('psu');const all=Object.keys(O).map(pick),tot=all.reduce((a,x)=>a+(x?.price||0),0);
 const draw=cpu.tdp+gpu.tdp+80,rec=Math.ceil(draw*1.3/50)*50;const checks=[[cpu.sock===mb.sock,`Prosessor og hovedkort: ${cpu.sock}${cpu.sock===mb.sock?' passer':' passer ikke med '+mb.sock}`],[psu.w>=rec,`Strøm: ca. ${draw} W forbruk, anbefalt ${rec} W – du har ${psu.w} W`],[!(mb.sock==='LGA1700'&&false),'Minne: DDR5 støttes']];
 const tier=gpu.perf>=65?'4K høy':gpu.perf>=45?'1440p høy':gpu.perf>=30?'1080p høy / 1440p medium':'1080p medium';
 $('bsum').innerHTML=`<h3>Sammendrag</h3><div class="btot"><span class="sm mute">Totalpris ${DEMO}</span><b>${kr(tot)}</b></div><div class="bchk">${checks.map(([ok,t])=>`<div class="${ok?'ok':'bad'}">${ok?I.check:I.warn}<span>${t}</span></div>`).join('')}</div><div class="btier"><span class="sm mute">Forventet nivå</span><b>${tier}</b></div><div class="pb"><i style="width:${gpu.perf}%"></i></div><button class="btn" style="width:100%;margin-top:14px" data-act="bsave">${I.save}Lagre bygg</button><a class="btn ghost" style="width:100%;margin-top:8px" href="#kat-gaming-pc">Se ferdigbygde PC-er</a>`;
 $('bsaved').innerHTML=S.builds.length?S.builds.map((b,i)=>`<div class="sv"><span><b>${esc(b.name)}</b> – ${kr(b.tot)}</span><button class="btn ghost sm2" data-act="bload" data-i="${i}">Åpne</button><button class="ib" style="color:var(--ink)" data-act="bdel" data-i="${i}" aria-label="Slett">×</button></div>`).join(''):'<p class="mute sm" style="margin:0">Ingen lagrede bygg ennå.</p>'}

V.community=()=>`<div class="wrap page">${crumbs([['Community']])}<h1 class="ptitle">Community</h1><p class="mute" style="max-width:70ch">Stem i avstemninger og finn inspirasjon til oppsettet ditt. Diskusjoner og opplasting av egne oppsett kommer med brukerkontoer.</p>
 <div class="grid g3" style="margin-top:16px">${polls.map(p=>`<div class="panel" id="poll-${p.id}">${pollHTML(p)}</div>`).join('')}</div>
 <p class="sm mute">${DEMO} Stemmetallene inkluderer demostemmer. Din stemme lagres i nettleseren. Ekte opptelling med spam-vern kommer med backend.</p>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>${I.users}Oppsett-inspirasjon</h2></div><div class="setups">${setups.map(setupCard).join('')}</div></section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Diskusjoner</h2></div><div class="empty">Diskusjonsforumet åpner når brukerkontoer og moderering er på plass.</div></section></div>`;

let DF='Alle';
V.tilbud=()=>`<div class="wrap page">${crumbs([['Tilbud']])}<h1 class="ptitle">Tilbud og prisfall</h1><p class="mute" style="max-width:72ch">Produkter med prisfall siste måned. I produksjon vises bare verifiserte priser fra butikkfeeder, med tidspunkt for siste oppdatering.</p>
 <div class="notice">${I.warn}<span><b>Forhåndsvisning:</b> Tilbudene og prishistorikken under er demonstrasjonsdata, ikke ekte rabatter.</span></div>
 <div class="seg" id="dseg" style="margin:14px 0">${['Alle','PC','Konsoll','Tilbehør'].map(t=>`<button data-act="dfil" data-g="${t}" aria-pressed="${DF===t}">${t}</button>`).join('')}</div>
 <div class="grid g3" id="dlist">${dealCards()}</div></div>`;
function dealCards(){const l=products.filter(p=>isDeal(p)&&(DF==='Alle'||catOf(p.cat).group===DF)).sort((a,b)=>chg(a)-chg(b));return l.length?l.map(p=>`<div class="panel dcard"><div class="row"><span class="pchg" style="font-size:15px">${chg(p)} %</span>${favBtn('p',p.id,p.name)}</div><a href="#produkt-${p.id}" class="dart">${art(CATICON[p.cat],num(p.id))}</a><div class="sm mute">${esc(p.brand)} · Butikk A</div><h3><a href="#produkt-${p.id}">${esc(p.name)}</a></h3><div class="row"><span><b class="price">${kr(p.price)}</b> <s class="mute sm">${kr(prevPrice(p))}</s></span></div>${chart(hist(p),90)}<div class="row">${cmpBtn(p)}<button class="btn navy sm2" data-act="alert" data-id="${p.id}">${I.bell}Prisvarsel</button></div></div>`).join(''):'<div class="empty" style="grid-column:1/-1">Ingen tilbud i denne kategorien nå.</div>'}

V.favoritter=()=>{const fp=S.fav.p.map(prod).filter(Boolean),fg=S.fav.g.map(game).filter(Boolean),fa=S.fav.a.map(id=>articles.find(a=>a.id===id)).filter(Boolean),al=Object.entries(S.alerts);
 return `<div class="wrap page">${crumbs([['Favoritter']])}<h1 class="ptitle">Mine favoritter</h1><p class="mute">Lagret i denne nettleseren. Med konto (kommer) synkroniseres alt mellom enhetene dine.</p>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Produkter (${fp.length})</h2>${fp.length>1?`<a class="more" href="#sammenlign-${fp.filter(p=>p.cat===fp[0].cat).slice(0,4).map(p=>p.id).join('-')}">Sammenlign ${I.arrow}</a>`:''}</div>${fp.length?`<div class="grid g4">${fp.map(pcard).join('')}</div>`:'<div class="empty">Trykk på hjertet på et produkt for å lagre det.</div>'}</section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Spill (${fg.length})</h2></div>${fg.length?`<div class="grid ggrid">${fg.map(gcard).join('')}</div>`:'<div class="empty">Ingen lagrede spill.</div>'}</section>
 <section class="row2" style="margin-top:16px"><div class="panel"><div class="ph"><h2>Prisvarsler (${al.length})</h2></div>${al.length?al.map(([id,t])=>{const p=prod(id);return p?`<div class="sv"><a href="#produkt-${id}"><b>${esc(p.name)}</b></a><span class="sm">Varsle under ${kr(t)} · nå ${kr(p.price)}${p.price<=t?' <b style="color:var(--grnk)">Under målet!</b>':''}</span><button class="ib" style="color:var(--ink)" data-act="delalert" data-id="${id}" aria-label="Slett">×</button></div>`:''}).join(''):'<p class="mute sm" style="margin:0">Ingen prisvarsler.</p>'}</div>
 <div class="panel"><div class="ph"><h2>Artikler (${fa.length})</h2></div>${fa.length?fa.map(a=>`<div class="sv"><a href="#artikkel-${a.id}"><b>${esc(a.title)}</b></a></div>`).join(''):'<p class="mute sm" style="margin:0">Ingen lagrede artikler.</p>'}</div></section>
 <section class="panel" style="margin-top:16px"><div class="ph"><h2>Følger (${S.follow.length})</h2></div>${S.follow.length?`<div class="uplist two">${upcoming.filter(u=>S.follow.includes(u.name)).map(upRow).join('')}</div>`:'<p class="mute sm" style="margin:0">Du følger ingen kommende spill.</p>'}</section></div>`};

V.om=()=>`<div class="wrap page">${crumbs([['Om Noxygamer']])}<article class="panel article"><h1 class="ptitle">Om Noxygamer</h1><p class="lead">Noxygamer samler produktsammenligning, spilldatabase, guider, tester og avstemninger på ett sted.</p><h2>Hvordan vi tjener penger</h2><p>Når du kjøper via lenker til butikker kan vi få provisjon (affiliate). Det koster deg ingenting og påvirker aldri rangeringer eller indekser. Sponsede plasseringer merkes alltid «Sponset».</p><h2>Redaksjonelle prinsipper</h2><p>Vi publiserer ikke uverifiserte nyheter, oppdiktede anmeldelser eller rabatter som ikke finnes. Alle saker skal kunne spores til kilder. Redaksjonelt innhold, brukervurderinger og kommersielle plasseringer holdes tydelig adskilt.</p><h2>Om denne versjonen</h2><p>Dette er en forhåndsvisning. Priser, prisutvikling, tilbud, indekser og stemmetall er demonstrasjonsdata frem til butikkfeeder, spill-API og backend er koblet til.</p></article></div>`;
V.personvern=()=>`<div class="wrap page">${crumbs([['Personvern']])}<article class="panel article"><h1 class="ptitle">Personvern og cookies</h1><p class="lead">Denne versjonen lagrer bare data lokalt i nettleseren din.</p><h2>Hva lagres</h2><p>Favoritter, sammenligninger, stemmer, prisvarsler, vurderinger og PC-bygg lagres i nettleserens lokale lagring. Ingenting sendes til oss, og vi bruker ingen sporing eller annonsecookies.</p><h2>Dine rettigheter</h2><p>Du kan når som helst eksportere eller slette alle lokale data.</p><div class="pdact"><button class="btn ghost" data-act="export">Kopier mine data</button><button class="btn" data-act="wipe">Slett alle mine data</button></div><h2>Når kontoer kommer</h2><p>Innlogging, nyhetsbrev og varsler på e-post vil kreve samtykke, og håndteres i tråd med GDPR, med mulighet for innsyn, eksport og sletting.</p></article></div>`;
V.ikke=()=>`<div class="wrap page"><div class="empty" style="margin-top:30px"><h2>Fant ikke siden</h2><p><a class="btn" href="#hjem">Til forsiden</a></p></div></div>`;

/* ---------- ruting ---------- */
function route(){const h=(location.hash.slice(1)||'hjem');let [base,...rest]=h.split('-');let html,sect;
 if(base==='kat')html=V.kat(rest.join('-')),sect='produkter';
 else if(base==='produkt')html=V.produkt(rest[0]);
 else if(base==='spill'&&rest.length)html=V.spillside(rest[0]),base='spill';
 else if(base==='sammenlign')html=V.sammenlign(rest);
 else if(base==='artikkel')html=V.artikkel(rest[0]);
 else if(base==='test')html=V.test(rest.join('-'));
 else if(h==='pc-bygger')html=V.pc(),base='pc';
 else html=(V[base]||V.ikke)();
 sect=SECT[base]||'';nav(sect);closeModal();$('app').innerHTML=html;closeSearch();$('drawer').classList.remove('open');
 if(base==='kat')katList(rest.join('-'));if(base==='spill'&&!rest.length)gameList();if(base==='pc')builder();if(base==='hjem')heroInit();
 document.title=(base==='hjem'?'Noxygamer – sammenlign gamingutstyr og finn spill':($('app').querySelector('h1')?.textContent||'Noxygamer')+' · Noxygamer');
 window.scrollTo(0,0);badges()}
addEventListener('hashchange',route);

/* ---------- forside-karusell ---------- */
let heroT=null;
function heroInit(){const el=$('slides');if(!el)return;clearInterval(heroT);
 el.addEventListener('scroll',()=>{const i=Math.round(el.scrollLeft/el.clientWidth);document.querySelectorAll('#dots button').forEach((b,j)=>b.toggleAttribute('aria-current',i===j))},{passive:true});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)heroT=setInterval(()=>{if(!document.body.contains(el))return clearInterval(heroT);if(el.matches(':hover'))return;const n=el.children.length,i=(Math.round(el.scrollLeft/el.clientWidth)+1)%n;el.scrollTo({left:i*el.clientWidth,behavior:'smooth'})},7000)}

/* ---------- søk ---------- */
const PAGES=[['Sammenlign produkter','#sammenlign','scale'],['PC-bygger','#pc-bygger','wrench'],['Utgivelseskalender','#kalender','cal'],['Tilbud','#tilbud','tag'],['Avstemninger','#community','chart'],['Favoritter','#favoritter','heart']];
function searchHTML(q){q=q.trim().toLowerCase();
 if(!q){return `${S.recent.length?`<h5>Nylige søk</h5><div class="chips">${S.recent.map(r=>`<button data-act="sq" data-q="${esc(r)}">${esc(r)}</button>`).join('')}<button data-act="sclear" style="border-style:dashed">Tøm</button></div>`:''}<h5>Populære søk</h5><div class="chips">${['RTX 5070 Ti','OLED','PS5','trådløs mus','Elden Ring','headset'].map(r=>`<button data-act="sq" data-q="${r}">${r}</button>`).join('')}</div><h5>Kategorier</h5><div class="chips">${CATS.map(c=>`<button data-act="go" data-h="#kat-${c.id}">${esc(c.name)}</button>`).join('')}</div>`}
 const sc=t=>{t=t.toLowerCase();return t.startsWith(q)?3:t.split(/\s+/).some(w=>w.startsWith(q))?2:t.includes(q)?1:0};
 const grp=(arr,f)=>arr.map(x=>[x,f(x)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);
 const ps=grp(products,p=>Math.max(sc(p.name),sc(p.brand)*.8,sc(catOf(p.cat).name)*.6)),gs=grp(games,g=>Math.max(sc(g.name),sc(g.dev)*.7,g.genres.some(x=>sc(x))?.6:0)),as=grp(articles,a=>Math.max(sc(a.title),sc(a.cat)*.5)),qs=grp(quizzes,x=>sc(x.title)),cs=grp(CATS,c=>sc(c.name)),pg=grp(PAGES,x=>sc(x[0]));
 const it=(h,th,t,s)=>`<a href="${h}" class="sr"><span class="th">${th}</span><span><b>${esc(t)}</b><br><span class="sm mute">${esc(s)}</span></span></a>`;
 let o='';if(cs.length)o+=`<h5>Kategorier</h5>${cs.map(c=>it('#kat-'+c.id,I[CATICON[c.id]],c.name,'Kategori')).join('')}`;
 if(ps.length)o+=`<h5>Produkter</h5>${ps.map(p=>it('#produkt-'+p.id,art(CATICON[p.cat],num(p.id)),p.name,p.brand+' · '+kr(p.price))).join('')}`;
 if(gs.length)o+=`<h5>Spill</h5>${gs.map(g=>it('#spill-'+g.id,cover(g,40,40).replace('font-size="30"','font-size="0"').replace('font-size="16"','font-size="0"'),g.name,g.year+' · '+g.genres.slice(0,2).join(', '))).join('')}`;
 if(as.length)o+=`<h5>Artikler og guider</h5>${as.map(a=>it('#artikkel-'+a.id,I.news,a.title,a.cat)).join('')}`;
 if(qs.length)o+=`<h5>Tester</h5>${qs.map(x=>it('#test-'+x.id,I.quiz,x.title,'Test')).join('')}`;
 if(pg.length)o+=`<h5>Sider</h5>${pg.map(x=>it(x[1],I[x[2]],x[0],'Verktøy')).join('')}`;
 return o||`<p class="mute" style="padding:10px">Ingen treff for «${esc(q)}».</p>`}
function openSearch(q){$('sp').classList.add('open');$('spres').innerHTML=searchHTML(q)}
function closeSearch(){$('sp').classList.remove('open')}
function addRecent(q){q=q.trim();if(!q)return;S.recent=[q,...S.recent.filter(x=>x!==q)].slice(0,6);save()}
const onQ=e=>{openSearch(e.target.value)};
$('hq').addEventListener('input',onQ);$('hq').addEventListener('focus',onQ);$('mq').addEventListener('input',onQ);
[$('hq'),$('mq')].forEach(inp=>inp.addEventListener('keydown',e=>{const links=[...$('spres').querySelectorAll('a.sr')];let i=links.findIndex(a=>a.classList.contains('hi'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();links[i]?.classList.remove('hi');i=e.key==='ArrowDown'?Math.min(links.length-1,i+1):Math.max(0,i-1);links[i]?.classList.add('hi');links[i]?.scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'){const a=links[i]||links[0];if(a){addRecent(inp.value);location.hash=a.getAttribute('href');inp.value='';inp.blur()}}
 else if(e.key==='Escape'){closeSearch();inp.blur()}}));
$('srchbtn').addEventListener('click',()=>{openSearch('');setTimeout(()=>$('mq').focus(),30)});
document.addEventListener('click',e=>{if($('sp').classList.contains('open')&&!e.target.closest('#sp,.hsearch,#srchbtn'))closeSearch();const a=e.target.closest('#spres a.sr');if(a)addRecent(($('hq').value||$('mq').value))});

/* ---------- dialog og toast ---------- */
let tT;function toast(t){const el=$('toast');el.textContent=t;el.style.display='block';clearTimeout(tT);tT=setTimeout(()=>el.style.display='none',2600)}
function modal(html){$('modalc').innerHTML=html;$('modal').classList.add('open');setTimeout(()=>$('modalc').querySelector('input,button')?.focus(),30)}
const closeModal=()=>$('modal').classList.remove('open');
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'Kopiert')}catch(e){modal(`<h3>Kopier</h3><p class="sm mute">Merk og kopier teksten:</p><textarea style="width:100%;height:120px;border-radius:10px;border:2px solid var(--line);padding:8px">${esc(t)}</textarea>`)}}

/* ---------- handlinger ---------- */
function rerender(){const y=scrollY;route();scrollTo(0,y)}
function soft(){const h=location.hash;if(h.startsWith('#kat-')){katList(h.slice(5));refreshBtns()}else if(h==='#spill'){gameList()}else rerender()}
function refreshBtns(){document.querySelectorAll('[data-act=fav]').forEach(b=>{if(b.classList.contains('fav'))b.setAttribute('aria-pressed',isFav(b.dataset.t,b.dataset.id))});document.querySelectorAll('.cmpb[data-act=cmp]').forEach(b=>{const on=inCmp(b.dataset.id);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Valgt':'Sammenlign'})}
const A={
 fav(b){const t=b.dataset.t,id=b.dataset.id,l=S.fav[t];if(l.includes(id))S.fav[t]=l.filter(x=>x!==id);else{l.push(id);toast('Lagret i favoritter')}save();if(b.classList.contains('fav')&&!location.hash.startsWith('#favoritter'))refreshBtns();else rerender()},
 favall(b){b.dataset.ids.split(',').forEach(id=>{if(!S.fav.p.includes(id))S.fav.p.push(id)});save();toast('Alle produktene er lagret');refreshBtns()},
 cmp(b){const p=prod(b.dataset.id);if(!p)return;let c=S.cmp;if(c.ids.includes(p.id))c.ids=c.ids.filter(x=>x!==p.id);else{if(c.cat&&c.cat!==p.cat&&c.ids.length){c.ids=[];toast('Ny sammenligning startet for '+catOf(p.cat).name)}c.cat=p.cat;if(c.ids.length>=4){toast('Du kan sammenligne maks 4. Den eldste ble fjernet.');c.ids.shift()}c.ids.push(p.id)}if(!c.ids.length)c.cat=c.cat;save();if(location.hash.startsWith('#sammenlign')){location.hash.length>12&&history.replaceState(null,'','#sammenlign');rerender()}else refreshBtns()},
 cmpclear(){S.cmp={cat:null,ids:[]};save();refreshBtns()},
 savecmp(){if(S.cmp.ids.length<2)return toast('Velg minst to produkter');const d=today();S.saved.unshift({cat:S.cmp.cat,ids:S.cmp.ids.slice(),date:d.getDate()+'. '+MON[d.getMonth()]});S.saved=S.saved.slice(0,20);save();toast('Sammenligningen er lagret');rerender()},
 delsaved(b){S.saved.splice(+b.dataset.i,1);save();rerender()},
 share(){let h=location.hash;if(h.startsWith('#sammenlign'))h='#sammenlign-'+S.cmp.ids.join('-');const url=location.href.split('#')[0]+h;copy(url,'Lenken er kopiert')},
 alert(b){const p=prod(b.dataset.id),cur=S.alerts[p.id];modal(`<h3>Prisvarsel for ${esc(p.name)}</h3><p class="sm mute">Nå: ${kr(p.price)} ${DEMO}. Vi viser varselet her og under bjella når prisen er under målet ditt. Varsler på e-post kommer med konto.</p><form id="alertf" data-id="${p.id}"><label class="field">Varsle meg når prisen er under (kr)<input type="number" id="alertv" min="1" step="10" value="${cur||Math.round(p.price*.9/10)*10}" required></label><div class="pdact"><button class="btn" type="submit">Lagre varsel</button>${cur?`<button class="btn ghost" type="button" data-act="delalert" data-id="${p.id}">Fjern varsel</button>`:''}</div></form>`)},
 delalert(b){delete S.alerts[b.dataset.id];save();closeModal();rerender()},
 merchant(){modal(`<h3>Butikklenker kommer</h3><p class="mute">Når affiliate-feedene fra butikkene er koblet til, sender denne knappen deg til produktet hos butikken med oppdatert pris. Prisene som vises nå er eksempler.</p><button class="btn" data-act="closemodal">Ok</button>`)},
 follow(b){const n=b.dataset.n;if(S.follow.includes(n)){S.follow=S.follow.filter(x=>x!==n);toast('Følger ikke lenger '+n)}else{S.follow.push(n);toast('Du følger nå '+n)}save();b.setAttribute('aria-pressed',S.follow.includes(n));if(location.hash==='#favoritter')rerender()},
 vote(b){S.votes[b.dataset.p]=+b.dataset.i;save();repoll(b.dataset.p)},
 unvote(b){delete S.votes[b.dataset.p];save();repoll(b.dataset.p)},
 pop(b){document.querySelectorAll('#popseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));const g=b.dataset.g;const base=['p12','p52','p35','p31','p13','p42','p56','p18','p2','p38','p48','p58'];const l=base.map(prod).filter(p=>g==='Alle'||catOf(p.cat).group===g).slice(0,8);$('poplist').innerHTML=l.map(pcard).join('')},
 slide(b){const el=$('slides');el.scrollTo({left:+b.dataset.i*el.clientWidth,behavior:'smooth'})},
 genre(b){GF.genre=b.dataset.g;GF.plat='';if(location.hash==='#spill')route()},
 kbrand(b){const f=KF[b.dataset.kat],v=b.value;f.brands=b.checked?[...f.brands,v]:f.brands.filter(x=>x!==v);katList(b.dataset.kat)},
 kreset(b){delete KF[b.dataset.kat];rerender()},
 rate(b){S.ratings[b.dataset.id]=+b.dataset.n;save();toast('Takk for vurderingen');rerender()},
 delrev(b){delete S.reviews[b.dataset.id];save();rerender()},
 qstart(){Q.i=0;Q.ans=[];qdraw()},qans(b){Q.ans[Q.i]=+b.dataset.i;Q.i++;qdraw()},qback(){Q.i=Math.max(0,Q.i-1);qdraw()},qredo(){Q.i=0;Q.ans=[];qdraw()},
 bpre(b){B=Object.assign({},BP[b.dataset.k]);document.querySelectorAll('[data-act=bpre]').forEach(x=>x.setAttribute('aria-pressed',x===b));builder()},
 bsave(){const O=bOpts(),tot=Object.keys(O).reduce((a,k)=>a+(O[k][1].find(x=>x.id===B[k])?.price||0),0);const cpu=prod(B.cpu),gpu=prod(B.gpu);S.builds.unshift({name:cpu.name+' + '+gpu.name,tot,b:Object.assign({},B)});S.builds=S.builds.slice(0,10);save();toast('Bygget er lagret');builder()},
 bload(b){B=Object.assign({},S.builds[+b.dataset.i].b);builder();scrollTo({top:0,behavior:'smooth'})},bdel(b){S.builds.splice(+b.dataset.i,1);save();builder()},
 dfil(b){DF=b.dataset.g;document.querySelectorAll('#dseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('dlist').innerHTML=dealCards()},
 sq(b){const q=b.dataset.q;const inp=getComputedStyle($('mq')).display!=='none'?$('mq'):$('hq');inp.value=q;openSearch(q);addRecent(q);inp.focus()},
 sclear(){S.recent=[];save();openSearch('')},
 go(b){location.hash=b.dataset.h},
 closemodal:closeModal,closedrawer(){$('drawer').classList.remove('open')},
 cookieok(){S.cookie=true;save();$('cookie').style.display='none'},
 export(){copy(JSON.stringify(S,null,2),'Dataene dine er kopiert')},
 wipe(){modal(`<h3>Slette alle lokale data?</h3><p class="mute">Favoritter, sammenligninger, stemmer, prisvarsler, vurderinger og bygg i denne nettleseren slettes. Det kan ikke angres.</p><div class="pdact"><button class="btn" data-act="wipeok">Slett alt</button><button class="btn ghost" data-act="closemodal">Avbryt</button></div>`)},
 wipeok(){S=JSON.parse(JSON.stringify(DEF));S.cookie=true;save();closeModal();toast('Alle lokale data er slettet');rerender()}
};
function repoll(id){const p=polls.find(x=>x.id===id);const box=document.getElementById('poll-'+id)||(polls[0].id===id&&$('homepoll'));if(box)box.innerHTML=pollHTML(p,box.id==='homepoll')}
function qdraw(){const q=quizzes.find(x=>x.id===Q.id);$('quizbox').innerHTML=quizStep(q);$('quizbox').scrollIntoView({block:'start',behavior:'smooth'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const f=A[b.dataset.act];if(!f)return;if(b.tagName==='A'&&b.dataset.act!=='genre')return;if(b.type==='checkbox')return;if(b.tagName!=='A')e.preventDefault();f(b)});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.act==='kbrand')return A.kbrand(t);
 if(t.id==='ksort'){KF[t.dataset.kat].sort=t.value;katList(t.dataset.kat)}
 if(t.id==='gplat'){GF.plat=t.value;gameList()}if(t.id==='ggenre'){GF.genre=t.value;gameList()}if(t.id==='gsort'){GF.sort=t.value;gameList()}if(t.id==='gmp'){GF.mp=t.checked;gameList()}if(t.id==='gf2p'){GF.f2p=t.checked;gameList()}
 if(t.id==='ccat'){S.cmp={cat:t.value,ids:[]};save();history.replaceState(null,'','#sammenlign');rerender()}
 if(t.id==='cdiff'){CMPSHOW.diff=t.checked;document.querySelectorAll('.ctab tr.same').forEach(r=>r.hidden=t.checked&&S.cmp.ids.length>1)}
 if(t.dataset.k&&t.id.startsWith('b-')){B[t.dataset.k]=t.value;builder()}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='kq'){KF[t.dataset.kat].q=t.value;katList(t.dataset.kat)}if(t.id==='kmax'){KF[t.dataset.kat].max=+t.value;katList(t.dataset.kat)}if(t.id==='gq'){GF.q=t.value;gameList()}
 if(t.id&&t.id.startsWith('rv-')){$('ro-'+t.id.slice(3)).textContent=t.value}});
document.addEventListener('submit',e=>{const f=e.target;e.preventDefault();
 if(f.id==='alertf'){const v=+$('alertv').value;if(v>0){S.alerts[f.dataset.id]=v;save();closeModal();toast('Prisvarsel lagret');rerender()}}
 if(f.id==='revf'){const id=$('revp').value,g=k=>+$('rv-'+k).value;S.reviews[id]={perf:g('perf'),build:g('build'),value:g('value'),feat:g('feat'),ux:g('ux'),pro:$('revpro').value.trim(),con:$('revcon').value.trim()};save();toast('Vurderingen er lagret');rerender()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeSearch();$('drawer').classList.remove('open')}});
$('burger').addEventListener('click',()=>$('drawer').classList.add('open'));
$('acct').addEventListener('click',()=>modal(`<h3>Konto</h3><p class="mute">Brukerkontoer kommer i neste fase. Da kan du synkronisere favoritter, sammenligninger, prisvarsler og vurderinger mellom enheter og få varsler på e-post.</p><p class="sm">Alt du lagrer nå ligger trygt i denne nettleseren. Du trenger ikke konto for å søke og sammenligne.</p><div class="pdact"><a class="btn" href="#favoritter" data-act="closemodal">Mine favoritter</a><a class="btn ghost" href="#personvern" data-act="closemodal">Personvern og data</a></div>`));
$('bell').addEventListener('click',()=>{const al=Object.entries(S.alerts).map(([id,t])=>[prod(id),t]).filter(x=>x[0]),fo=upcoming.filter(u=>S.follow.includes(u.name));
 modal(`<h3>Varsler</h3>${!al.length&&!fo.length?'<p class="mute">Ingen varsler ennå. Sett prisvarsel på et produkt eller følg et kommende spill.</p>':''}${al.map(([p,t])=>`<div class="sv"><a href="#produkt-${p.id}" data-act="closemodal"><b>${esc(p.name)}</b></a><span class="sm">${p.price<=t?`<b style="color:var(--grnk)">Under målet ditt (${kr(t)})</b>`:`Venter på under ${kr(t)} · nå ${kr(p.price)}`}</span></div>`).join('')}${fo.map(u=>`<div class="sv"><b>${esc(u.name)}</b><span class="sm">${days(u.date)>0?`Lanseres om ${days(u.date)} dager`:'Ute nå'} · ${fdate(u.date)}</span></div>`).join('')}<p class="sm mute">Varsler på e-post kommer med konto.</p>`)});
addEventListener('claude:export',e=>e.detail.setRows('#app',products.map(p=>({Produkt:p.name,Merke:p.brand,Kategori:catOf(p.cat).name,'Pris (demo)':kr(p.price),Indeks:idx(p).toFixed(1)}))));

if(!S.cookie)$('cookie').style.display='block';
route();
}

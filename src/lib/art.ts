/* Ikoner og illustrasjoner som SVG-strenger. Eget innhold, ingen brukerdata. */
/* ---------- ikoner ---------- */
const P=(d:string)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const I:Record<string,string>={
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
export const CATICON:Record<string,string>={'gaming-pc':'pc','gaming-laptop':'laptop','skjermkort':'gpu','prosessorer':'cpu','lagring':'ssd','skjermer':'monitor','headset':'headset','tastatur':'keyboard','mus':'mouse','kontrollere':'pad','konsoller':'console','gamingstoler':'chair','gamingbord':'desk'};

/* ---------- produktillustrasjoner (SVG) ---------- */
let uidn=0;
const esc=(t:unknown)=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'} as Record<string,string>)[m]);
const num=(id:string)=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;const n=parseInt(String(id).replace(/\D/g,''),10);return Number.isFinite(n)?n:h};
const ACC=['#e3122d','#2f6fed','#7c3aed','#f97316','#0ea5a4'];
export function art(type:string,seed:number|string=0){if(typeof seed==='string')seed=num(seed);const u='a'+(uidn++),a=ACC[seed%ACC.length],dk='#151b2e',md='#2a3350',lt='#e9ecf4';
 const grad=`<defs><linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4466"/><stop offset="1" stop-color="${dk}"/></linearGradient><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#0b1533"/></linearGradient><radialGradient id="${u}g"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>`;
 const shadow=(cx:number,w:number)=>`<ellipse cx="${cx}" cy="112" rx="${w}" ry="5" fill="#000" opacity=".12"/>`;
 const fan=(x:number,y:number,r:number)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${dk}"/><circle cx="${x}" cy="${y}" r="${r-3}" fill="none" stroke="#4b557a" stroke-width="${r*.55}" stroke-dasharray="${r*.5} ${r*.35}"/><circle cx="${x}" cy="${y}" r="${r*.28}" fill="${md}" stroke="${a}" stroke-width="2"/>`;
 const S:Record<string,string>={
 gpu:`${shadow(80,62)}<rect x="12" y="34" width="136" height="58" rx="9" fill="url(#${u}m)"/><rect x="12" y="34" width="136" height="6" rx="3" fill="#59648c"/>${fan(50,64,21)}${fan(108,64,21)}<path d="M18 88h124" stroke="${a}" stroke-width="3" opacity=".9"/><rect x="26" y="92" width="72" height="8" fill="#d4a017"/><rect x="146" y="30" width="8" height="66" rx="2" fill="#9aa3bd"/>`,
 cpu:`${shadow(80,40)}<g stroke="#b8a46a" stroke-width="3">${[46,58,70,82,94,106,118].map((p:number)=>`<path d="M${p} 20v10M${p} 96v10M34 ${p-26}h10M116 ${p-26}h10"/>`).join('')}</g><rect x="42" y="28" width="76" height="70" rx="6" fill="#20283f"/><rect x="50" y="36" width="60" height="54" rx="4" fill="#c5cad6"/><rect x="50" y="36" width="60" height="10" fill="#e4e7ee"/><text x="80" y="72" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="15" fill="${a}">CPU</text>`,
 pc:`${shadow(80,40)}<rect x="44" y="10" width="72" height="100" rx="7" fill="url(#${u}m)"/><rect x="50" y="16" width="44" height="88" rx="4" fill="#0b1020" stroke="#3a4466"/><circle cx="72" cy="40" r="15" fill="none" stroke="${a}" stroke-width="4"/><circle cx="72" cy="78" r="15" fill="none" stroke="#7c3aed" stroke-width="4"/><circle cx="72" cy="40" r="22" fill="url(#${u}g)"/><circle cx="72" cy="78" r="22" fill="url(#${u}g)"/><rect x="99" y="18" width="11" height="4" rx="2" fill="${a}"/>`,
 laptop:`${shadow(80,66)}<rect x="30" y="14" width="100" height="66" rx="5" fill="${dk}"/><rect x="35" y="19" width="90" height="56" rx="2" fill="url(#${u}s)"/><path d="M35 62l24-18 14 10 18-16 34 26v11H35z" fill="#fff" opacity=".16"/><path d="M14 84h132l-10 16H24z" fill="#3a4466"/><rect x="66" y="86" width="28" height="4" rx="2" fill="${dk}"/>`,
 monitor:`${shadow(80,40)}<rect x="12" y="10" width="136" height="80" rx="5" fill="${dk}"/><rect x="17" y="15" width="126" height="70" rx="2" fill="url(#${u}s)"/><path d="M17 70c30-30 50 6 74-18s40 10 52-6v39H17z" fill="#fff" opacity=".14"/><path d="M70 90h20l5 16H65z" fill="#59648c"/><rect x="52" y="104" width="56" height="6" rx="3" fill="#3a4466"/>`,
 headset:`${shadow(80,44)}<path d="M38 72V58a42 42 0 0 1 84 0v14" fill="none" stroke="${dk}" stroke-width="10" stroke-linecap="round"/><rect x="26" y="60" width="28" height="44" rx="12" fill="url(#${u}m)"/><rect x="106" y="60" width="28" height="44" rx="12" fill="url(#${u}m)"/><rect x="32" y="70" width="6" height="24" rx="3" fill="${a}"/><rect x="122" y="70" width="6" height="24" rx="3" fill="${a}"/><path d="M40 98c8 10 26 10 36 6" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>`,
 keyboard:`${shadow(80,70)}<rect x="8" y="38" width="144" height="56" rx="8" fill="url(#${u}m)"/>${[0,1,2,3].map((r:number)=>Array.from({length:12},(_,c:number)=>`<rect x="${15+c*11.3}" y="${45+r*11}" width="9" height="8" rx="1.5" fill="${r===0&&c<1?a:'#5a6488'}"/>`).join('')).join('')}<rect x="40" y="84" width="70" height="5" rx="2" fill="#5a6488"/><path d="M10 92h140" stroke="${a}" stroke-width="2" opacity=".8"/>`,
 mouse:`${shadow(80,30)}<path d="M80 12c-24 0-34 20-34 46 0 30 12 50 34 50s34-20 34-50c0-26-10-46-34-46z" fill="url(#${u}m)"/><path d="M80 12v36M47 48h66" stroke="#0b1020" stroke-width="2"/><rect x="76" y="22" width="8" height="16" rx="4" fill="${a}"/><path d="M58 96c10 8 34 8 44 0" stroke="${a}" stroke-width="3" fill="none" opacity=".8"/>`,
 pad:`${shadow(80,56)}<path d="M40 34h80c18 0 28 14 30 36l2 14c2 18-18 24-28 12l-12-14H48L36 96c-10 12-30 6-28-12l2-14c2-22 12-36 30-36z" fill="url(#${u}m)"/><path d="M46 56v20M36 66h20" stroke="${lt}" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="56" r="5" fill="${a}"/><circle cx="122" cy="68" r="5" fill="#2f6fed"/><circle cx="98" cy="68" r="5" fill="#f5a524"/><circle cx="110" cy="80" r="5" fill="#16a34a"/><circle cx="66" cy="80" r="8" fill="#0b1020"/><circle cx="94" cy="88" r="8" fill="#0b1020"/>`,
 console:`${shadow(80,40)}<path d="M56 8h30c8 0 12 4 12 12v88H52V16c0-6 2-8 4-8z" fill="#f5f6fa" stroke="#c9cfdd"/><path d="M76 8h10c8 0 12 4 12 12v88H76z" fill="${dk}"/><path d="M98 20c10 2 14 10 14 22v66H98z" fill="#e2e6ef"/><circle cx="64" cy="98" r="3" fill="${a}"/>`,
 chair:`${shadow(80,40)}<path d="M54 8h52c6 0 8 4 8 10l-6 52H52l-6-52c0-6 2-10 8-10z" fill="url(#${u}m)"/><path d="M66 14h28l-3 50H69z" fill="${a}" opacity=".85"/><rect x="42" y="68" width="76" height="14" rx="6" fill="${dk}"/><rect x="30" y="52" width="10" height="22" rx="4" fill="#3a4466"/><rect x="120" y="52" width="10" height="22" rx="4" fill="#3a4466"/><path d="M80 82v18M58 108l22-8 22 8" stroke="#59648c" stroke-width="5" stroke-linecap="round"/>`,
 desk:`${shadow(80,66)}<rect x="10" y="58" width="140" height="10" rx="3" fill="url(#${u}m)"/><path d="M22 68v42M138 68v42" stroke="${dk}" stroke-width="7"/><rect x="48" y="16" width="64" height="38" rx="3" fill="${dk}"/><rect x="52" y="20" width="56" height="30" rx="1" fill="url(#${u}s)"/><path d="M76 54h8v4h-8z" fill="#59648c"/><path d="M10 66h140" stroke="${a}" stroke-width="2"/>`,
 ssd:`${shadow(80,66)}<rect x="10" y="46" width="140" height="34" rx="4" fill="#1d6b45"/><rect x="40" y="50" width="34" height="26" rx="2" fill="${dk}"/><rect x="80" y="50" width="34" height="26" rx="2" fill="${dk}"/><rect x="120" y="54" width="18" height="18" rx="2" fill="#2a3350"/><g fill="#d4a017">${Array.from({length:7},(_,i:number)=>`<rect x="${13+i*3.2}" y="50" width="2" height="26"/>`).join('')}</g><circle cx="146" cy="63" r="3" fill="#0b1020"/><text x="57" y="67" text-anchor="middle" font-size="8" font-weight="700" fill="${a}" font-family="Manrope">NVMe</text>`
 };
 return `<svg viewBox="0 0 160 120" role="img" aria-hidden="true">${grad}${S[type]||S.gpu}</svg>`}

const GHUE=[['#e3122d','#3b0a1a'],['#2f6fed','#0b1533'],['#7c3aed','#1a0b33'],['#f97316','#3a1205'],['#0ea5a4','#062a2a'],['#db2777','#2a0618']];
export function cover(g:{id:string;name:string;dev:string},w=300,h=400){const [c1,c2]=GHUE[num(g.id)%GHUE.length],u='c'+(uidn++),n=num(g.id);
 const shapes=[`<circle cx="${70+n*13%160}" cy="140" r="90" fill="${c1}" opacity=".55"/>`,`<path d="M0 ${300-n*7%60} L${150+n*9%80} 170 L300 ${280-n*5%40} V400 H0z" fill="#000" opacity=".35"/>`,`<path d="M0 330 L80 260 L140 300 L210 230 L300 290 V400 H0z" fill="#000" opacity=".5"/>`];
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(g.name)}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${u})"/>${shapes.join('')}<text x="20" y="${h-62}" font-family="Manrope,sans-serif" font-weight="800" font-size="30" fill="#fff">${esc(g.name.length>18?g.name.slice(0,17)+'…':g.name)}</text><text x="20" y="${h-34}" font-family="Inter,sans-serif" font-size="16" fill="#fff" opacity=".8">${esc(g.dev)}</text></svg>`}


export {num};

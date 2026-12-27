/* Hình vẽ của game: nhân vật, biểu tượng, huy hiệu. Tất cả là SVG tự vẽ. © 2026 gaconlonton */
const EN=(()=>{try{if(window.QB&&'EN' in QB)return !!QB.EN;const l=(navigator.languages&&navigator.languages[0])||navigator.language||'vi';return !String(l).toLowerCase().startsWith('vi')}catch(e){return false}})();
const LX=(vi,en)=>EN?en:vi;
(function(root){
const INK='#3c2850';
/* ---------- Biểu tượng nét (24×24) ---------- */
const IC={
 play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
 users:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M15.5 14.2c2.7-.3 4.6 1.2 5 4.3"/>',
 trophy:'<path d="M7.5 4.5h9v4a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6.5H4.5a3 3 0 0 0 3.3 3.6M16.5 6.5h3a3 3 0 0 1-3.3 3.6"/><path d="M12 13v3.5M8.5 19.5h7M9.5 19.5c0-1.6 1-3 2.5-3s2.5 1.4 2.5 3"/>',
 bag:'<path d="M5.5 8.5h13l-1 11h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>',
 clock:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.2l2.8 1.8M9.5 3.5h5"/>',
 up:'<path d="M12 19.5V5M6.5 10.5L12 5l5.5 5.5"/>',
 flame:'<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.5 2.6-5.3 3.4-8.9 1.9 1.3 2.6 3 2.6 4.6.9-.6 1.6-1.6 1.8-2.9 2 1.7 4.2 4 4.2 7.2 0 3.2-2.4 5.6-6 5.6z"/>',
 star:'<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>',
 x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
 back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
 share:'<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M6 11.5v7.5h12v-7.5"/>',
 spring:'<path d="M6 19.5h12M7 16.5l10-2-10-2.5 10-2-10-2.5 10-2M6 4.5h12"/>',
 shield:'<path d="M12 3.5l7 2.6v5.4c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.1z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
 cut:'<circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/><path d="M8.3 15.3L18 4.5M15.7 15.3L6 4.5"/>',
 check:'<path d="M5.5 12.5l4.2 4.2 8.8-9"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
 sound:'<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
 mute:'<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
 book:'<path d="M4.5 5.5c2.8-.8 5.3-.5 7.5 1 2.2-1.5 4.7-1.8 7.5-1v13c-2.8-.8-5.3-.5-7.5 1-2.2-1.5-4.7-1.8-7.5-1z"/><path d="M12 6.5v13"/>',
 bolt:'<path d="M13 3.5L5.5 13.5H12L11 20.5l7.5-10H12z"/>',
 gem:'<path d="M7 4.5h10l3.5 4.5L12 20 3.5 9z"/><path d="M3.5 9h17M9.5 4.5L8 9l4 11 4-11-1.5-4.5"/>',
 cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
 crown:'<path d="M4.5 17.5L3.5 7.5l5 4 3.5-6 3.5 6 5-4-1 10z"/><path d="M5 20.5h14"/>',
 cloud:'<path d="M7.5 18.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17.6 9.2 4.7 4.7 0 0 1 17 18.5z"/>',
 rocket:'<path d="M12 3.5c3 2.2 4.5 5.4 4.5 9.4l-1.8 3.6H9.3L7.5 12.9c0-4 1.5-7.2 4.5-9.4z"/><circle cx="12" cy="10" r="1.7"/><path d="M9.3 16.5L7 20l3-1M14.7 16.5L17 20l-3-1"/>',
 moon:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
 planet:'<circle cx="12" cy="12" r="5.5"/><path d="M5 15.5c-2.6 1.9-3.4 3.4-2.6 4 1.3 1 6.3-1.5 11.2-5.5s7.9-8.5 6.6-9.5c-.7-.6-2.3 0-4.4 1.5"/>',
 heart:'<path d="M12 19.5s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.5-7.5 10-7.5 10z"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
 home:'<path d="M4.5 11L12 4.5l7.5 6.5M6.5 9.5v10h11v-10"/>',
 key:'<circle cx="8" cy="12" r="3.8"/><path d="M11.8 12H20M17 12v3M19.5 12v2.5"/>',
 phone:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M11 17.5h2"/>',
 door:'<path d="M6.5 20V4.5h9V20M4.5 20h15"/><circle cx="13" cy="12.5" r=".9" fill="currentColor"/><path d="M15.5 6.5l3-1V20"/>',
 medal:'<circle cx="12" cy="14.5" r="5"/><path d="M8.5 10.5L6 3.5h4l2 4.5 2-4.5h4l-2.5 7"/>',
 bag2:'<path d="M5.5 8.5h13l-1 11h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
 pen:'<path d="M15.5 4.5l4 4L9 19H5v-4z"/>',
 sparkle:'<path d="M12 3.5c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.5 4.6-.8 6.7-2.9 7.5-7.5z"/>',
 calc:'<rect x="5.5" y="3.5" width="13" height="17" rx="2.5"/><path d="M8.5 7.5h7M9 12h0M12 12h0M15 12h0M9 15.5h0M12 15.5h0M15 15.5h0" stroke-width="2.6"/>'
};
function ic(n,cls){return`<svg class="ic ${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`}

/* ---------- Nhân vật Mây Bông ---------- */
const SKINS=[
 {id:'trang',n:LX('Mây Trắng','White Puffy'),b:'#ffffff',s:'#dfe9ff',c:'#ff3b5c',p:0},
 {id:'hong',n:LX('Mây Hồng','Pink Puffy'),b:'#ffd1e6',s:'#f7a9cb',c:'#7b5cff',p:0},
 {id:'vang',n:LX('Mây Nắng','Sunny Puffy'),b:'#ffe680',s:'#ffcd3c',c:'#1e90ff',p:0},
 {id:'xanhla',n:LX('Mây Bạc Hà','Mint Puffy'),b:'#bff3dc',s:'#83e0b8',c:'#ff8c1a',p:0},
 {id:'troi',n:LX('Mây Trời','Sky Puffy'),b:'#bfe3ff',s:'#86c6ff',c:'#ffd60a',p:120},
 {id:'tim',n:LX('Mây Oải Hương','Lavender Puffy'),b:'#dccbff',s:'#b89cff',c:'#2ecc71',p:150},
 {id:'dao',n:LX('Mây Đào','Peach Puffy'),b:'#ffd2b8',s:'#ffab80',c:'#00b8a9',p:150},
 {id:'giong',n:LX('Mây Giông','Storm Puffy'),b:'#b8c0d6',s:'#8e98b5',c:'#ffd60a',p:200},
 {id:'cauvong',n:LX('Mây Cầu Vồng','Rainbow Puffy'),b:'url(#rb)',s:'#c9b6ff',c:'#ff3b5c',p:350},
 {id:'dem',n:LX('Mây Đêm Sao','Starry Night Puffy'),b:'#2a2f7a',s:'#1c1f5c',c:'#ffd60a',p:450,dark:1},
 {id:'vangkim',n:LX('Mây Vàng Kim','Golden Puffy'),b:'url(#gold)',s:'#e0a500',c:'#7b2cff',p:500}];
const HATS=[{id:'',n:LX('Không đội','No hat'),p:0},{id:'no',n:LX('Nơ xinh','Cute bow'),p:60},{id:'hoa',n:LX('Hoa cúc','Daisy'),p:70},{id:'mu',n:LX('Mũ lưỡi trai','Cap'),p:90},{id:'tiec',n:LX('Mũ tiệc','Party hat'),p:120},{id:'saobang',n:LX('Kẹp ngôi sao','Star clip'),p:150},{id:'vuongmien',n:LX('Vương miện','Crown'),p:400}];
const TRAILS=[{id:'',n:LX('Không có','None'),p:0},{id:'lapanh',n:LX('Lấp lánh','Sparkles'),p:80},{id:'bongbong',n:LX('Bong bóng','Bubbles'),p:100},{id:'sao',n:LX('Ngôi sao','Stars'),p:120},{id:'tim',n:LX('Trái tim','Hearts'),p:120},{id:'cauvong',n:LX('Cầu vồng','Rainbow'),p:250}];
const skinOf=id=>SKINS.find(s=>s.id===id)||SKINS[0];
function hatSVG(h){
 if(h==='no')return`<g transform="translate(150 34) rotate(18)"><path d="M0 0l-26-14v28zM0 0l26-14v28z" fill="#ff5fa2" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle r="8" fill="#ff86c0" stroke="${INK}" stroke-width="4"/></g>`;
 if(h==='hoa')return`<g transform="translate(146 30)">${[0,72,144,216,288].map(a=>`<ellipse rx="9" ry="15" transform="rotate(${a}) translate(0 -13)" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`).join('')}<circle r="9" fill="#ffd60a" stroke="${INK}" stroke-width="3.5"/></g>`;
 if(h==='mu')return`<g><path d="M58 52c4-30 80-30 84 0z" fill="#3a86ff" stroke="${INK}" stroke-width="5"/><path d="M136 50c18 0 30 4 32 10-10 3-24 2-34-2z" fill="#3a86ff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="22" r="6" fill="#ffd60a" stroke="${INK}" stroke-width="4"/></g>`;
 if(h==='tiec')return`<g><path d="M80 46L104 -2 126 44z" fill="#ffd60a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M89 28l28 3M84 39l38 2" stroke="#ff3b5c" stroke-width="6"/><circle cx="104" cy="-4" r="8" fill="#ff5fa2" stroke="${INK}" stroke-width="4"/></g>`;
 if(h==='saobang')return`<path d="M150 14l7 14 15 2-11 10 3 15-14-7-13 7 3-15-11-10 15-2z" fill="#ffd60a" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
 if(h==='vuongmien')return`<g><path d="M66 48l-6-36 22 18 18-28 18 28 22-18-6 36z" fill="#ffd60a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="34" r="6" fill="#ff3b5c"/><circle cx="76" cy="38" r="4.5" fill="#3a86ff"/><circle cx="124" cy="38" r="4.5" fill="#2ecc71"/></g>`;
 return'';
}
function mascot(skinId,hat,o){o=o||{};const k=skinOf(skinId);const B=[[100,112,62],[52,104,34],[148,104,34],[66,72,36],[134,72,36],[100,58,42],[62,138,30],[138,138,30],[100,150,36]];
 const ring=B.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+5}"/>`).join(''),fill=B.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
 const eyeY=o.happy?102:100,blink=o.blink?'<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .1;1 1" keyTimes="0;.93;.96;1" dur="4.5s" repeatCount="indefinite" additive="sum"/>':'';
 const face=k.dark?'#fff':INK;
 return`<svg viewBox="-6 -14 212 212" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3c7"/><stop offset=".35" stop-color="#ffe680"/><stop offset=".65" stop-color="#b6f0c8"/><stop offset="1" stop-color="#b8d4ff"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#ffc93c"/></linearGradient></defs>
 <g fill="${INK}">${ring}</g><g fill="${k.b}">${fill}</g>
 <ellipse cx="100" cy="150" rx="46" ry="12" fill="${k.s}" opacity=".55"/>
 ${k.dark?'<g fill="#fff"><circle cx="60" cy="130" r="2"/><circle cx="140" cy="124" r="2.4"/><circle cx="120" cy="150" r="1.6"/><circle cx="80" cy="66" r="1.8"/></g>':''}
 <path d="M58 142c26 10 58 10 84 0l3 14c-30 11-60 11-90 0z" fill="${k.c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M118 150l26 22 10-12-20-16z" fill="${k.c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
 <g transform="translate(0 0)"><g>${blink}<ellipse cx="78" cy="${eyeY}" rx="7.5" ry="10" fill="${face}"/><ellipse cx="122" cy="${eyeY}" rx="7.5" ry="10" fill="${face}"/></g>
 <circle cx="80.5" cy="${eyeY-3.5}" r="2.8" fill="${k.dark?INK:'#fff'}"/><circle cx="124.5" cy="${eyeY-3.5}" r="2.8" fill="${k.dark?INK:'#fff'}"/></g>
 <ellipse cx="62" cy="118" rx="9" ry="6" fill="#ff8fb0" opacity=".8"/><ellipse cx="138" cy="118" rx="9" ry="6" fill="#ff8fb0" opacity=".8"/>
 ${o.sad?`<path d="M90 128q10-8 20 0" fill="none" stroke="${face}" stroke-width="5" stroke-linecap="round"/>`:`<path d="M88 118q12 14 24 0z" fill="#d8465f" stroke="${face}" stroke-width="4.5" stroke-linejoin="round"/>`}
 <rect x="44" y="60" width="112" height="11" rx="5.5" fill="#8c5a32" stroke="${INK}" stroke-width="4"/>
 <circle cx="78" cy="64" r="17" fill="#ffc83c" stroke="${INK}" stroke-width="4.5"/><circle cx="78" cy="64" r="11" fill="#96dcff"/><circle cx="74" cy="60" r="3.5" fill="#fff"/>
 <circle cx="122" cy="64" r="17" fill="#ffc83c" stroke="${INK}" stroke-width="4.5"/><circle cx="122" cy="64" r="11" fill="#96dcff"/><circle cx="118" cy="60" r="3.5" fill="#fff"/>
 ${hatSVG(hat)}</svg>`}
const imgCache={};
function mascotImg(skin,hat,mood){const key=skin+'|'+hat+'|'+(mood||'');if(!imgCache[key]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mascot(skin,hat,{sad:mood==='sad',happy:mood==='happy'}));imgCache[key]=im}return imgCache[key]}

/* ---------- Huy hiệu ---------- */
const MEDAL={blue:['#5aa9ff','#2f6bff'],pink:['#ff86c0','#e8367f'],green:['#4ee39a','#16a865'],orange:['#ffc061','#ff7b2c'],purple:['#b79bff','#7c3aed'],gold:['#ffe27a','#f5a300'],teal:['#5ee0d6','#0f9e94']};
function medal(icon,color,on){const c=MEDAL[color]||MEDAL.blue;const id='m'+Math.random().toString(36).slice(2,7);
 return`<svg class="medal${on?'':' off'}" viewBox="0 0 64 72"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${on?c[0]:'#cfd5e3'}"/><stop offset="1" stop-color="${on?c[1]:'#9aa3b8'}"/></linearGradient></defs>
 <path d="M20 46l-6 22 10-5 6 8 4-20zM44 46l6 22-10-5-6 8-4-20z" fill="${on?'#ff5f7e':'#b3bacb'}"/>
 <circle cx="32" cy="32" r="26" fill="url(#${id})" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="19" fill="none" stroke="#ffffff66" stroke-width="2"/>
 <g transform="translate(18 18) scale(1.17)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IC[icon]||''}</g></svg>`}

root.ART={ic,IC,mascot,mascotImg,SKINS,HATS,TRAILS,skinOf,medal};
})(window);

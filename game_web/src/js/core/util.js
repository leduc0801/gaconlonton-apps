/* ============ TIỆN ÍCH ============ */
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,S.lang==='en'?',':'.');
/* Số thập phân: tiếng Việt 3,5 – tiếng Anh 3.5 (làm tròn tối đa dp chữ số, bỏ số 0 thừa) */
const rd=(x,dp=6)=>Math.round(x*10**dp)/10**dp;
function fmtD(x,dp=4){x=rd(x,dp);const neg=x<0;x=Math.abs(x);let [i,f]=x.toFixed(dp).split('.');f=(f||'').replace(/0+$/,'');i=fmt(Number(i));return (neg?'−':'')+i+(f?(S.lang==='en'?'.':',')+f:'')}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const red=(n,d)=>{const g=gcd(n,d)||1;return[n/g,d/g]};
const fr=(n,d)=>d===1?`${n}`:`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* Trắc nghiệm với đáp án là số (kể cả số thập phân); u = đơn vị hiển thị kèm */
function mcD(text,visual,c,ds,explain,u){const k=x=>rd(x,6);const seen=new Set([k(c)]),out=[];for(const d of ds){if(d===undefined||!isFinite(d)||d<0)continue;if(!seen.has(k(d))){seen.add(k(d));out.push(d)}if(out.length>=3)break}let x=1;while(out.length<3){const d=c+x*(c>=10?1:0.1)*(x%2?1:-1);if(d>=0&&!seen.has(k(d))){seen.add(k(d));out.push(d)}x++}const f=v=>fmtD(v)+(u?' '+u:'');return mc(text,visual,f(c),out.map(f),explain)}
function mc(text,visual,correct,distractors,explain){const set=[correct];for(const d of distractors){if(d!==undefined&&!set.includes(d))set.push(d);if(set.length>=4)break}const opts=shuffle(set);return{type:'mc',text,visual:visual||'',opts,ai:opts.indexOf(correct),explain:explain||''}}
function mcF(text,visual,c,ds,explain){/* phân số: c=[n,d], ds=[[n,d],...]; loại trùng theo giá trị */const k=p=>{const r=red(p[0],p[1]);return r[0]+'/'+r[1]};const seen=new Set([k(c)]);const out=[];for(const p of ds){if(!p||p[1]<=0||p[0]<0)continue;const kk=k(p);if(!seen.has(kk)){seen.add(kk);out.push(fr(p[0],p[1]))}if(out.length>=3)break}let x=1;while(out.length<3){const p=[c[0]+x,c[1]];const kk=k(p);if(!seen.has(kk)){seen.add(kk);out.push(fr(p[0],p[1]))}x++}return mc(text,visual,fr(c[0],c[1]),out,explain)}
/* Câu hỏi đáp số: từ v1.0.2 luôn hiện dạng trắc nghiệm 4 lựa chọn (bé chỉ cần chạm chọn, không phải gõ số).
   Phương án nhiễu được sinh gần đáp án thật: lệch ±1/±2, nhầm hàng chục/trăm, đảo chữ số, nhầm ×10/÷10 (đổi đơn vị). */
function numDistractors(a){const isInt=Number.isInteger(a),A=Math.abs(a);const ok=v=>isFinite(v)&&v!==a&&(a<0||v>=0)&&(!isInt||Number.isInteger(v));
 /* bước lệch theo số 0 tận cùng: 4.000 đồng -> lệch 1.000; 60 mm -> lệch 10 (tránh phương án vô lý như 4.001 đồng) */
 let st=1;if(isInt&&A>0)while(A%(st*10)===0&&st*10<A)st*=10;
 const near=shuffle(isInt?[a+st,a-st,a+2*st,a-2*st]:[rd(a+0.1),rd(a-0.1),rd(a+1),rd(a-1)]).filter(ok);
 let place=[];if(isInt){if(A>=20*st)place.push(a+10*st,a-10*st);if(A>=200*st)place.push(a+100*st,a-100*st);if(st===1&&A>=10)place=place.concat(swapVariants(A,2).map(v=>a<0?-v:v));if(A>=10&&a%10===0)place.push(a/10,a*10);else if(A>=3*st)place.push(a+R(3,5)*st*(Math.random()<.5?1:-1))}else place.push(rd(a*10),rd(a/10));
 place=shuffle(place.filter(ok));
 /* 1 phương án sát (±1/±2) + 2 phương án "nhầm hàng/đổi đơn vị"; nếu thiếu thì lấy thêm từ nhóm còn lại */
 const out=[];const add=v=>{if(v!==undefined&&ok(v)&&!out.includes(v))out.push(v)};add(near[0]);for(const v of place){if(out.length>=3)break;add(v)}for(const v of near){if(out.length>=3)break;add(v)}
 let x=3;while(out.length<3&&x<60){add(a+x);add(a-x);x++}return out.slice(0,3)}
function numToMC(q){if(!q||q.type!=='num')return q;const m=mcD(q.text,q.visual,q.ans,numDistractors(q.ans),q.explain,q.unit);m.ans=q.ans;m.unit=q.unit;if(q.topic!==undefined)m.topic=q.topic;if(q.grade!==undefined)m.grade=q.grade;if(q.lang!==undefined)m.lang=q.lang;return m}
function num(text,visual,ans,explain,unit){return numToMC({type:'num',text,visual:visual||'',ans,explain:explain||'',unit:unit||''})}
const DG=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function read3(n,full){const h=Math.floor(n/100),t=Math.floor(n/10)%10,u=n%10,s=[];if(full||h>0)s.push(DG[h]+' trăm');if(t===0){if(u>0){if(full||h>0)s.push('linh');s.push(DG[u])}}else if(t===1){s.push('mười');if(u===5)s.push('lăm');else if(u>0)s.push(DG[u])}else{s.push(DG[t]+' mươi');if(u===1)s.push('mốt');else if(u===5)s.push('lăm');else if(u===4)s.push('tư');else if(u>0)s.push(DG[u])}return s.join(' ')}
function readVN(n){if(n===0)return'không';const g=[];while(n>0){g.push(n%1000);n=Math.floor(n/1000)}const U=['','nghìn','triệu'],p=[];for(let k=g.length-1;k>=0;k--){if(g[k]===0)continue;p.push(read3(g[k],k!==g.length-1)+(U[k]?' '+U[k]:''))}return p.join(' ')}
function roman(n){const m=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let s='';for(const[v,r]of m)while(n>=v){s+=r;n-=v}return s}
function swapVariants(n,cnt=3){const s=String(n),out=new Set();let g=0;while(out.size<cnt&&g++<60){const a=s.split('');const i=R(0,a.length-2);if(a[i]===a[i+1])continue;[a[i],a[i+1]]=[a[i+1],a[i]];if(a[0]==='0')continue;const v=Number(a.join(''));if(v!==n)out.add(v)}while(out.size<cnt)out.add(n+R(1,9)*Math.pow(10,R(0,s.length-2)));return[...out]}
function colOp(a,b,op){const w=Math.max(String(a).length,String(b).length)+2;const pad=x=>String(x).padStart(w,' ');return`<div class="vert">${pad(a)}\n${op}${pad(b).slice(1)}<div class="ln">${' '.repeat(w-1)}?</div></div>`}
const H_VI=['đơn vị','chục','trăm','nghìn','chục nghìn','trăm nghìn','triệu'],H_EN=['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions'];
const Hn=i=>(S.lang==='en'?H_EN:H_VI)[i];
const EW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],ET=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function readEN2(n){if(n<20)return EW[n];return ET[Math.floor(n/10)]+(n%10?'-'+EW[n%10]:'')}
function readEN3(n){const h=Math.floor(n/100),r=n%100;return (h?EW[h]+' hundred'+(r?' and ':''):'')+(r||!h?readEN2(r):'')}
function readEN(n){if(n===0)return'zero';const g=[];while(n>0){g.push(n%1000);n=Math.floor(n/1000)}const U=['','thousand','million'],p=[];for(let k=g.length-1;k>=0;k--){if(g[k]===0)continue;p.push(readEN3(g[k])+(U[k]?' '+U[k]:''))}return p.join(' ')}
const readN=n=>S.lang==='en'?readEN(n):readVN(n);

function angleSVG(d){const cx=110,cy=120,L=92,a=d*Math.PI/180,x2=cx+L*Math.cos(a),y2=cy-L*Math.sin(a),r=28,ax=cx+r*Math.cos(a),ay=cy-r*Math.sin(a);const arc=d===90?`<path d="M${cx+18},${cy} L${cx+18},${cy-18} L${cx},${cy-18}" fill="none" stroke="#fb5607" stroke-width="3"/>`:`<path d="M${cx+r},${cy} A${r},${r} 0 0 0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="none" stroke="#fb5607" stroke-width="3"/>`;return`<svg viewBox="0 0 220 140" width="260"><line x1="${cx}" y1="${cy}" x2="${cx+L}" y2="${cy}" stroke="#10243e" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#10243e" stroke-width="4" stroke-linecap="round"/>${arc}<circle cx="${cx}" cy="${cy}" r="5" fill="#ff006e"/><text x="${cx-6}" y="${cy+18}" font-size="15" font-weight="700">O</text></svg>`}
function shapeSVG(t){const P={hbh:'<polygon points="30,115 160,115 200,35 70,35"/>',thoi:'<polygon points="115,10 170,72 115,134 60,72"/>',cn:'<rect x="30" y="35" width="170" height="80"/>',vuong:'<rect x="65" y="20" width="100" height="100"/>'};return`<svg viewBox="0 0 230 145" width="250"><g fill="#cfe8ff" stroke="#1d4ed8" stroke-width="4" stroke-linejoin="round">${P[t]}</g></svg>`}
function linesSVG(t){let s='<svg viewBox="0 0 220 140" width="250"><g stroke="#10243e" stroke-width="4" stroke-linecap="round">';if(t==='ss')s+='<line x1="20" y1="45" x2="200" y2="25"/><line x1="20" y1="115" x2="200" y2="95"/>';else if(t==='vg')s+='<line x1="20" y1="80" x2="200" y2="80"/><line x1="110" y1="10" x2="110" y2="135"/></g><path d="M110,64 L126,64 L126,80" fill="none" stroke="#fb5607" stroke-width="3"/><g>';else s+='<line x1="20" y1="120" x2="200" y2="30"/><line x1="40" y1="30" x2="190" y2="125"/>';return s+'</g></svg>'}
function fracBar(a,b){const w=Math.min(56,320/b);let s=`<svg viewBox="0 0 ${w*b+8} 60" width="${Math.min(360,w*b+8)}">`;for(let i=0;i<b;i++)s+=`<rect x="${4+i*w}" y="6" width="${w}" height="48" fill="${i<a?'#ffb703':'#fff'}" stroke="#10243e" stroke-width="2.5"/>`;return s+'</svg>'}
function fracPie(a,b){let s='<svg viewBox="0 0 140 140" width="150">';for(let i=0;i<b;i++){const a1=i/b*2*Math.PI-Math.PI/2,a2=(i+1)/b*2*Math.PI-Math.PI/2;const x1=70+60*Math.cos(a1),y1=70+60*Math.sin(a1),x2=70+60*Math.cos(a2),y2=70+60*Math.sin(a2);s+=`<path d="M70,70 L${x1.toFixed(1)},${y1.toFixed(1)} A60,60 0 ${1/b>.5?1:0} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i<a?'#4cc9f0':'#fff'}" stroke="#10243e" stroke-width="2.5"/>`}return s+'</svg>'}


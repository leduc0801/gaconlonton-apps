/* Bé Nhảy Mây – trả lời đúng để nhảy lên mây. © 2026 gaconlonton */
'use strict';
const $=s=>document.querySelector(s);
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const native=(h,v)=>{try{window.webkit.messageHandlers[h].postMessage(v)}catch(e){}};
const haptic=k=>native('haptic',k);

/* ================== DỮ LIỆU ================== */
const STEP_M=10;
const AVAS=[['🐰',0],['🐱',0],['🐻',0],['🐸',0],['🐼',120],['🦊',120],['🐷',150],['🐧',150],['🐨',150],['🐮',150],['🐵',180],['🐯',200],['🦁',200],['🦉',250],['🐝',250],['🐙',300],['🐳',350],['🦄',400],['🦖',450],['🐲',500]];
const HATS=[['',0,'Không đội'],['🎀',60,'Nơ xinh'],['🌼',70,'Hoa cúc'],['🧢',80,'Mũ lưỡi trai'],['👒',100,'Mũ rộng vành'],['🎩',150,'Mũ ảo thuật'],['🎓',200,'Mũ tốt nghiệp'],['👑',400,'Vương miện']];
const TRAILS=[['',0,'Không có'],['✨',80,'Lấp lánh'],['🫧',100,'Bong bóng'],['⭐',120,'Ngôi sao'],['💖',120,'Trái tim'],['🍬',150,'Kẹo ngọt'],['🎵',150,'Nốt nhạc'],['🔥',200,'Lửa'],['🌈',250,'Cầu vồng']];
const ITEMS={
 spring:{e:'🦘',n:'Lò xo',d:'5 câu đúng tiếp theo nhảy thêm 1 đám mây',p:30},
 clock:{e:'⏰',n:'Thêm giờ',d:'Cộng thêm 15 giây cho lượt chơi',p:25},
 shield:{e:'🛡️',n:'Khiên',d:'Trả lời sai 1 lần vẫn giữ chuỗi đúng',p:30},
 half:{e:'✂️',n:'Bớt 2 đáp án',d:'Bỏ đi 2 đáp án sai của câu đang làm',p:20}};
const NAMES=['Thỏ Bông','Mèo Mướp','Gấu Mật','Cáo Nhỏ','Sóc Nâu','Cún Con','Chim Sẻ','Ếch Xanh','Hổ Con','Rồng Nhí','Cánh Cụt','Gấu Trúc','Cá Heo','Kỳ Lân','Ong Vàng','Khủng Long','Sao Băng','Mây Hồng','Tia Chớp','Cầu Vồng','Hạt Đậu','Bánh Bao','Kẹo Dẻo','Bắp Rang'];
const ZONES=[
 {m:0,n:'Vườn Hoa',e:'🌷',top:[143,211,255],bot:[214,246,255],deco:['🌷','🌼','🦋','🐝']},
 {m:100,n:'Ngọn Cây',e:'🌳',top:[110,198,255],bot:[190,236,255],deco:['🐦','🍃','🪁']},
 {m:250,n:'Biển Mây',e:'☁️',top:[90,170,245],bot:[170,222,255],deco:['🕊️','☁️']},
 {m:450,n:'Cầu Vồng',e:'🌈',top:[122,150,255],bot:[255,205,236],deco:['🌈','✨','🦋']},
 {m:700,n:'Khinh Khí Cầu',e:'🎈',top:[255,150,200],bot:[255,215,160],deco:['🎈','🪂','🎈']},
 {m:1000,n:'Hoàng Hôn',e:'🌅',top:[123,92,255],bot:[255,160,110],deco:['🦅','🎐']},
 {m:1400,n:'Bầu Trời Sao',e:'🌟',top:[30,42,120],bot:[90,62,168],deco:['⭐','🌟','✨']},
 {m:1900,n:'Vũ Trụ',e:'🪐',top:[11,16,51],bot:[42,27,94],deco:['🪐','🛰️','☄️']},
 {m:2500,n:'Mặt Trăng',e:'🌙',top:[5,6,26],bot:[27,20,70],deco:['🌙','🚀','👾']},
 {m:3500,n:'Dải Ngân Hà',e:'🌌',top:[18,0,31],bot:[59,10,90],deco:['💫','🛸','🌌']}];
const zoneAt=m=>{let z=ZONES[0];for(const x of ZONES)if(m>=x.m)z=x;return z};
const LEVELS=['Hạt mầm 🌱','Chim non 🐣','Thỏ nhảy 🐰','Nhà leo mây ☁️','Phi công nhí ✈️','Nhà thám hiểm 🧭','Phi hành gia 🚀','Ngôi sao sáng 🌟','Huyền thoại bầu trời 👑'];
function levelOf(xp){let lv=1,need=30,acc=0;while(xp>=acc+need){acc+=need;lv++;need=Math.round(need*1.35)}return{lv,cur:xp-acc,need,title:LEVELS[Math.min(LEVELS.length-1,Math.floor((lv-1)/3))]}}

const BADGES=[
 ['first','🐣','Cú nhảy đầu tiên','Trả lời đúng câu đầu tiên',10],
 ['s5','🔥','Nóng tay','5 câu đúng liên tiếp',20],
 ['s10','☄️','Sao chổi','10 câu đúng liên tiếp',40],
 ['s20','🚀','Tên lửa','20 câu đúng liên tiếp',80],
 ['h100','☁️','Chạm mây','Lên 100 m trong một lượt',20],
 ['h300','🌈','Cưỡi cầu vồng','Lên 300 m trong một lượt',30],
 ['h600','🎈','Khinh khí cầu','Lên 600 m trong một lượt',50],
 ['h1000','🌠','Chạm tới sao','Lên 1000 m trong một lượt',80],
 ['h1600','🪐','Phi hành gia','Lên 1600 m trong một lượt',120],
 ['h2500','🌙','Lên Mặt Trăng','Lên 2500 m trong một lượt',200],
 ['t100','📘','Chăm chỉ','Tổng cộng 100 câu đúng',30],
 ['t500','📚','Mọt sách nhí','Tổng cộng 500 câu đúng',80],
 ['t2000','🧠','Thần đồng toán','Tổng cộng 2000 câu đúng',200],
 ['fast','⚡','Tia chớp','5 câu đúng thật nhanh trong một lượt',30],
 ['perfect','💎','Không tì vết','Đúng hết, ít nhất 12 câu trong một lượt',60],
 ['friend','🤝','Bạn đồng hành','Chơi phòng cùng bạn lần đầu',30],
 ['host','📣','Trưởng nhóm','Tạo phòng và chơi cùng bạn',30],
 ['roomwin','🏆','Vua leo mây','Về nhất trong phòng từ 3 người',100],
 ['duo','⚔️','Song đấu','Chơi xong một trận 2 bạn 1 máy',40],
 ['d3','📅','Ba ngày liền','Chơi 3 ngày liên tiếp',40],
 ['d7','🗓️','Cả tuần chăm','Chơi 7 ngày liên tiếp',100],
 ['shop','🛍️','Sành điệu','Mua món đầu tiên ở cửa hàng',20],
 ['col5','🎒','Nhà sưu tầm','Có 5 nhân vật',50],
 ['grades','🎓','Leo đủ 5 lớp','Chơi một lượt ở mỗi lớp từ 1 đến 5',60],
 ['rich','💰','Hũ sao đầy','Nhặt được tổng cộng 1000 sao',60],
 ['mis','✅','Xong nhiệm vụ','Hoàn thành cả 3 nhiệm vụ trong ngày',40]];
const MISSIONS=[
 ['c20','Trả lời đúng 20 câu',20],['c40','Trả lời đúng 40 câu',40],['h300','Lên 300 m trong một lượt',1],
 ['s7','Đạt chuỗi 7 câu đúng',1],['r3','Chơi 3 lượt',3],['fr','Chơi cùng bạn 1 lần',1],['st50','Nhặt 50 sao',50],['fast5','Trả lời nhanh ⚡ 5 câu',5]];

/* ================== LƯU TRỮ ================== */
const KEY='nhaymay-v1';
function defState(){return{v:1,id:Math.random().toString(36).slice(2,10),name:null,tag:rnd(10,99),ava:'🐰',hat:'',trail:'',grade:null,hk:0,dur:120,sound:true,
 stars:50,owned:{ava:['🐰','🐱','🐻','🐸'],hat:[''],trail:['']},items:{spring:1,clock:1,shield:1,half:1},
 st:{correct:0,ans:0,rounds:0,best:0,bestStreak:0,rooms:0,hosted:0,roomWins:0,duoWins:0,grades:{},lastDay:'',dayStreak:0,buys:0,earned:0},
 badges:{},mis:{day:'',list:[]},seen:{}}}
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1){const d=defState();return Object.assign(d,s,{owned:Object.assign(d.owned,s.owned),items:Object.assign(d.items,s.items),st:Object.assign(d.st,s.st)})}}catch(e){}return defState()}
function save(){try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);native('store',j)}catch(e){}}

/* ================== ÂM THANH ================== */
let AC=null;
function tone(fs,dur=.1,type='triangle',vol=.16){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();let t=AC.currentTime;fs.forEach(f=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur);t+=dur*.85})}catch(e){}}
const sJump=n=>tone(n>1?[523,659,784,1046].slice(0,Math.min(4,n+1)):[523,784],.09);
const sBad=()=>tone([330,247],.16,'sine');
const sStar=()=>tone([1318,1760],.07,'sine',.12);
const sWin=()=>tone([523,659,784,1046,1318],.13);
const sBeep=h=>tone([h?988:660],.12,'square',.08);
function speak(t){try{speechSynthesis.cancel();const x=t.replace(/<[^>]+>/g,' ').replace(/☐/g,' ô trống ').replace(/\?/g,' mấy ').replace(/\+/g,' cộng ').replace(/−/g,' trừ ').replace(/=/g,' bằng ').replace(/×/g,' nhân ').replace(/ : /g,' chia ');const u=new SpeechSynthesisUtterance(x);u.lang='vi-VN';u.rate=.85;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('vi'));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}

/* ================== THÔNG BÁO NHỎ ================== */
const toastQ=[];let toastBusy=false;
function toast(e,html){toastQ.push([e,html]);if(!toastBusy)nextToast()}
function nextToast(){const t=$('#toast');const x=toastQ.shift();if(!x){toastBusy=false;return}toastBusy=true;t.innerHTML=`<span class="e">${x[0]}</span><span>${x[1]}</span>`;t.classList.add('on');setTimeout(()=>{t.classList.remove('on');setTimeout(nextToast,380)},2100)}
function confetti(n=36){const e=['⭐','✨','🎉','🌈','💖','☁️','🎈'];for(let i=0;i<n;i++){const d=document.createElement('div');d.className='conf';d.textContent=pickOne(e);d.style.left=rnd(0,96)+'vw';d.style.animationDuration=(rnd(18,36)/10)+'s';d.style.animationDelay=(rnd(0,8)/10)+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4800)}}
function sheet(html,onclose){const m=document.createElement('div');m.className='mask';m.innerHTML=`<div class="sheet">${html}</div>`;m.addEventListener('click',e=>{if(e.target===m){m.remove();onclose&&onclose()}});document.body.appendChild(m);return m}
function ask(icon,msg,yes,no){return new Promise(res=>{const m=sheet(`<div style="text-align:center;font-size:54px">${icon}</div><p style="text-align:center;font-size:19px">${msg}</p><div class="row"><button class="btn w sp" data-a="0">${no}</button><button class="btn sp" data-a="1">${yes}</button></div>`,()=>res(false));m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{m.remove();res(b.dataset.a==='1')})})}

/* ================== HUY HIỆU & NHIỆM VỤ ================== */
function award(id){if(S.badges[id])return false;const b=BADGES.find(x=>x[0]===id);if(!b)return false;S.badges[id]=today();S.stars+=b[4];toast(b[1],`<b>Huy hiệu mới: ${b[2]}</b><br><small>+${b[4]} ⭐</small>`);sWin();haptic('success');return true}
function ensureMissions(){const d=today();if(S.mis.day===d&&S.mis.list.length)return;let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const pool=MISSIONS.slice();const list=[];while(list.length<3){h=(h*1103515245+12345)>>>0;const i=h%pool.length;const m=pool.splice(i,1)[0];list.push({id:m[0],t:m[1],goal:m[2],p:0,done:false})}S.mis={day:d,list};save()}
function misAdd(id,v,isMax){ensureMissions();let fin=false;for(const m of S.mis.list){if(m.id!==id||m.done)continue;m.p=isMax?Math.max(m.p,v):m.p+v;if(m.p>=m.goal){m.p=m.goal;m.done=true;S.stars+=30;toast('✅',`<b>Xong nhiệm vụ!</b><br><small>${m.t} · +30 ⭐</small>`);fin=true}}if(fin&&S.mis.list.every(m=>m.done))award('mis')}
function markDay(){const d=today();if(S.st.lastDay===d)return;const y=new Date(Date.now()-864e5);const yd=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');S.st.dayStreak=S.st.lastDay===yd?S.st.dayStreak+1:1;S.st.lastDay=d;if(S.st.dayStreak>=3)award('d3');if(S.st.dayStreak>=7)award('d7')}
function checkCollection(){if(S.owned.ava.length>=5)award('col5');if(S.st.earned>=1000)award('rich');if(Object.keys(S.st.grades).length>=5)award('grades');const t=S.st.correct;if(t>=100)award('t100');if(t>=500)award('t500');if(t>=2000)award('t2000')}

/* ================== SÂN CHƠI: LEO MÂY (canvas) ================== */
const frac=x=>x-Math.floor(x);
const hsh=(i,s)=>frac(Math.sin(i*12.9898+s*78.233)*43758.5453);
const mix=(a,b,t)=>a.map((v,k)=>Math.round(v+(b[k]-v)*t));
const rgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
const ACTIVE=new Set();let rafOn=false;
function loop(t){if(!ACTIVE.size){rafOn=false;return}ACTIVE.forEach(c=>c.draw(t));requestAnimationFrame(loop)}
class Climber{
 constructor(cv,o={}){this.cv=cv;this.ctx=cv.getContext('2d');this.small=!!o.small;this.ava=o.ava||S.ava;this.hat=o.hat!==undefined?o.hat:S.hat;this.trail=o.trail!==undefined?o.trail:S.trail;this.name=o.name||'';
  this.seed=o.seed||rnd(1,999);this.pos=0;this.from=0;this.to=0;this.t0=0;this.dur=1;this.cam=0;this.shake=0;this.land=0;this.got={};this.parts=[];this.rivals=[];this.lastZone=0;this.onZone=null;this.dpr=Math.min(3,window.devicePixelRatio||1)}
 start(){ACTIVE.add(this);if(!rafOn){rafOn=true;requestAnimationFrame(loop)}}
 stop(){ACTIVE.delete(this)}
 get meters(){return this.pos*STEP_M}
 xAt(i){return i===0?.5:.16+.68*hsh(i,this.seed)}
 starAt(i){if(i<2)return 0;const h=hsh(i,this.seed+7);return h<.05?5:h<.36?1:0}
 jump(n){const a=this.pos,b=a+n;let got=0;for(let i=a+1;i<=b;i++){const s=this.starAt(i);if(s&&!this.got[i]){this.got[i]=1;got+=s;this.pop(i,s===5?'💎':'⭐')}}
  this.from=this.anim();this.to=b;this.pos=b;this.t0=performance.now();this.dur=420+90*Math.min(n,4);
  const z=ZONES.indexOf(zoneAt(b*STEP_M));if(z>this.lastZone){this.lastZone=z;if(this.onZone)setTimeout(()=>this.onZone(ZONES[z]),this.dur)}return got}
 wrong(){this.shake=performance.now()}
 anim(){const t=Math.min(1,(performance.now()-this.t0)/this.dur);return this.from+(this.to-this.from)*(1-Math.pow(1-t,2))}
 pop(i,e){this.parts.push({i,txt:e,t:performance.now(),big:1})}
 size(){const r=this.cv.getBoundingClientRect();const w=Math.round(r.width*this.dpr),h=Math.round(r.height*this.dpr);if(w&&h&&(this.cv.width!==w||this.cv.height!==h)){this.cv.width=w;this.cv.height=h}return[r.width,r.height]}
 draw(now){const [W,H]=this.size();if(!W)return;const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);
  const GAP=Math.max(40,Math.min(82,H*.17)),base=H*.8;
  const t=Math.min(1,(now-this.t0)/this.dur),idx=this.from+(this.to-this.from)*(1-Math.pow(1-t,2));
  this.cam+=(idx-this.cam)*.09;const cam=this.cam;
  const sy=i=>base-(i-cam)*GAP;
  // nền trời đổi màu theo độ cao
  const m=cam*STEP_M;let zi=0;for(let k=0;k<ZONES.length;k++)if(m>=ZONES[k].m)zi=k;const z=ZONES[zi],nz=ZONES[Math.min(ZONES.length-1,zi+1)];
  const tt=nz===z?0:Math.max(0,Math.min(1,(m-z.m)/(nz.m-z.m)-.6)/.4);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(mix(z.top,nz.top,tt)));g.addColorStop(1,rgb(mix(z.bot,nz.bot,tt)));c.fillStyle=g;c.fillRect(0,0,W,H);
  if(zi>=5){c.fillStyle='#fff';for(let k=0;k<40;k++){const x=hsh(k,3)*W,y=frac(hsh(k,5)+cam*.004)*H;c.globalAlpha=(zi>=6?.8:.35)*(.5+.5*Math.sin(now/400+k));c.fillRect(x,y,2,2)}c.globalAlpha=1}
  // đồ trang trí xa
  c.textAlign='center';c.textBaseline='middle';
  const top=cam+base/GAP+1,bot=cam-(H-base)/GAP-1;
  c.globalAlpha=.42;c.font=`${this.small?18:24}px sans-serif`;
  for(let k=Math.floor(bot/1.7)-1;k<=Math.ceil(top/1.7)+1;k++){if(k<1)continue;const wi=k*1.7+.85;const zz=zoneAt(wi*STEP_M);const e=zz.deco[Math.floor(hsh(k,11)*zz.deco.length)];const x=(hsh(k,13)<.5?.08+hsh(k,17)*.22:.7+hsh(k,17)*.22)*W;c.fillText(e,x,base-(wi-cam)*GAP*1)}
  c.globalAlpha=1;
  // mặt đất
  const gy=sy(0)+GAP*.35;if(gy<H+40){c.fillStyle='#7ed957';c.beginPath();c.ellipse(W/2,gy+40,W*.9,60,0,0,Math.PI*2);c.fill();c.font=`${this.small?16:22}px sans-serif`;['🌷','🌼','🌱','🌷','🍄'].forEach((e,k)=>c.fillText(e,W*(.1+k*.2),gy+4))}
  // cột mốc vùng
  for(const zz of ZONES){if(!zz.m)continue;const i=zz.m/STEP_M,y=sy(i);if(y<-30||y>H+30)continue;c.strokeStyle='rgba(255,255,255,.55)';c.setLineDash([6,6]);c.beginPath();c.moveTo(0,y+GAP*.5);c.lineTo(W,y+GAP*.5);c.stroke();c.setLineDash([]);c.font=`700 ${this.small?11:13}px Quicksand,sans-serif`;c.fillStyle='rgba(255,255,255,.95)';c.textAlign='left';c.fillText(`${zz.e} ${zz.n} · ${zz.m} m`,8,y+GAP*.5-9);c.textAlign='center'}
  // mây
  const cw=Math.max(64,Math.min(124,W*.27))*(this.small?.85:1),chh=cw*.36;
  for(let i=Math.max(1,Math.floor(bot));i<=Math.ceil(top);i++){const x=this.xAt(i)*W,y=sy(i);const space=i*STEP_M>=1400;
   let wob=0;if(i===this.pos&&now-this.shake<450)wob=Math.sin((now-this.shake)/30)*5;
   c.fillStyle=space?'#d9ccff':'#fff';c.shadowColor='rgba(40,60,120,.18)';c.shadowOffsetY=4;c.shadowBlur=6;
   c.beginPath();c.ellipse(x+wob,y,cw/2,chh/2,0,0,Math.PI*2);c.ellipse(x-cw*.2+wob,y-chh*.35,cw*.22,chh*.45,0,0,Math.PI*2);c.ellipse(x+cw*.14+wob,y-chh*.42,cw*.26,chh*.52,0,0,Math.PI*2);c.fill();c.shadowColor='transparent';
   const s=this.starAt(i);if(s&&!this.got[i]){c.font=`${this.small?16:22}px sans-serif`;c.fillText(s===5?'💎':'⭐',x,y-chh-8+Math.sin(now/300+i)*3)}}
  // bạn cùng chơi
  c.font=`${this.small?22:28}px sans-serif`;
  this.rivals.forEach((r,k)=>{const y=sy(r.pos);if(y<-20||y>H+20)return;const x=this.xAt(r.pos)*W+(k%2?cw*.34:-cw*.34);c.globalAlpha=.6;c.fillText(r.ava,x,y-chh*.6-12);c.globalAlpha=.95;c.font=`700 ${this.small?9:11}px Quicksand,sans-serif`;const tw=c.measureText(r.name).width+8;c.fillStyle='rgba(255,255,255,.85)';c.fillRect(x-tw/2,y-chh*.6-40,tw,14);c.fillStyle='#2b2560';c.fillText(r.name,x,y-chh*.6-33);c.font=`${this.small?22:28}px sans-serif`;c.globalAlpha=1});
  // nhân vật
  const a=Math.floor(idx),b=Math.ceil(idx),f=idx-a;const cx=(this.xAt(a)*(1-f)+this.xAt(b)*f)*W;
  let cy=sy(idx)-chh*.55;const hop=t<1?Math.sin(Math.PI*t)*GAP*.9:0;cy-=hop;
  if(t>=1&&this.land<this.t0){this.land=now}
  const sq=now-this.land<160?1-.18*Math.sin(Math.PI*(now-this.land)/160):1;
  const sz=this.small?34:46;let sx=0;if(now-this.shake<450)sx=Math.sin((now-this.shake)/25)*6;
  if(this.trail&&t<1&&Math.random()<.5)this.parts.push({x:cx+rnd(-10,10),y:cy+sz*.3,txt:this.trail,t:now,trail:1});
  c.save();c.translate(cx+sx,cy);c.scale(1/sq*.98+.02,sq);c.font=`${sz}px sans-serif`;c.fillText(this.ava,0,-sz*.38);if(this.hat){c.font=`${sz*.55}px sans-serif`;c.fillText(this.hat,0,-sz*.98)}c.restore();
  // hạt lấp lánh, sao bay
  this.parts=this.parts.filter(p=>now-p.t<900);
  for(const p of this.parts){const k=(now-p.t)/900;c.globalAlpha=1-k;if(p.trail){c.font=`${this.small?12:16}px sans-serif`;c.fillText(p.txt,p.x,p.y+k*30)}else{const y=sy(p.i)-chh-10-k*50;c.font=`${this.small?18:24}px sans-serif`;c.fillText(p.txt,this.xAt(p.i)*W,y)}}
  c.globalAlpha=1;
 }
}

/* ================== MỘT LƯỢT TRẢ LỜI ================== */
class Round{
 constructor(o){Object.assign(this,{grade:S.grade||1,hk:S.hk,simple:false,items:true},o);
  this.correct=0;this.wrongN=0;this.streak=0;this.bestStreak=0;this.stars=0;this.fastN=0;this.spring=0;this.shield=false;this.locked=false;this.over=false;this.q=null;this.recent=[];this.b0=Object.keys(S.badges).length}
 newQ(){let q,k=0;do{q=QB.make(this.grade,this.hk);k++}while(k<15&&(this.recent.includes(q.text+q.visual)||(this.simple&&(q.visual||q.text.replace(/<[^>]+>/g,'').length>46||q.opts.some(o=>o.l.length>40)))));
  this.recent.push(q.text+q.visual);if(this.recent.length>30)this.recent.shift();return q}
 next(){if(this.over)return;this.q=this.newQ();this.locked=false;this.t=performance.now();const q=this.q;
  this.qa.innerHTML=`<div class="q">${this.grade<=2&&!this.simple?'<button class="spk">🔊</button>':''}<div class="qtext">${q.text}</div>${q.visual?`<div class="visual">${q.visual}</div>`:''}</div>
  <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o.l}</button>`).join('')}</div>`;
  this.qa.querySelectorAll('.opt').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();this.answer(+b.dataset.i,b)}));
  const sp=this.qa.querySelector('.spk');if(sp)sp.onclick=()=>speak(q.text)}
 answer(i,el){if(this.locked||this.over)return;this.locked=true;const q=this.q,ok=q.opts[i].v===q.ans;const dt=(performance.now()-this.t)/1000;
  const btns=[...this.qa.querySelectorAll('.opt')];
  if(ok){this.correct++;this.streak++;this.bestStreak=Math.max(this.bestStreak,this.streak);
   let n=1,msg=pickOne(['Đúng rồi!','Giỏi quá!','Tuyệt!','Chính xác!','Hay lắm!']);
   if(this.streak>=6){n=3;msg=`Siêu nhảy! 🔥${this.streak}`}else if(this.streak>=3){n=2;msg=`Nhảy đôi! 🔥${this.streak}`}
   if(this.spring>0){n++;this.spring--;this.onItems&&this.onItems()}
   let st=1;if(dt<3.5){st++;this.fastN++;msg+=' ⚡'}
   st+=this.climber.jump(n);this.stars+=st;el.classList.add('ok');sJump(n);if(st>1)setTimeout(sStar,250);haptic('light');
   this.fb(msg);this.onScore&&this.onScore(this);if(this.live)liveBadges(this);
   setTimeout(()=>this.next(),380)}
  else{this.wrongN++;el.classList.add('bad');btns.forEach(b=>{if(q.opts[+b.dataset.i].v===q.ans)b.classList.add('ok')});
   if(this.shield){this.shield=false;this.fb('🛡️ Khiên đỡ rồi!');this.onItems&&this.onItems()}else{this.streak=0;this.fb(pickOne(['Ôi, chưa đúng!','Cố lên nào!','Suýt nữa!']))}
   this.climber.wrong();sBad();haptic('error');this.onScore&&this.onScore(this);setTimeout(()=>this.next(),1100)}}
 fb(t){if(!this.fbEl)return;this.fbEl.textContent=t;this.fbEl.classList.remove('on');void this.fbEl.offsetWidth;this.fbEl.classList.add('on');clearTimeout(this._fb);this._fb=setTimeout(()=>this.fbEl.classList.remove('on'),900)}
 useHalf(){if(this.locked||!this.q)return false;const btns=[...this.qa.querySelectorAll('.opt')].filter(b=>this.q.opts[+b.dataset.i].v!==this.q.ans&&!b.classList.contains('gone'));if(btns.length<2)return false;btns.sort(()=>Math.random()-.5).slice(0,2).forEach(b=>b.classList.add('gone'));return true}
}

/* lưu kết quả một lượt, trả về danh sách huy hiệu mới */
function liveBadges(r){if(r.streak>=5)award('s5');if(r.streak>=10)award('s10');if(r.streak>=20)award('s20');const m=r.climber.meters;[[100,'h100'],[300,'h300'],[600,'h600'],[1000,'h1000'],[1600,'h1600'],[2500,'h2500']].forEach(([h,id])=>{if(m>=h)award(id)});if(r.correct===1)award('first')}
function finishRound(r,mode){const before=r.b0;const m=r.climber.meters;
 S.st.correct+=r.correct;S.st.ans+=r.correct+r.wrongN;S.st.rounds++;S.stars+=r.stars;S.st.earned+=r.stars;S.st.grades[r.grade]=1;
 const best=m>S.st.best;if(best)S.st.best=m;S.st.bestStreak=Math.max(S.st.bestStreak,r.bestStreak);markDay();
 if(r.correct>0)award('first');if(r.bestStreak>=5)award('s5');if(r.bestStreak>=10)award('s10');if(r.bestStreak>=20)award('s20');
 [[100,'h100'],[300,'h300'],[600,'h600'],[1000,'h1000'],[1600,'h1600'],[2500,'h2500']].forEach(([h,id])=>{if(m>=h)award(id)});
 if(r.fastN>=5)award('fast');if(r.wrongN===0&&r.correct>=12)award('perfect');
 misAdd('c20',r.correct);misAdd('c40',r.correct);misAdd('h300',m>=300?1:0,true);misAdd('s7',r.bestStreak>=7?1:0,true);misAdd('r3',1);misAdd('st50',r.stars);misAdd('fast5',r.fastN);if(mode!=='solo')misAdd('fr',1);
 checkCollection();save();const ids=Object.keys(S.badges);return{best,newB:ids.slice(before).map(id=>BADGES.find(b=>b[0]===id))}}

/* ================== CÁC MÀN HÌNH ================== */
const app=()=>$('#app');
let CUR=null;// màn chơi đang chạy (để dừng khi rời)
function stopAll(){if(CUR&&CUR.stop)CUR.stop();CUR=null;ACTIVE.clear();try{speechSynthesis.cancel()}catch(e){}}
const avaHTML=(a,h,cls='av')=>`<div class="${cls}">${h?`<span class="hat">${h}</span>`:''}${a}</div>`;

function home(){stopAll();if(!S.name)return onboard();ensureMissions();const L=levelOf(S.st.correct);const nb=Object.keys(S.badges).length;
 app().innerHTML=`<div class="scr">
 <div class="row"><span class="pill">⭐ ${S.stars}</span><span class="pill">🏔️ ${S.st.best} m</span><div class="sp"></div><button class="back" id="bSet">⚙️</button></div>
 <div class="logo"><div class="t">Bé Nhảy Mây</div><div class="s">Trả lời đúng là nhảy lên mây!</div></div>
 <div class="card me">${avaHTML(S.ava,S.hat)}<div class="sp"><b style="font-size:21px">${esc(S.name)}</b><div class="muted">Cấp ${L.lv} · ${L.title}</div><div class="lv"><i style="width:${Math.round(L.cur/L.need*100)}%"></i></div></div></div>
 <div class="big2">
  <button class="tile full" id="bSolo" style="background:linear-gradient(135deg,#5aa9ff,#3a5bff)"><span class="e">☁️</span><span style="text-align:left">Leo mây<br><small>Một mình · ${S.dur/60} phút · Lớp ${S.grade}</small></span></button>
  <button class="tile" id="bFr" style="background:linear-gradient(135deg,#ff86c0,#f2428f)"><span class="e">👫</span>Chơi cùng bạn<small>2 bạn 1 máy · phòng online</small></button>
  <button class="tile" id="bBd" style="background:linear-gradient(135deg,#4ee39a,#16a865)"><span class="e">🏅</span>Huy hiệu<small>${nb}/${BADGES.length} đã có</small></button>
  <button class="tile" id="bShop" style="background:linear-gradient(135deg,#ffb347,#ff7b2c)"><span class="e">🛍️</span>Cửa hàng<small>Nhân vật · mũ · vệt sáng</small></button>
  <button class="tile" id="bGr" style="background:linear-gradient(135deg,#a78bfa,#7c3aed)"><span class="e">🎒</span>Lớp ${S.grade}<small>Bấm để đổi lớp</small></button>
 </div>
 <div class="card mis"><div class="row"><b>📋 Nhiệm vụ hôm nay</b><div class="sp"></div><span class="muted">+30 ⭐ mỗi việc</span></div>
 ${S.mis.list.map(m=>`<div class="it"><span style="font-size:24px">${m.done?'✅':'🎯'}</span><div class="sp"><div>${m.t}</div><div class="bar"><i style="width:${Math.round(m.p/m.goal*100)}%"></i></div></div><span class="muted">${m.p}/${m.goal}</span></div>`).join('')}</div>
 <div class="note">Phát triển bởi gaconlonton</div></div>`;
 $('#bSet').onclick=settings;$('#bSolo').onclick=()=>solo();$('#bFr').onclick=friends;$('#bBd').onclick=badgesScr;$('#bShop').onclick=()=>shop('ava');$('#bGr').onclick=()=>gradePick(home)}

function onboard(step){const free=AVAS.filter(a=>!a[1]||S.owned.ava.includes(a[0]));let nm=S.name||null,av=S.ava;
 app().innerHTML=`<div class="scr"><div class="logo"><div class="t">Bé Nhảy Mây</div><div class="s">Chọn bạn đồng hành và biệt danh của con</div></div>
 <div class="card"><div class="lbl" style="margin-top:0">Nhân vật</div><div class="grid4" id="oa">${free.map(a=>`<button class="chip${a[0]===av?' on':''}" data-a="${a[0]}"><span class="e">${a[0]}</span></button>`).join('')}</div>
 <div class="lbl">Biệt danh</div><div class="grid3" id="on">${NAMES.map(n=>`<button class="chip${n===nm?' on':''}" data-n="${n}" style="font-size:15px;padding:12px 4px">${n}</button>`).join('')}</div></div>
 <button class="btn g" id="oGo" style="width:100%;margin-top:14px" ${nm?'':'disabled'}>Tiếp tục ▶</button>
 <div class="note">Biệt danh chọn sẵn, không cần gõ chữ. App không hỏi tên thật.</div></div>`;
 app().querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{av=b.dataset.a;app().querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('on',x===b))});
 app().querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nm=b.dataset.n;app().querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b));$('#oGo').disabled=false});
 $('#oGo').onclick=()=>{S.name=nm;S.ava=av;save();if(!S.grade)gradePick(home);else home()}}

function gradePick(after){const C=[['#ff86c0','#f2428f','🐣'],['#ffb347','#ff7b2c','🐰'],['#4ee39a','#16a865','🦊'],['#5aa9ff','#3a5bff','🦁'],['#a78bfa','#7c3aed','🦄']];
 app().innerHTML=`<div class="scr"><div class="row">${S.grade?'<button class="back" id="gB">‹</button>':''}<h2>Con học lớp mấy?</h2></div>
 ${[1,2,3,4,5].map(g=>`<button class="gcard" data-g="${g}" style="background:linear-gradient(135deg,${C[g-1][0]},${C[g-1][1]})"><span class="e">${C[g-1][2]}</span><span>Lớp ${g}${S.grade===g?' ✓':''}<small>${QB.info[g]}</small></span></button>`).join('')}
 <div class="note">Câu hỏi bám theo chương trình Toán tiểu học. Đổi lớp lúc nào cũng được.</div></div>`;
 const b=$('#gB');if(b)b.onclick=after;app().querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{S.grade=+x.dataset.g;save();after()})}

function settings(){const seg=(k,arr)=>`<div class="grid3">${arr.map(([v,l])=>`<button class="chip${S[k]===v?' on':''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 app().innerHTML=`<div class="scr"><div class="row"><button class="back" id="sB">‹</button><h2>Cài đặt</h2></div>
 <div class="lbl">Thời gian mỗi lượt leo</div>${seg('dur',[[60,'1 phút'],[120,'2 phút'],[180,'3 phút']])}
 <div class="lbl">Phạm vi câu hỏi</div>${seg('hk',[[0,'Cả năm'],[1,'Học kì 1'],[2,'Học kì 2']])}
 <div class="lbl">Âm thanh</div><div class="grid3"><button class="chip${S.sound?' on':''}" id="sS">${S.sound?'🔊 Bật':'🔇 Tắt'}</button></div>
 <div class="lbl">Hồ sơ</div><div class="grid3"><button class="chip" id="sN">✏️ Đổi biệt danh</button><button class="chip" id="sG">🎒 Đổi lớp</button></div>
 <div class="card" style="margin-top:16px;font-size:14px;line-height:1.5"><b>Về Bé Nhảy Mây</b><br>Trò chơi luyện Toán Lớp 1–5. Tiến độ, sao và huy hiệu lưu ngay trong máy. App không có quảng cáo, không mua bằng tiền thật, không hỏi tên thật hay thông tin cá nhân. Khi chơi phòng online, chỉ biệt danh, nhân vật và số mét được gửi tạm thời tới các bạn trong phòng, không lưu lại.<br><br>Phát triển bởi gaconlonton · © 2026</div></div>`;
 $('#sB').onclick=home;$('#sS').onclick=()=>{S.sound=!S.sound;save();settings()};$('#sN').onclick=()=>onboard();$('#sG').onclick=()=>gradePick(settings);
 app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S[b.dataset.k]=+b.dataset.v;save();settings()})}

function badgesScr(){app().innerHTML=`<div class="scr"><div class="row"><button class="back" id="bB">‹</button><h2>Huy hiệu</h2><div class="sp"></div><span class="pill">${Object.keys(S.badges).length}/${BADGES.length}</span></div>
 <div class="card" style="margin:12px 0;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:13px"><div><b style="font-size:22px;display:block">${S.st.best} m</b>Cao nhất</div><div><b style="font-size:22px;display:block">${S.st.correct}</b>Câu đúng</div><div><b style="font-size:22px;display:block">🔥${S.st.bestStreak}</b>Chuỗi dài nhất</div></div>
 <div class="badges">${BADGES.map(b=>{const on=S.badges[b[0]];return`<div class="bd${on?'':' off'}"><span class="e">${b[1]}</span><b>${b[2]}</b><span class="muted" style="font-size:12px">${b[3]}</span><div style="font-size:12px;margin-top:3px">${on?'✅ Đã có':'+'+b[4]+' ⭐'}</div></div>`}).join('')}</div></div>`;
 $('#bB').onclick=home}

function shop(tab){const T={ava:['Nhân vật',AVAS.map(a=>[a[0],a[1],a[0]])],hat:['Mũ',HATS],trail:['Vệt sáng',TRAILS],item:['Vật phẩm',null]};
 let body='';
 if(tab==='item')body=`<div style="display:flex;flex-direction:column;gap:10px">${Object.entries(ITEMS).map(([k,it])=>`<div class="card row"><span style="font-size:40px">${it.e}</span><div class="sp"><b>${it.n}</b> <span class="muted">· có ${S.items[k]||0}</span><div class="muted">${it.d}</div></div><button class="btn${S.stars<it.p?' w':''}" style="font-size:16px;padding:10px 12px" data-buy="${k}">${it.p} ⭐</button></div>`).join('')}</div><div class="note">Vật phẩm dùng trong lúc leo, bấm nút ở góc dưới màn chơi.</div>`;
 else body=`<div class="grid4">${T[tab][1].map(x=>{const own=S.owned[tab].includes(x[0]),on=S[tab]===x[0];return`<button class="chip${on?' on':''}${own?' own':''}" data-x="${x[0]}" data-p="${x[1]}"><span class="e">${x[0]||'🚫'}</span><small>${on?'Đang dùng':own?'Của con':x[1]+' ⭐'}</small></button>`}).join('')}</div>`;
 app().innerHTML=`<div class="scr shop"><div class="row"><button class="back" id="pB">‹</button><h2>Cửa hàng</h2><div class="sp"></div><span class="pill">⭐ ${S.stars}</span></div>
 <div class="card me" style="margin-top:12px;justify-content:center">${avaHTML(S.ava,S.hat,'av')}<div class="muted" style="max-width:200px">Sao nhặt được khi leo mây dùng để mua đồ. Không dùng tiền thật.</div></div>
 <div class="tabs">${Object.entries(T).map(([k,v])=>`<button class="${k===tab?'on':''}" data-t="${k}">${v[0]}</button>`).join('')}</div>${body}</div>`;
 $('#pB').onclick=home;app().querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>shop(b.dataset.t));
 app().querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const x=b.dataset.x,p=+b.dataset.p;
  if(S.owned[tab].includes(x)){S[tab]=x;save();return shop(tab)}
  if(S.stars<p){toast('⭐',`Cần thêm ${p-S.stars} sao nữa. Leo mây để nhặt sao nhé!`);return}
  if(!await ask(x,`Đổi ${p} ⭐ lấy món này?`,'Đổi luôn','Thôi'))return;S.stars-=p;S.owned[tab].push(x);S[tab]=x;S.st.buys++;award('shop');checkCollection();save();sWin();confetti(20);shop(tab)});
 app().querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,it=ITEMS[k];if(S.stars<it.p){toast('⭐',`Cần thêm ${it.p-S.stars} sao nữa.`);return}if((S.items[k]||0)>=9){toast(it.e,'Tối đa 9 cái mỗi loại.');return}S.stars-=it.p;S.items[k]=(S.items[k]||0)+1;S.st.buys++;award('shop');save();sStar();shop('item')})}

/* ================== MÀN LEO (một mình hoặc trong phòng) ================== */
const fmtT=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function playScreen(o){stopAll();const room=o.mode==='room';
 app().innerHTML=`<div class="game"><div class="stage"><canvas></canvas>
  <div class="hud"><button class="x" id="gx">✕</button><span class="pill" id="tm">⏱ ${fmtT(o.dur*1000)}</span><span class="pill" id="hm">📏 0 m</span><div class="sp"></div><span class="pill" id="sk">🔥 0</span><span class="pill" id="sr">⭐ 0</span></div>
  <div class="lb" id="lb" ${room?'':'hidden'}></div><div class="pw" id="pw"></div><div class="fb" id="fb"></div></div>
  <div class="qa" id="qa"></div><div class="cd" id="cd"></div></div>`;
 const cl=new Climber(app().querySelector('canvas'),{seed:o.seed});
 const r=new Round({grade:o.grade||S.grade,hk:room?0:S.hk,climber:cl,qa:$('#qa'),live:true});r.fbEl=$('#fb');
 cl.onZone=z=>{r.fb(`${z.e} ${z.n}!`);toast(z.e,`Đã lên tới <b>${z.n}</b>`)};
 let endAt=0,timer=null,done=false;
 const hud=()=>{$('#hm').textContent=`📏 ${cl.meters} m`;$('#sk').textContent=`🔥 ${r.streak}`;$('#sr').textContent=`⭐ ${r.stars}`};
 r.onScore=()=>{hud();o.onScore&&o.onScore(r)};
 const pw=()=>{const used=k=>(k==='spring'&&r.spring>0)||(k==='shield'&&r.shield);$('#pw').innerHTML=Object.entries(ITEMS).filter(([k])=>!(room&&k==='clock')).map(([k,it])=>`<button data-k="${k}" class="${used(k)?'on':''}">${it.e}<b>${S.items[k]||0}</b></button>`).join('');
  $('#pw').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(!S.items[k]||!endAt||done){if(!S.items[k])toast(ITEMS[k].e,`Hết ${ITEMS[k].n}. Mua thêm ở Cửa hàng nhé!`);return}
   if(k==='spring'){if(r.spring>0)return;r.spring=5;r.fb('🦘 Lò xo bật!')}else if(k==='shield'){if(r.shield)return;r.shield=true;r.fb('🛡️ Có khiên!')}else if(k==='clock'){endAt+=15000;r.fb('⏰ +15 giây')}else if(k==='half'){if(!r.useHalf())return}
   S.items[k]--;save();sStar();pw()})};
 r.onItems=pw;pw();
 const tick=()=>{const left=endAt-Date.now();$('#tm').textContent='⏱ '+fmtT(left);if(left<=10000&&left>0)$('#tm').style.background=left%1000<500?'#ffe0e0':'#fff';if(left<=0)finish()};
 const finish=()=>{if(done)return;done=true;r.over=true;clearInterval(timer);r.qa.querySelectorAll('.opt').forEach(b=>b.disabled=true);cl.stop();sWin();o.onEnd(r)};
 const begin=(startAt)=>{const cd=$('#cd');cd.style.display='flex';cl.start();
  const step=()=>{const left=startAt-Date.now();if(left<=0){cd.style.display='none';endAt=startAt+o.dur*1000;r.next();timer=setInterval(tick,200);tick();return}
   const n=Math.ceil(left/1000);if(cd.dataset.n!==String(n)){cd.dataset.n=n;cd.innerHTML=`<div class="n">${n>3?'☁️':n}</div><p>${o.hint||'Trả lời đúng để nhảy lên mây. Đúng liền 3 câu được <b>nhảy đôi</b>, 6 câu <b>siêu nhảy</b>!'}</p>`;if(n<=3)sBeep(false)}
   setTimeout(step,100)};step()};
 CUR={r,cl,stop(){clearInterval(timer);done=true;r.over=true;cl.stop()},begin,setEnd(t){endAt=t},finish,get endAt(){return endAt},lb(list){const el=$('#lb');if(el)el.innerHTML=list}};
 $('#gx').onclick=async()=>{if(await ask('⏸️',room?'Rời phòng chơi?':'Dừng lượt leo này? Kết quả sẽ không được tính.',room?'Rời phòng':'Dừng','Chơi tiếp')){if(room)o.onQuit();else home()}};
 return CUR}

function solo(){const p=playScreen({mode:'solo',dur:S.dur,onEnd:r=>{const f=finishRound(r,'solo');resultScreen(r,f)}});p.begin(Date.now()+3200)}

function resultScreen(r,f,extra){const m=r.climber.meters,z=zoneAt(m);if(f.best)confetti();
 app().innerHTML=`<div class="scr"><div class="card res"><div style="font-size:60px">${z.e}</div><div class="h">${m} m</div><div class="z">Lên tới <b>${z.n}</b>${f.best?' · 🎉 Kỷ lục mới!':''}</div>
 <div class="stats"><div><b>${r.correct}</b>câu đúng</div><div><b>🔥${r.bestStreak}</b>chuỗi dài nhất</div><div><b>+${r.stars}</b>⭐ sao</div></div>
 ${f.newB.map(b=>`<div class="newb"><span class="e">${b[1]}</span><div><b>${b[2]}</b><div class="muted">${b[3]} · +${b[4]} ⭐</div></div></div>`).join('')}
 ${extra||''}
 <div class="row" style="margin-top:16px"><button class="btn w sp" id="rH">🏠 Về nhà</button><button class="btn g sp" id="rA">↻ Leo tiếp</button></div></div></div>`;
 $('#rH').onclick=home;$('#rA').onclick=()=>solo()}

/* ================== 2 BẠN 1 MÁY ================== */
function friends(){stopAll();
 app().innerHTML=`<div class="scr"><div class="row"><button class="back" id="fB">‹</button><h2>Chơi cùng bạn</h2></div>
 <button class="gcard" id="fDuo" style="background:linear-gradient(135deg,#ffb347,#ff7b2c)"><span class="e">📱</span><span>2 bạn 1 máy<small>Ngồi đối diện, mỗi bạn một nửa màn hình. Không cần mạng.</small></span></button>
 <button class="gcard" id="fNew" style="background:linear-gradient(135deg,#5aa9ff,#3a5bff)"><span class="e">🏠</span><span>Tạo phòng<small>Nhận mã 4 số, rủ cả nhóm bạn cùng leo trên máy của mỗi người.</small></span></button>
 <button class="gcard" id="fJoin" style="background:linear-gradient(135deg,#4ee39a,#16a865)"><span class="e">🔑</span><span>Vào phòng<small>Nhập mã 4 số bạn đưa cho con.</small></span></button>
 <div class="note">Phòng online cần mạng. Trong phòng chỉ thấy biệt danh, nhân vật và số mét của nhau, không có trò chuyện, không lưu lại gì.</div></div>`;
 $('#fB').onclick=home;$('#fDuo').onclick=duoSetup;$('#fNew').onclick=roomCreate;$('#fJoin').onclick=()=>roomJoin('')}

function duoSetup(){let g1=S.grade||1,g2=S.grade||1,a2=S.ava==='🐱'?'🐰':'🐱';const pool=['🐰','🐱','🐻','🐸','🐼','🦊','🐧','🐯'];
 const draw=()=>{app().innerHTML=`<div class="scr"><div class="row"><button class="back" id="dB">‹</button><h2>2 bạn 1 máy</h2></div>
 <div class="card" style="margin-top:12px"><b>Bạn 2 · ngồi phía trên</b><div class="grid4" style="margin-top:8px">${pool.map(a=>`<button class="chip${a===a2?' on':''}" data-a="${a}"><span class="e">${a}</span></button>`).join('')}</div>
 <div class="lbl">Lớp của bạn 2</div><div class="grid4" style="grid-template-columns:repeat(5,1fr)">${[1,2,3,4,5].map(g=>`<button class="chip${g===g2?' on':''}" data-g2="${g}">${g}</button>`).join('')}</div></div>
 <div class="card" style="margin-top:12px"><div class="row"><span style="font-size:40px">${S.ava}</span><b>Bạn 1 · ${esc(S.name)} · ngồi phía dưới</b></div>
 <div class="lbl">Lớp của bạn 1</div><div class="grid4" style="grid-template-columns:repeat(5,1fr)">${[1,2,3,4,5].map(g=>`<button class="chip${g===g1?' on':''}" data-g1="${g}">${g}</button>`).join('')}</div></div>
 <button class="btn p" id="dGo" style="width:100%;margin-top:14px">⚔️ Bắt đầu ${S.dur/60} phút</button>
 <div class="note">Hai bạn khác lớp vẫn chơi chung được: mỗi bạn nhận câu hỏi đúng lớp của mình. Ai leo cao hơn khi hết giờ sẽ thắng!</div></div>`;
 $('#dB').onclick=friends;app().querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{a2=b.dataset.a;draw()});
 app().querySelectorAll('[data-g1]').forEach(b=>b.onclick=()=>{g1=+b.dataset.g1;draw()});app().querySelectorAll('[data-g2]').forEach(b=>b.onclick=()=>{g2=+b.dataset.g2;draw()});
 $('#dGo').onclick=()=>duoPlay([{ava:a2,grade:g2,name:'Bạn 2'},{ava:S.ava,hat:S.hat,trail:S.trail,grade:g1,name:S.name}])};draw()}

function duoPlay(P){stopAll();const half=(k)=>`<div class="half ${k?'':'top'}"><div class="stage"><canvas></canvas><div class="hud"><span class="pill tm">⏱</span><span class="pill hm">📏 0 m</span><div class="sp"></div><span class="pill sk">🔥 0</span></div><div class="fb"></div></div><div class="qa"></div></div>`;
 app().innerHTML=`<div class="duo">${half(0)}<div class="mid"></div>${half(1)}<button class="back" id="dx" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:9;width:40px;height:40px">✕</button><div class="cd" id="cd"></div></div>`;
 const H=[...app().querySelectorAll('.half')];const seed=rnd(1,999);
 const R=H.map((h,k)=>{const cl=new Climber(h.querySelector('canvas'),{small:true,seed,ava:P[k].ava,hat:P[k].hat||'',trail:P[k].trail||'',name:P[k].name});
  const r=new Round({grade:P[k].grade,hk:0,climber:cl,qa:h.querySelector('.qa'),simple:true});r.fbEl=h.querySelector('.fb');
  r.onScore=()=>{h.querySelector('.hm').textContent=`📏 ${cl.meters} m`;h.querySelector('.sk').textContent=`🔥 ${r.streak}`;R.forEach((o,j)=>{if(j!==k)o.climber.rivals=[{ava:P[k].ava,name:P[k].name,pos:cl.pos}]})};return r});
 R.forEach((r,k)=>r.climber.rivals=[{ava:P[1-k].ava,name:P[1-k].name,pos:0}]);
 let endAt=0,timer,done=false;
 const tick=()=>{const left=endAt-Date.now();H.forEach(h=>h.querySelector('.tm').textContent='⏱ '+fmtT(left));if(left<=0)fin()};
 const fin=()=>{if(done)return;done=true;clearInterval(timer);R.forEach(r=>{r.over=true;r.climber.stop()});duoResult(P,R)};
 CUR={stop(){clearInterval(timer);done=true;R.forEach(r=>{r.over=true;r.climber.stop()})}};
 $('#dx').onclick=async()=>{if(await ask('⏸️','Dừng trận đấu?','Dừng','Chơi tiếp'))friends()};
 const startAt=Date.now()+3200;const cd=$('#cd');R.forEach(r=>r.climber.start());
 const step=()=>{if(done)return;const left=startAt-Date.now();if(left<=0){cd.style.display='none';endAt=startAt+S.dur*1000;R.forEach(r=>r.next());timer=setInterval(tick,200);tick();return}
  const n=Math.ceil(left/1000);if(cd.dataset.n!==String(n)){cd.dataset.n=n;cd.innerHTML=`<div class="n" style="transform:rotate(180deg)">${n>3?'⚔️':n}</div><div class="n">${n>3?'⚔️':n}</div>`;if(n<=3)sBeep()}setTimeout(step,100)};step()}

function duoResult(P,R){const m=R.map(r=>r.climber.meters);const w=m[0]===m[1]?(R[0].correct===R[1].correct?-1:(R[0].correct>R[1].correct?0:1)):(m[0]>m[1]?0:1);
 const me=R[1];S.stars+=me.stars;S.st.earned+=me.stars;S.st.correct+=me.correct;S.st.ans+=me.correct+me.wrongN;S.st.duoWins++;markDay();award('duo');misAdd('fr',1);misAdd('c20',me.correct);misAdd('c40',me.correct);checkCollection();save();confetti();
 const col=k=>`<div class="c"><div class="e">${P[k].ava}</div><b>${esc(P[k].name)}</b><div class="b" style="background:${w===k?'#ffb703':'#8fb5ff'};height:${w===k?110:80}px">${w===k?'🏆':''}<div style="font-size:22px">${m[k]} m</div></div></div>`;
 app().innerHTML=`<div class="scr"><div class="card res"><h2>${w<0?'Hòa nhau! 🤝':`${P[w].ava} ${esc(P[w].name)} thắng!`}</h2>
 <div class="podium">${col(1)}${col(0)}</div>
 <div class="stats"><div><b>${R[1].correct}</b>câu đúng · ${esc(P[1].name)}</div><div><b>${R[0].correct}</b>câu đúng · ${esc(P[0].name)}</div><div><b>+${me.stars}</b>⭐ cho ${esc(S.name)}</div></div>
 <div class="row" style="margin-top:12px"><button class="btn w sp" id="xH">🏠 Về nhà</button><button class="btn p sp" id="xA">⚔️ Đấu lại</button></div></div></div>`;
 $('#xH').onclick=home;$('#xA').onclick=()=>duoPlay(P)}

/* ================== PHÒNG ONLINE (Supabase Realtime) ================== */
let NET=null;
const REACTS=['👏','🔥','😆','🚀','💪','⭐'];
function netReset(){if(!NET)return;clearInterval(NET.loop);clearInterval(NET.scLoop);clearTimeout(NET.wait);try{NET.ch&&NET.ch.leave()}catch(e){}try{NET.rt&&NET.rt.close()}catch(e){}NET=null}
function roomQuit(){netReset();friends()}
function dispName(m,all){const same=all.filter(x=>x.n===m.n).length>1;return esc(m.n)+(same?` #${m.t}`:'')}
function roomCreate(){roomOpen(String(rnd(1000,9999)),true)}
function roomJoin(code){stopAll();let c=code||'';
 const draw=()=>{app().innerHTML=`<div class="scr"><div class="row"><button class="back" id="jB">‹</button><h2>Vào phòng</h2></div>
 <p style="text-align:center;font-size:18px;margin:18px 0 0">Nhập mã phòng 4 số</p>
 <div class="code">${[0,1,2,3].map(i=>`<span>${c[i]||''}</span>`).join('')}</div>
 <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="del">⌫</button><button data-n="0">0</button><button data-n="go" style="background:#2ec27e;color:#fff;box-shadow:0 4px 0 #13804c" ${c.length===4?'':'disabled'}>Vào</button></div></div>`;
 $('#jB').onclick=friends;app().querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n;if(n==='del')c=c.slice(0,-1);else if(n==='go'){if(c.length===4)return roomOpen(c,false)}else if(c.length<4)c+=n;tone([700],.05);draw()})};draw()}

function roomOpen(code,host){stopAll();netReset();
 if(!window.CONFIG||!window.RT){toast('⚠️','Không mở được phòng.');return friends()}
 NET={code,host,ph:'lobby',g:S.grade||1,d:120,rid:0,scores:{},members:[],joined:false,hostSeen:Date.now(),screen:'lobby',lastRe:0};
 const rt=NET.rt=new RT(CONFIG.url,CONFIG.key);const ch=NET.ch=rt.channel(CONFIG.prefix+code,S.id);
 rt.onstatus=s=>{if(NET&&NET.screen==='lobby')lobby()};
 ch.track({id:S.id,n:S.name,t:S.tag,a:S.ava,h:host?1:0,at:Date.now()});
 ch.onjoin=ok=>{if(!NET)return;if(!ok){toast('⚠️','Không vào được phòng. Thử lại sau nhé.');return roomQuit()}NET.joined=true;if(!host)ch.send('hello',{id:S.id});lobby()};
 ch.onsync=ms=>{if(!NET)return;NET.members=ms;const hs=ms.filter(m=>m.h);
  if(host&&!NET.checked&&NET.joined){const other=hs.find(m=>m.id!==S.id);if(other){NET.checked=true;netReset();return roomCreate()}}
  if(hs.length)NET.hostSeen=Date.now();if(NET.screen==='lobby')lobby();else if(NET.screen==='play')lbUpdate()};
 if(host)setTimeout(()=>{if(NET&&NET.code===code)NET.checked=true},2500);
 ch.on('hello',()=>{if(NET&&NET.host)sendState()});
 ch.on('state',p=>{if(!NET||NET.host)return;NET.hostSeen=Date.now();NET.g=p.g;NET.d=p.d;NET.gotState=true;
  if(p.ph==='play'&&p.rid!==NET.rid){if(p.startIn+p.d*1000<6000){if(NET.screen==='lobby')lobby();return}NET.rid=p.rid;NET.scores={};startRoomRound(Date.now()+p.startIn)}
  else if(p.ph==='lobby'&&NET.ph!=='lobby'){NET.ph='lobby';if(NET.screen!=='play'){toast('🏠','Chủ phòng mở ván mới!');lobby()}}
  else if(NET.screen==='lobby')lobby()});
 ch.on('sc',p=>{if(!NET||p.rid!==NET.rid)return;NET.scores[p.id]=p;if(NET.screen==='play')lbUpdate()});
 ch.on('end',p=>{if(!NET||NET.host||p.rid!==NET.rid)return;NET.final=p.list;if(NET.screen==='wait'||NET.screen==='result')roomResult()});
 ch.on('re',p=>floatReact(p.e,p.n));
 ch.subscribe();
 NET.wait=setTimeout(()=>{if(!NET)return;if(!NET.joined){toast('📶','Chưa kết nối được. Con kiểm tra mạng nhé!');return roomQuit()}
  if(!host&&!NET.gotState&&!NET.members.some(m=>m.h)){toast('🔍',`Không thấy phòng ${code}. Kiểm tra lại mã nhé!`);return roomQuit()}},9000);
 NET.loop=setInterval(()=>{if(!NET)return;if(NET.host)sendState();else if(NET.screen==='lobby'&&NET.joined&&Date.now()-NET.hostSeen>8000&&NET.gotState){toast('🚪','Chủ phòng đã rời phòng.');roomQuit()}},2000);
 lobby()}

function sendState(){if(!NET||!NET.host)return;const p={ph:NET.ph,g:NET.g,d:NET.d,rid:NET.rid};if(NET.ph==='play')p.startIn=NET.startAt-Date.now();NET.ch.send('state',p)}
function floatReact(e,n){const d=document.createElement('div');d.className='floaty';d.innerHTML=`${e}<small>${esc(n||'')}</small>`;d.style.left=rnd(10,80)+'vw';d.style.bottom='18vh';document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function sendReact(e){if(!NET||Date.now()-NET.lastRe<900)return;NET.lastRe=Date.now();NET.ch.send('re',{e,n:S.name});floatReact(e,S.name);tone([880],.05)}

function lobby(){if(!NET)return;if(NET.screen!=='lobby')NET.lastHtml='';NET.screen='lobby';const ms=NET.members.length?NET.members:[{id:S.id,n:S.name,a:S.ava,t:S.tag,h:NET.host?1:0}];
 const st=!NET.joined?'🟡 Đang kết nối…':'🟢 Đã vào phòng';const H=NET.host;
 const seg=(k,arr)=>`<div class="grid4" style="grid-template-columns:repeat(${arr.length},1fr)">${arr.map(([v,l])=>`<button class="chip${NET[k]===v?' on':''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 const html=`<div class="scr"><div class="row"><button class="back" id="lB">‹</button><h2>${H?'Phòng của con':'Phòng chơi'}</h2><div class="sp"></div><span class="muted">${st}</span></div>
 <div class="card" style="margin-top:12px;text-align:center"><div class="muted">Mã phòng</div><div class="code">${NET.code.split('').map(c=>`<span>${c}</span>`).join('')}</div>
 ${H?'<div class="muted">Bạn bè mở Bé Nhảy Mây → Chơi cùng bạn → Vào phòng → nhập mã này.</div><button class="btn b" id="lSh" style="margin-top:10px;font-size:17px">📤 Gửi mã cho bạn</button>':`<div class="muted">Chờ chủ phòng bấm bắt đầu… · Lớp ${NET.g} · ${NET.d/60} phút</div>`}</div>
 ${H?`<div class="lbl">Lớp</div>${seg('g',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])}<div class="lbl">Thời gian</div>${seg('d',[[60,'1 phút'],[120,'2 phút'],[180,'3 phút'],[300,'5 phút']])}`:''}
 <div class="lbl">Người chơi (${ms.length})</div><div class="players">${ms.map(m=>`<div class="pl"><span class="e">${esc(m.a)}</span>${dispName(m,ms)}${m.h?' 👑':''}${m.id===S.id?'<br><small>(con)</small>':''}</div>`).join('')}</div>
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div>
 ${H?`<button class="btn g" id="lGo" style="width:100%;margin-top:16px" ${NET.joined?'':'disabled'}>🚀 Bắt đầu leo${ms.length<2?' (chờ bạn vào)':''}</button>`:''}</div>`;
 if(html===NET.lastHtml&&$('#lB'))return;NET.lastHtml=html;app().innerHTML=html;
 $('#lB').onclick=async()=>{if(await ask('🚪','Rời phòng chơi?','Rời phòng','Ở lại'))roomQuit()};
 const sh=$('#lSh');if(sh)sh.onclick=()=>native('share',`Vào phòng ${NET.code} trong Bé Nhảy Mây để leo mây giải toán cùng mình nhé! ☁️`);
 app().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>sendReact(b.dataset.r));
 app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{NET[b.dataset.k]=+b.dataset.v;sendState();lobby()});
 const go=$('#lGo');if(go)go.onclick=()=>{NET.rid=Date.now()%1e9;NET.ph='play';NET.scores={};NET.startAt=Date.now()+4000;sendState();setTimeout(sendState,500);if(NET.members.length>1)S.st.hosted++;startRoomRound(NET.startAt)}}

function myRank(){const list=rankList();return list}
function rankList(){const ms=NET.members;const ids=new Set([...ms.map(m=>m.id),...Object.keys(NET.scores)]);const out=[];
 ids.forEach(id=>{const m=ms.find(x=>x.id===id)||NET.scores[id]||{};const s=NET.scores[id]||{h:0,c:0};out.push({id,n:m.n||s.n||'?',t:m.t||s.t||0,a:m.a||s.a||'☁️',h:s.h||0,c:s.c||0})});
 return out.sort((a,b)=>b.h-a.h||b.c-a.c)}
function lbUpdate(){if(!CUR||!NET)return;const L=rankList();const mi=L.findIndex(x=>x.id===S.id);const show=L.slice(0,4);if(mi>=4)show.push(L[mi]);
 CUR.lb(show.map(x=>`<div class="${x.id===S.id?'me':''}">${L.indexOf(x)+1}. ${esc(x.a)} ${dispName(x,L).slice(0,14)} <span class="sp"></span><b>${x.h}m</b></div>`).join(''));
 CUR.cl.rivals=L.filter(x=>x.id!==S.id).slice(0,8).map(x=>({ava:x.a,name:x.n,pos:Math.round(x.h/STEP_M)}))}

function startRoomRound(startAt){if(!NET)return;NET.ph='play';NET.screen='play';NET.final=null;const rid=NET.rid;
 const send=r=>{if(!NET)return;const p={id:S.id,rid,n:S.name,t:S.tag,a:S.ava,h:r.climber.meters,c:r.correct};NET.scores[S.id]=p;NET.ch.send('sc',p);lbUpdate()};
 const p=playScreen({mode:'room',dur:NET.d,grade:NET.g,seed:rid%997+1,hint:`Cả phòng cùng leo ${NET.d/60} phút. Ai lên cao nhất sẽ thắng!`,
  onScore:send,onQuit:roomQuit,
  onEnd:r=>{clearInterval(NET&&NET.scLoop);if(!NET)return;send(r);S.st.rooms++;const f=finishRound(r,'room');award('friend');if(NET.host&&NET.members.length>1)award('host');save();NET.myRound=r;NET.myFin=f;
   NET.screen='wait';app().innerHTML=`<div class="scr" style="display:flex;align-items:center;justify-content:center"><div class="card res" style="width:100%"><div style="font-size:60px">⏳</div><h2>Hết giờ!</h2><p>Con lên được <b>${r.climber.meters} m</b>. Đang chờ cả phòng tổng kết…</p></div></div>`;
   if(NET.host)setTimeout(()=>{if(!NET)return;NET.final=rankList();NET.ch.send('end',{rid,list:NET.final});NET.ph='result';roomResult()},2000);
   else setTimeout(()=>{if(NET&&NET.screen==='wait'){NET.final=NET.final||rankList();roomResult()}},4500)}});
 p.begin(startAt);NET.scores[S.id]={id:S.id,rid,n:S.name,t:S.tag,a:S.ava,h:0,c:0};lbUpdate();
 NET.scLoop=setInterval(()=>{if(NET&&NET.screen==='play'&&CUR&&CUR.r)send(CUR.r)},4000)}

function roomResult(){if(!NET)return;NET.screen='result';const L=NET.final||rankList();const r=NET.myRound,f=NET.myFin||{newB:[]};const mi=L.findIndex(x=>x.id===S.id);
 if(mi===0&&L.length>=3&&award('roomwin')){S.st.roomWins++;save();f.newB.push(BADGES.find(b=>b[0]==='roomwin'))}
 if(mi===0)confetti();
 const pod=[1,0,2].filter(i=>L[i]).map(i=>`<div class="c"><div class="e">${esc(L[i].a)}</div><b style="font-size:14px">${dispName(L[i],L)}</b><div class="b" style="background:${['#ffb703','#a9b8d0','#e0a46b'][i]};height:${[110,82,64][i]}px">${['🥇','🥈','🥉'][i]}<div style="font-size:18px">${L[i].h} m</div></div></div>`).join('');
 app().innerHTML=`<div class="scr"><div class="card res"><h2>${mi===0?'🏆 Con về nhất!':mi>0?`Con xếp hạng ${mi+1}/${L.length}`:'Kết quả phòng'}</h2>
 <div class="podium">${pod}</div>
 <div class="plist" style="text-align:left">${L.map((x,i)=>`<div class="r${x.id===S.id?' me':''}"><b style="width:26px">${i+1}</b><span style="font-size:26px">${esc(x.a)}</span><span class="sp">${dispName(x,L)}</span><span class="muted">${x.c} câu</span><b>${x.h} m</b></div>`).join('')}</div>
 ${r?`<div class="stats"><div><b>${r.correct}</b>câu đúng</div><div><b>🔥${r.bestStreak}</b>chuỗi</div><div><b>+${r.stars}</b>⭐</div></div>`:''}
 ${f.newB.map(b=>`<div class="newb"><span class="e">${b[1]}</span><div><b>${b[2]}</b><div class="muted">+${b[4]} ⭐</div></div></div>`).join('')}
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn w sp" id="qQ">🚪 Rời phòng</button>${NET.host?'<button class="btn g sp" id="qN">↻ Ván mới</button>':'<span class="sp muted" style="text-align:center">Chờ chủ phòng mở ván mới…</span>'}</div></div></div>`;
 app().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>sendReact(b.dataset.r));
 $('#qQ').onclick=roomQuit;const n=$('#qN');if(n)n.onclick=()=>{NET.ph='lobby';NET.myRound=null;NET.myFin=null;sendState();lobby()}}

/* ================== KHỞI ĐỘNG ================== */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NET&&NET.rt&&!NET.rt.open)NET.rt.connect()});
home();

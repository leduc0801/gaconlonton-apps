/* Đua Lên Mây – trả lời đúng để nhảy lên mây, đua cùng bạn bè. © 2026 gaconlonton */
'use strict';
const APP_NAME=LX('Đua Lên Mây','Cloud Race');
try{document.documentElement.lang=EN?'en':'vi';document.title=APP_NAME}catch(e){}
const $=s=>document.querySelector(s);
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dstr(new Date());
const native=(h,v)=>{try{window.webkit.messageHandlers[h].postMessage(v)}catch(e){}};
const haptic=k=>native('haptic',k);
const ic=(n,c)=>ART.ic(n,c);

/* ================== DỮ LIỆU ================== */
const STEP_M=10;
const ITEMS={
 spring:{ic:'spring',n:LX('Lò xo','Spring'),d:LX('5 câu đúng tiếp theo nhảy thêm 1 đám mây','Your next 5 right answers jump 1 extra cloud'),p:30},
 clock:{ic:'clock',n:LX('Thêm giờ','Extra time'),d:LX('Cộng thêm 15 giây cho lượt chơi','Adds 15 seconds to the round'),p:25},
 shield:{ic:'shield',n:LX('Khiên','Shield'),d:LX('Trả lời sai 1 lần vẫn giữ chuỗi đúng','Keeps your streak after 1 wrong answer'),p:30},
 half:{ic:'cut',n:LX('Bớt 2 đáp án','Remove 2 answers'),d:LX('Bỏ đi 2 đáp án sai của câu đang làm','Removes 2 wrong answers from the current question'),p:20}};
const NAMES=[LX('Thỏ Bông','Bunny'),LX('Mèo Mướp','Tabby'),LX('Gấu Mật','Honey Bear'),LX('Cáo Nhỏ','Little Fox'),LX('Sóc Nâu','Squirrel'),LX('Cún Con','Puppy'),LX('Chim Sẻ','Sparrow'),LX('Ếch Xanh','Froggy'),LX('Hổ Con','Tiger Cub'),LX('Rồng Nhí','Baby Dragon'),LX('Cánh Cụt','Penguin'),LX('Gấu Trúc','Panda'),LX('Cá Heo','Dolphin'),LX('Kỳ Lân','Unicorn'),LX('Ong Vàng','Bumblebee'),LX('Khủng Long','Dino'),LX('Sao Băng','Shooting Star'),LX('Mây Hồng','Pink Cloud'),LX('Tia Chớp','Lightning'),LX('Cầu Vồng','Rainbow'),LX('Hạt Đậu','Little Bean'),LX('Bánh Bao','Dumpling'),LX('Kẹo Dẻo','Gummy'),LX('Bắp Rang','Popcorn')];
const ZONES=[
 {m:0,n:LX('Vườn Hoa','Flower Garden'),top:[96,170,255],bot:[190,232,255]},
 {m:100,n:LX('Ngọn Cây','Treetops'),top:[70,150,250],bot:[170,222,255]},
 {m:250,n:LX('Biển Mây','Sea of Clouds'),top:[60,120,240],bot:[150,205,255]},
 {m:450,n:LX('Cầu Vồng','Rainbow'),top:[96,110,250],bot:[255,190,230]},
 {m:700,n:LX('Khinh Khí Cầu','Balloon Sky'),top:[235,130,230],bot:[255,215,170]},
 {m:1000,n:LX('Hoàng Hôn','Sunset'),top:[255,130,150],bot:[255,210,140]},
 {m:1400,n:LX('Bầu Trời Sao','Starry Sky'),top:[150,125,255],bot:[215,190,255]},
 {m:1900,n:LX('Vũ Trụ','Outer Space'),top:[110,120,255],bot:[190,175,255]},
 {m:2500,n:LX('Mặt Trăng','The Moon'),top:[120,170,255],bot:[225,215,255]},
 {m:3500,n:LX('Dải Ngân Hà','The Milky Way'),top:[200,120,255],bot:[255,195,235]}];
const zoneAt=m=>{let z=ZONES[0];for(const x of ZONES)if(m>=x.m)z=x;return z};
const LEVELS=[LX('Hạt mầm','Seedling'),'Chim non',LX('Mây nhỏ','Little Cloud'),LX('Nhà leo mây','Cloud Climber'),LX('Phi công nhí','Young Pilot'),LX('Nhà thám hiểm','Explorer'),LX('Phi hành gia','Astronaut'),LX('Ngôi sao sáng','Bright Star'),LX('Huyền thoại bầu trời','Sky Legend')];
function levelOf(xp){let lv=1,need=30,acc=0;while(xp>=acc+need){acc+=need;lv++;need=Math.round(need*1.35)}return{lv,cur:xp-acc,need,title:LEVELS[Math.min(LEVELS.length-1,Math.floor((lv-1)/3))]}}
// id, biểu tượng, màu, tên, mô tả, thưởng
const BADGES=[
 ['first','sparkle','blue',LX('Cú nhảy đầu tiên','First Jump'),LX('Trả lời đúng câu đầu tiên','Get your first answer right'),10],
 ['s5','flame','orange',LX('Nóng tay','Warming Up'),LX('5 câu đúng liên tiếp','5 right answers in a row'),20],
 ['s10','flame','pink',LX('Sao chổi','Comet'),LX('10 câu đúng liên tiếp','10 right answers in a row'),40],
 ['s20','rocket','purple',LX('Tên lửa','Rocket'),LX('20 câu đúng liên tiếp','20 right answers in a row'),80],
 ['h100','cloud','blue',LX('Chạm mây','Touch the Clouds'),LX('Lên 100 m trong một lượt','Reach 100 m in one round'),20],
 ['h300','up','teal',LX('Cưỡi cầu vồng','Rainbow Rider'),LX('Lên 300 m trong một lượt','Reach 300 m in one round'),30],
 ['h600','up','green',LX('Khinh khí cầu','Hot-Air Balloon'),LX('Lên 600 m trong một lượt','Reach 600 m in one round'),50],
 ['h1000','star','gold',LX('Chạm tới sao','Reach the Stars'),LX('Lên 1000 m trong một lượt','Reach 1000 m in one round'),80],
 ['h1600','planet','purple',LX('Phi hành gia','Astronaut'),LX('Lên 1600 m trong một lượt','Reach 1600 m in one round'),120],
 ['h2500','moon','gold',LX('Lên Mặt Trăng','To the Moon'),LX('Lên 2500 m trong một lượt','Reach 2500 m in one round'),200],
 ['t100','book','green',LX('Chăm chỉ','Hard Worker'),LX('Tổng cộng 100 câu đúng','100 right answers in total'),30],
 ['t500','book','blue',LX('Mọt sách nhí','Little Bookworm'),LX('Tổng cộng 500 câu đúng','500 right answers in total'),80],
 ['t2000','calc','purple',LX('Thần đồng toán','Maths Whiz'),LX('Tổng cộng 2000 câu đúng','2000 right answers in total'),200],
 ['fast','bolt','orange',LX('Tia chớp','Lightning Fast'),LX('5 câu đúng thật nhanh trong một lượt','5 quick right answers in one round'),30],
 ['perfect','gem','teal',LX('Không tì vết','Flawless'),LX('Đúng hết, ít nhất 12 câu trong một lượt','All right, at least 12 questions in one round'),60],
 ['friend','users','pink',LX('Bạn đồng hành','Buddy'),LX('Chơi phòng cùng bạn lần đầu','Play in a room with friends for the first time'),30],
 ['host','home','blue',LX('Trưởng nhóm','Team Leader'),LX('Tạo phòng và chơi cùng bạn','Create a room and play with friends'),30],
 ['roomwin','trophy','gold',LX('Vua leo mây','Cloud King'),LX('Về nhất trong phòng từ 3 người','Come first in a room of 3 or more'),100],
 ['duo','phone','orange',LX('Song đấu','Head to Head'),LX('Chơi xong một trận 2 bạn 1 máy','Finish a 2-player match on one device'),40],
 ['d3','cal','green',LX('Ba ngày liền','Three Days in a Row'),LX('Chơi 3 ngày liên tiếp','Play 3 days in a row'),40],
 ['d7','cal','pink',LX('Cả tuần chăm','Busy Week'),LX('Chơi 7 ngày liên tiếp','Play 7 days in a row'),100],
 ['shop','bag','orange',LX('Sành điệu','Stylish'),LX('Mua món đầu tiên ở cửa hàng','Buy your first item in the shop'),20],
 ['col5','heart','pink',LX('Nhà sưu tầm','Collector'),LX('Có 5 màu Mây Bông','Own 5 Puffy colours'),50],
 ['grades','medal','teal',LX('Leo đủ 5 lớp','All 5 Grades'),LX('Chơi một lượt ở mỗi lớp từ 1 đến 5','Play a round in each grade from 1 to 5'),60],
 ['rich','star','gold',LX('Hũ sao đầy','Star Jar'),LX('Nhặt được tổng cộng 1000 sao','Collect 1000 stars in total'),60],
 ['mis','target','green',LX('Xong nhiệm vụ','Missions Done'),LX('Hoàn thành cả 3 nhiệm vụ trong ngày','Finish all 3 missions in a day'),40]];
const MISSIONS=[['c20',LX('Trả lời đúng 20 câu','Answer 20 questions right'),20],['c40',LX('Trả lời đúng 40 câu','Answer 40 questions right'),40],['h300',LX('Lên 300 m trong một lượt','Reach 300 m in one round'),1],
 ['s7',LX('Đạt chuỗi 7 câu đúng','Get a streak of 7'),1],['r3',LX('Chơi 3 lượt','Play 3 rounds'),3],['fr',LX('Chơi cùng bạn 1 lần','Play with friends once'),1],['st50',LX('Nhặt 50 sao','Collect 50 stars'),50],['fast5',LX('Trả lời nhanh 5 câu','Answer 5 questions quickly'),5]];

/* ================== LƯU TRỮ ================== */
const KEY='duamay-v2';
function defState(){return{v:2,id:Math.random().toString(36).slice(2,10),name:null,tag:rnd(10,99),skin:'trang',hat:'',trail:'',grade:null,hk:0,dur:120,sound:true,
 stars:50,owned:{skin:['trang','hong','vang','xanhla'],hat:[''],trail:['']},items:{spring:1,clock:1,shield:1,half:1},
 st:{correct:0,ans:0,rounds:0,best:0,bestStreak:0,rooms:0,hosted:0,roomWins:0,duoWins:0,grades:{},lastDay:'',dayStreak:0,buys:0,earned:0},
 badges:{},mis:{day:'',list:[]}}}
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===2){const d=defState();return Object.assign(d,s,{owned:Object.assign(d.owned,s.owned),items:Object.assign(d.items,s.items),st:Object.assign(d.st,s.st)})}}catch(e){}return defState()}
function save(){try{const j=JSON.stringify(S);localStorage.setItem(KEY,j);native('store',j)}catch(e){}}

/* ================== ÂM THANH ================== */
let AC=null;
function tone(fs,dur=.1,type='triangle',vol=.16){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();let t=AC.currentTime;fs.forEach(f=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur);t+=dur*.85})}catch(e){}}
const sJump=n=>tone(n>1?[523,659,784,1046].slice(0,Math.min(4,n+1)):[523,784],.09);
const sBad=()=>tone([330,247],.16,'sine');
const sStar=()=>tone([1318,1760],.07,'sine',.12);
const sWin=()=>tone([523,659,784,1046,1318],.13);
const sBeep=()=>tone([660],.12,'square',.08);
function speak(t){try{speechSynthesis.cancel();if(EN){const x=t.replace(/<[^>]+>/g,' ').replace(/☐/g,' blank ').replace(/\?/g,' what ').replace(/\+/g,' plus ').replace(/−/g,' minus ').replace(/=/g,' equals ').replace(/×/g,' times ').replace(/÷/g,' divided by ');const u=new SpeechSynthesisUtterance(x);u.lang='en-US';u.rate=.9;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('en'));if(v)u.voice=v;speechSynthesis.speak(u);return}const x=t.replace(/<[^>]+>/g,' ').replace(/☐/g,' ô trống ').replace(/\?/g,' mấy ').replace(/\+/g,' cộng ').replace(/−/g,' trừ ').replace(/=/g,' bằng ').replace(/×/g,' nhân ').replace(/ : /g,' chia ');const u=new SpeechSynthesisUtterance(x);u.lang='vi-VN';u.rate=.85;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('vi'));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}

/* ================== THÔNG BÁO, HỘP THOẠI ================== */
const toastQ=[];let toastBusy=false;
function toast(icon,html){toastQ.push([icon,html]);if(!toastBusy)nextToast()}
function nextToast(){const t=$('#toast');const x=toastQ.shift();if(!x){toastBusy=false;return}toastBusy=true;t.innerHTML=`<span class="ti">${x[0]}</span><span>${x[1]}</span>`;t.classList.add('on');setTimeout(()=>{t.classList.remove('on');setTimeout(nextToast,380)},2100)}
function confetti(n=40){const C=['#ffd95e','#ff5fa2','#5aa9ff','#4ee39a','#b79bff','#fff'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='conf';d.style.background=pickOne(C);d.style.left=rnd(0,98)+'vw';d.style.width=d.style.height=rnd(7,12)+'px';if(i%3)d.style.borderRadius='50%';d.style.animationDuration=(rnd(18,34)/10)+'s';d.style.animationDelay=(rnd(0,8)/10)+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),4600)}}
function sheet(html,onclose){const m=document.createElement('div');m.className='mask';m.innerHTML=`<div class="sheet">${html}</div>`;m.addEventListener('click',e=>{if(e.target===m){m.remove();onclose&&onclose()}});document.body.appendChild(m);return m}
function ask(art,msg,yes,no){return new Promise(res=>{const m=sheet(`<div class="ask-art">${art}</div><p class="ask-msg">${msg}</p><div class="row"><button class="ghost sp" data-a="0">${no}</button><button class="cta sp" data-a="1">${yes}</button></div>`,()=>res(false));m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{m.remove();res(b.dataset.a==='1')})})}
const me=o=>ART.mascot(S.skin,S.hat,o||{});

/* ================== HUY HIỆU & NHIỆM VỤ ================== */
function award(id){if(S.badges[id])return false;const b=BADGES.find(x=>x[0]===id);if(!b)return false;S.badges[id]=today();S.stars+=b[5];toast(ART.medal(b[1],b[2],true),LX(`<b>Huy hiệu mới: ${b[3]}</b><small>+${b[5]} sao</small>`,`<b>New badge: ${b[3]}</b><small>+${b[5]} stars</small>`));sWin();haptic('success');return true}
function ensureMissions(){const d=today();if(S.mis.day===d&&S.mis.list.length)return;let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const pool=MISSIONS.slice();const list=[];while(list.length<3){h=(h*1103515245+12345)>>>0;const m=pool.splice(h%pool.length,1)[0];list.push({id:m[0],t:m[1],goal:m[2],p:0,done:false})}S.mis={day:d,list};save()}
function misAdd(id,v,isMax){ensureMissions();let fin=false;for(const m of S.mis.list){if(m.id!==id||m.done)continue;m.p=isMax?Math.max(m.p,v):m.p+v;if(m.p>=m.goal){m.p=m.goal;m.done=true;S.stars+=30;toast(ic('check','tg'),LX(`<b>Xong nhiệm vụ!</b><small>${m.t} · +30 sao</small>`,`<b>Mission done!</b><small>${m.t} · +30 stars</small>`));fin=true}}if(fin&&S.mis.list.every(m=>m.done))award('mis')}
function markDay(){const d=today();if(S.st.lastDay===d)return;const yd=dstr(new Date(Date.now()-864e5));S.st.dayStreak=S.st.lastDay===yd?S.st.dayStreak+1:1;S.st.lastDay=d;if(S.st.dayStreak>=3)award('d3');if(S.st.dayStreak>=7)award('d7')}
function checkCollection(){if(S.owned.skin.length>=5)award('col5');if(S.st.earned>=1000)award('rich');if(Object.keys(S.st.grades).length>=5)award('grades');const t=S.st.correct;if(t>=100)award('t100');if(t>=500)award('t500');if(t>=2000)award('t2000')}

/* ================== SÂN CHƠI: LEO MÂY (canvas) ================== */
const frac=x=>x-Math.floor(x);
const hsh=(i,s)=>frac(Math.sin(i*12.9898+s*78.233)*43758.5453);
const mix=(a,b,t)=>a.map((v,k)=>Math.round(v+(b[k]-v)*t));
const rgb=(c,a)=>a===undefined?`rgb(${c[0]},${c[1]},${c[2]})`:`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ACTIVE=new Set();let rafOn=false;
function loop(t){if(!ACTIVE.size){rafOn=false;return}ACTIVE.forEach(c=>c.draw(t));requestAnimationFrame(loop)}
function starPath(c,x,y,R,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath()}
function heartPath(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.35);c.bezierCurveTo(x-s*1.1,y-s*.4,x-s*.4,y-s*1.1,x,y-s*.45);c.bezierCurveTo(x+s*.4,y-s*1.1,x+s*1.1,y-s*.4,x,y+s*.35);c.closePath()}
function puff(c,x,y,w,col){const h=w*.36;c.fillStyle=col;c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,7);c.ellipse(x-w*.2,y-h*.35,w*.22,h*.45,0,0,7);c.ellipse(x+w*.14,y-h*.42,w*.26,h*.52,0,0,7);c.fill()}
const RAIN=['#ff3b5c','#ff8c1a','#ffd60a','#2ecc71','#1e90ff','#8a4fff'];
class Climber{
 constructor(cv,o={}){this.cv=cv;this.ctx=cv.getContext('2d');this.small=!!o.small;this.skin=o.skin||S.skin;this.hat=o.hat!==undefined?o.hat:S.hat;this.trail=o.trail!==undefined?o.trail:S.trail;
  this.seed=o.seed||rnd(1,999);this.pos=0;this.from=0;this.to=0;this.t0=0;this.dur=1;this.cam=0;this.shake=-9999;this.land=0;this.got={};this.parts=[];this.rivals=[];this.lastZone=0;this.onZone=null;this.dpr=Math.min(3,window.devicePixelRatio||1);this.happy=0}
 start(){ACTIVE.add(this);if(!rafOn){rafOn=true;requestAnimationFrame(loop)}}
 stop(){ACTIVE.delete(this)}
 get meters(){return this.pos*STEP_M}
 xAt(i){return i===0?.5:.2+.6*hsh(i,this.seed)}
 starAt(i){if(i<2)return 0;const h=hsh(i,this.seed+7);return h<.05?5:h<.36?1:0}
 jump(n){const a=this.pos,b=a+n;let got=0;for(let i=a+1;i<=b;i++){const s=this.starAt(i);if(s&&!this.got[i]){this.got[i]=1;got+=s;this.parts.push({i,t:performance.now(),gem:s===5})}}
  this.from=this.anim();this.to=b;this.pos=b;this.t0=performance.now();this.dur=420+90*Math.min(n,4);this.happy=this.t0;
  const z=ZONES.indexOf(zoneAt(b*STEP_M));if(z>this.lastZone){this.lastZone=z;if(this.onZone)setTimeout(()=>this.onZone(ZONES[z]),this.dur)}return got}
 wrong(){this.shake=performance.now()}
 anim(){const t=Math.min(1,(performance.now()-this.t0)/this.dur);return this.from+(this.to-this.from)*(1-Math.pow(1-t,2))}
 size(){const r=this.cv.getBoundingClientRect();const w=Math.round(r.width*this.dpr),h=Math.round(r.height*this.dpr);if(w&&h&&(this.cv.width!==w||this.cv.height!==h)){this.cv.width=w;this.cv.height=h}return[r.width,r.height]}
 draw(now){const [W,H]=this.size();if(!W)return;const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);
  const GAP=Math.max(44,Math.min(96,H*.16)),base=H*.8;
  const t=Math.min(1,(now-this.t0)/this.dur),idx=this.from+(this.to-this.from)*(1-Math.pow(1-t,2));
  this.cam+=(idx-this.cam)*.09;const cam=this.cam;const sy=i=>base-(i-cam)*GAP;
  // trời
  const m=cam*STEP_M;let zi=0;for(let k=0;k<ZONES.length;k++)if(m>=ZONES[k].m)zi=k;const z=ZONES[zi],nz=ZONES[Math.min(ZONES.length-1,zi+1)];
  const tt=nz===z?0:Math.max(0,Math.min(1,((m-z.m)/(nz.m-z.m)-.6)/.4));
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,rgb(mix(z.top,nz.top,tt)));g.addColorStop(1,rgb(mix(z.bot,nz.bot,tt)));c.fillStyle=g;c.fillRect(0,0,W,H);
  if(m<900){const sx=W*.84,syy=H*.13+cam*GAP*.12,r=Math.min(W,H)*.07;if(syy<H+r*3){c.save();c.translate(sx,syy);c.rotate(now/6000);c.fillStyle='rgba(255,214,60,.55)';for(let j=0;j<10;j++){c.rotate(Math.PI/5);c.beginPath();c.moveTo(r*1.15,-r*.18);c.lineTo(r*1.7,0);c.lineTo(r*1.15,r*.18);c.fill()}c.restore();const sg=c.createRadialGradient(sx-r*.3,syy-r*.3,r*.1,sx,syy,r);sg.addColorStop(0,'#fff6b0');sg.addColorStop(1,'#ffc928');c.fillStyle=sg;c.beginPath();c.arc(sx,syy,r,0,7);c.fill()}}
  if(zi>=5){c.fillStyle='#fff';for(let k=0;k<50;k++){const x=hsh(k,3)*W,y=frac(hsh(k,5)+cam*.003)*H;c.globalAlpha=(zi>=6?.85:.35)*(.5+.5*Math.sin(now/500+k));c.beginPath();c.arc(x,y,hsh(k,9)*1.4+.6,0,7);c.fill()}c.globalAlpha=1}
  const top=cam+base/GAP+1,bot=cam-(H-base)/GAP-1;
  // cảnh xa theo từng vùng
  for(let k=Math.floor(bot/1.6)-1;k<=Math.ceil(top/1.6)+1;k++){if(k<1)continue;const wi=k*1.6+.8,y=base-(wi-cam)*GAP;const zz=ZONES.indexOf(zoneAt(wi*STEP_M));const side=hsh(k,13)<.5;const x=(side?.04+hsh(k,17)*.18:.78+hsh(k,17)*.18)*W;
   if(zz<=2){if(k%3===0){const col=RAIN[k%6];c.globalAlpha=.85;c.fillStyle=col;c.beginPath();c.ellipse(x,y,11,14,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(x-4,y-5,3,5,-.4,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y+14);c.quadraticCurveTo(x+4,y+24,x,y+34);c.stroke();c.globalAlpha=1}else puff(c,x,y,W*.16,'rgba(255,255,255,.45)')}
   else if(zz===3){c.globalAlpha=.35;RAIN.forEach((col,j)=>{c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(x,y+22,26-j*4,Math.PI,0);c.stroke()});c.globalAlpha=1}
   else if(zz===4||zz===5){const col=RAIN[k%6];c.globalAlpha=.85;c.fillStyle=col;c.beginPath();c.ellipse(x,y,10,13,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y+13);c.lineTo(x,y+30);c.stroke();c.globalAlpha=1}
   else if(zz>=7&&k%3===0){c.globalAlpha=.55;c.fillStyle=RAIN[(k*2)%6];c.beginPath();c.arc(x,y,9,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,16,4,-.3,0,7);c.stroke();c.globalAlpha=1}}
  // mặt đất
  const gy=sy(0)+GAP*.3;if(gy<H+60){c.fillStyle='#62d26f';c.beginPath();c.ellipse(W/2,gy+50,W*.95,70,0,0,7);c.fill();c.fillStyle='#7fe08a';c.beginPath();c.ellipse(W/2,gy+46,W*.8,56,0,0,7);c.fill();
   for(let k=0;k<7;k++){const x=W*(.08+k*.14),y=gy+8+hsh(k,4)*14;c.fillStyle=RAIN[k%6];c.beginPath();c.arc(x,y,4,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,1.6,0,7);c.fill()}}
  // cột mốc vùng
  c.textAlign='center';c.textBaseline='middle';
  for(const zz of ZONES){if(!zz.m)continue;const y=sy(zz.m/STEP_M)+GAP*.5;if(y<-20||y>H+20)continue;c.strokeStyle='rgba(255,255,255,.4)';c.setLineDash([5,7]);c.lineWidth=1.5;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();c.setLineDash([]);
   const label=`${zz.n} · ${zz.m} m`;c.font=`700 ${this.small?10:12}px Quicksand,sans-serif`;const tw=c.measureText(label).width+16;c.fillStyle='rgba(30,70,160,.45)';c.beginPath();c.roundRect?c.roundRect(8,y-20,tw,18,9):c.rect(8,y-20,tw,18);c.fill();c.fillStyle='#fff';c.fillText(label,8+tw/2,y-11)}
  // mây
  const cw=Math.max(70,Math.min(140,W*.3))*(this.small?.85:1),chh=cw*.36;
  for(let i=Math.max(1,Math.floor(bot));i<=Math.ceil(top);i++){const x=this.xAt(i)*W,y=sy(i);const space=i*STEP_M>=1400;
   let wob=0;if(i===this.pos&&now-this.shake<450)wob=Math.sin((now-this.shake)/30)*5;
   c.save();c.shadowColor='rgba(30,40,120,.22)';c.shadowOffsetY=5;c.shadowBlur=8;puff(c,x+wob,y,cw,space?'#e2d6ff':'#fff');c.restore();
   c.fillStyle=space?'rgba(150,120,255,.25)':'rgba(120,170,255,.22)';c.beginPath();c.ellipse(x+wob,y+chh*.22,cw*.38,chh*.18,0,0,7);c.fill();
   const s=this.starAt(i);if(s&&!this.got[i]){const yy=y-chh-10+Math.sin(now/300+i)*3,r=this.small?8:11;
    if(s===5){c.fillStyle='#7df0ff';c.strokeStyle='#3c2850';c.lineWidth=2;c.beginPath();c.moveTo(x,yy-r);c.lineTo(x+r*.85,yy-r*.2);c.lineTo(x,yy+r);c.lineTo(x-r*.85,yy-r*.2);c.closePath();c.fill();c.stroke()}
    else{c.fillStyle='#ffd60a';c.strokeStyle='#3c2850';c.lineWidth=2;starPath(c,x,yy,r,r*.45);c.fill();c.stroke()}}}
  // bạn cùng chơi
  const rs=this.small?30:44;
  this.rivals.forEach((r,k)=>{const y=sy(r.pos);if(y<-30||y>H+30)return;const x=this.xAt(r.pos)*W+(k%2?cw*.36:-cw*.36);const im=ART.mascotImg(r.skin||'trang',r.hat||'');
   c.globalAlpha=.75;if(im.complete&&im.naturalWidth)c.drawImage(im,x-rs/2,y-chh*.45-rs,rs,rs);c.globalAlpha=1;
   c.font=`700 ${this.small?9:11}px Quicksand,sans-serif`;const tw=c.measureText(r.name).width+10;c.fillStyle='rgba(30,70,160,.6)';c.beginPath();c.roundRect?c.roundRect(x-tw/2,y-chh*.45-rs-16,tw,14,7):c.rect(x-tw/2,y-chh*.45-rs-16,tw,14);c.fill();c.fillStyle='#fff';c.fillText(r.name,x,y-chh*.45-rs-9)});
  // nhân vật
  const a=Math.floor(idx),b=Math.ceil(idx),f=idx-a;const cx=(this.xAt(a)*(1-f)+this.xAt(b)*f)*W;
  let cy=sy(idx)-chh*.45;const hop=t<1?Math.sin(Math.PI*t)*GAP*.9:0;cy-=hop;
  if(t>=1&&this.land<this.t0)this.land=now;
  const sq=now-this.land<170?1-.16*Math.sin(Math.PI*(now-this.land)/170):1;
  const sz=this.small?54:Math.max(70,Math.min(112,H*.2));let sx=0;const sad=now-this.shake<700;if(now-this.shake<450)sx=Math.sin((now-this.shake)/25)*6;
  if(this.trail&&t<1&&Math.random()<.6)this.parts.push({x:cx+rnd(-12,12),y:cy-sz*.1,t:now,tr:this.trail,col:pickOne(RAIN)});
  const im=ART.mascotImg(this.skin,this.hat,sad?'sad':'');
  c.save();c.translate(cx+sx,cy);c.scale(2-sq,sq);if(im.complete&&im.naturalWidth)c.drawImage(im,-sz/2,-sz,sz,sz);c.restore();
  // hạt
  this.parts=this.parts.filter(p=>now-p.t<900);
  for(const p of this.parts){const k=(now-p.t)/900;c.globalAlpha=1-k;
   if(p.tr){const x=p.x,y=p.y+k*36,s=this.small?4:6;c.fillStyle=p.col;
    if(p.tr==='lapanh'){c.fillStyle='#fff';c.beginPath();c.moveTo(x,y-s*1.4);c.quadraticCurveTo(x,y,x+s*1.4,y);c.quadraticCurveTo(x,y,x,y+s*1.4);c.quadraticCurveTo(x,y,x-s*1.4,y);c.quadraticCurveTo(x,y,x,y-s*1.4);c.fill()}
    else if(p.tr==='bongbong'){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.5;c.beginPath();c.arc(x,y,s,0,7);c.stroke()}
    else if(p.tr==='sao'){c.fillStyle='#ffd60a';starPath(c,x,y,s,s*.45);c.fill()}
    else if(p.tr==='tim'){c.fillStyle='#ff5fa2';heartPath(c,x,y,s);c.fill()}
    else if(p.tr==='cauvong'){c.beginPath();c.arc(x,y,s*.9,0,7);c.fill()}}
   else{const x=this.xAt(p.i)*W,y=sy(p.i)-chh-12-k*50,r=this.small?9:12;c.fillStyle=p.gem?'#7df0ff':'#ffd60a';starPath(c,x,y,r,r*.45);c.fill();c.font=`700 ${this.small?11:14}px Quicksand,sans-serif`;c.fillStyle='#fff';c.fillText(p.gem?'+5':'+1',x+r+12,y)}}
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
  this.qa.innerHTML=LX(`<div class="q">${this.grade<=2&&!this.simple?`<button class="spk" aria-label="Đọc đề">${ic('sound')}</button>`:''}<div class="qtext">${q.text}</div>${q.visual?`<div class="visual">${q.visual}</div>`:''}</div>
  <div class="opts n${q.opts.length}">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><i>${'ABCD'[i]}</i><span>${o.l}</span></button>`).join('')}</div>`,`<div class="q">${this.grade<=2&&!this.simple?`<button class="spk" aria-label="Read aloud">${ic('sound')}</button>`:''}<div class="qtext">${q.text}</div>${q.visual?`<div class="visual">${q.visual}</div>`:''}</div>
  <div class="opts n${q.opts.length}">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><i>${'ABCD'[i]}</i><span>${o.l}</span></button>`).join('')}</div>`);
  this.qa.querySelectorAll('.opt').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();this.answer(+b.dataset.i,b)}));
  const sp=this.qa.querySelector('.spk');if(sp)sp.onclick=()=>speak(q.text)}
 answer(i,el){if(this.locked||this.over)return;this.locked=true;const q=this.q,ok=q.opts[i].v===q.ans;const dt=(performance.now()-this.t)/1000;
  const btns=[...this.qa.querySelectorAll('.opt')];
  if(ok){this.correct++;this.streak++;this.bestStreak=Math.max(this.bestStreak,this.streak);
   let n=1,msg=pickOne([LX('Đúng rồi!','Correct!'),LX('Giỏi quá!','Great job!'),LX('Tuyệt!','Awesome!'),LX('Chính xác!','Exactly!'),LX('Hay lắm!','Well done!')]);
   if(this.streak>=6){n=3;msg=LX(`Siêu nhảy! ×${this.streak}`,`Super jump! ×${this.streak}`)}else if(this.streak>=3){n=2;msg=LX(`Nhảy đôi! ×${this.streak}`,`Double jump! ×${this.streak}`)}
   if(this.spring>0){n++;this.spring--;this.onItems&&this.onItems()}
   let st=1;if(dt<3.5){st++;this.fastN++;msg+=LX(' · Nhanh!',' · Fast!')}
   st+=this.climber.jump(n);this.stars+=st;el.classList.add('ok');sJump(n);if(st>1)setTimeout(sStar,250);haptic('light');
   this.fb(msg);this.onScore&&this.onScore(this);if(this.live)liveBadges(this);
   setTimeout(()=>this.next(),380)}
  else{this.wrongN++;el.classList.add('bad');btns.forEach(b=>{if(q.opts[+b.dataset.i].v===q.ans)b.classList.add('ok')});
   if(this.shield){this.shield=false;this.fb(LX('Khiên đỡ rồi!','Shield saved you!'));this.onItems&&this.onItems()}else{this.streak=0;this.fb(pickOne([LX('Ôi, chưa đúng!','Oops, not quite!'),LX('Cố lên nào!','Keep going!'),LX('Suýt nữa!','So close!')]))}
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
let CUR=null;
function stopAll(){if(CUR&&CUR.stop)CUR.stop();CUR=null;ACTIVE.clear();try{speechSynthesis.cancel()}catch(e){}}
const mini=(skin,hat,cls)=>`<span class="mini ${cls||''}">${ART.mascot(skin,hat||'',{})}</span>`;
function tabbar(cur){const T=[['home','home',LX('Chơi','Play'),home],['ach','trophy',LX('Thành tích','Awards'),achScr],['shop','bag',LX('Cửa hàng','Shop'),()=>shop('skin')],['set','gear',LX('Cài đặt','Settings'),settings]];
 return{html:`<nav id="bar">${T.map(([k,i,n])=>`<button data-tab="${k}" ${k===cur?'aria-current="page"':''}>${ic(i)}<span>${n}</span></button>`).join('')}</nav>`,
  bind(){app().querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const t=T.find(x=>x[0]===b.dataset.tab);if(t&&t[0]!==cur)t[3]()})}}}
function page(html,tab){const tb=tab?tabbar(tab):null;app().innerHTML=`<div class="scr${tab?' has-bar':''}">${html}</div>${tb?tb.html:''}`;if(tb)tb.bind()}
const backBtn=id=>LX(`<button class="iconbtn" id="${id}" aria-label="Quay lại">${ic('back')}</button>`,`<button class="iconbtn" id="${id}" aria-label="Back">${ic('back')}</button>`);

function home(){stopAll();if(!S.name)return onboard();ensureMissions();const L=levelOf(S.st.correct);
 const tips=[LX(`Cấp ${L.lv} · ${L.title}. Còn ${L.need-L.cur} câu đúng nữa là lên cấp ${L.lv+1}.`,`Level ${L.lv} · ${L.title}. ${L.need-L.cur} more right answers to reach level ${L.lv+1}.`),LX('Đúng liền 3 câu được nhảy đôi, 6 câu là siêu nhảy!','3 right in a row gives a double jump, 6 gives a super jump!'),LX(`Kỷ lục của bạn: ${S.st.best} m. Thử vượt qua nhé!`,`Your best: ${S.st.best} m. Can you beat it?`),LX('Rủ bạn vào phòng bằng mã 4 số để đua xem ai lên cao hơn.','Invite friends to a room with a 4-digit code and race to see who climbs higher.')];
 const mis=S.mis.list.find(m=>!m.done);if(mis)tips.push(LX(`Nhiệm vụ hôm nay: ${mis.t} (${mis.p}/${mis.goal}).`,`Today's mission: ${mis.t} (${mis.p}/${mis.goal}).`));
 page(LX(`<div class="hdr"><h1>${APP_NAME}</h1><p class="sub">Trả lời đúng là nhảy lên mây</p></div>
 <div class="stats3"><span>${ic('star','ty')}<b>${S.stars}</b></span><span>${ic('up')}<b>${S.st.best} m</b></span><button id="hGr">${ic('book')}<b>Lớp ${S.grade}</b></button></div>
 <div class="say"><b>Chào ${esc(S.name)}!</b>${pickOne(tips)}</div>
 <button class="hero" id="hMe" aria-label="Đổi màu Mây Bông">${me({blink:1})}</button>
 <div class="grow"></div>
 <button class="cta" id="bSolo">${ic('play')} Leo luôn · ${S.dur/60} phút</button>
 <button class="ghost" id="bFr">${ic('users')} Chơi cùng bạn</button>`,`<div class="hdr"><h1>${APP_NAME}</h1><p class="sub">Answer right to jump up the clouds</p></div>
 <div class="stats3"><span>${ic('star','ty')}<b>${S.stars}</b></span><span>${ic('up')}<b>${S.st.best} m</b></span><button id="hGr">${ic('book')}<b>Grade ${S.grade}</b></button></div>
 <div class="say"><b>Hi ${esc(S.name)}!</b>${pickOne(tips)}</div>
 <button class="hero" id="hMe" aria-label="Change Puffy's colour">${me({blink:1})}</button>
 <div class="grow"></div>
 <button class="cta" id="bSolo">${ic('play')} Climb now · ${S.dur/60} min</button>
 <button class="ghost" id="bFr">${ic('users')} Play with friends</button>`),'home');
 $('#bSolo').onclick=()=>solo();$('#bFr').onclick=friends;$('#hGr').onclick=()=>gradePick(home);$('#hMe').onclick=()=>shop('skin')}

function onboard(){let nm=S.name||null,sk=S.skin;
 const draw=()=>{page(LX(`<div class="hdr"><h1>Chào bạn nhỏ!</h1><p class="sub">Chọn màu Mây Bông và biệt danh của bạn</p></div>
 <div class="hero sm">${ART.mascot(sk,'',{blink:1})}</div>
 <div class="swatches">${ART.SKINS.filter(s=>!s.p).map(s=>`<button class="sw${s.id===sk?' on':''}" data-s="${s.id}" aria-label="${s.n}">${mini(s.id)}</button>`).join('')}</div>
 <p class="lbl">Biệt danh</p><div class="grid3">${NAMES.map(n=>`<button class="chip${n===nm?' on':''}" data-n="${n}">${n}</button>`).join('')}</div>
 <button class="cta" id="oGo" style="margin-top:18px" ${nm?'':'disabled'}>Tiếp tục</button>
 <p class="note">Biệt danh chọn sẵn, không cần gõ chữ. App không hỏi tên thật.</p>`,`<div class="hdr"><h1>Hi there!</h1><p class="sub">Pick a colour for Puffy and your nickname</p></div>
 <div class="hero sm">${ART.mascot(sk,'',{blink:1})}</div>
 <div class="swatches">${ART.SKINS.filter(s=>!s.p).map(s=>`<button class="sw${s.id===sk?' on':''}" data-s="${s.id}" aria-label="${s.n}">${mini(s.id)}</button>`).join('')}</div>
 <p class="lbl">Nickname</p><div class="grid3">${NAMES.map(n=>`<button class="chip${n===nm?' on':''}" data-n="${n}">${n}</button>`).join('')}</div>
 <button class="cta" id="oGo" style="margin-top:18px" ${nm?'':'disabled'}>Continue</button>
 <p class="note">Nicknames are ready-made, no typing needed. The app never asks for a real name.</p>`));
 app().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sk=b.dataset.s;draw()});
 app().querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nm=b.dataset.n;app().querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b));$('#oGo').disabled=false});
 $('#oGo').onclick=()=>{S.name=nm;S.skin=sk;if(!S.owned.skin.includes(sk))S.owned.skin.push(sk);save();if(!S.grade)gradePick(home);else home()}};draw()}

function gradePick(after){page(LX(`<div class="top">${S.grade?backBtn('gB'):''}<h2>Bạn học lớp mấy?</h2></div>
 ${[1,2,3,4,5].map(g=>`<button class="row-card${S.grade===g?' on':''}" data-g="${g}"><span class="num">${g}</span><span class="sp"><b>Lớp ${g}</b><small>${QB.info[g]}</small></span>${S.grade===g?ic('check'):''}</button>`).join('')}
 <p class="note">Câu hỏi bám theo chương trình Toán tiểu học. Đổi lớp lúc nào cũng được.</p>`,`<div class="top">${S.grade?backBtn('gB'):''}<h2>Which grade are you in?</h2></div>
 ${[1,2,3,4,5].map(g=>`<button class="row-card${S.grade===g?' on':''}" data-g="${g}"><span class="num">${g}</span><span class="sp"><b>Grade ${g}</b><small>${QB.info[g]}</small></span>${S.grade===g?ic('check'):''}</button>`).join('')}
 <p class="note">Questions follow the primary school maths curriculum. You can change grade at any time.</p>`));
 const b=$('#gB');if(b)b.onclick=after;app().querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{S.grade=+x.dataset.g;save();after()})}

function settings(){const seg=(k,arr)=>`<div class="seg">${arr.map(([v,l])=>`<button class="${S[k]===v?'on':''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 page(LX(`<div class="hdr"><h2>Cài đặt</h2></div>
 <p class="lbl">Thời gian mỗi lượt leo</p>${seg('dur',[[60,'1 phút'],[120,'2 phút'],[180,'3 phút']])}
 <p class="lbl">Phạm vi câu hỏi</p>${seg('hk',[[0,'Cả năm'],[1,'Học kì 1'],[2,'Học kì 2']])}
 <div class="list">
  <button class="li" id="sS">${ic(S.sound?'sound':'mute')}<span class="sp">Âm thanh</span><b>${S.sound?'Bật':'Tắt'}</b></button>
  <button class="li" id="sG">${ic('book')}<span class="sp">Lớp</span><b>Lớp ${S.grade}</b></button>
  <button class="li" id="sN">${ic('pen')}<span class="sp">Biệt danh</span><b>${esc(S.name)}</b></button>
 </div>
 <div class="glass about"><b>Về ${APP_NAME}</b><p>Trò chơi luyện Toán Lớp 1–5. Tiến độ, sao và huy hiệu lưu ngay trong máy. Không quảng cáo, không mua bằng tiền thật, không hỏi tên thật. Khi chơi phòng online, chỉ biệt danh, màu nhân vật và số mét được gửi tạm thời tới các bạn trong phòng, không lưu lại.</p><p class="note" style="text-align:left">Phát triển bởi gaconlonton · © 2026</p></div>`,`<div class="hdr"><h2>Settings</h2></div>
 <p class="lbl">Time per climb</p>${seg('dur',[[60,'1 min'],[120,'2 min'],[180,'3 min']])}
 <p class="lbl">Question range</p>${seg('hk',[[0,'Whole year'],[1,'Term 1'],[2,'Term 2']])}
 <div class="list">
  <button class="li" id="sS">${ic(S.sound?'sound':'mute')}<span class="sp">Sound</span><b>${S.sound?'On':'Off'}</b></button>
  <button class="li" id="sG">${ic('book')}<span class="sp">Grade</span><b>Grade ${S.grade}</b></button>
  <button class="li" id="sN">${ic('pen')}<span class="sp">Nickname</span><b>${esc(S.name)}</b></button>
 </div>
 <div class="glass about"><b>About ${APP_NAME}</b><p>A maths practice game for Grades 1–5. Progress, stars and badges are saved on this device. No ads, no real-money purchases, no real names. In online rooms, only your nickname, character colour and metres climbed are sent for the moment to the other players in the room, and nothing is kept.</p><p class="note" style="text-align:left">Made by gaconlonton · © 2026</p></div>`),'set');
 $('#sS').onclick=()=>{S.sound=!S.sound;save();settings()};$('#sN').onclick=onboard;$('#sG').onclick=()=>gradePick(settings);
 app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S[b.dataset.k]=+b.dataset.v;save();settings()})}

function achScr(){ensureMissions();const n=Object.keys(S.badges).length;
 page(LX(`<div class="hdr"><h2>Thành tích</h2><p class="sub">${n}/${BADGES.length} huy hiệu</p></div>
 <div class="stats3 big"><span><b>${S.st.best} m</b><small>Cao nhất</small></span><span><b>${S.st.correct}</b><small>Câu đúng</small></span><span><b>${S.st.bestStreak}</b><small>Chuỗi dài nhất</small></span></div>
 <p class="lbl">Nhiệm vụ hôm nay · +30 sao mỗi việc</p>
 <div class="list">${S.mis.list.map(m=>`<div class="li mis">${ic(m.done?'check':'target',m.done?'tg':'')}<span class="sp">${m.t}<i class="bar"><i style="width:${Math.round(m.p/m.goal*100)}%"></i></i></span><b>${m.p}/${m.goal}</b></div>`).join('')}</div>
 <p class="lbl">Huy hiệu</p>
 <div class="badges">${BADGES.map(b=>{const on=!!S.badges[b[0]];return`<div class="bd${on?'':' off'}">${ART.medal(b[1],b[2],on)}<b>${b[3]}</b><small>${b[4]}</small><em>${on?'Đã có':'+'+b[5]+' sao'}</em></div>`}).join('')}</div>`,`<div class="hdr"><h2>Awards</h2><p class="sub">${n}/${BADGES.length} badges</p></div>
 <div class="stats3 big"><span><b>${S.st.best} m</b><small>Best</small></span><span><b>${S.st.correct}</b><small>Right answers</small></span><span><b>${S.st.bestStreak}</b><small>Longest streak</small></span></div>
 <p class="lbl">Today's missions · +30 stars each</p>
 <div class="list">${S.mis.list.map(m=>`<div class="li mis">${ic(m.done?'check':'target',m.done?'tg':'')}<span class="sp">${m.t}<i class="bar"><i style="width:${Math.round(m.p/m.goal*100)}%"></i></i></span><b>${m.p}/${m.goal}</b></div>`).join('')}</div>
 <p class="lbl">Badges</p>
 <div class="badges">${BADGES.map(b=>{const on=!!S.badges[b[0]];return`<div class="bd${on?'':' off'}">${ART.medal(b[1],b[2],on)}<b>${b[3]}</b><small>${b[4]}</small><em>${on?'Earned':'+'+b[5]+' stars'}</em></div>`}).join('')}</div>`),'ach')}

function shop(tab){const tabs=[['skin',LX('Màu','Colours')],['hat',LX('Mũ','Hats')],['trail',LX('Vệt sáng','Trails')],['item',LX('Vật phẩm','Items')]];
 const TRIC={'':'x',lapanh:'sparkle',bongbong:'target',sao:'star',tim:'heart',cauvong:'cloud'};
 let body='';
 if(tab==='item')body=LX(`<div class="list">${Object.entries(ITEMS).map(([k,it])=>`<div class="li">${ic(it.ic)}<span class="sp"><b>${it.n}</b> <small class="dim">· có ${S.items[k]||0}</small><small>${it.d}</small></span><button class="price${S.stars<it.p?' poor':''}" data-buy="${k}">${ic('star')}${it.p}</button></div>`).join('')}</div><p class="note">Vật phẩm dùng trong lúc leo, bấm nút ở góc dưới màn chơi.</p>`,`<div class="list">${Object.entries(ITEMS).map(([k,it])=>`<div class="li">${ic(it.ic)}<span class="sp"><b>${it.n}</b> <small class="dim">· you have ${S.items[k]||0}</small><small>${it.d}</small></span><button class="price${S.stars<it.p?' poor':''}" data-buy="${k}">${ic('star')}${it.p}</button></div>`).join('')}</div><p class="note">Use items while climbing: tap the buttons at the bottom of the game screen.</p>`);
 else{const L=tab==='skin'?ART.SKINS:tab==='hat'?ART.HATS:ART.TRAILS;
  body=LX(`<div class="grid3 items">${L.map(x=>{const own=S.owned[tab].includes(x.id),on=S[tab]===x.id;
   const art=tab==='skin'?mini(x.id,S.hat):tab==='hat'?mini(S.skin,x.id):`<span class="trail-ic">${ic(TRIC[x.id]||'x')}</span>`;
   return`<button class="item${on?' on':''}" data-x="${x.id}" data-p="${x.p}">${art}<b>${x.n}</b><small>${on?'Đang dùng':own?'Của bạn':`${ic('star')}${x.p}`}</small></button>`}).join('')}</div>`,`<div class="grid3 items">${L.map(x=>{const own=S.owned[tab].includes(x.id),on=S[tab]===x.id;
   const art=tab==='skin'?mini(x.id,S.hat):tab==='hat'?mini(S.skin,x.id):`<span class="trail-ic">${ic(TRIC[x.id]||'x')}</span>`;
   return`<button class="item${on?' on':''}" data-x="${x.id}" data-p="${x.p}">${art}<b>${x.n}</b><small>${on?'In use':own?'Yours':`${ic('star')}${x.p}`}</small></button>`}).join('')}</div>`)}
 page(LX(`<div class="hdr row"><h2 class="sp">Cửa hàng</h2><span class="pill">${ic('star','ty')}${S.stars}</span></div>
 <div class="hero sm">${me({blink:1})}</div>
 <div class="seg">${tabs.map(([k,n])=>`<button class="${k===tab?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>${body}
 <p class="note">Sao nhặt được khi leo mây dùng để đổi đồ. Không dùng tiền thật.</p>`,`<div class="hdr row"><h2 class="sp">Shop</h2><span class="pill">${ic('star','ty')}${S.stars}</span></div>
 <div class="hero sm">${me({blink:1})}</div>
 <div class="seg">${tabs.map(([k,n])=>`<button class="${k===tab?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>${body}
 <p class="note">Stars you collect while climbing buy things here. No real money.</p>`),'shop');
 app().querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>shop(b.dataset.t));
 app().querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const x=b.dataset.x,p=+b.dataset.p;
  if(S.owned[tab].includes(x)){S[tab]=x;save();return shop(tab)}
  if(S.stars<p){toast(ic('star','ty'),LX(`Cần thêm ${p-S.stars} sao nữa. Leo mây để nhặt sao nhé!`,`You need ${p-S.stars} more stars. Climb to collect some!`));return}
  const prev=tab==='skin'?ART.mascot(x,S.hat):tab==='hat'?ART.mascot(S.skin,x):me();
  if(!await ask(prev,LX(`Đổi ${p} sao lấy món này?`,`Swap ${p} stars for this?`),LX('Đổi luôn','Swap now'),LX('Thôi','Not now')))return;S.stars-=p;S.owned[tab].push(x);S[tab]=x;S.st.buys++;award('shop');checkCollection();save();sWin();confetti(24);shop(tab)});
 app().querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,it=ITEMS[k];if(S.stars<it.p){toast(ic('star','ty'),LX(`Cần thêm ${it.p-S.stars} sao nữa.`,`You need ${it.p-S.stars} more stars.`));return}if((S.items[k]||0)>=9){toast(ic(it.ic),LX('Tối đa 9 cái mỗi loại.','You can hold up to 9 of each.'));return}S.stars-=it.p;S.items[k]=(S.items[k]||0)+1;S.st.buys++;award('shop');save();sStar();shop('item')})}

/* ================== MÀN LEO (một mình hoặc trong phòng) ================== */
const fmtT=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function hudHTML(small){return`<div class="hud"><button class="hb x" data-x>${ic('x')}</button><span class="hb tm">${ic('clock')}<b>0:00</b></span><span class="hb hm">${ic('up')}<b>0 m</b></span><span class="sp"></span><span class="hb sk">${ic('flame')}<b>0</b></span>${small?'':`<span class="hb sr">${ic('star','ty')}<b>0</b></span>`}</div>`}
function playScreen(o){stopAll();const room=o.mode==='room';
 app().innerHTML=`<div class="game"><div class="stage"><canvas></canvas>${hudHTML()}<div class="lb" id="lb" ${room?'':'hidden'}></div><div class="pw" id="pw"></div><div class="fb" id="fb"></div></div>
  <div class="qa" id="qa"></div><div class="cd" id="cd"></div></div>`;
 const cl=new Climber(app().querySelector('canvas'),{seed:o.seed});
 const r=new Round({grade:o.grade||S.grade,hk:room?0:S.hk,climber:cl,qa:$('#qa'),live:true});r.fbEl=$('#fb');
 cl.onZone=z=>{r.fb(LX(`Đã tới ${z.n}!`,`You reached ${z.n}!`))};
 let endAt=0,timer=null,done=false;const H=s=>app().querySelector('.hud '+s+' b');
 const hud=()=>{H('.hm').textContent=`${cl.meters} m`;H('.sk').textContent=r.streak;H('.sr').textContent=r.stars};
 r.onScore=()=>{hud();o.onScore&&o.onScore(r)};
 const pw=()=>{const used=k=>(k==='spring'&&r.spring>0)||(k==='shield'&&r.shield);$('#pw').innerHTML=Object.entries(ITEMS).filter(([k])=>!(room&&k==='clock')).map(([k,it])=>`<button data-k="${k}" class="${used(k)?'on':''}${S.items[k]?'':' none'}" aria-label="${it.n}">${ic(it.ic)}<b>${S.items[k]||0}</b></button>`).join('');
  $('#pw').querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(!S.items[k]||!endAt||done){if(!S.items[k])toast(ic(ITEMS[k].ic),LX(`Hết ${ITEMS[k].n}. Mua thêm ở Cửa hàng nhé!`,`No ${ITEMS[k].n} left. Get more in the Shop!`));return}
   if(k==='spring'){if(r.spring>0)return;r.spring=5;r.fb(LX('Lò xo bật!','Spring on!'))}else if(k==='shield'){if(r.shield)return;r.shield=true;r.fb(LX('Có khiên!','Shield on!'))}else if(k==='clock'){endAt+=15000;r.fb(LX('+15 giây','+15 seconds'))}else if(k==='half'){if(!r.useHalf())return}
   S.items[k]--;save();sStar();pw()})};
 r.onItems=pw;pw();
 const tm=app().querySelector('.hud .tm');
 const tick=()=>{const left=endAt-Date.now();H('.tm').textContent=fmtT(left);tm.classList.toggle('warn',left<=10000);if(left<=0)finish()};
 const finish=()=>{if(done)return;done=true;r.over=true;clearInterval(timer);r.qa.querySelectorAll('.opt').forEach(b=>b.disabled=true);cl.stop();sWin();o.onEnd(r)};
 const begin=startAt=>{const cd=$('#cd');cd.style.display='flex';cl.start();H('.tm').textContent=fmtT(o.dur*1000);
  const step=()=>{if(done)return;const left=startAt-Date.now();if(left<=0){cd.style.display='none';endAt=startAt+o.dur*1000;r.next();timer=setInterval(tick,200);tick();return}
   const n=Math.ceil(left/1000);if(cd.dataset.n!==String(n)){cd.dataset.n=n;cd.innerHTML=LX(`<div class="cd-me">${me()}</div><div class="n">${n>3?'Sẵn sàng':n}</div><p>${o.hint||'Trả lời đúng để nhảy lên mây. Đúng liền 3 câu được <b>nhảy đôi</b>, 6 câu <b>siêu nhảy</b>!'}</p>`,`<div class="cd-me">${me()}</div><div class="n">${n>3?'Ready':n}</div><p>${o.hint||'Answer right to jump up the clouds. 3 in a row gives a <b>double jump</b>, 6 gives a <b>super jump</b>!'}</p>`);if(n<=3)sBeep()}
   setTimeout(step,100)};step()};
 CUR={r,cl,stop(){clearInterval(timer);done=true;r.over=true;cl.stop()},begin,setEnd(t){endAt=t},finish,get endAt(){return endAt},lb(list){const el=$('#lb');if(el)el.innerHTML=list}};
 app().querySelector('[data-x]').onclick=async()=>{if(await ask(me({sad:1}),room?LX('Rời phòng chơi?','Leave the room?'):LX('Dừng lượt leo này? Kết quả sẽ không được tính.','Stop this climb? The result will not count.'),room?LX('Rời phòng','Leave room'):LX('Dừng','Stop'),LX('Chơi tiếp','Keep playing'))){if(room)o.onQuit();else home()}};
 return CUR}

function solo(){const p=playScreen({mode:'solo',dur:S.dur,onEnd:r=>{const f=finishRound(r,'solo');resultScreen(r,f)}});p.begin(Date.now()+3200)}

const newBadges=list=>list.map(b=>`<div class="newb">${ART.medal(b[1],b[2],true)}<span><b>${b[3]}</b><small>${b[4]} · +${b[5]} sao</small></span></div>`).join('');
function resultScreen(r,f){const m=r.climber.meters,z=zoneAt(m);if(f.best)confetti();
 page(LX(`<div class="end"><div class="hero md">${me({blink:1})}</div><h1>${m} m</h1><p class="sub">Lên tới ${z.n}${f.best?' · Kỷ lục mới!':''}</p>
 <div class="stats3 big"><span><b>${r.correct}</b><small>Câu đúng</small></span><span><b>${r.bestStreak}</b><small>Chuỗi dài nhất</small></span><span><b>+${r.stars}</b><small>Sao</small></span></div>
 ${newBadges(f.newB)}</div><div class="grow"></div>
 <button class="cta" id="rA">${ic('play')} Leo tiếp</button><button class="ghost" id="rH">Về trang chính</button>`,`<div class="end"><div class="hero md">${me({blink:1})}</div><h1>${m} m</h1><p class="sub">Reached ${z.n}${f.best?' · New record!':''}</p>
 <div class="stats3 big"><span><b>${r.correct}</b><small>Right answers</small></span><span><b>${r.bestStreak}</b><small>Longest streak</small></span><span><b>+${r.stars}</b><small>Stars</small></span></div>
 ${newBadges(f.newB)}</div><div class="grow"></div>
 <button class="cta" id="rA">${ic('play')} Climb again</button><button class="ghost" id="rH">Home</button>`));
 $('#rH').onclick=home;$('#rA').onclick=()=>solo()}

/* ================== 2 BẠN 1 MÁY ================== */
function friends(){stopAll();
 page(LX(`<div class="top">${backBtn('fB')}<h2>Chơi cùng bạn</h2></div>
 <button class="row-card big" id="fDuo"><span class="cir c1">${ic('phone')}</span><span class="sp"><b>2 bạn 1 máy</b><small>Ngồi đối diện, mỗi bạn một nửa màn hình. Không cần mạng.</small></span></button>
 <button class="row-card big" id="fNew"><span class="cir c2">${ic('home')}</span><span class="sp"><b>Tạo phòng</b><small>Nhận mã 4 số, rủ cả nhóm bạn cùng leo trên máy của mỗi người.</small></span></button>
 <button class="row-card big" id="fJoin"><span class="cir c3">${ic('key')}</span><span class="sp"><b>Vào phòng</b><small>Nhập mã 4 số bạn đưa cho bạn.</small></span></button>
 <p class="note">Phòng online cần mạng. Trong phòng chỉ thấy biệt danh, màu nhân vật và số mét của nhau, không có trò chuyện, không lưu lại gì.</p>`,`<div class="top">${backBtn('fB')}<h2>Play with friends</h2></div>
 <button class="row-card big" id="fDuo"><span class="cir c1">${ic('phone')}</span><span class="sp"><b>2 players, 1 device</b><small>Sit face to face, each with half the screen. No internet needed.</small></span></button>
 <button class="row-card big" id="fNew"><span class="cir c2">${ic('home')}</span><span class="sp"><b>Create a room</b><small>Get a 4-digit code and invite friends to climb together, each on their own device.</small></span></button>
 <button class="row-card big" id="fJoin"><span class="cir c3">${ic('key')}</span><span class="sp"><b>Join a room</b><small>Enter the 4-digit code a friend gives you.</small></span></button>
 <p class="note">Online rooms need the internet. Players only see each other's nickname, character colour and metres, with no chat, and nothing is kept.</p>`));
 $('#fB').onclick=home;$('#fDuo').onclick=duoSetup;$('#fNew').onclick=roomCreate;$('#fJoin').onclick=()=>roomJoin('')}

function duoSetup(){let g1=S.grade||1,g2=S.grade||1,s2=S.skin==='hong'?'vang':'hong';const pool=ART.SKINS.slice(0,8).map(s=>s.id);
 const gr=(k,v)=>LX(`<div class="seg">${[1,2,3,4,5].map(g=>`<button class="${g===v?'on':''}" data-${k}="${g}">Lớp ${g}</button>`).join('')}</div>`,`<div class="seg">${[1,2,3,4,5].map(g=>`<button class="${g===v?'on':''}" data-${k}="${g}">Grade ${g}</button>`).join('')}</div>`);
 const draw=()=>{page(LX(`<div class="top">${backBtn('dB')}<h2>2 bạn 1 máy</h2></div>
 <div class="glass"><b>Bạn 2 · ngồi phía trên</b><div class="swatches">${pool.map(s=>`<button class="sw${s===s2?' on':''}" data-s="${s}">${mini(s)}</button>`).join('')}</div>${gr('g2',g2)}</div>
 <div class="glass"><div class="row">${mini(S.skin,S.hat,'md')}<b>Bạn 1 · ${esc(S.name)} · ngồi phía dưới</b></div>${gr('g1',g1)}</div>
 <div class="grow"></div><button class="cta" id="dGo">${ic('play')} Bắt đầu ${S.dur/60} phút</button>
 <p class="note">Hai bạn khác lớp vẫn chơi chung được: mỗi bạn nhận câu hỏi đúng lớp của mình. Ai leo cao hơn khi hết giờ sẽ thắng!</p>`,`<div class="top">${backBtn('dB')}<h2>2 players, 1 device</h2></div>
 <div class="glass"><b>Player 2 · sits at the top</b><div class="swatches">${pool.map(s=>`<button class="sw${s===s2?' on':''}" data-s="${s}">${mini(s)}</button>`).join('')}</div>${gr('g2',g2)}</div>
 <div class="glass"><div class="row">${mini(S.skin,S.hat,'md')}<b>Player 1 · ${esc(S.name)} · sits at the bottom</b></div>${gr('g1',g1)}</div>
 <div class="grow"></div><button class="cta" id="dGo">${ic('play')} Start · ${S.dur/60} min</button>
 <p class="note">Players in different grades can still play together: each gets questions for their own grade. Whoever is higher when time runs out wins!</p>`));
 $('#dB').onclick=friends;app().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{s2=b.dataset.s;draw()});
 app().querySelectorAll('[data-g1]').forEach(b=>b.onclick=()=>{g1=+b.dataset.g1;draw()});app().querySelectorAll('[data-g2]').forEach(b=>b.onclick=()=>{g2=+b.dataset.g2;draw()});
 $('#dGo').onclick=()=>duoPlay([{skin:s2,hat:'',grade:g2,name:LX('Bạn 2','Player 2')},{skin:S.skin,hat:S.hat,trail:S.trail,grade:g1,name:S.name}])};draw()}

function duoPlay(P){stopAll();const half=k=>`<div class="half ${k?'':'top'}"><div class="stage"><canvas></canvas>${hudHTML(true)}<div class="fb"></div></div><div class="qa"></div></div>`;
 app().innerHTML=LX(`<div class="duo">${half(0)}<div class="mid"></div>${half(1)}<button class="iconbtn dx" id="dx" aria-label="Dừng">${ic('x')}</button><div class="cd" id="cd"></div></div>`,`<div class="duo">${half(0)}<div class="mid"></div>${half(1)}<button class="iconbtn dx" id="dx" aria-label="Stop">${ic('x')}</button><div class="cd" id="cd"></div></div>`);
 const Hs=[...app().querySelectorAll('.half')];const seed=rnd(1,999);
 Hs.forEach(h=>h.querySelector('[data-x]').remove());
 const R=Hs.map((h,k)=>{const cl=new Climber(h.querySelector('canvas'),{small:true,seed,skin:P[k].skin,hat:P[k].hat||'',trail:P[k].trail||''});
  const r=new Round({grade:P[k].grade,hk:0,climber:cl,qa:h.querySelector('.qa'),simple:true});r.fbEl=h.querySelector('.fb');
  r.onScore=()=>{h.querySelector('.hm b').textContent=`${cl.meters} m`;h.querySelector('.sk b').textContent=r.streak;R.forEach((o,j)=>{if(j!==k)o.climber.rivals=[{skin:P[k].skin,hat:P[k].hat,name:P[k].name,pos:cl.pos}]})};return r});
 R.forEach((r,k)=>r.climber.rivals=[{skin:P[1-k].skin,hat:P[1-k].hat,name:P[1-k].name,pos:0}]);
 let endAt=0,timer,done=false;
 const tick=()=>{const left=endAt-Date.now();Hs.forEach(h=>{h.querySelector('.tm b').textContent=fmtT(left);h.querySelector('.tm').classList.toggle('warn',left<=10000)});if(left<=0)fin()};
 const fin=()=>{if(done)return;done=true;clearInterval(timer);R.forEach(r=>{r.over=true;r.climber.stop()});duoResult(P,R)};
 CUR={stop(){clearInterval(timer);done=true;R.forEach(r=>{r.over=true;r.climber.stop()})}};
 $('#dx').onclick=async()=>{if(await ask(me({sad:1}),LX('Dừng trận đấu?','Stop the match?'),LX('Dừng','Stop'),LX('Chơi tiếp','Keep playing')))friends()};
 const startAt=Date.now()+3200;const cd=$('#cd');R.forEach(r=>r.climber.start());Hs.forEach(h=>h.querySelector('.tm b').textContent=fmtT(S.dur*1000));
 const step=()=>{if(done)return;const left=startAt-Date.now();if(left<=0){cd.style.display='none';endAt=startAt+S.dur*1000;R.forEach(r=>r.next());timer=setInterval(tick,200);tick();return}
  const n=Math.ceil(left/1000);if(cd.dataset.n!==String(n)){cd.dataset.n=n;const t=n>3?LX('Sẵn sàng','Ready'):n;cd.innerHTML=`<div class="n" style="transform:rotate(180deg)">${t}</div><div class="n">${t}</div>`;if(n<=3)sBeep()}setTimeout(step,100)};step()}

function duoResult(P,R){const m=R.map(r=>r.climber.meters);const w=m[0]===m[1]?(R[0].correct===R[1].correct?-1:(R[0].correct>R[1].correct?0:1)):(m[0]>m[1]?0:1);
 const mine=R[1];S.stars+=mine.stars;S.st.earned+=mine.stars;S.st.correct+=mine.correct;S.st.ans+=mine.correct+mine.wrongN;S.st.duoWins++;markDay();award('duo');misAdd('fr',1);misAdd('c20',mine.correct);misAdd('c40',mine.correct);checkCollection();save();confetti();
 const col=k=>`<div class="c">${mini(P[k].skin,P[k].hat,'md')}<b>${esc(P[k].name)}</b><div class="b${w===k?' win':''}" style="height:${w===k?110:78}px">${w===k?ic('trophy'):''}<span>${m[k]} m</span></div></div>`;
 page(LX(`<div class="end"><h2>${w<0?'Hòa nhau!':`${esc(P[w].name)} thắng!`}</h2>
 <div class="podium">${col(1)}${col(0)}</div>
 <div class="stats3 big"><span><b>${R[1].correct}</b><small>Câu đúng · ${esc(P[1].name)}</small></span><span><b>${R[0].correct}</b><small>Câu đúng · ${esc(P[0].name)}</small></span><span><b>+${mine.stars}</b><small>Sao cho ${esc(S.name)}</small></span></div></div>
 <div class="grow"></div><button class="cta" id="xA">${ic('play')} Đấu lại</button><button class="ghost" id="xH">Về trang chính</button>`,`<div class="end"><h2>${w<0?'It\'s a draw!':`${esc(P[w].name)} wins!`}</h2>
 <div class="podium">${col(1)}${col(0)}</div>
 <div class="stats3 big"><span><b>${R[1].correct}</b><small>Right answers · ${esc(P[1].name)}</small></span><span><b>${R[0].correct}</b><small>Right answers · ${esc(P[0].name)}</small></span><span><b>+${mine.stars}</b><small>Stars for ${esc(S.name)}</small></span></div></div>
 <div class="grow"></div><button class="cta" id="xA">${ic('play')} Rematch</button><button class="ghost" id="xH">Home</button>`));
 $('#xH').onclick=home;$('#xA').onclick=()=>duoPlay(P)}

/* ================== PHÒNG ONLINE (Supabase Realtime) ================== */
let NET=null;
const REACTS=['👏','🔥','😆','🚀','💪','⭐'];
function netReset(){if(!NET)return;clearInterval(NET.loop);clearInterval(NET.scLoop);clearTimeout(NET.wait);try{NET.ch&&NET.ch.leave()}catch(e){}try{NET.rt&&NET.rt.close()}catch(e){}NET=null}
function roomQuit(){netReset();friends()}
function dispName(m,all){const same=all.filter(x=>x.n===m.n).length>1;return esc(m.n)+(same?` #${m.t}`:'')}
function roomCreate(){roomOpen(String(rnd(1000,9999)),true)}
function roomJoin(code){stopAll();let c=code||'';
 const draw=()=>{page(LX(`<div class="top">${backBtn('jB')}<h2>Vào phòng</h2></div>
 <p class="sub" style="text-align:center;margin-top:18px">Nhập mã phòng 4 số</p>
 <div class="code">${[0,1,2,3].map(i=>`<span class="${c[i]?'f':''}">${c[i]||''}</span>`).join('')}</div>
 <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="del" aria-label="Xóa">${ic('back')}</button><button data-n="0">0</button><button data-n="go" class="go" ${c.length===4?'':'disabled'}>Vào</button></div>`,`<div class="top">${backBtn('jB')}<h2>Join a room</h2></div>
 <p class="sub" style="text-align:center;margin-top:18px">Enter the 4-digit room code</p>
 <div class="code">${[0,1,2,3].map(i=>`<span class="${c[i]?'f':''}">${c[i]||''}</span>`).join('')}</div>
 <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="del" aria-label="Delete">${ic('back')}</button><button data-n="0">0</button><button data-n="go" class="go" ${c.length===4?'':'disabled'}>Join</button></div>`));
 $('#jB').onclick=friends;app().querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n;if(n==='del')c=c.slice(0,-1);else if(n==='go'){if(c.length===4)return roomOpen(c,false)}else if(c.length<4)c+=n;tone([700],.05);draw()})};draw()}

function roomOpen(code,host){stopAll();netReset();
 if(!window.CONFIG||!window.RT){toast(ic('x'),LX('Không mở được phòng.','Could not open the room.'));return friends()}
 NET={code,host,ph:'lobby',g:S.grade||1,d:120,rid:0,scores:{},members:[],joined:false,hostSeen:Date.now(),screen:'lobby',lastRe:0};
 const rt=NET.rt=new RT(CONFIG.url,CONFIG.key);const ch=NET.ch=rt.channel(CONFIG.prefix+code,S.id);
 rt.onstatus=s=>{if(NET&&NET.screen==='lobby')lobby()};
 ch.track({id:S.id,n:S.name,t:S.tag,a:S.skin,hh:S.hat,h:host?1:0,at:Date.now()});
 ch.onjoin=ok=>{if(!NET)return;if(!ok){toast(ic('x'),LX('Không vào được phòng. Thử lại sau nhé.','Could not join the room. Please try again later.'));return roomQuit()}NET.joined=true;if(!host)ch.send('hello',{id:S.id});lobby()};
 ch.onsync=ms=>{if(!NET)return;NET.members=ms;const hs=ms.filter(m=>m.h);
  if(host&&!NET.checked&&NET.joined){const other=hs.find(m=>m.id!==S.id);if(other){NET.checked=true;netReset();return roomCreate()}}
  if(hs.length)NET.hostSeen=Date.now();if(NET.screen==='lobby')lobby();else if(NET.screen==='play')lbUpdate()};
 if(host)setTimeout(()=>{if(NET&&NET.code===code)NET.checked=true},2500);
 ch.on('hello',()=>{if(NET&&NET.host)sendState()});
 ch.on('state',p=>{if(!NET||NET.host)return;NET.hostSeen=Date.now();NET.g=p.g;NET.d=p.d;NET.gotState=true;
  if(p.ph==='play'&&p.rid!==NET.rid){if(p.startIn+p.d*1000<6000){if(NET.screen==='lobby')lobby();return}NET.rid=p.rid;NET.scores={};startRoomRound(Date.now()+p.startIn)}
  else if(p.ph==='lobby'&&NET.ph!=='lobby'){NET.ph='lobby';if(NET.screen!=='play'){toast(ic('home'),LX('Chủ phòng mở ván mới!','The host started a new game!'));lobby()}}
  else if(NET.screen==='lobby')lobby()});
 ch.on('sc',p=>{if(!NET||p.rid!==NET.rid)return;NET.scores[p.id]=p;if(NET.screen==='play')lbUpdate()});
 ch.on('end',p=>{if(!NET||NET.host||p.rid!==NET.rid)return;NET.final=p.list;if(NET.screen==='wait'||NET.screen==='result')roomResult()});
 ch.on('re',p=>floatReact(p.e,p.n));
 ch.subscribe();
 NET.wait=setTimeout(()=>{if(!NET)return;if(!NET.joined){toast(ic('x'),LX('Chưa kết nối được. Bạn kiểm tra mạng nhé!','Not connected yet. Please check your internet!'));return roomQuit()}
  if(!host&&!NET.gotState&&!NET.members.some(m=>m.h)){toast(ic('key'),LX(`Không thấy phòng ${code}. Kiểm tra lại mã nhé!`,`Room ${code} not found. Please check the code!`));return roomQuit()}},9000);
 NET.loop=setInterval(()=>{if(!NET)return;if(NET.host)sendState();else if(NET.screen==='lobby'&&NET.joined&&Date.now()-NET.hostSeen>8000&&NET.gotState){toast(ic('door'),LX('Chủ phòng đã rời phòng.','The host has left the room.'));roomQuit()}},2000);
 lobby()}

function sendState(){if(!NET||!NET.host)return;const p={ph:NET.ph,g:NET.g,d:NET.d,rid:NET.rid};if(NET.ph==='play')p.startIn=NET.startAt-Date.now();NET.ch.send('state',p)}
function floatReact(e,n){const d=document.createElement('div');d.className='floaty';d.innerHTML=`${e}<small>${esc(n||'')}</small>`;d.style.left=rnd(10,80)+'vw';d.style.bottom='18vh';document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function sendReact(e){if(!NET||Date.now()-NET.lastRe<900)return;NET.lastRe=Date.now();NET.ch.send('re',{e,n:S.name});floatReact(e,S.name);tone([880],.05)}

function lobby(){if(!NET)return;if(NET.screen!=='lobby')NET.lastHtml='';NET.screen='lobby';const ms=NET.members.length?NET.members:[{id:S.id,n:S.name,a:S.skin,hh:S.hat,t:S.tag,h:NET.host?1:0}];
 const st=NET.joined?LX('<span class="dot ok"></span>Đã vào phòng','<span class="dot ok"></span>Joined the room'):LX('<span class="dot"></span>Đang kết nối…','<span class="dot"></span>Connecting…');const H=NET.host;
 const seg=(k,arr)=>`<div class="seg">${arr.map(([v,l])=>`<button class="${NET[k]===v?'on':''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
 const html=LX(`<div class="top">${backBtn('lB')}<h2 class="sp">${H?'Phòng của bạn':'Phòng chơi'}</h2><small class="status">${st}</small></div>
 <div class="glass center"><small class="dim">Mã phòng</small><div class="code">${NET.code.split('').map(c=>`<span class="f">${c}</span>`).join('')}</div>
 ${H?`<small class="dim">Bạn bè mở ${APP_NAME} → Chơi cùng bạn → Vào phòng → nhập mã này.</small><button class="ghost sm" id="lSh">${ic('share')} Gửi mã cho bạn</button>`:`<small class="dim">Chờ chủ phòng bấm bắt đầu · Lớp ${NET.g} · ${NET.d/60} phút</small>`}</div>
 ${H?`<p class="lbl">Lớp</p>${seg('g',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])}<p class="lbl">Thời gian</p>${seg('d',[[60,'1 phút'],[120,'2 phút'],[180,'3 phút'],[300,'5 phút']])}`:''}
 <p class="lbl">Người chơi (${ms.length})</p><div class="players">${ms.map(m=>`<div class="pl">${mini(m.a,m.hh)}<b>${dispName(m,ms)}</b><small>${m.h?'Chủ phòng':m.id===S.id?'Bạn':''}</small></div>`).join('')}</div>
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div>
 <div class="grow"></div>${H?`<button class="cta" id="lGo" ${NET.joined?'':'disabled'}>${ic('play')} Bắt đầu leo${ms.length<2?' (chờ bạn vào)':''}</button>`:''}`,`<div class="top">${backBtn('lB')}<h2 class="sp">${H?'Your room':'Game room'}</h2><small class="status">${st}</small></div>
 <div class="glass center"><small class="dim">Room code</small><div class="code">${NET.code.split('').map(c=>`<span class="f">${c}</span>`).join('')}</div>
 ${H?`<small class="dim">Friends open ${APP_NAME} → Play with friends → Join a room → enter this code.</small><button class="ghost sm" id="lSh">${ic('share')} Send the code</button>`:`<small class="dim">Waiting for the host to start · Grade ${NET.g} · ${NET.d/60} min</small>`}</div>
 ${H?`<p class="lbl">Grade</p>${seg('g',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])}<p class="lbl">Time</p>${seg('d',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']])}`:''}
 <p class="lbl">Players (${ms.length})</p><div class="players">${ms.map(m=>`<div class="pl">${mini(m.a,m.hh)}<b>${dispName(m,ms)}</b><small>${m.h?'Host':m.id===S.id?'You':''}</small></div>`).join('')}</div>
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div>
 <div class="grow"></div>${H?`<button class="cta" id="lGo" ${NET.joined?'':'disabled'}>${ic('play')} Start climbing${ms.length<2?' (waiting for friends)':''}</button>`:''}`);
 if(html===NET.lastHtml&&$('#lB'))return;NET.lastHtml=html;page(html);
 $('#lB').onclick=async()=>{if(await ask(me({sad:1}),LX('Rời phòng chơi?','Leave the room?'),LX('Rời phòng','Leave room'),LX('Ở lại','Stay')))roomQuit()};
 const sh=$('#lSh');if(sh)sh.onclick=()=>native('share',LX(`Vào phòng ${NET.code} trong ${APP_NAME} để leo mây giải toán cùng mình nhé!`,`Join room ${NET.code} in ${APP_NAME} and climb the clouds doing maths with me!`));
 app().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>sendReact(b.dataset.r));
 app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{NET[b.dataset.k]=+b.dataset.v;sendState();lobby()});
 const go=$('#lGo');if(go)go.onclick=()=>{NET.rid=Date.now()%1e9;NET.ph='play';NET.scores={};NET.startAt=Date.now()+4000;sendState();setTimeout(sendState,500);if(NET.members.length>1)S.st.hosted++;startRoomRound(NET.startAt)}}

function myRank(){const list=rankList();return list}
function rankList(){const ms=NET.members;const ids=new Set([...ms.map(m=>m.id),...Object.keys(NET.scores)]);const out=[];
 ids.forEach(id=>{const m=ms.find(x=>x.id===id)||NET.scores[id]||{};const s=NET.scores[id]||{h:0,c:0};out.push({id,n:m.n||s.n||'?',t:m.t||s.t||0,a:m.a||s.a||'trang',hh:m.hh!==undefined?m.hh:(s.hh||''),h:s.h||0,c:s.c||0})});
 return out.sort((a,b)=>b.h-a.h||b.c-a.c)}
function lbUpdate(){if(!CUR||!NET)return;const L=rankList();const mi=L.findIndex(x=>x.id===S.id);const show=L.slice(0,4);if(mi>=4)show.push(L[mi]);
 CUR.lb(show.map(x=>`<div class="${x.id===S.id?'me':''}"><i>${L.indexOf(x)+1}</i>${mini(x.a,x.hh,'xs')}<span class="sp">${dispName(x,L)}</span><b>${x.h} m</b></div>`).join(''));
 CUR.cl.rivals=L.filter(x=>x.id!==S.id).slice(0,8).map(x=>({skin:x.a,hat:x.hh,name:x.n,pos:Math.round(x.h/STEP_M)}))}

function startRoomRound(startAt){if(!NET)return;NET.ph='play';NET.screen='play';NET.final=null;const rid=NET.rid;
 const send=r=>{if(!NET)return;const p={id:S.id,rid,n:S.name,t:S.tag,a:S.skin,hh:S.hat,h:r.climber.meters,c:r.correct};NET.scores[S.id]=p;NET.ch.send('sc',p);lbUpdate()};
 const p=playScreen({mode:'room',dur:NET.d,grade:NET.g,seed:rid%997+1,hint:LX(`Cả phòng cùng leo ${NET.d/60} phút. Ai lên cao nhất sẽ thắng!`,`Everyone climbs for ${NET.d/60} min. Whoever goes highest wins!`),
  onScore:send,onQuit:roomQuit,
  onEnd:r=>{clearInterval(NET&&NET.scLoop);if(!NET)return;send(r);S.st.rooms++;const f=finishRound(r,'room');award('friend');if(NET.host&&NET.members.length>1)award('host');save();NET.myRound=r;NET.myFin=f;
   NET.screen='wait';page(LX(`<div class="end" style="margin:auto 0"><div class="hero md">${me({blink:1})}</div><h2>Hết giờ!</h2><p class="sub">Bạn lên được <b>${r.climber.meters} m</b>. Đang chờ cả phòng tổng kết…</p></div>`,`<div class="end" style="margin:auto 0"><div class="hero md">${me({blink:1})}</div><h2>Time's up!</h2><p class="sub">You climbed <b>${r.climber.meters} m</b>. Waiting for the whole room to finish…</p></div>`));
   if(NET.host)setTimeout(()=>{if(!NET)return;NET.final=rankList();NET.ch.send('end',{rid,list:NET.final});NET.ph='result';roomResult()},2000);
   else setTimeout(()=>{if(NET&&NET.screen==='wait'){NET.final=NET.final||rankList();roomResult()}},4500)}});
 p.begin(startAt);NET.scores[S.id]={id:S.id,rid,n:S.name,t:S.tag,a:S.skin,hh:S.hat,h:0,c:0};lbUpdate();
 NET.scLoop=setInterval(()=>{if(NET&&NET.screen==='play'&&CUR&&CUR.r)send(CUR.r)},4000)}

function roomResult(){if(!NET)return;NET.screen='result';const L=NET.final||rankList();const r=NET.myRound,f=NET.myFin||{newB:[]};const mi=L.findIndex(x=>x.id===S.id);
 if(mi===0&&L.length>=3&&award('roomwin')){S.st.roomWins++;save();f.newB.push(BADGES.find(b=>b[0]==='roomwin'))}
 if(mi===0)confetti();
 const pod=[1,0,2].filter(i=>L[i]).map(i=>`<div class="c">${mini(L[i].a,L[i].hh,'md')}<b>${dispName(L[i],L)}</b><div class="b r${i}" style="height:${[110,82,64][i]}px"><em>${i+1}</em><span>${L[i].h} m</span></div></div>`).join('');
 page(LX(`<div class="end"><h2>${mi===0?'Bạn về nhất!':mi>0?`Bạn xếp hạng ${mi+1}/${L.length}`:'Kết quả phòng'}</h2>
 <div class="podium">${pod}</div>
 <div class="list">${L.map((x,i)=>`<div class="li${x.id===S.id?' me':''}"><i class="rk">${i+1}</i>${mini(x.a,x.hh,'xs')}<span class="sp">${dispName(x,L)}</span><small class="dim">${x.c} câu</small><b>${x.h} m</b></div>`).join('')}</div>
 ${r?`<div class="stats3 big"><span><b>${r.correct}</b><small>Câu đúng</small></span><span><b>${r.bestStreak}</b><small>Chuỗi dài nhất</small></span><span><b>+${r.stars}</b><small>Sao</small></span></div>`:''}
 ${newBadges(f.newB)}
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div></div>
 <div class="grow"></div>${NET.host?`<button class="cta" id="qN">${ic('play')} Ván mới</button>`:'<p class="note">Chờ chủ phòng mở ván mới…</p>'}<button class="ghost" id="qQ">${ic('door')} Rời phòng</button>`,`<div class="end"><h2>${mi===0?'You came first!':mi>0?`You placed ${mi+1}/${L.length}`:'Room results'}</h2>
 <div class="podium">${pod}</div>
 <div class="list">${L.map((x,i)=>`<div class="li${x.id===S.id?' me':''}"><i class="rk">${i+1}</i>${mini(x.a,x.hh,'xs')}<span class="sp">${dispName(x,L)}</span><small class="dim">${x.c} right</small><b>${x.h} m</b></div>`).join('')}</div>
 ${r?`<div class="stats3 big"><span><b>${r.correct}</b><small>Right answers</small></span><span><b>${r.bestStreak}</b><small>Longest streak</small></span><span><b>+${r.stars}</b><small>Stars</small></span></div>`:''}
 ${newBadges(f.newB)}
 <div class="reacts">${REACTS.map(e=>`<button data-r="${e}">${e}</button>`).join('')}</div></div>
 <div class="grow"></div>${NET.host?`<button class="cta" id="qN">${ic('play')} New game</button>`:'<p class="note">Waiting for the host to start a new game…</p>'}<button class="ghost" id="qQ">${ic('door')} Leave room</button>`));
 app().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>sendReact(b.dataset.r));
 $('#qQ').onclick=roomQuit;const n=$('#qN');if(n)n.onclick=()=>{NET.ph='lobby';NET.myRound=null;NET.myFin=null;sendState();lobby()}}

/* ================== KHỞI ĐỘNG ================== */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NET&&NET.rt&&!NET.rt.open)NET.rt.connect()});
home();

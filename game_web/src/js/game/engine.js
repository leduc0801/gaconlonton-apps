/* ============ MÁY BAY & ĐỘ KHÓ ============ */
const PLANES={
 airliner:{n:'Máy bay chở khách',n_en:'Airliner',d_en:'Balanced, saves fuel',sp:4.0,ag:4.4,tank:1000,d:'Cân bằng, tiết kiệm nhiên liệu'},
 prop:{n:'Máy bay cánh quạt',n_en:'Propeller plane',d_en:'Slow but very nimble',sp:3.4,ag:5.2,tank:900,d:'Bay chậm nhưng rất linh hoạt'},
 jet:{n:'Tiêm kích phản lực',n_en:'Fighter jet',d_en:'Super fast, uses lots of fuel',sp:5.4,ag:4.6,tank:720,d:'Siêu nhanh, tốn nhiên liệu'},
 heli:{n:'Trực thăng',n_en:'Helicopter',d_en:'Slowest, easiest to dodge',sp:3.0,ag:5.6,tank:860,d:'Chậm nhất, né cực dễ'},
 biplane:{n:'Máy bay hai tầng cánh',n_en:'Biplane',d_en:'Easy to fly, quite nimble',sp:3.8,ag:5.0,tank:830,d:'Dễ chơi, khá linh hoạt'},
 shuttle:{n:'Tàu vũ trụ',n_en:'Space shuttle',d_en:'Fast and agile – very thirsty',sp:5.0,ag:5.4,tank:650,d:'Nhanh và nhạy – rất tốn nhiên liệu'}};
const PLANE_SKINS={classic:{n:'Nguyên bản',n_en:'Original',filter:'none',cost:0,h:0,s:1,b:1},ocean:{n:'Đại dương',n_en:'Ocean',filter:'hue-rotate(155deg) saturate(1.35)',cost:350,h:155,s:1.35,b:1},sunset:{n:'Hoàng hôn',n_en:'Sunset',filter:'hue-rotate(315deg) saturate(1.5)',cost:700,h:315,s:1.5,b:1},galaxy:{n:'Ngân hà',n_en:'Galaxy',filter:'hue-rotate(235deg) saturate(1.7) brightness(1.08)',cost:1200,h:235,s:1.7,b:1.08}};
/* Safari/iOS không hỗ trợ ctx.filter → tô màu sơn trực tiếp lên điểm ảnh (cache theo máy bay + màu sơn) */
const SKIN_CACHE={};
function skinSprite(name,key){const sk=PLANE_SKINS[key];const im=SPR[name];if(!sk||key==='classic')return null;const ck=name+'|'+key+'|'+(im.src?im.src.length:'c');if(SKIN_CACHE[ck]!==undefined)return SKIN_CACHE[ck];
 try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
  const th=sk.h*Math.PI/180,co=Math.cos(th),si=Math.sin(th),S1=sk.s,B=sk.b;
  const h=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.14,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];
  const t=[.213+.787*S1,.715-.715*S1,.072-.072*S1,.213-.213*S1,.715+.285*S1,.072-.072*S1,.213-.213*S1,.715-.715*S1,.072+.928*S1];
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2];const r1=h[0]*r+h[1]*g+h[2]*b,g1=h[3]*r+h[4]*g+h[5]*b,b1=h[6]*r+h[7]*g+h[8]*b;p[i]=(t[0]*r1+t[1]*g1+t[2]*b1)*B;p[i+1]=(t[3]*r1+t[4]*g1+t[5]*b1)*B;p[i+2]=(t[6]*r1+t[7]*g1+t[8]*b1)*B}
  x.putImageData(d,0,0);SPR[name+'#'+key]=c;return SKIN_CACHE[ck]=name+'#'+key}catch(e){return SKIN_CACHE[ck]=false}}
const MATH_BADGES=[{id:'first10',n:'Khởi động trí tuệ',d:'Trả lời đúng 10 câu',n_en:'Brain warm-up',d_en:'Answer 10 questions correctly',test:()=>S.correct>=10,reward:100,ic:'🧠'},{id:'streak5',n:'Chuỗi tư duy',d:'Đúng 5 câu liên tiếp',n_en:'Thinking streak',d_en:'5 correct answers in a row',test:()=>S.best>=5,reward:150,ic:'🔥'},{id:'century',n:'Bách phát bách trúng',d:'Đạt ít nhất 80% sau 20 câu',n_en:'Sharpshooter',d_en:'At least 80% correct after 20 questions',test:()=>S.correct+S.wrong>=20&&S.correct/(S.correct+S.wrong)>=.8,reward:200,ic:'🎯'},{id:'topic5',n:'Nhà thông thái',d:'Có 5 chủ đề đạt ít nhất 5 câu đúng',n_en:'Little genius',d_en:'5 topics with at least 5 correct answers',test:()=>Object.values(CS()).filter(x=>x.c>=5).length>=5,reward:250,ic:'📚'}];
const DIFF={de:{n:'Dễ 🙂',n_en:'Easy 🙂',d_en:'Few obstacles, 5 hearts, many flags',ob:.6,spd:.75,hp:5,cp:5,d:'Ít chướng ngại, 5 trái tim, nhiều cờ'},vua:{n:'Vừa 😎',n_en:'Medium 😎',d_en:'3 hearts, some obstacles',ob:1,spd:1,hp:3,cp:4,d:'3 trái tim, chướng ngại vừa phải'},kho:{n:'Khó 🔥',n_en:'Hard 🔥',d_en:'Lots of birds, planes, lightning; 2 hearts',ob:1.5,spd:1.3,hp:2,cp:3,d:'Nhiều chim, máy bay, sét; 2 trái tim'}};

/* ============ GAME BAY LƯỢN ============ */
const RANKS=[[0,'Học viên bay 🎓','Flight cadet 🎓'],[2,'Phi công tập sự 🧑‍✈️','Trainee pilot 🧑‍✈️'],[4,'Cơ phó ⭐','First officer ⭐'],[6,'Cơ trưởng ⭐⭐','Captain ⭐⭐'],[9,'Cơ trưởng xuất sắc 🏅','Star captain 🏅'],[12,'Huyền thoại bầu trời 👑','Sky legend 👑']];
const rank=()=>{const r=RANKS.filter(r=>S.trophies.length>=r[0]).pop();return L(r[1],r[2])};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(t,ms=1800){const el=document.getElementById('toast');el.innerHTML=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),ms)}
function srng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

let CW=960;const CH=540,TOP=70,BOT=500,cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let LV=null,T=0,paused=true,started=false,camX=0,flash=0,hp=3,OB=[];const PUFF=[],FX=[];
const K={u:false,d:false,l:false,r:false};
const pl={sx:200,y:380,vy:0,w:70,h:30,inv:0};

/* Bộ hình theo thế giới: Trái Đất dùng chim/máy bay/khinh khí cầu/mây bão; ngoài vũ trụ dùng thiên thạch/UFO/vệ tinh/mây ion */
const THEMES=[
 {bird:'bird',plane:'enemy_plane',balloon:'balloon',storm:'cloud_storm',bolt:'lightning',deco:'deco_cloud',fore:'cloud',start:'airport_start',end:'airport_end',spin:false,
  hb:['Va phải chim','Hit a bird'],hp:['Va phải máy bay khác','Hit another plane'],hl:['Va phải khinh khí cầu','Hit a balloon'],hs:['Đâm vào mây bão','Flew into a storm cloud'],hz:['Bị sét đánh','Struck by lightning'],tip:['né chim, máy bay, sét','dodge birds, planes, lightning']},
 {bird:'asteroid',plane:'ufo',balloon:'satellite',storm:'ion_cloud',bolt:'laser',deco:'deco_nebula',fore:'space_dust',start:'launchpad',end:'spaceport',spin:true,
  hb:['Va phải thiên thạch','Hit an asteroid'],hp:['Va phải đĩa bay','Hit a UFO'],hl:['Va phải vệ tinh','Hit a satellite'],hs:['Lao vào mây ion','Flew into an ion cloud'],hz:['Trúng tia plasma','Hit by a plasma beam'],tip:['né thiên thạch, UFO, tia plasma','dodge asteroids, UFOs, plasma beams']},
 {bird:'comet',plane:'alien_ship',balloon:'space_probe',storm:'ion_cloud',bolt:'laser',deco:'deco_nebula',fore:'space_dust',start:'spaceport',end:'star_gate',spin:false,
  hb:['Va phải sao chổi','Hit a comet'],hp:['Va phải tàu lạ','Hit an alien ship'],hl:['Va phải tàu thăm dò','Hit a space probe'],hs:['Lao vào mây ion','Flew into an ion cloud'],hz:['Trúng tia plasma','Hit by a plasma beam'],tip:['né sao chổi, tàu lạ, tia plasma','dodge comets, alien ships, plasma beams']},
 {bird:'black_hole',plane:'alien_ship',balloon:'space_probe',storm:'ion_cloud',bolt:'laser',deco:'deco_nebula',fore:'space_dust',start:'star_gate',end:'wormhole',spin:true,
  hb:['Bị hố đen tí hon hút vào','Pulled in by a mini black hole'],hp:['Va phải tàu lạ','Hit an alien ship'],hl:['Va phải tàu thăm dò','Hit a space probe'],hs:['Lao vào mây ion','Flew into an ion cloud'],hz:['Trúng tia plasma','Hit by a plasma beam'],tip:['né hố đen, tàu lạ, tia plasma','dodge black holes, alien ships, plasma beams']}];
const TH=()=>THEMES[worldOf(S.level)]||THEMES[0];
function buildLevel(L){const D=DIFF[S.diff]||DIFF.vua;const r=srng(L*7919+13+['de','vua','kho'].indexOf(S.diff)*101),gi=gateOf(L)-1,wi=worldOf(L),d=Math.min(Math.floor(gi/6)+wi*2,14);L=gi+1;
 const len=6200+d*650,O=[],ST=[],DEC=[],CP=[];
 for(let k=1;k<D.cp;k++)CP.push(Math.round(len*k/D.cp));
 let x=1000;while(x<len-700){const gap=(300+r()*230)/Math.min(1.9,D.ob*(1+d*.06));const z=r();const y=TOP+30+r()*(BOT-TOP-60);
  if(z<.42)O.push({t:'bird',x,y,vx:(.8+r()*.8+d*.08)*D.spd,amp:20+r()*30,ph:r()*6.28});
  else if(z<.62&&L>=1)O.push({t:'plane',x:x+250,y,vx:(2.2+r()*1.2+d*.15)*D.spd});
  else if(z<.80&&(L>=2||S.diff==='kho'))O.push({t:'storm',x,y:TOP-10+r()*120,per:Math.round(200/D.spd),ph:Math.floor(r()*200)});
  else if(z<.95)O.push({t:'balloon',x,y,amp:50+r()*50,sp:(.012+r()*.01)*D.spd,ph:r()*6.28});
  else if(L>=3){O.push({t:'bird',x,y:TOP+40+r()*60,vx:1*D.spd,amp:10,ph:0});O.push({t:'bird',x:x+40,y:BOT-60-r()*60,vx:1*D.spd,amp:10,ph:3})}
  const sy=TOP+40+r()*(BOT-TOP-80);if(r()<.75){const n=3+Math.floor(r()*3);for(let i=0;i<n;i++)ST.push({x:x+gap*.45+i*45,y:sy+Math.sin(i)*20})}
  x+=gap}
 for(let i=0;i<len/260;i++)DEC.push({x:i*260+r()*160,y:20+r()*420,s:.5+r()*.7,f:r()<.25});
 return{O,ST,DEC,CP,len}}

function startLevel(){K.u=K.d=K.l=K.r=false;S.level=normL(S.level);S.wl=S.wl||{};S.wl[worldOf(S.level)]=gateOf(S.level);LV=buildLevel(S.level);if(S.cp>=LV.len)S.cp=0;if(!S.mission||S.mission.level!==S.level)S.mission={level:S.level,goal:8,got:0,clean:true,claimed:false};S.flightHits=0;
 /* bay tiếp đúng chỗ đã dừng (kể cả sau khi tắt Chrome / tắt máy) */
 const resume=S.posL===S.level&&S.pos>S.cp&&S.pos<LV.len-500?S.pos:S.cp;resetAt(resume);hud();renderSide();burst(camX+pl.sx,pl.y,'takeoff',24)}
function resetAt(x){camX=x;hp=(DIFF[S.diff]||DIFF.vua).hp;pl.sx=200;pl.y=x===0?400:(TOP+BOT)/2;pl.vy=0;pl.inv=120;OB=LV.O.filter(o=>o.x>x+500).map(o=>Object.assign({},o,{wx:o.x,act:false,t0:0}));PUFF.length=0;FX.length=0}
function hit(why){if(pl.inv>0)return;hp--;S.hits++;S.flightHits++;if(S.mission)S.mission.clean=false;sBad();flash=20;burst(camX+pl.sx,pl.y,'impact',26);saveSoon();if(hp<=0){toast(`💥 ${why}! ${L('Hết trái tim – bay lại từ cờ 🚩 gần nhất','Out of hearts – back to the last flag 🚩')}`,2200);S.pos=S.cp;resetAt(S.cp)}else{toast(`💥 ${why}! ${L('Còn','Left:')} ${hp} ❤️`,1300);pl.inv=100}}
function needFuel(){K.u=K.d=K.l=K.r=false;toast(L('⛽ Hết nhiên liệu! Giải 1 bài toán để nạp 100 ⭐','⛽ Out of fuel! Solve a maths problem to get 100 ⭐'));openQ('earn')}

function burst(x,y,type='spark',count=18){
 const palette=type==='impact'?['#ff5d73','#ffb703','#fff','#ff7b00']:type==='coin'?['#ffd60a','#fff3b0','#ff9f1c']:type==='checkpoint'?['#06d6a0','#fff','#3a86ff']:type==='landing'?['#ffd60a','#fff','#ff70a6','#4cc9f0']:['#fff','#ffb703','#4cc9f0'];
 for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=(type==='landing'?2.5:1.2)+Math.random()*(type==='landing'?5:3.5);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(type==='landing'?1.5:0),life:28+Math.random()*34,max:62,size:2+Math.random()*5,color:palette[i%palette.length],kind:type})}
}
function updateFX(){for(let i=FX.length-1;i>=0;i--){const q=FX[i];q.x+=q.vx;q.y+=q.vy;q.vy+=q.kind==='coin'?-.015:.055;q.vx*=.985;q.life--;if(q.life<=0)FX.splice(i,1)}}
function drawFX(){ctx.save();ctx.globalCompositeOperation='lighter';for(const q of FX){const a=Math.max(0,q.life/Math.min(q.max,62));ctx.globalAlpha=a;ctx.fillStyle=q.color;ctx.shadowColor=q.color;ctx.shadowBlur=q.kind==='coin'?12:7;if(q.kind==='landing'||q.kind==='checkpoint'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate((q.max-q.life)*.12);ctx.fillRect(-q.size,-q.size*.45,q.size*2,q.size*.9);ctx.restore()}else{ctx.beginPath();ctx.arc(q.x,q.y,q.size*a,0,Math.PI*2);ctx.fill()}}ctx.restore();ctx.globalAlpha=1}
function drawEngine(){const x=camX+pl.sx-47,y=pl.y+2,boost=K.r?1.7:1;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x-12,y,2,x-24,y,34*boost);g.addColorStop(0,'rgba(255,255,220,.95)');g.addColorStop(.35,'rgba(255,170,35,.8)');g.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x-18,y,34*boost,10*boost,0,0,Math.PI*2);ctx.fill();ctx.restore()}

function step(){const PL=PLANES[S.plane],D=DIFF[S.diff];
 if(S.fuel<=0){if(S.stars>=100){S.stars-=100;S.fuel=PL.tank;toast(L('⛽ Nạp 1 bình nhiên liệu: −100 ⭐','⛽ Refuelled: −100 ⭐'),1000);hud();saveSoon()}else{needFuel();return}}
 T++;updateFX();const sp=PL.sp*(K.r?1.35:K.l?.7:1);camX+=sp;S.fuel-=sp;
 if(K.r)pl.sx=Math.min(430,pl.sx+1.5);else if(K.l)pl.sx=Math.max(110,pl.sx-1.5);else pl.sx+=(200-pl.sx)*.02;
 const want=(K.d?1:0)-(K.u?1:0);pl.vy+=(want*PL.ag-pl.vy)*.18;pl.y+=pl.vy;if(pl.y<TOP){pl.y=TOP;pl.vy=0}if(pl.y>BOT){pl.y=BOT;pl.vy=0}
 if(pl.inv>0)pl.inv--;
 if(T%2===0)PUFF.push({x:camX+pl.sx-pl.w/2-18,y:pl.y+4+(Math.random()-.5)*5,l:K.r?38:30,sz:2+Math.random()*3});for(let i=PUFF.length-1;i>=0;i--){const q=PUFF[i];q.x-=.5;if(--q.l<=0)PUFF.splice(i,1)}
 const wx=camX+pl.sx;
 if(T%60===0){S.pos=camX;S.posL=S.level}
 for(const c of LV.CP)if(wx>=c&&S.cp<c){S.cp=c;sFlag();burst(wx,pl.y,'checkpoint',22);toast(L('🚩 Qua cờ! Đã lưu điểm hồi sinh','🚩 Flag passed! Checkpoint saved'),1300);save()}
 LV.ST.forEach((s,i)=>{if(S.got.includes(i))return;if(Math.abs(wx-s.x)<40&&Math.abs(pl.y-s.y)<32){S.got.push(i);S.stars+=5;if(S.mission&&S.mission.level===S.level)S.mission.got++;sCoin();burst(s.x,s.y,'coin',18);hud();saveSoon()}});
 const bx=wx-pl.w/2+8,by=pl.y-pl.h/2+6,bw=pl.w-16,bh=pl.h-10;const ov=(x,y,w,h)=>bx<x+w&&bx+bw>x&&by<y+h&&by+bh>y;let why=null;
 for(const o of OB){if(!o.act){if(o.wx<camX+CW+120){o.act=true;o.t0=T}else continue}const t=T-o.t0;
  if(o.t==='bird'){o.cx=o.wx-o.vx*t;o.cy=o.y+o.amp*Math.sin(t*.05+o.ph);if(ov(o.cx-18,o.cy-13,36,26)){why=why||L(...TH().hb)}}
  else if(o.t==='plane'){o.cx=o.wx-o.vx*t;o.cy=o.y;if(ov(o.cx-42,o.cy-10,84,20)){why=why||L(...TH().hp)}}
  else if(o.t==='balloon'){o.cx=o.wx;o.cy=o.y+o.amp*Math.sin(T*o.sp+o.ph);if(ov(o.cx-26,o.cy-42,52,70)){why=why||L(...TH().hl)}}
  else{o.cx=o.wx;o.cy=o.y;const ph=(T+o.ph)%o.per;if(ov(o.cx-55,o.cy+5,110,40)){why=why||L(...TH().hs)};if(ph<50&&ov(o.cx-12,o.cy+45,24,200)){why=why||L(...TH().hz)}}}
 OB=OB.filter(o=>!o.act||o.cx>camX-200);
 if(why&&pl.inv<=0){hit(why);return}
 if(wx>=LV.len)finishLevel()}
function finishLevel(){const[a,b]=route(S.level);const to=legTo(S.level);S.trophies.push(`${WORLDS[worldOf(S.level)].ic} ${L('Cửa','Gate')} ${gateOf(S.level)}: ${a} → ${b} (${TX(DIFF[S.diff],'n').split(' ')[0]}, ${new Date().toLocaleDateString(LOC())})`);if(!S.visited.includes(to.city))S.visited.push(to.city);S.stars+=300;if(S.mission&&!S.mission.claimed){const bonus=(S.mission.got>=S.mission.goal?150:0)+(S.mission.clean?100:0);if(bonus){S.stars+=bonus;toast(`🎯 ${L('Hoàn thành nhiệm vụ phụ!','Side mission complete!')} +${bonus} ⭐`,1800)}S.mission.claimed=true}const w0=worldOf(S.level),done=gateOf(S.level)===WLEN;S.level++;if(done){S.wdone=S.wdone||{};S.wdone[w0]=(S.wdone[w0]||0)+1;S.wl=S.wl||{};S.wl[w0]=1;const nw=(w0+1)%NWORLD;S.level=nw*WLEN+(S.wl[nw]||1);S.stars+=1000;setTimeout(()=>toast(`🏆 ${L('Hoàn thành thế giới','World complete:')} ${worldName(w0)}! +1000 ⭐`,3500),400)}S.cp=0;S.got=[];S.pos=0;S.posL=0;S.mission=null;save();sWin();confetti();paused=true;const[na,nb]=route(S.level);const nt=legTo(S.level);
 showModal(`<div style="text-align:center"><div style="font-size:64px">${to.flag} 🛬</div><h2 style="margin:6px 0">${to.w?L('Đã tới','Arrived at'):L('Hạ cánh tại','Landed in')} ${b}${countryN(to)&&countryN(to)!==b?', '+countryN(to):''}!</h2><div style="font-size:14px;color:#666">${to.icao?'🛬 '+apLabel(to)+' · ':''}${TX(CHAPTERS[to.c],'n')}</div><div class="fact">💡 <b>${L('Bạn có biết?','Did you know?')}</b> ${TX(to,'fact')}</div><p style="font-size:18px">${L('Thưởng','Reward')} <b>+300 ⭐</b> · ${L('Danh hiệu','Rank')}: <b>${rank()}</b></p><p style="font-size:16px">${L('Chặng tiếp theo','Next leg')}: <b>${na} ✈ ${nb} ${nt.flag}</b></p><button class="big" onclick="closeModal()">${L('Bay tiếp!','Keep flying!')} ✈️</button> <button class="big blue" onclick="openHangar()">🛩️ ${L('Đổi máy bay','Change plane')}</button></div>`);startLevel();burst(camX+pl.sx,pl.y,'landing',70)}

/* ---- vẽ ---- */
const HEART_IMG=new Image();HEART_IMG.src=(window.EMBED_ASSETS&&EMBED_ASSETS['ui/ui_heart'])||((window.ASSET_BASE||'assets/')+'ui/ui_heart.png');
function heart(x,y,on){if(HEART_IMG.complete&&HEART_IMG.naturalWidth){ctx.save();if(!on)ctx.globalAlpha=.3;ctx.drawImage(HEART_IMG,x-12,y-2,24,24);ctx.restore();return}ctx.fillStyle=on?'#ef476f':'rgba(255,255,255,.5)';ctx.beginPath();ctx.moveTo(x,y+6);ctx.bezierCurveTo(x,y,x-10,y,x-10,y+6);ctx.bezierCurveTo(x-10,y+12,x,y+16,x,y+20);ctx.bezierCurveTo(x,y+16,x+10,y+12,x+10,y+6);ctx.bezierCurveTo(x+10,y,x,y,x,y+6);ctx.fill()}
function draw(){const bg=SPR['bg_'+(legTo(S.level).bg||1)];const s=CH/bg.height,tw=bg.width*s;let off=-((camX*.15)%tw);for(let x=off;x<CW;x+=tw)ctx.drawImage(bg,x,0,tw+1,CH);
 // Mỗi chặng có sắc trời và biểu tượng vùng đích riêng, tạo cảm giác đang đi qua các miền khác nhau.
 const dest=legTo(S.level),routeIndex=S.level,hues=[195,28,265,145,215,335,45,175,300,12,220,95];ctx.save();ctx.globalAlpha=.075;ctx.fillStyle=`hsl(${hues[routeIndex%hues.length]},85%,55%)`;ctx.fillRect(0,0,CW,CH);ctx.globalAlpha=.22;ctx.font='bold 110px Nunito,"Segoe UI",Arial,sans-serif';ctx.textAlign='right';ctx.fillText(dest.flag||'✈️',CW-60,150);ctx.restore();
 // ánh sáng và bụi sáng tạo chiều sâu cho bầu trời
 ctx.save();for(let i=0;i<24;i++){const sx=((i*173-camX*.22)%(CW+80)+CW+80)%(CW+80)-40,sy=38+(i*97)%420;ctx.globalAlpha=.12+.16*(.5+.5*Math.sin(T*.035+i));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx,sy,1.2+(i%3),0,Math.PI*2);ctx.fill()}ctx.restore();
 ctx.globalAlpha=.6;for(const d of LV.DEC){if(d.f)continue;const x=d.x-camX*.4;if(x>-300&&x<CW+50)ctx.drawImage(SPR[TH().deco],x,d.y,260*d.s,110*d.s)}ctx.globalAlpha=1;
 ctx.save();ctx.translate(-Math.round(camX),0);
 if(camX<700)dbot(TH().start,260,CH+6,300,190);
 if(camX>LV.len-CW-200){dbot(TH().end,LV.len+120,CH+6,400,236);ctx.fillStyle=worldOf(S.level)?'#fff':'#10243e';ctx.font='bold 20px Nunito,"Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.fillText('🛬 '+apLabel(legTo(S.level)),LV.len+120,CH-250);ctx.textAlign='left'}
 for(const c of LV.CP){if(c<camX-60||c>camX+CW+60)continue;ctx.strokeStyle='rgba(255,255,255,.7)';ctx.setLineDash([8,10]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c,TOP-20);ctx.lineTo(c,CH);ctx.stroke();ctx.setLineDash([]);dbot(S.cp>=c?'flag_on':'flag_off',c+14,TOP+30,40,52)}
 LV.ST.forEach((st,i)=>{if(S.got.includes(i)||st.x<camX-40||st.x>camX+CW+40)return;(ctx.save(),ctx.shadowColor='#ffd60a',ctx.shadowBlur=10+7*Math.sin(T*.12+i),dfit('star',st.x,st.y+4*Math.sin(T*.08+i),34,34),ctx.restore())});
 for(const o of OB){if(!o.act)continue;
  if(o.t==='bird'){const th=TH();ctx.save();ctx.translate(o.cx,o.cy);if(th.spin)ctx.rotate(T*.03+o.ph);else if(worldOf(S.level)===0)ctx.scale(1,.8+.2*Math.sin(T*.4));dfit(th.bird,0,0,th.spin?46:58,th.spin?46:40,worldOf(S.level)===0);ctx.restore()}
  else if(o.t==='plane')dfit(TH().plane,o.cx,o.cy,110,50);
  else if(o.t==='balloon')dfit(TH().balloon,o.cx,o.cy,70,92);
  else{const ph=(T+o.ph)%o.per;if(ph<50)dfit(TH().bolt,o.cx,o.cy+140,44,200);dfit(TH().storm,o.cx,o.cy+25,150,80);if(ph>=o.per-50&&Math.floor(T/5)%2)dfit('warning',o.cx,o.cy+90,36,36)}}
 ctx.fillStyle='#fff';for(const q of PUFF){ctx.globalAlpha=q.l/45;ctx.beginPath();ctx.arc(q.x,q.y,(q.sz||3)+(30-q.l)/5,0,7);ctx.fill()}ctx.globalAlpha=1;
 drawEngine();if(!(pl.inv>0&&Math.floor(T/6)%2)){ctx.save();ctx.globalAlpha=.18;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(camX+pl.sx,pl.y+23,48,8,0,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();const _sk=skinSprite('plane_'+S.plane,S.skin);if(_sk===false)ctx.filter=(PLANE_SKINS[S.skin]||PLANE_SKINS.classic).filter;dfit(_sk||'plane_'+S.plane,camX+pl.sx,pl.y+Math.sin(T*.12)*1.8,110,58,false,Math.max(-.22,Math.min(.22,pl.vy*.035)));ctx.restore();if(S.plane==='heli'){ctx.save();ctx.translate(camX+pl.sx-2,pl.y-25);ctx.rotate(T*.55);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-35,0);ctx.lineTo(35,0);ctx.stroke();ctx.restore()}}
 drawFX();
 ctx.globalAlpha=.85;for(const d of LV.DEC){if(!d.f)continue;const x=d.x-camX*1.25;if(x>-300&&x<CW+50)ctx.drawImage(SPR[TH().fore],x,d.y,220*d.s,70*d.s)}ctx.globalAlpha=1;
 ctx.restore();
 // HUD
 ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.roundRect(10,10,250,50,12);ctx.fill();dfit('star',32,35,28,28);ctx.fillStyle='#10243e';ctx.font='bold 22px Nunito,"Segoe UI",Arial,sans-serif';ctx.fillText(fmt(S.stars),50,43);
 const D=DIFF[S.diff];for(let i=0;i<D.hp;i++)heart(160+i*22-(D.hp>3?20:0),24,i<hp);
 const tank=PLANES[S.plane].tank,f=Math.max(0,S.fuel)/tank;ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.roundRect(10,66,250,26,10);ctx.fill();ctx.fillStyle='#10243e';ctx.font='bold 13px Nunito,"Segoe UI",Arial,sans-serif';ctx.fillText('⛽',18,84);ctx.fillStyle='#e5ecf5';ctx.fillRect(40,74,210,10);ctx.fillStyle=f<.25?'#ef476f':'#ffb703';ctx.fillRect(40,74,210*f,10);
 const prog=Math.max(0,Math.min(1,(camX+pl.sx)/LV.len));ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();const NW=CW<960,BW=NW?CW-285:480,BL=BW-210;ctx.roundRect(275,14,BW,36,12);ctx.fill();ctx.fillStyle='#d8ebff';ctx.fillRect(380,28,BL,8);ctx.fillStyle='#2bb673';ctx.fillRect(380,28,BL*prog,8);for(const c of LV.CP){ctx.fillStyle=S.cp>=c?'#e63946':'#adb5bd';ctx.fillRect(380+BL*c/LV.len-2,22,4,20)}ctx.fillStyle='#10243e';ctx.font='bold 13px Nunito,"Segoe UI",Arial,sans-serif';ctx.fillText(route(S.level)[0],285,37);ctx.textAlign='right';ctx.fillText(route(S.level)[1],265+BW,37);ctx.textAlign='left';dfit('plane_'+S.plane,380+BL*prog,31,40,20);
 ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();const DY=NW?56:14;ctx.roundRect(CW-190,DY,180,36,12);ctx.fill();ctx.fillStyle='#10243e';ctx.font='bold 15px Nunito,"Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.fillText(L('Độ khó: ','')+TX(D,'n'),CW-100,DY+24);ctx.textAlign='left';
 if(S.stars<100&&S.fuel<tank*.25){ctx.fillStyle='rgba(239,71,111,.92)';ctx.beginPath();ctx.roundRect(CW/2-230,480,460,44,14);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 18px Nunito,"Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.fillText(L('⛽ Sắp hết nhiên liệu! Bấm “Giải toán +100 ⭐”','⛽ Fuel low! Tap “Solve maths +100 ⭐”'),CW/2,509);ctx.textAlign='left'}
 ctx.save();const vg=ctx.createLinearGradient(0,0,0,CH);vg.addColorStop(0,'rgba(8,32,70,.10)');vg.addColorStop(.18,'rgba(8,32,70,0)');vg.addColorStop(.82,'rgba(8,32,70,0)');vg.addColorStop(1,'rgba(8,32,70,.13)');ctx.fillStyle=vg;ctx.fillRect(0,0,CW,CH);ctx.restore();
 if(flash>0){ctx.fillStyle=`rgba(255,80,80,${flash/40})`;ctx.fillRect(0,0,CW,CH);flash--}
 if(paused&&!inModal()){ctx.fillStyle='rgba(10,30,60,.55)';ctx.fillRect(0,0,CW,CH);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 38px Nunito,"Segoe UI",Arial,sans-serif';ctx.fillText(started?L('⏸ Tạm dừng','⏸ Paused'):`${legFrom(S.level).flag} ${route(S.level)[0]} → ${route(S.level)[1]} ${legTo(S.level).flag}`,CW/2,200);ctx.font='18px Nunito,"Segoe UI",Arial,sans-serif';if(!started)ctx.fillText(`${WORLDS[worldOf(S.level)].ic} ${worldName(worldOf(S.level))} · ${TX(CHAPTERS[legTo(S.level).c],'n')} · ${L('Cửa','Gate')} ${gateOf(S.level)}/100 · ${GNAME()}`,CW/2,232);dfit('plane_'+S.plane,CW/2,280,190,95);ctx.font='22px Nunito,"Segoe UI",Arial,sans-serif';ctx.fillText(started?L('Nhấn SPACE hoặc bấm vào đây để bay tiếp','Press SPACE or tap here to continue'):L('Nhấn SPACE hoặc bấm vào đây để cất cánh','Press SPACE or tap here to take off'),CW/2,370);ctx.fillText(IS_TOUCH?L('Chạm và kéo ngón tay lên / xuống để lái máy bay','Touch and drag up / down to steer'):L('↑ ↓ bay lên / xuống · → tăng tốc · ← giảm tốc · '+TH().tip[0],'↑ ↓ up / down · → faster · ← slower · '+TH().tip[1]),CW/2,408);ctx.textAlign='left'}}
let acc=0,last=performance.now();
/* tự lưu mỗi 5 giây khi đang bay */
setInterval(()=>{if(!paused&&started)save()},5000);
function loop(now){acc+=Math.min(100,now-last);last=now;while(acc>=1000/60){if(!paused)step();acc-=1000/60}draw();requestAnimationFrame(loop)}


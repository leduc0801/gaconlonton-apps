// Chill chill: mọi thứ chỉ lưu trên máy (localStorage, được app sao lưu vào bộ nhớ máy). Không gửi gì ra mạng.
const $=i=>document.getElementById(i);
const NH=window.webkit&&window.webkit.messageHandlers;
const post=(name,obj)=>{try{NH&&NH[name]&&NH[name].postMessage(obj)}catch(e){}};
const haptic=(k='light')=>post('haptic',k);
const St={get(k,d){try{const v=localStorage.getItem('cc_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){const s=JSON.stringify(v);try{localStorage.setItem('cc_'+k,s)}catch(e){}post('store',{k:'cc_'+k,v:s})}};
const openURL=u=>{if(NH&&NH.open)post('open',u);else window.open(u,'_blank','noopener')};
window.Chill={};

const today=new Date();today.setHours(0,0,0,0);
const dayNo=d=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(2026,0,1))/864e5);
const dayN=dayNo(today);
const pickAt=(a,n,o=0)=>a[((n+o)%a.length+a.length)%a.length];
const pick=(a,o=0)=>pickAt(a,dayN,o);
const days=(t,from=today)=>Math.round((t-from)/864e5);
const nextMD=(m,d,from=today)=>{let t=new Date(from.getFullYear(),m-1,d);if(t<from)t=new Date(from.getFullYear()+1,m-1,d);return t};
const toSat=d=>{const w=d.getDay();return (w==6||w==0)?0:6-w};
const WD=EN?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'];
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Nội dung theo ngôn ngữ máy (data.js tiếng Việt, data_en.js tiếng Anh).
const LI=EN?1:0,JK=(EN?JOKES_EN:JOKES).concat(MORE_JOKES.map(x=>x[LI])),FC_=(EN?FACTS_EN:FACTS).concat(MORE_FACTS.map(x=>x[LI])),QS=(EN?QUESTS_EN:QUESTS).concat(MORE_QUESTS.map(x=>x[LI])),DS=(EN?DISH_EN:DISH).concat(MORE_DISH.map(x=>EN?[x[2],x[3]]:[x[0],x[1]])),MD=EN?MOODS_EN:MOODS,SG=EN?SONGS_EN:SONGS,HL=EN?HELLO_EN:HELLO;

/* ---------- Deck ---------- */
const Deck=(()=>{const d=document.querySelector('.deck'),S=[...d.children],dots=document.querySelector('.dots');let cur=0;
dots.innerHTML=S.map(()=>'<i></i>').join('');
const go=(i,instant)=>{i=Math.max(0,Math.min(S.length-1,i));d.scrollTo({left:i*d.clientWidth,behavior:instant?'auto':'smooth'})};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.6){const n=S.indexOf(e.target);if(n!=cur)haptic();cur=n;[...dots.children].forEach((x,j)=>x.classList.toggle('on',j==cur));document.dispatchEvent(new CustomEvent('slide',{detail:cur}))}}),{root:d,threshold:[.6]});
S.forEach(s=>io.observe(s));
$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);
const idx=name=>S.findIndex(s=>s.dataset.s==name);
return{go,idx,get cur(){return cur},count:S.length}})();

/* ---------- Hiệu ứng: tuyết (mùa đông) + pháo hoa ---------- */
const FX=(()=>{const fx=$('fx'),c=fx.getContext('2d'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;let W,H,P=[];
const sz=()=>{const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;fx.width=W*d;fx.height=H*d;c.setTransform(d,0,0,d,0,0)};sz();addEventListener('resize',sz);
const winter=[11,0,1].includes(today.getMonth());
const snow=Array.from({length:RM||!winter?0:36},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:1+Math.random()*2.4,s:.25+Math.random()*.6,w:Math.random()*6}));
const FC=['#f2799c','#ffd966','#f9c9d9','#a9c6ff','#8fd3b4'];
function burst(x,y){if(RM)return;const col=FC[Math.floor(Math.random()*FC.length)];for(let i=0;i<80;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*4.2;P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:60+Math.random()*35,c:Math.random()<.3?'#fff':col})}}
function show(n=5){haptic('success');for(let i=0;i<n;i++)setTimeout(()=>burst(W*(.15+Math.random()*.7),H*(.12+Math.random()*.35)),i*320)}
function loop(t){c.clearRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.85)';snow.forEach(f=>{f.y+=f.s;f.x+=Math.sin(t/1000+f.w)*.3;if(f.y>H){f.y=-5;f.x=Math.random()*W}c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
P=P.filter(p=>p.l>0);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.vx*=.985;p.l--;c.globalAlpha=Math.min(1,p.l/40);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2.3,0,7);c.fill()});c.globalAlpha=1;requestAnimationFrame(loop)}
if(!RM)requestAnimationFrame(loop);
return{burst,show}})();

/* ---------- Trang đầu ---------- */
const h=new Date().getHours();
$('hello').textContent=EN?(h<11?'Good morning. Take it easy today.':h<14?'Lunchtime. Had something tasty yet?':h<18?'Afternoon already, almost home time.':'Evening now, time to rest.'):(h<11?'Chào buổi sáng. Hôm nay chill nhẹ thôi nha.':h<14?'Trưa rồi, ăn gì ngon chưa?':h<18?'Chiều rồi, sắp được về.':'Tối rồi, nghỉ ngơi thôi.');
$('date').textContent=EN?WD[today.getDay()]+', '+MON[today.getMonth()]+' '+today.getDate():WD[today.getDay()].replace(/^./,x=>x.toUpperCase())+', '+today.getDate()+'/'+(today.getMonth()+1);
const st=St.get('streak',{last:-1,n:0});if(st.last!==dayN){st.n=st.last===dayN-1?st.n+1:1;st.last=dayN;St.set('streak',st)}$('streak').textContent=L('Ngày chill thứ '+st.n,'Chill day '+st.n);

/* ---------- Đếm ngày: cuối tuần + các ngày lễ gần nhất (tự đổi khi lễ qua) ---------- */
// [khoá, vi ngắn, vi đầy đủ, tháng, ngày, kiểu (0 dương, 1 âm, 2 = thứ n trong tháng: ngày = n*10 + thứ), chúc vi, en ngắn, en đầy đủ, chúc en, dùng cho (3 cả hai, 1 tiếng Việt, 2 tiếng Anh)]
const HOLIDAYS=[
 ['ny','Tết Dương','Tết Dương lịch',1,1,0,'Chúc mừng năm mới!','New Year','New Year\'s Day','Happy New Year!',3],
 ['val','Valentine','Valentine',2,14,0,'Valentine vui vẻ, thương mình trước nha!','Valentine','Valentine\'s Day','Happy Valentine\'s Day, love yourself first!',3],
 ['w83','Ngày 8/3','Quốc tế Phụ nữ 8/3',3,8,0,'Chúc mừng ngày 8/3, luôn xinh và vui nha!','Women\'s Day','International Women\'s Day','Happy Women\'s Day!',3],
 ['earth','','',4,22,0,'','Earth Day','Earth Day','Happy Earth Day, go say hi to a tree!',2],
 ['r304','Lễ 30/4','Lễ 30/4 và 1/5',4,30,0,'Nghỉ lễ vui vẻ nha!','','','',1],
 ['mom','','',5,20,2,'','Mother\'s Day','Mother\'s Day','Happy Mother\'s Day, give mom a call!',2],
 ['kid','Ngày 1/6','Quốc tế Thiếu nhi 1/6',6,1,0,'Tết Thiếu nhi vui vẻ, ai cũng là em bé!','Children\'s Day','International Children\'s Day','Happy Children\'s Day, we\'re all kids inside!',3],
 ['dad','','',6,30,2,'','Father\'s Day','Father\'s Day','Happy Father\'s Day, give dad a call!',2],
 ['qk','Quốc khánh','Quốc khánh 2/9',9,2,0,'Mừng Quốc khánh, nghỉ lễ vui vẻ!','','','',1],
 ['w2010','Ngày 20/10','Phụ nữ Việt Nam 20/10',10,20,0,'Chúc mừng ngày 20/10!','','','',1],
 ['hal','Halloween','Halloween',10,31,0,'Halloween vui vẻ, nhớ ăn kẹo nha!','Halloween','Halloween','Happy Halloween, don\'t forget the candy!',3],
 ['t2011','Ngày 20/11','Nhà giáo Việt Nam 20/11',11,20,0,'Chúc mừng ngày Nhà giáo Việt Nam!','','','',1],
 ['xmas','Giáng sinh','Giáng sinh',12,25,0,'Giáng sinh vui vẻ!','Christmas','Christmas','Merry Christmas!',3],
 ['tao','Ông Táo','Ông Công Ông Táo (23 tháng Chạp)',12,23,1,'Hôm nay tiễn ông Táo về trời rồi.','','','',1],
 ['tet','Tết Âm','Tết Nguyên đán',1,1,1,'Mùng 1 Tết rồi, năm mới nhẹ nhàng nha!','Lunar New Year','Lunar New Year','Happy Lunar New Year, have a gentle year!',3],
 ['hung','Giỗ Tổ','Giỗ Tổ Hùng Vương (10/3 âm)',3,10,1,'Hôm nay Giỗ Tổ Hùng Vương, nghỉ ngơi vui vẻ nha!','','','',1],
 ['dboat','Đoan ngọ','Tết Đoan ngọ (5/5 âm)',5,5,1,'Tết Đoan ngọ, nhớ ăn hoa quả nha!','Dragon Boat','Dragon Boat Festival','Happy Dragon Boat Festival!',3],
 ['vulan','Vu Lan','Lễ Vu Lan (Rằm tháng 7)',7,15,1,'Vu Lan rồi, gọi điện cho bố mẹ nha.','','','',1],
 ['moon','Trung thu','Tết Trung thu (15/8 âm)',8,15,1,'Trung thu vui vẻ, ăn bánh ngắm trăng thôi!','Mid-Autumn','Mid-Autumn Festival','Happy Mid-Autumn Festival, enjoy the moon and mooncakes!',3]];
// Thứ n (1–5) trong tháng m, wd: 0 = Chủ nhật. Lấy lần gần nhất từ ngày from.
const nthWd=(m,n,wd,y)=>{const f=new Date(y,m-1,1);return new Date(y,m-1,1+((wd-f.getDay()+7)%7)+(n-1)*7)};
const nextNth=(m,code,from=today)=>{const n=Math.floor(code/10),wd=code%10;let t=nthWd(m,n,wd,from.getFullYear());if(t<from)t=nthWd(m,n,wd,from.getFullYear()+1);return t};
const MINE=EN?2:1;
// Các ngày lễ sắp tới (tính cả hôm nay), gần nhất trước. Tên và lời chúc theo ngôn ngữ máy.
const upcoming=(from=today)=>HOLIDAYS.filter(x=>x[10]&MINE).map(([k,nv,fv,m,d,l,wv,ne,fe,we])=>{const t=l==1?Lunar.nextLunar(d,m,from):l==2?nextNth(m,d,from):nextMD(m,d,from);return{k,n:EN?ne:nv,f:EN?fe:fv,w:EN?we:wv,t,d:days(t,from)}}).sort((x,y)=>x.d-y.d);
const fmtD=t=>EN?WD[t.getDay()]+', '+MON[t.getMonth()]+' '+t.getDate()+', '+t.getFullYear():WD[t.getDay()]+', '+t.getDate()+'/'+(t.getMonth()+1)+'/'+t.getFullYear();
const tet=Lunar.nextTet(today),upc=upcoming();
// 6 ô: cuối tuần + 5 ngày lễ gần nhất.
function countdowns(){const wk=toSat(today),near=upc.slice(0,5);
 $('cds').innerHTML=[[L('Cuối tuần','Weekend'),wk,(5-Math.min(wk,5))/5],...near.map(x=>[x.n,x.d])].map(([n,d,p],i)=>`<div class="cd${i==1?' next':''}"><span>${n}</span><b>${d==0?L('Nay','Today'):d}</b><small>${d==0?L('vui lên nào','yay!'):L('ngày nữa',d==1?'day to go':'days to go')}</small>${p!=null?`<div class="bar"><i style="width:${Math.round(p*100)}%"></i></div>`:''}</div>`).join('');
 const h0=upc[0];
 $('nextNote').textContent=h0.d==0?L('Hôm nay là ','Today is ')+h0.f+'. '+h0.w:L('Gần nhất: ','Next up: ')+h0.f+', '+fmtD(h0.t)+'.';
 $('tetNote').textContent=h0.k=='tet'?'':near.some(x=>x.k=='tet')?L('Mùng 1 Tết rơi vào '+fmtD(tet)+'.','Lunar New Year falls on '+fmtD(tet)+'.'):L('Còn '+days(tet)+' ngày nữa là Tết, mùng 1 rơi vào '+fmtD(tet)+'.',days(tet)+' days to Lunar New Year, on '+fmtD(tet)+'.')}
countdowns();
// Đúng ngày lễ: mở thẻ đếm ngày thì bắn pháo hoa một lần.
{let fired=false;document.addEventListener('slide',e=>{if(!fired&&upc[0].d==0&&e.detail==Deck.idx('count')){fired=true;FX.show(4)}})}

/* ---------- Câu vui, fun fact, món ăn, nhiệm vụ ---------- */
let jo=0,fo=0,dio=0;
const sj=()=>$('joke').textContent=pick(JK,jo),sf=()=>$('fact').textContent=pick(FC_,fo),sd=()=>{const d=pick(DS,dio);$('dish').textContent=d[0];$('dishHow').textContent=d[1]};
sj();sf();sd();
$('jokeNext').onclick=()=>{jo++;sj();haptic()};$('factNext').onclick=()=>{fo++;sf();haptic()};$('dishNext').onclick=()=>{dio++;sd();haptic()};
$('quest').textContent=pick(QS);const qd=St.get('quest',{});
const setQ=()=>{const ok=qd.day==dayN;$('questDone').textContent=ok?L('Đã xong, giỏi ghê','Done, nice one!'):L('Xong rồi','Done');$('questDone').className=ok?'hot':''};setQ();
$('questDone').onclick=()=>{if(qd.day==dayN)return;qd.day=dayN;St.set('quest',qd);setQ();FX.show(3)};

/* ---------- Tâm trạng (lưu 60 ngày gần nhất trên máy) ---------- */
const moods=St.get('moods',{});
$('moods').innerHTML=MD.map((m,i)=>`<button aria-pressed="false" data-i="${i}">${m[0]}</button>`).join('');
function moodUI(){const t=moods[dayN];[...$('moods').children].forEach((x,i)=>x.setAttribute('aria-pressed',t===i));$('moodSay').textContent=t!=null?MD[t][1]:'';
 $('week').innerHTML=Array.from({length:7},(_,k)=>{const n=dayN-6+k,dt=new Date(today);dt.setDate(dt.getDate()-6+k);const m=moods[n];return `<span><i style="${m!=null?'background:'+MD[m][2]:''}"></i>${k==6?L('Nay','Today'):(EN?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['CN','T2','T3','T4','T5','T6','T7'])[dt.getDay()]}</span>`}).join('')}
moodUI();
$('moods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;moods[dayN]=i;Object.keys(moods).forEach(k=>{if(k<dayN-60)delete moods[k]});St.set('moods',moods);moodUI();haptic();if(i<2)FX.show(2)};

/* ---------- Góc vẽ: tự lưu tranh đang vẽ + cất tranh vào bộ sưu tập (tối đa 12) ---------- */
const pad=$('pad'),ctx=pad.getContext('2d');const COLS=['#4a2a3a','#f2799c','#f9c9d9','#8fd3b4','#ffd966','#a9c6ff'];let col=COLS[1],dr=false,last,dirty=false,saveT;
let restored=false;
function drawImg(src){const im=new Image();im.onload=()=>{const r=pad.getBoundingClientRect();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pad.width,pad.height);ctx.restore();const s=Math.min(r.width/im.width,r.height/im.height);ctx.drawImage(im,(r.width-im.width*s)/2,(r.height-im.height*s)/2,im.width*s,im.height*s)};im.src=src}
const size=()=>{const r=pad.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;const keep=pad.width>1&&dirty?pad.toDataURL():null;pad.width=r.width*d;pad.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineCap=ctx.lineJoin='round';
 if(!restored){restored=true;const cur=St.get('draw_cur',null);if(cur){dirty=true;drawImg(cur)}}else if(keep)drawImg(keep)};
new ResizeObserver(size).observe(pad);
$('sw').innerHTML=COLS.map(c=>`<button class="c" style="background:${c}" aria-label="${L('Chọn màu','Pick a color')}" aria-pressed="${c==col}" data-c="${c}"></button>`).join('');
$('sw').onclick=e=>{const b=e.target.closest('button.c');if(!b)return;col=b.dataset.c;$('sw').querySelectorAll('.c').forEach(x=>x.setAttribute('aria-pressed',x==b));haptic()};
const flat=(maxW)=>{const s=Math.min(1,maxW/pad.width),c=document.createElement('canvas');c.width=Math.round(pad.width*s);c.height=Math.round(pad.height*s);const x=c.getContext('2d');x.fillStyle='#fffdfb';x.fillRect(0,0,c.width,c.height);x.drawImage(pad,0,0,c.width,c.height);return c};
const autosave=()=>{clearTimeout(saveT);saveT=setTimeout(()=>St.set('draw_cur',dirty?flat(900).toDataURL('image/jpeg',.85):null),500)};
$('clr').onclick=()=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pad.width,pad.height);ctx.restore();dirty=false;autosave();haptic()};
let gal=St.get('gal',[]);
function galUI(){$('gal').innerHTML=gal.map((g,i)=>`<div><img src="${g}" alt="${L('Tranh đã cất ','Saved drawing ')}${i+1}" data-i="${i}"><b data-x="${i}" role="button" aria-label="${L('Bỏ tranh này','Remove this drawing')}">×</b></div>`).join('');$('galNote').textContent=gal.length?L(`Đã cất ${gal.length}/12 tranh. Chạm để mở lại.`,`${gal.length}/12 drawings kept. Tap one to open it again.`):L('Tranh tự lưu ngay trên máy.','Your drawing saves itself on this phone.')}
galUI();
$('keep').onclick=()=>{if(!dirty)return;gal.unshift(flat(600).toDataURL('image/jpeg',.8));gal=gal.slice(0,12);St.set('gal',gal);galUI();FX.show(2)};
$('gal').onclick=e=>{const x=e.target.dataset.x,i=e.target.dataset.i;if(x!=null){gal.splice(+x,1);St.set('gal',gal);galUI();haptic()}else if(i!=null){dirty=true;drawImg(gal[+i]);autosave();haptic()}};
const pt=e=>{const r=pad.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
pad.onpointerdown=e=>{dr=true;last=pt(e);pad.setPointerCapture(e.pointerId);e.stopPropagation()};
pad.onpointermove=e=>{if(!dr)return;const p=pt(e);ctx.strokeStyle=col;ctx.lineWidth=col=='#f9c9d9'?14:6;ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p;dirty=true};
pad.onpointerup=pad.onpointercancel=()=>{if(dr){dr=false;autosave()}};

/* ---------- Nhạc ---------- */
const T=Music.tracks,TN={snow:'Snowfall',lofi:'Pink lo-fi',sun:'Morning sun',rain:'Soft rain',star:'Starry night'};$('tracks').innerHTML=Object.keys(T).map(k=>`<button data-k="${k}" aria-pressed="false">${EN&&TN[k]||T[k].name}</button>`).join('');
const ui=()=>{[...$('tracks').children].forEach(b=>b.setAttribute('aria-pressed',Music.on&&Music.cur==b.dataset.k));$('m1').textContent=Music.on?L('Tắt nhạc','Music off'):L('Bật nhạc chill','Play chill music');$('mus').textContent=Music.on?L('Tắt','Off'):L('Nhạc','Music')};
const fav=St.get('track','snow');
$('tracks').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(Music.on&&Music.cur==b.dataset.k){Music.stop();St.set('music',false)}else{Music.stop();Music.play(b.dataset.k);St.set('track',b.dataset.k);St.set('music',true)}ui();haptic()};
[$('m1'),$('mus')].forEach(b=>b.onclick=()=>{if(Music.on){Music.stop();St.set('music',false)}else{Music.play(St.get('track',fav));St.set('music',true)}ui();haptic()});
// Nhạc nền bật sẵn (nhớ lựa chọn tắt/bật). iOS có thể chờ lần chạm đầu tiên mới cho phát tiếng.
if(St.get('music',true)){Music.play(fav);ui();
 const kick=()=>{if(Music.on&&!Music.running())Music.play();if(!Music.on||Music.running())['pointerdown','touchend','click'].forEach(t=>removeEventListener(t,kick,true))};
 ['pointerdown','touchend','click'].forEach(t=>addEventListener(t,kick,true))}
document.addEventListener('visibilitychange',()=>{document.hidden?Music.pause():Music.resume()});

/* ---------- Bài hát hôm nay (mở YouTube khi bấm) ---------- */
const songLink=(t,a)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t.replace(/\s*\(.*?\)/,'')+' '+a);
let songOff=0;
const songList=(n=6)=>Array.from({length:n},(_,i)=>pickAt(SG,dayN*3+songOff+i));
function songMount(){const el=$('songs');el.innerHTML=`<div class="box">${songList().map(([t,a])=>`<a class="song" href="#" data-u="${songLink(t,a)}"><span>${t}</span><small>${a}</small></a>`).join('')}</div><p><button id="songMore">${L('Đổi danh sách','New list')}</button></p><p class="note">${L('Danh sách tự đổi mỗi ngày. Bấm một bài để mở YouTube.','The list changes every day. Tap a song to open YouTube.')}</p>`;
 el.querySelector('#songMore').onclick=()=>{songOff+=6;songMount();haptic()}}
songMount();
$('songs').addEventListener('click',e=>{const a=e.target.closest('a[data-u]');if(a){e.preventDefault();openURL(a.dataset.u)}});
{const s=pick(SG.filter(x=>x[1]));$('sotd').textContent=s[0];$('sotdA').textContent=s[1];$('sotdL').onclick=e=>{e.preventDefault();openURL(songLink(s[0],s[1]))}}

/* ---------- Chuyến tiếp theo: quay ngẫu nhiên một điểm đến ---------- */
const DEST=EN?[['Hokkaido in winter','Snow guaranteed, plus warm ramen.'],['Taiwan','Bubble tea at the source and night markets.'],['Paris','The Eiffel Tower, croissants and a lovely dress.'],['Switzerland','Snowy peaks, red trains and chocolate.'],['Bali','Blue sea and jungle swings, every photo is pretty.'],['Santorini','White houses, blue roofs and pink sunsets.'],['Iceland','Watch the northern lights dance.'],['Phu Quoc','Clear water, golden sun, easy and fun.'],['Seoul','Street food, cafés and a hanbok photo.'],['Ha Giang in bloom','High passes, buckwheat flowers and cool wind.'],['Osaka','Takoyaki and theme parks all day.'],['Da Lat','Sweaters, hot cocoa and morning clouds.'],['Kyoto','Old temples and maple leaves.'],['Sydney','Harbour views and sunny beaches.']]:[['Hokkaido mùa tuyết','Tuyết chắc chắn có, thêm bát mì ramen nóng hổi.'],['Đài Loan','Trà sữa tận gốc, chợ đêm ăn không ngừng.'],['Paris','Tháp Eiffel, bánh sừng bò và một bộ váy thật xinh.'],['Thụy Sĩ','Núi tuyết, tàu đỏ và sô-cô-la.'],['Bali','Biển xanh, xích đu trên rừng, ảnh nào cũng đẹp.'],['Santorini','Nhà trắng mái xanh, hoàng hôn hồng rực.'],['Iceland','Ngắm cực quang nhảy múa trên trời.'],['Phú Quốc','Biển trong, nắng vàng, đi gần mà vui.'],['Seoul','Ăn vặt, cà phê xinh và một tấm ảnh hanbok.'],['Hà Giang mùa hoa','Đèo cao, hoa tam giác mạch, gió mát rượi.'],['Osaka','Ăn takoyaki và chơi công viên giải trí cả ngày.'],['Đà Lạt','Mặc áo len, uống cacao nóng, săn mây sớm.'],['Kyoto','Chùa cổ và lá phong đỏ.'],['Sydney','Ngắm cảng biển và bãi tắm đầy nắng.']];
$('spin').onclick=()=>{let k=0,last=-1,i;const n=14+Math.floor(Math.random()*8);$('spin').disabled=true;
 const t=setInterval(()=>{do{i=Math.floor(Math.random()*DEST.length)}while(i==last);last=i;$('dest').textContent=DEST[i][0];haptic();
  if(++k>=n){clearInterval(t);$('destWhy').textContent=DEST[i][1];$('spin').disabled=false;FX.show(4)}},90)};

/* ---------- Pháo hoa ---------- */
$('boom').onclick=()=>FX.show(7);
document.addEventListener('slide',e=>{if(e.detail==Deck.count-1)FX.show(4)});

/* ---------- Nhắc mỗi ngày (thông báo cục bộ, đặt lịch ngay trên máy) ---------- */
function reminderFor(d){
 const n=dayNo(d),parts=[],wk=toSat(d),w=d.getDay();
 parts.push(w==6||w==0?L('Cuối tuần rồi, nghỉ ngơi thôi.','It\'s the weekend, time to rest.'):w==5?L('Mai là thứ Bảy rồi!','Tomorrow is Saturday!'):L(`Còn ${wk} ngày nữa là tới thứ Bảy.`,`${wk} days to Saturday.`));
 const up=upcoming(d),h0=up[0];
 if(h0.d==0)parts.push(h0.w);
 const nx=up.find(x=>x.d>0);parts.push(nx.d==1?L(`Mai là ${nx.f} rồi!`,`Tomorrow is ${nx.f}!`):L(`Còn ${nx.d} ngày tới ${nx.f}.`,`${nx.d} days to ${nx.f}.`));
 const lt=days(Lunar.nextTet(d),d);if(nx.k!='tet'&&lt>0&&lt<=60)parts.push(L(`Còn ${lt} ngày nữa là Tết.`,`${lt} days to Lunar New Year.`));
 return{y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),title:pickAt(HL,n),body:parts.join(' ')+' Fun fact: '+pickAt(FC_,n)}}
const rem=St.get('remind',{on:false,time:'08:00'});
$('rTime').value=rem.time;
function rUI(){$('rOn').setAttribute('aria-checked',rem.on);$('rTime').disabled=!rem.on;if(rem.on){$('rNote').textContent=L('Mỗi ngày lúc '+rem.time+' sẽ có một lời nhắc nhỏ.','A little reminder every day at '+rem.time+'.');$('rSetWrap').hidden=true}}
function schedule(ask){const [hh,mm]=rem.time.split(':').map(Number),items=[];const now=new Date();
 for(let k=0;k<60;k++){const d=new Date(today);d.setDate(d.getDate()+k);const at=new Date(d);at.setHours(hh,mm,0,0);if(at>now)items.push(reminderFor(d))}
 items.length=Math.min(items.length,60);
 if(NH&&NH.notify)post('notify',{action:'enable',ask:!!ask,hour:hh,minute:mm,items});else{window.Chill.onNotify({status:'granted'})}}
window.Chill.onNotify=r=>{if(r.status=='granted'){if(!rem.on){rem.on=true;St.set('remind',rem)}rUI()}
 else{rem.on=false;St.set('remind',rem);rUI();if(r.status=='denied'){$('rNote').textContent=L('Thông báo đang tắt. Vào Cài đặt, chọn Chill chill, bật Thông báo là xong.','Notifications are off. Open Settings, choose Chill chill and turn on Notifications.');$('rSetWrap').hidden=false}}};
$('rOn').onclick=()=>{haptic();if(rem.on){rem.on=false;St.set('remind',rem);post('notify',{action:'disable'});$('rNote').textContent=L('Đã tắt lời nhắc.','Reminder turned off.');rUI()}else{St.set('asked',1);schedule(true)}};
$('rTime').onchange=()=>{rem.time=$('rTime').value||'08:00';St.set('remind',rem);if(rem.on)schedule(false);rUI()};
$('rSet').onclick=()=>post('settings','');
$('rTest').onclick=()=>{const r=reminderFor(today);$('rPreview').textContent=r.title+' '+r.body;haptic()};
rUI();
if(rem.on)schedule(false);
// Lần đầu mở app: hỏi nhẹ có muốn bật nhắc không (chỉ hỏi một lần).
if(!rem.on&&!St.get('asked',0)&&!window.__demo)setTimeout(()=>$('ask').classList.add('on'),1600);
$('askNo').onclick=()=>{St.set('asked',1);$('ask').classList.remove('on')};
$('askYes').onclick=()=>{St.set('asked',1);$('ask').classList.remove('on');schedule(true)};

/* ---------- Khi mở lại app ---------- */
window.Chill.onActive=()=>{if(dayNo(new Date())!=dayN)location.reload();else if(rem.on)schedule(false)};
window.Chill.go=name=>Deck.go(Deck.idx(name),true);

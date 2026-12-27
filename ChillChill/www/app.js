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
const WD=['Chủ nhật','thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy'];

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
$('hello').textContent=h<11?'Chào buổi sáng. Hôm nay chill nhẹ thôi nha.':h<14?'Trưa rồi, ăn gì ngon chưa?':h<18?'Chiều rồi, sắp được về.':'Tối rồi, nghỉ ngơi thôi.';
$('date').textContent=WD[today.getDay()].replace(/^./,x=>x.toUpperCase())+', '+today.getDate()+'/'+(today.getMonth()+1);
const st=St.get('streak',{last:-1,n:0});if(st.last!==dayN){st.n=st.last===dayN-1?st.n+1:1;st.last=dayN;St.set('streak',st)}$('streak').textContent='Ngày chill thứ '+st.n;

/* ---------- Đếm ngày: cuối tuần + các ngày lễ gần nhất (tự đổi khi lễ qua) ---------- */
// [tên ngắn, tên đầy đủ, tháng, ngày, âm lịch?, lời chúc khi tới ngày]
const HOLIDAYS=[
 ['Tết Dương','Tết Dương lịch',1,1,0,'Chúc mừng năm mới!'],
 ['Valentine','Valentine',2,14,0,'Valentine vui vẻ, thương mình trước nha!'],
 ['Ngày 8/3','Quốc tế Phụ nữ 8/3',3,8,0,'Chúc mừng ngày 8/3, luôn xinh và vui nha!'],
 ['Lễ 30/4','Lễ 30/4 và 1/5',4,30,0,'Nghỉ lễ vui vẻ nha!'],
 ['Ngày 1/6','Quốc tế Thiếu nhi 1/6',6,1,0,'Tết Thiếu nhi vui vẻ, ai cũng là em bé!'],
 ['Quốc khánh','Quốc khánh 2/9',9,2,0,'Mừng Quốc khánh, nghỉ lễ vui vẻ!'],
 ['Ngày 20/10','Phụ nữ Việt Nam 20/10',10,20,0,'Chúc mừng ngày 20/10!'],
 ['Halloween','Halloween',10,31,0,'Halloween vui vẻ, nhớ ăn kẹo nha!'],
 ['Ngày 20/11','Nhà giáo Việt Nam 20/11',11,20,0,'Chúc mừng ngày Nhà giáo Việt Nam!'],
 ['Giáng sinh','Giáng sinh',12,25,0,'Giáng sinh vui vẻ!'],
 ['Ông Táo','Ông Công Ông Táo (23 tháng Chạp)',12,23,1,'Hôm nay tiễn ông Táo về trời rồi.'],
 ['Tết Âm','Tết Nguyên đán',1,1,1,'Mùng 1 Tết rồi, năm mới nhẹ nhàng nha!'],
 ['Giỗ Tổ','Giỗ Tổ Hùng Vương (10/3 âm)',3,10,1,'Hôm nay Giỗ Tổ Hùng Vương, nghỉ ngơi vui vẻ nha!'],
 ['Đoan ngọ','Tết Đoan ngọ (5/5 âm)',5,5,1,'Tết Đoan ngọ, nhớ ăn hoa quả nha!'],
 ['Vu Lan','Lễ Vu Lan (Rằm tháng 7)',7,15,1,'Vu Lan rồi, gọi điện cho bố mẹ nha.'],
 ['Trung thu','Tết Trung thu (15/8 âm)',8,15,1,'Trung thu vui vẻ, ăn bánh ngắm trăng thôi!']];
// Các ngày lễ sắp tới (tính cả hôm nay), gần nhất trước.
const upcoming=(from=today)=>HOLIDAYS.map(([n,f,m,d,l,w])=>{const t=l?Lunar.nextLunar(d,m,from):nextMD(m,d,from);return{n,f,w,t,d:days(t,from)}}).sort((x,y)=>x.d-y.d);
const fmtD=t=>WD[t.getDay()]+', '+t.getDate()+'/'+(t.getMonth()+1)+'/'+t.getFullYear();
const tet=Lunar.nextTet(today),upc=upcoming();
function countdowns(){const wk=toSat(today),near=upc.slice(0,3);
 $('cds').innerHTML=[["Cuối tuần",wk,(5-Math.min(wk,5))/5],...near.map(x=>[x.n,x.d])].map(([n,d,p],i)=>`<div class="cd${i==1?' next':''}"><span>${n}</span><b>${d==0?'Nay':d}</b><small>${d==0?'vui lên nào':'ngày nữa'}</small>${p!=null?`<div class="bar"><i style="width:${Math.round(p*100)}%"></i></div>`:''}</div>`).join('');
 const h0=upc[0];
 $('nextNote').textContent=h0.d==0?'Hôm nay là '+h0.f+'. '+h0.w:'Gần nhất: '+h0.f+', '+fmtD(h0.t)+'.';
 $('tetNote').textContent=h0.n=='Tết Âm'?'':near.some(x=>x.n=='Tết Âm')?'Mùng 1 Tết rơi vào '+fmtD(tet)+'.':'Còn '+days(tet)+' ngày nữa là Tết, mùng 1 rơi vào '+fmtD(tet)+'.'}
countdowns();
// Đúng ngày lễ: mở thẻ đếm ngày thì bắn pháo hoa một lần.
{let fired=false;document.addEventListener('slide',e=>{if(!fired&&upc[0].d==0&&e.detail==Deck.idx('count')){fired=true;FX.show(4)}})}

/* ---------- Câu vui, fun fact, món ăn, nhiệm vụ ---------- */
let jo=0,fo=0,dio=0;
const sj=()=>$('joke').textContent=pick(JOKES,jo),sf=()=>$('fact').textContent=pick(FACTS,fo),sd=()=>{const d=pick(DISH,dio);$('dish').textContent=d[0];$('dishHow').textContent=d[1]};
sj();sf();sd();
$('jokeNext').onclick=()=>{jo++;sj();haptic()};$('factNext').onclick=()=>{fo++;sf();haptic()};$('dishNext').onclick=()=>{dio++;sd();haptic()};
$('quest').textContent=pick(QUESTS);const qd=St.get('quest',{});
const setQ=()=>{const ok=qd.day==dayN;$('questDone').textContent=ok?'Đã xong, giỏi ghê':'Xong rồi';$('questDone').className=ok?'hot':''};setQ();
$('questDone').onclick=()=>{if(qd.day==dayN)return;qd.day=dayN;St.set('quest',qd);setQ();FX.show(3)};

/* ---------- Tâm trạng (lưu 60 ngày gần nhất trên máy) ---------- */
const moods=St.get('moods',{});
$('moods').innerHTML=MOODS.map((m,i)=>`<button aria-pressed="false" data-i="${i}">${m[0]}</button>`).join('');
function moodUI(){const t=moods[dayN];[...$('moods').children].forEach((x,i)=>x.setAttribute('aria-pressed',t===i));$('moodSay').textContent=t!=null?MOODS[t][1]:'';
 $('week').innerHTML=Array.from({length:7},(_,k)=>{const n=dayN-6+k,dt=new Date(today);dt.setDate(dt.getDate()-6+k);const m=moods[n];return `<span><i style="${m!=null?'background:'+MOODS[m][2]:''}"></i>${k==6?'Nay':['CN','T2','T3','T4','T5','T6','T7'][dt.getDay()]}</span>`}).join('')}
moodUI();
$('moods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;moods[dayN]=i;Object.keys(moods).forEach(k=>{if(k<dayN-60)delete moods[k]});St.set('moods',moods);moodUI();haptic();if(i<2)FX.show(2)};

/* ---------- Góc vẽ: tự lưu tranh đang vẽ + cất tranh vào bộ sưu tập (tối đa 12) ---------- */
const pad=$('pad'),ctx=pad.getContext('2d');const COLS=['#4a2a3a','#f2799c','#f9c9d9','#8fd3b4','#ffd966','#a9c6ff'];let col=COLS[1],dr=false,last,dirty=false,saveT;
let restored=false;
function drawImg(src){const im=new Image();im.onload=()=>{const r=pad.getBoundingClientRect();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pad.width,pad.height);ctx.restore();const s=Math.min(r.width/im.width,r.height/im.height);ctx.drawImage(im,(r.width-im.width*s)/2,(r.height-im.height*s)/2,im.width*s,im.height*s)};im.src=src}
const size=()=>{const r=pad.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;const keep=pad.width>1&&dirty?pad.toDataURL():null;pad.width=r.width*d;pad.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineCap=ctx.lineJoin='round';
 if(!restored){restored=true;const cur=St.get('draw_cur',null);if(cur){dirty=true;drawImg(cur)}}else if(keep)drawImg(keep)};
new ResizeObserver(size).observe(pad);
$('sw').innerHTML=COLS.map(c=>`<button class="c" style="background:${c}" aria-label="Chọn màu" aria-pressed="${c==col}" data-c="${c}"></button>`).join('');
$('sw').onclick=e=>{const b=e.target.closest('button.c');if(!b)return;col=b.dataset.c;$('sw').querySelectorAll('.c').forEach(x=>x.setAttribute('aria-pressed',x==b));haptic()};
const flat=(maxW)=>{const s=Math.min(1,maxW/pad.width),c=document.createElement('canvas');c.width=Math.round(pad.width*s);c.height=Math.round(pad.height*s);const x=c.getContext('2d');x.fillStyle='#fffdfb';x.fillRect(0,0,c.width,c.height);x.drawImage(pad,0,0,c.width,c.height);return c};
const autosave=()=>{clearTimeout(saveT);saveT=setTimeout(()=>St.set('draw_cur',dirty?flat(900).toDataURL('image/jpeg',.85):null),500)};
$('clr').onclick=()=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pad.width,pad.height);ctx.restore();dirty=false;autosave();haptic()};
let gal=St.get('gal',[]);
function galUI(){$('gal').innerHTML=gal.map((g,i)=>`<div><img src="${g}" alt="Tranh đã cất ${i+1}" data-i="${i}"><b data-x="${i}" role="button" aria-label="Bỏ tranh này">×</b></div>`).join('');$('galNote').textContent=gal.length?`Đã cất ${gal.length}/12 tranh. Chạm để mở lại.`:'Tranh tự lưu ngay trên máy.'}
galUI();
$('keep').onclick=()=>{if(!dirty)return;gal.unshift(flat(600).toDataURL('image/jpeg',.8));gal=gal.slice(0,12);St.set('gal',gal);galUI();FX.show(2)};
$('gal').onclick=e=>{const x=e.target.dataset.x,i=e.target.dataset.i;if(x!=null){gal.splice(+x,1);St.set('gal',gal);galUI();haptic()}else if(i!=null){dirty=true;drawImg(gal[+i]);autosave();haptic()}};
const pt=e=>{const r=pad.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
pad.onpointerdown=e=>{dr=true;last=pt(e);pad.setPointerCapture(e.pointerId);e.stopPropagation()};
pad.onpointermove=e=>{if(!dr)return;const p=pt(e);ctx.strokeStyle=col;ctx.lineWidth=col=='#f9c9d9'?14:6;ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p;dirty=true};
pad.onpointerup=pad.onpointercancel=()=>{if(dr){dr=false;autosave()}};

/* ---------- Nhạc ---------- */
const T=Music.tracks;$('tracks').innerHTML=Object.keys(T).map(k=>`<button data-k="${k}" aria-pressed="false">${T[k].name}</button>`).join('');
const ui=()=>{[...$('tracks').children].forEach(b=>b.setAttribute('aria-pressed',Music.on&&Music.cur==b.dataset.k));$('m1').textContent=Music.on?'Tắt nhạc':'Bật nhạc chill';$('mus').textContent=Music.on?'Tắt':'Nhạc'};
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
const songList=(n=6)=>Array.from({length:n},(_,i)=>pickAt(SONGS,dayN*3+songOff+i));
function songMount(){const el=$('songs');el.innerHTML=`<div class="box">${songList().map(([t,a])=>`<a class="song" href="#" data-u="${songLink(t,a)}"><span>${t}</span><small>${a}</small></a>`).join('')}</div><p><button id="songMore">Đổi danh sách</button></p><p class="note">Danh sách tự đổi mỗi ngày. Bấm một bài để mở YouTube.</p>`;
 el.querySelector('#songMore').onclick=()=>{songOff+=6;songMount();haptic()}}
songMount();
$('songs').addEventListener('click',e=>{const a=e.target.closest('a[data-u]');if(a){e.preventDefault();openURL(a.dataset.u)}});
{const s=pick(SONGS.filter(x=>x[1]));$('sotd').textContent=s[0];$('sotdA').textContent=s[1];$('sotdL').onclick=e=>{e.preventDefault();openURL(songLink(s[0],s[1]))}}

/* ---------- Pháo hoa ---------- */
$('boom').onclick=()=>FX.show(7);
document.addEventListener('slide',e=>{if(e.detail==Deck.count-1)FX.show(4)});

/* ---------- Nhắc mỗi ngày (thông báo cục bộ, đặt lịch ngay trên máy) ---------- */
function reminderFor(d){
 const n=dayNo(d),parts=[],wk=toSat(d),w=d.getDay();
 parts.push(w==6||w==0?'Cuối tuần rồi, nghỉ ngơi thôi.':w==5?'Mai là thứ Bảy rồi!':`Còn ${wk} ngày nữa là tới thứ Bảy.`);
 const up=upcoming(d),h0=up[0];
 if(h0.d==0)parts.push(h0.w);
 const nx=up.find(x=>x.d>0);parts.push(nx.d==1?`Mai là ${nx.f} rồi!`:`Còn ${nx.d} ngày tới ${nx.f}.`);
 const lt=days(Lunar.nextTet(d),d);if(nx.n!='Tết Âm'&&lt>0&&lt<=60)parts.push(`Còn ${lt} ngày nữa là Tết.`);
 return{y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),title:pickAt(HELLO,n),body:parts.join(' ')+' Fun fact: '+pickAt(FACTS,n)}}
const rem=St.get('remind',{on:false,time:'08:00'});
$('rTime').value=rem.time;
function rUI(){$('rOn').setAttribute('aria-checked',rem.on);$('rTime').disabled=!rem.on;if(rem.on){$('rNote').textContent='Mỗi ngày lúc '+rem.time+' sẽ có một lời nhắc nhỏ.';$('rSetWrap').hidden=true}}
function schedule(ask){const [hh,mm]=rem.time.split(':').map(Number),items=[];const now=new Date();
 for(let k=0;k<60;k++){const d=new Date(today);d.setDate(d.getDate()+k);const at=new Date(d);at.setHours(hh,mm,0,0);if(at>now)items.push(reminderFor(d))}
 items.length=Math.min(items.length,60);
 if(NH&&NH.notify)post('notify',{action:'enable',ask:!!ask,hour:hh,minute:mm,items});else{window.Chill.onNotify({status:'granted'})}}
window.Chill.onNotify=r=>{if(r.status=='granted'){if(!rem.on){rem.on=true;St.set('remind',rem)}rUI()}
 else{rem.on=false;St.set('remind',rem);rUI();if(r.status=='denied'){$('rNote').textContent='Thông báo đang tắt. Vào Cài đặt, chọn Chill chill, bật Thông báo là xong.';$('rSetWrap').hidden=false}}};
$('rOn').onclick=()=>{haptic();if(rem.on){rem.on=false;St.set('remind',rem);post('notify',{action:'disable'});$('rNote').textContent='Đã tắt lời nhắc.';rUI()}else{St.set('asked',1);schedule(true)}};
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

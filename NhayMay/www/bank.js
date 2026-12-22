/* Ngân hàng câu hỏi Toán Lớp 1–5 (dùng lại từ Bé vui học Toán). */
(function(root){
/* ================== TIỆN ÍCH ================== */
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function nOpts(ans,lo,hi,n=4){const s=new Set([ans]);const ds=[1,-1,2,-2,10,-10,3,-3,4,-4,5,-5];for(const d of ds){if(s.size>=n)break;const x=ans+d;if(x>=lo&&x<=hi)s.add(x)}for(let k=lo;s.size<n&&k<=hi;k++)s.add(k);return shuffle([...s]).map(v=>({l:String(v),v:String(v)}))}
function sOpts(correct,others){const s=[correct];others.forEach(o=>{if(!s.includes(o)&&s.length<4)s.push(o)});return shuffle(s).map(x=>({l:x,v:x}))}
function Q(text,visual,opts,ans,explain){return{text,visual:visual||'',opts,ans:String(ans),explain:explain||''}}
const OBJ=[['🍎','quả táo'],['🐟','con cá'],['⭐','ngôi sao'],['🌸','bông hoa'],['🐥','chú gà con'],['🎈','quả bóng bay'],['🍓','quả dâu'],['🐞','con bọ rùa'],['🧁','chiếc bánh'],['🦋','con bướm'],['🐰','chú thỏ'],['🐱','chú mèo'],['🎀','chiếc nơ'],['🍭','cây kẹo']];
const objs=(e,n,cls='')=>`<div class="objs ${cls}">${Array.from({length:n},()=>`<span>${e}</span>`).join('')}</div>`;
const W=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười'];
function nw(n){if(n<=10)return W[n];const t=Math.floor(n/10),u=n%10;let s=t===1?'mười':W[t]+' mươi';if(u===0)return s;if(u===1)return s+(t===1?' một':' mốt');if(u===5)return s+' lăm';return s+' '+W[u]}
const COLORS=[['#ef476f','đỏ'],['#4361ee','xanh dương'],['#ffb703','vàng'],['#2bb673','xanh lá'],['#9b5de5','tím'],['#fb8500','cam']];
const SHN={tron:'hình tròn',vuong:'hình vuông',tamgiac:'hình tam giác',chunhat:'hình chữ nhật'};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function shapeSVG(t,c,s=70){const m={tron:'<circle cx="50" cy="50" r="40"/>',vuong:'<rect x="14" y="14" width="72" height="72"/>',tamgiac:'<polygon points="50,10 92,88 8,88"/>',chunhat:'<rect x="4" y="27" width="92" height="46"/>'};return `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><g fill="${c}" stroke="#4a3070" stroke-width="3">${m[t]}</g></svg>`}
function solidSVG(w,h,d,c){const dx=d*.55,dy=d*.45,x=8,y=8+dy;const W2=w+dx+16,H2=h+dy+16;return `<svg viewBox="0 0 ${W2} ${H2}" width="${W2*1.3}" height="${H2*1.3}"><g stroke="#4a3070" stroke-width="2.5" stroke-linejoin="round"><polygon points="${x},${y} ${x+dx},${y-dy} ${x+dx+w},${y-dy} ${x+w},${y}" fill="${c}" opacity=".75"/><polygon points="${x+w},${y} ${x+w+dx},${y-dy} ${x+w+dx},${y-dy+h} ${x+w},${y+h}" fill="${c}" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/></g></svg>`}
function clockSVG(h){let s=`<svg viewBox="0 0 200 200" width="190" height="190"><circle cx="100" cy="100" r="92" fill="#fff" stroke="#9b5de5" stroke-width="8"/>`;for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+=`<text x="${(100+72*Math.sin(a)).toFixed(1)}" y="${(100-72*Math.cos(a)+7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="700" fill="#4a3070">${i}</text>`}const ha=(h%12)*30*Math.PI/180;s+=`<line x1="100" y1="100" x2="${(100+45*Math.sin(ha)).toFixed(1)}" y2="${(100-45*Math.cos(ha)).toFixed(1)}" stroke="#ef476f" stroke-width="9" stroke-linecap="round"/><line x1="100" y1="100" x2="100" y2="30" stroke="#4361ee" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#4a3070"/></svg>`;return s}
function tensVis(n){const t=Math.floor(n/10),u=n%10;let s='<div class="tens">';for(let i=0;i<t;i++)s+=`<div class="bar10">${'<i></i>'.repeat(10)}</div>`;for(let i=0;i<u;i++)s+='<div class="one"><i></i></div>';return s+'</div>'}
const NAMES=['Lan','Mai','Na','Bi','Hà','Minh','Thỏ Bông','Mèo Mun'];
const THINGS=['quả cam','cái kẹo','bông hoa','quyển vở','chiếc bút','quả bóng','con búp bê','cái bánh'];
const ANI=[['🐰','con thỏ'],['🐱','con mèo'],['🐶','con chó'],['🐥','chú gà con'],['🐻','con gấu'],['🦊','con cáo'],['🐼','con gấu trúc'],['🐸','con ếch']];
const DAYS=['thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy','Chủ nhật'];
function pair2(hi){/* a,b với a+b<=hi, tổng hai chữ số không nhớ khi hi>10 */
  if(hi<=10){const s=R(2,hi),a=R(1,s-1);return [a,s-a]}
  const a=R(1,8)*10+R(0,8),b=R(0,9-Math.floor(a/10))*10+R(0,9-a%10);return [a,b]}

/* ================== BỘ SINH CÂU HỎI ================== */
const GEN={
 count(lo,hi){const n=R(lo,hi);const [e,name]=pick(OBJ);return Q(`Có bao nhiêu ${name}?`,n?objs(e,n):'<div class="word">🧺 Giỏ trống</div>',nOpts(n,0,Math.max(10,hi)),n,`Con đếm lần lượt: có ${n} ${name}.`)},
 pickNum(hi){const n=R(0,hi);return Q('Chọn số đúng với chữ:',`<div class="word">${nw(n)}</div>`,nOpts(n,0,hi),n,`“${nw(n)}” viết là ${n}.`)},
 cmpGroups(){let a=R(1,9),b=R(1,9);if(R(0,4)===0)b=a;const [e1]=pick(OBJ);let e2;do{[e2]=pick(OBJ)}while(e2===e1);const more=R(0,1);const ans=a===b?'=':(more?(a>b?'A':'B'):(a<b?'A':'B'));
  return Q(`Nhóm nào có <b>${more?'nhiều hơn':'ít hơn'}</b>?`,`<div class="box2"><b>Nhóm ${e1}</b>${objs(e1,a,'sm')}</div><div class="box2"><b>Nhóm ${e2}</b>${objs(e2,b,'sm')}</div>`,[{l:'Nhóm '+e1,v:'A'},{l:'Nhóm '+e2,v:'B'},{l:'Bằng nhau',v:'='}],ans,`Nhóm ${e1} có ${a}, nhóm ${e2} có ${b}.`)},
 cmpSign(hi,lo=0){let a=R(lo,hi),b=R(lo,hi);if(R(0,5)===0)b=a;const ans=a>b?'>':a<b?'<':'=';const vis=hi<=5?`<div class="box2">${objs('🍓',a,'sm')||''}</div><div class="box2">${objs('🍓',b,'sm')}</div>`:'';
  return Q(`Chọn dấu: <span style="font-size:44px">${a} ☐ ${b}</span>`,vis,[{l:'&gt;',v:'>'},{l:'&lt;',v:'<'},{l:'=',v:'='}],ans,`${a} ${ans==='>'?'lớn hơn':ans==='<'?'bé hơn':'bằng'} ${b} nên ${a} ${ans.replace('>','&gt;').replace('<','&lt;')} ${b}.`)},
 maxMin(hi,lo=0){const s=new Set();while(s.size<4)s.add(R(lo,hi));const a=[...s];const mx=R(0,1);const ans=mx?Math.max(...a):Math.min(...a);return Q(`Số nào <b>${mx?'lớn nhất':'bé nhất'}</b>?`,'',a.map(v=>({l:String(v),v:String(v)})),ans,`Số ${mx?'lớn nhất':'bé nhất'} là ${ans}.`)},
 neighbor(hi){const after=R(0,1);const n=after?R(0,hi-1):R(1,hi);const ans=after?n+1:n-1;return Q(`Số liền ${after?'sau':'trước'} của <b>${n}</b> là số nào?`,'',nOpts(ans,0,hi),ans,`Liền ${after?'sau':'trước'} ${n} là ${ans} (${after?'thêm':'bớt'} 1).`)},
 seq(hi,step=1){const len=5,up=R(0,1);let st;if(step===1)st=R(0,hi-len+1);else st=R(1,Math.floor(hi/10)-len+1)*10;let a=Array.from({length:len},(_,i)=>st+i*step);if(!up)a.reverse();const k=R(1,len-2),ans=a[k];return Q('Số nào còn thiếu?',`<div class="seq">${a.map((x,i)=>i===k?'<span class="q">?</span>':`<span>${x}</span>`).join('')}</div>`,nOpts(ans,0,hi),ans,`Dãy số ${up?'tăng':'giảm'} dần mỗi lần ${step} nên số còn thiếu là ${ans}.`)},
 split(hi){const n=R(2,hi),a=R(1,n-1);return Q(`<b>${n}</b> gồm <b>${a}</b> và mấy?`,objs('🐰',a,'sm')+objs('🐱',n-a,'sm'),nOpts(n-a,0,hi),n-a,`${n} gồm ${a} và ${n-a} (vì ${a} + ${n-a} = ${n}).`)},
 shapeName(){const t=pick(Object.keys(SHN));const [c]=pick(COLORS);return Q('Đây là hình gì?',shapeSVG(t,c,130),Object.keys(SHN).map(k=>({l:cap(SHN[k]),v:k})),t,`Đây là ${SHN[t]}.`)},
 shapePick(){const t=pick(Object.keys(SHN));return Q(`Hình nào là <b>${SHN[t]}</b>?`,'',shuffle(Object.keys(SHN)).map(k=>({l:shapeSVG(k,pick(COLORS)[0],64),v:k})),t,`${cap(SHN[t])} là hình được tô xanh.`)},
 countShapes(){const t=pick(Object.keys(SHN));const arr=[];const n=R(7,9);for(let i=0;i<n;i++)arr.push(pick(Object.keys(SHN)));if(!arr.includes(t))arr[R(0,n-1)]=t;const c=arr.filter(x=>x===t).length;return Q(`Có bao nhiêu <b>${SHN[t]}</b>?`,arr.map(k=>shapeSVG(k,pick(COLORS)[0],54)).join(''),nOpts(c,0,9),c,`Đếm kỹ: có ${c} ${SHN[t]}.`)},
 add(hi,pic){const [a,b]=hi<=10?pair2(hi):pair2(hi);const [e1]=pick(OBJ);const vis=pic?`${objs(e1,a,'sm')}<span style="font-size:40px">➕</span>${objs(e1,b,'sm')}`:'';return Q(`${a} + ${b} = ?`,vis,nOpts(a+b,0,Math.max(10,hi)),a+b,`${a} thêm ${b} được ${a+b}.`)},
 addSpecial(){const a=R(1,9),v=R(0,2);if(v===0)return Q(`${a} + 0 = ?`,'',nOpts(a,0,10),a,'Số nào cộng với 0 cũng bằng chính số đó.');if(v===1)return Q(`0 + ${a} = ?`,'',nOpts(a,0,10),a,'0 cộng với số nào cũng bằng chính số đó.');const b=R(1,10-a);return Q(`${a} + ${b} = ${b} + ?`,'',nOpts(a,0,10),a,'Đổi chỗ các số trong phép cộng, kết quả không đổi.')},
 sub(hi,pic){let a,b;if(hi<=10){a=R(1,hi);b=R(0,a)}else{a=R(1,9)*10+R(0,9);b=R(0,Math.floor(a/10))*10+R(0,a%10)}const [e]=pick(OBJ);const vis=pic?`<div class="objs sm">${Array.from({length:a},(_,i)=>`<span class="${i>=a-b?'x':''}">${e}</span>`).join('')}</div>`:'';return Q(`${a} − ${b} = ?`,vis,nOpts(a-b,0,Math.max(10,hi)),a-b,`${a} bớt ${b} còn ${a-b}.`)},
 subSpecial(){const a=R(1,10),v=R(0,2);if(v===0)return Q(`${a} − 0 = ?`,'',nOpts(a,0,10),a,'Số nào trừ đi 0 cũng bằng chính số đó.');if(v===1)return Q(`${a} − ${a} = ?`,'',nOpts(0,0,10),0,'Số nào trừ đi chính nó cũng bằng 0.');return Q(`${a} − ? = 0`,'',nOpts(a,0,10),a,`${a} − ${a} = 0.`)},
 mix10(){return R(0,1)?GEN.add(10,false):GEN.sub(10,false)},
 missing(hi){const s=R(2,hi),a=R(1,s-1),b=s-a,v=R(0,3);const T=[[`? + ${b} = ${s}`,a],[`${a} + ? = ${s}`,b],[`${s} − ? = ${a}`,b],[`? − ${b} = ${a}`,s]][v];return Q(`Số nào điền vào dấu ? <br><span style="font-size:42px">${T[0]}</span>`,'',nOpts(T[1],0,hi),T[1],`Vì ${a} + ${b} = ${s} nên số cần điền là ${T[1]}.`)},
 picEq(hi){const [e1,n1]=pick(ANI);if(R(0,1)){const s=R(3,hi),a=R(1,s-1),b=s-a;let e2;do{[e2]=pick(ANI)}while(e2===e1);const ok=`${a} + ${b} = ${s}`;return Q('Chọn phép tính đúng với tranh: có tất cả bao nhiêu con?',`${objs(e1,a,'sm')}${objs(e2,b,'sm')}`,sOpts(ok,[`${s} − ${b} = ${a}`,`${a} + ${b+1} = ${s+1}`,`${a} − ${b>a?0:b} = ${a-(b>a?0:b)}`,`${b} + ${b} = ${2*b}`]),ok,`Có ${a} con và ${b} con, gộp lại: ${ok}.`)}
  const c=R(3,hi),b=R(1,c-1);const ok=`${c} − ${b} = ${c-b}`;return Q(`Có ${c} ${n1}, ${b} con chạy đi. Chọn phép tính đúng:`,`<div class="objs sm">${Array.from({length:c},(_,i)=>`<span class="${i>=c-b?'x':''}">${e1}</span>`).join('')}</div>`,sOpts(ok,[`${c} + ${b} = ${c+b}`,`${c} − ${c-b} = ${b}`,`${c-b} + ${b} = ${c}`]),ok,`Có ${c} con, bớt đi ${b} con: ${ok}.`)},
 wordAdd(hi){const [a,b]=pair2(hi);const n=pick(NAMES),o=pick(THINGS);const t=pick([`${n} có ${a} ${o}, mẹ cho thêm ${b} ${o}. Hỏi ${n} có tất cả bao nhiêu ${o}?`,`Trên cành có ${a} con chim, có thêm ${b} con chim bay đến. Hỏi trên cành có tất cả bao nhiêu con chim?`,`Lớp em có ${a} bạn nam và ${b} bạn nữ. Hỏi lớp em có tất cả bao nhiêu bạn?`]);return Q(`<span style="font-size:24px">${t}</span>`,'',nOpts(a+b,0,99),a+b,`Phép tính: ${a} + ${b} = ${a+b}.`)},
 wordSub(hi){let a,b;if(hi<=10){a=R(3,hi);b=R(1,a-1)}else{a=R(2,9)*10+R(1,9);b=R(1,Math.floor(a/10))*10-10+R(0,a%10);if(b<=0)b=R(1,a%10||1)}const n=pick(NAMES),o=pick(THINGS);const t=pick([`${n} có ${a} ${o}, ${n} cho bạn ${b} ${o}. Hỏi ${n} còn lại bao nhiêu ${o}?`,`Dưới ao có ${a} con vịt, ${b} con lên bờ. Hỏi dưới ao còn lại bao nhiêu con vịt?`,`Cửa hàng có ${a} quả bóng bay, đã bán ${b} quả. Hỏi cửa hàng còn lại bao nhiêu quả bóng bay?`]);return Q(`<span style="font-size:24px">${t}</span>`,'',nOpts(a-b,0,99),a-b,`Phép tính: ${a} − ${b} = ${a-b}.`)},
 solids(){const v=R(0,1);const opts=sOpts('Khối lập phương',['Khối hộp chữ nhật','Hình vuông']);const all=[{l:'Khối lập phương',v:'lp'},{l:'Khối hộp chữ nhật',v:'hcn'},{l:'Hình vuông',v:'hv'}];
  if(v===0){const cube=R(0,1);const [c]=pick(COLORS);return Q('Đây là khối gì?',cube?solidSVG(60,60,60,c):solidSVG(110,48,44,c),shuffle(all),cube?'lp':'hcn',cube?'Khối lập phương có các mặt đều là hình vuông.':'Khối hộp chữ nhật dài hơn, có mặt là hình chữ nhật.')}
  const it=pick([['🎲 Con xúc xắc','lp'],['🧊 Viên đá lạnh','lp'],['📦 Cái hộp các-tông','hcn'],['🧱 Viên gạch','hcn']]);return Q(`${it[0]} có dạng khối gì?`,`<div class="word" style="font-size:70px">${it[0].split(' ')[0]}</div>`,shuffle(all.slice(0,2)),it[1],`${it[0]} có dạng ${it[1]==='lp'?'khối lập phương':'khối hộp chữ nhật'}.`)},
 position(){const s=shuffle(ANI).slice(0,3);const opt=s.map(x=>({l:x[0]+' '+x[1],v:x[0]}));if(R(0,2)===0){const v=R(0,2);const qs=[['ở <b>trên cùng</b>',0],['ở <b>giữa</b>',1],['ở <b>dưới cùng</b>',2]][v];return Q(`Con vật nào ${qs[0]}?`,`<div class="col3">${s.map(x=>`<span>${x[0]}</span>`).join('')}</div>`,shuffle(opt),s[qs[1]][0],`Con vật ${qs[0].replace(/<\/?b>/g,'')} là ${s[qs[1]][1]}.`)}
  const v=R(0,3);const row=`<div class="row3">${s.map(x=>`<span>${x[0]}</span>`).join('')}</div>`;
  if(v===0)return Q('Con vật nào ở <b>giữa</b>?',row,shuffle(opt),s[1][0],`Ở giữa là ${s[1][1]}.`);
  if(v===1)return Q(`Con vật nào ở <b>bên trái</b> ${s[1][1]} ${s[1][0]}?`,row,shuffle(opt),s[0][0],`Bên trái ${s[1][1]} là ${s[0][1]}.`);
  if(v===2)return Q(`Con vật nào ở <b>bên phải</b> ${s[1][1]} ${s[1][0]}?`,row,shuffle(opt),s[2][0],`Bên phải ${s[1][1]} là ${s[2][1]}.`);
  return Q(`${cap(s[0][1])} ${s[0][0]} ở bên nào của ${s[1][1]} ${s[1][0]}?`,row,[{l:'⬅️ Bên trái',v:'T'},{l:'Bên phải ➡️',v:'P'}],'T',`${cap(s[0][1])} ở bên trái ${s[1][1]}.`)},
 tensUnits(lo,hi){const n=R(lo,hi),t=Math.floor(n/10),u=n%10,v=R(0,2);
  if(v===0)return Q('Có tất cả bao nhiêu ô vuông?',tensVis(n),nOpts(n,0,99),n,`${t} thanh chục và ${u} ô lẻ: ${t} chục ${u} đơn vị = ${n}.`);
  if(v===1)return Q(`Số gồm <b>${t} chục</b> và <b>${u} đơn vị</b> là:`,'',nOpts(n,0,99),n,`${t} chục và ${u} đơn vị viết là ${n}.`);
  const ok=`${t} chục và ${u} đơn vị`;return Q(`Số <b>${n}</b> gồm:`,'',sOpts(ok,[`${u} chục và ${t} đơn vị`,`${t} chục và ${(u+1)%10} đơn vị`,`${t+1} chục và ${u} đơn vị`,`${n} chục`]).map(o=>({l:o.l,v:o.v})),ok,`${n} gồm ${ok}.`)},
 roundTens(){const v=R(0,2);if(v===0){const t=R(1,9);return Q(`<b>${t} chục</b> là bao nhiêu?`,tensVis(t*10),nOpts(t*10,0,99),t*10,`${t} chục = ${t*10}.`)}
  if(v===1){const x=R(1,8)*10+R(0,9);const ans=(Math.floor(x/10)+1)*10;return Q(`Số tròn chục <b>liền sau</b> ${x} là:`,'',nOpts(ans,0,100),ans,`Các số tròn chục: 10, 20, 30, ... Sau ${x} là ${ans}.`)}
  const ok=R(1,9)*10;const ds=new Set();while(ds.size<3){const d=R(11,99);if(d%10)ds.add(d)}return Q('Số nào là <b>số tròn chục</b>?','',shuffle([ok,...ds]).map(x=>({l:String(x),v:String(x)})),ok,'Số tròn chục có chữ số 0 ở hàng đơn vị.')},
 readNum(lo,hi){const n=R(lo,hi);if(R(0,1))return Q('Chọn số đúng với cách đọc:',`<div class="word">${nw(n)}</div>`,nOpts(n,lo,Math.max(hi,lo+5)),n,`“${nw(n)}” viết là ${n}.`);
  const ok=nw(n);const m=n%10,t=Math.floor(n/10);const alt=[nw(Math.min(99,t+m*10>=10?m*10+t:n+1)),nw(n+1>99?n-1:n+1),nw(n-1<lo?n+2:n-1)];return Q(`Số <b>${n}</b> đọc là:`,'',sOpts(ok,alt).map(o=>({l:`<span style="font-size:20px">${o.l}</span>`,v:o.v})),ok,`${n} đọc là “${ok}”.`)},
 lengthCmp(){const k=shuffle(COLORS).slice(0,3);const Ls=shuffle([90,130,170,210]).slice(0,3);const tall=R(0,1);const most=R(0,1);let vis;
  if(!tall){vis=`<svg viewBox="0 0 250 130" width="330">${k.map((c,i)=>{const y=12+i*40,L=Ls[i];return `<rect x="10" y="${y}" width="${L-22}" height="20" rx="3" fill="${c[0]}"/><polygon points="${L-12},${y} ${L+8},${y+10} ${L-12},${y+20}" fill="#f5d6a0"/><polygon points="${L+2},${y+7} ${L+8},${y+10} ${L+2},${y+13}" fill="#333"/>`}).join('')}</svg>`}
  else{vis=`<svg viewBox="0 0 220 230" width="230"><line x1="0" y1="222" x2="220" y2="222" stroke="#4a3070" stroke-width="3"/>${k.map((c,i)=>`<rect x="${20+i*70}" y="${222-Ls[i]}" width="44" height="${Ls[i]}" rx="6" fill="${c[0]}"/>`).join('')}</svg>`}
  const idx=most?Ls.indexOf(Math.max(...Ls)):Ls.indexOf(Math.min(...Ls));const w=tall?(most?'cao nhất':'thấp nhất'):(most?'dài nhất':'ngắn nhất');const thing=tall?'Cột':'Bút chì';
  return Q(`${thing} màu nào <b>${w}</b>?`,vis,k.map(c=>({l:`<span class="cdot" style="background:${c[0]}"></span><span style="font-size:20px">${thing} ${c[1]}</span>`,v:c[1]})),k[idx][1],`${thing} màu ${k[idx][1]} ${w}.`)},
 measure(){const n=R(2,12);const [c]=pick(COLORS);let s=`<svg viewBox="0 0 410 92" width="470"><rect x="20" y="10" width="${n*28}" height="24" rx="4" fill="${c}"/><rect x="10" y="44" width="390" height="44" fill="#fff3b0" stroke="#c9a227" stroke-width="2" rx="4"/>`;for(let i=0;i<=13;i++){const x=20+i*28;s+=`<line x1="${x}" y1="44" x2="${x}" y2="60" stroke="#333" stroke-width="2"/><text x="${x}" y="80" font-size="14" text-anchor="middle" fill="#333">${i}</text>`;if(i<13)s+=`<line x1="${x+14}" y1="44" x2="${x+14}" y2="52" stroke="#333"/>`}s+='</svg>';
  return Q('Băng giấy dài bao nhiêu xăng-ti-mét?',s,nOpts(n,1,13).map(o=>({l:o.l+' cm',v:o.v})),n,`Đầu băng giấy ở vạch 0, cuối ở vạch ${n} → dài ${n} cm.`)},
 cmCalc(){const [a,b]=pair2(R(0,1)?10:99);if(R(0,1))return Q(`${a} cm + ${b} cm = ?`,'',nOpts(a+b,0,99).map(o=>({l:o.l+' cm',v:o.v})),a+b,`${a} + ${b} = ${a+b}, nhớ viết đơn vị cm.`);const s=a+b;return Q(`${s} cm − ${b} cm = ?`,'',nOpts(a,0,99).map(o=>({l:o.l+' cm',v:o.v})),a,`${s} − ${b} = ${a} (cm).`)},
 add2(k){let a,b;if(k===1){a=R(1,9)*10+R(0,8);b=R(1,9-a%10)}else{[a,b]=pair2(99);if(b<10)b+=10*R(1,Math.max(1,8-Math.floor(a/10)));if(Math.floor(a/10)+Math.floor(b/10)>9||a%10+b%10>9){a=32;b=45}}return Q(`${a} + ${b} = ?`,'',nOpts(a+b,0,99),a+b,`Cộng đơn vị với đơn vị, chục với chục: ${a} + ${b} = ${a+b}.`)},
 sub2(k){const a=R(2,9)*10+R(1,9);let b;if(k===1)b=R(1,a%10);else b=R(1,Math.floor(a/10)-1)*10+R(0,a%10);return Q(`${a} − ${b} = ?`,'',nOpts(a-b,0,99),a-b,`Trừ đơn vị cho đơn vị, chục cho chục: ${a} − ${b} = ${a-b}.`)},
 tensOp(){const a=R(1,8),b=R(1,9-a);if(R(0,1))return Q(`${a*10} + ${b*10} = ?`,'',nOpts((a+b)*10,0,100),(a+b)*10,`${a} chục + ${b} chục = ${a+b} chục = ${(a+b)*10}.`);const s=a+b;return Q(`${s*10} − ${b*10} = ?`,'',nOpts(a*10,0,100),a*10,`${s} chục − ${b} chục = ${a} chục = ${a*10}.`)},
 vertical(){if(R(0,1)){const [a,b]=pair2(99);return Q('Đặt tính rồi tính:',`<div class="vert">${a}<br>+ ${b}<div class="ln">?</div></div>`,nOpts(a+b,0,99),a+b,`Viết thẳng cột đơn vị, chục rồi cộng từ phải sang trái: ${a+b}.`)}const a=R(2,9)*10+R(1,9),b=R(1,Math.floor(a/10))*10-10+R(0,a%10)||R(1,a%10);return Q('Đặt tính rồi tính:',`<div class="vert">${a}<br>− ${b}<div class="ln">?</div></div>`,nOpts(a-b,0,99),a-b,`Trừ từ phải sang trái: ${a-b}.`)},
 clock(){const h=R(1,12);if(R(0,3)===0)return Q(`Lúc <b>${h} giờ</b>, kim ngắn chỉ vào số mấy?`,clockSVG(h),nOpts(h,1,12),h,`Lúc ${h} giờ: kim ngắn chỉ số ${h}, kim dài chỉ số 12.`);return Q('Đồng hồ chỉ mấy giờ?',clockSVG(h),nOpts(h,1,12).map(o=>({l:o.l+' giờ',v:o.v})),h,`Kim ngắn chỉ số ${h}, kim dài chỉ số 12 → ${h} giờ.`)},
 weekday(){const v=R(0,3);const i=R(0,6);const dOpts=a=>sOpts(cap(DAYS[a]),shuffle(DAYS.filter((_,k)=>k!==a)).map(cap));
  if(v===0){const a=(i+1)%7;return Q(`Hôm nay là <b>${DAYS[i]}</b>. Ngày mai là thứ mấy?`,'📅',dOpts(a),cap(DAYS[a]),`Sau ${DAYS[i]} là ${DAYS[a]}.`)}
  if(v===1){const a=(i+6)%7;return Q(`Hôm nay là <b>${DAYS[i]}</b>. Hôm qua là thứ mấy?`,'📅',dOpts(a),cap(DAYS[a]),`Trước ${DAYS[i]} là ${DAYS[a]}.`)}
  if(v===2)return Q('Một tuần lễ có mấy ngày?','📅',nOpts(7,1,10),7,'Một tuần có 7 ngày: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật.');
  const d=R(1,28);return Q('Tờ lịch cho biết hôm nay là thứ mấy?',`<div class="word" style="line-height:1.2">${cap(DAYS[i])}<br><span style="font-size:60px">${d}</span></div>`,dOpts(i),cap(DAYS[i]),`Tờ lịch ghi ${DAYS[i]}, ngày ${d}.`)}
};
/* ================== 50 BUỔI HỌC (bám SGK Kết nối tri thức) ================== */
const H1MIX=[['count',0,10],['cmpSign',10],['neighbor',10],['split',10],['shapeName'],['add',10,0],['sub',10,0],['missing',10],['picEq',10],['solids'],['position'],['wordAdd',10],['wordSub',10]];
const H2MIX=[['tensUnits',10,99],['readNum',10,99],['cmpSign',99,10],['maxMin',99,10],['seq',100],['add2',2],['sub2',2],['tensOp'],['vertical'],['wordAdd',99],['wordSub',99],['clock'],['weekday'],['measure'],['lengthCmp']];
const SES=[
 {t:'Đếm từ 1 đến 5',g:[['count',1,5],['pickNum',5]]},
 {t:'Các số 6 đến 10',g:[['count',6,10],['pickNum',10]]},
 {t:'Số 0 – Các số 0 đến 10',g:[['count',0,10],['pickNum',10],['seq',10]]},
 {t:'Nhiều hơn, ít hơn, bằng nhau',g:[['cmpGroups']]},
 {t:'Dấu >, <, =',g:[['cmpSign',5],['cmpSign',10]]},
 {t:'So sánh số trong phạm vi 10',g:[['cmpSign',10],['maxMin',10],['neighbor',10]]},
 {t:'Thứ tự các số 0 – 10',g:[['seq',10],['neighbor',10]]},
 {t:'Mấy và mấy (đến 6)',g:[['split',6]]},
 {t:'Mấy và mấy (đến 10)',g:[['split',10]]},
 {t:'Ôn tập các số 0 – 10',g:[['count',0,10],['cmpSign',10],['split',10],['seq',10],['cmpGroups']]},
 {t:'Hình vuông, tròn, tam giác, chữ nhật',g:[['shapeName'],['shapePick']]},
 {t:'Đếm hình – nhận dạng hình',g:[['countShapes'],['shapePick']]},
 {t:'Phép cộng trong phạm vi 6',g:[['add',6,1]]},
 {t:'Phép cộng trong phạm vi 10',g:[['add',10,1],['add',10,0]]},
 {t:'Cộng với 0 – đổi chỗ các số',g:[['addSpecial'],['add',10,0]]},
 {t:'Phép trừ trong phạm vi 6',g:[['sub',6,1]]},
 {t:'Phép trừ trong phạm vi 10',g:[['sub',10,1],['sub',10,0]]},
 {t:'Trừ với 0 – trừ đi chính nó',g:[['subSpecial'],['sub',10,0]]},
 {t:'Bảng cộng, bảng trừ phạm vi 10',g:[['mix10']]},
 {t:'Tìm số còn thiếu',g:[['missing',10]]},
 {t:'Toán theo tranh – lời văn',g:[['picEq',10],['wordAdd',10],['wordSub',10]]},
 {t:'Khối hộp chữ nhật, khối lập phương',g:[['solids']]},
 {t:'Vị trí: trên – dưới, trái – phải, giữa',g:[['position']]},
 {t:'Ôn tập cuối học kì 1 – Đề 1',g:H1MIX},
 {t:'🏆 Đề thi thử cuối học kì 1',g:H1MIX},
 {t:'Các số từ 11 đến 20',g:[['tensUnits',11,20],['readNum',11,20],['count',11,20]]},
 {t:'Các số tròn chục',g:[['roundTens']]},
 {t:'Số có hai chữ số: chục và đơn vị',g:[['tensUnits',21,99]]},
 {t:'Đọc, viết số đến 100',g:[['readNum',20,99]]},
 {t:'So sánh số có hai chữ số',g:[['cmpSign',99,10],['maxMin',99,10]]},
 {t:'Số liền trước, liền sau (đến 100)',g:[['neighbor',100]]},
 {t:'Bảng các số từ 1 đến 100',g:[['seq',100],['seq',100,10]]},
 {t:'Dài hơn – ngắn hơn, cao hơn – thấp hơn',g:[['lengthCmp']]},
 {t:'Đo độ dài: xăng-ti-mét',g:[['measure'],['cmCalc']]},
 {t:'Cộng số có hai chữ số với số có một chữ số',g:[['add2',1]]},
 {t:'Cộng số có hai chữ số (không nhớ)',g:[['add2',2]]},
 {t:'Trừ số có hai chữ số cho số có một chữ số',g:[['sub2',1]]},
 {t:'Trừ số có hai chữ số (không nhớ)',g:[['sub2',2]]},
 {t:'Cộng, trừ các số tròn chục',g:[['tensOp']]},
 {t:'Đặt tính rồi tính',g:[['vertical']]},
 {t:'Bài toán thêm vào (phép cộng)',g:[['wordAdd',99]]},
 {t:'Bài toán bớt đi (phép trừ)',g:[['wordSub',99]]},
 {t:'Xem đồng hồ – giờ đúng',g:[['clock']]},
 {t:'Các ngày trong tuần',g:[['weekday']]},
 {t:'Ôn tập các số đến 100',g:[['tensUnits',10,99],['readNum',10,99],['cmpSign',99,10],['seq',100],['neighbor',100]]},
 {t:'Ôn tập cộng, trừ trong phạm vi 100',g:[['add2',1],['add2',2],['sub2',1],['sub2',2],['tensOp'],['vertical']]},
 {t:'Ôn tập hình học & đo lường',g:[['shapeName'],['solids'],['measure'],['lengthCmp'],['clock'],['weekday'],['position']]},
 {t:'Ôn tập giải toán có lời văn',g:[['wordAdd',99],['wordSub',99],['picEq',10]]},
 {t:'Ôn tập cuối năm – Đề 1',g:H2MIX},
 {t:'👑 Đề thi thử cuối năm',g:H2MIX.concat(H1MIX.slice(0,5))}
];

/* ================== NGÂN HÀNG CÂU HỎI LỚP 2–5 ================== */
const BANK=(function(){
/* ============ TIỆN ÍCH ============ */
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const red=(n,d)=>{const g=gcd(n,d)||1;return[n/g,d/g]};
const fr=(n,d)=>d===1?`${n}`:`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function mc(text,visual,correct,distractors,explain){const set=[correct];for(const d of distractors){if(d!==undefined&&!set.includes(d))set.push(d);if(set.length>=4)break}const opts=shuffle(set);return{type:'mc',text,visual:visual||'',opts,ai:opts.indexOf(correct),explain:explain||''}}
function mcF(text,visual,c,ds,explain){/* phân số: c=[n,d], ds=[[n,d],...]; loại trùng theo giá trị */const k=p=>{const r=red(p[0],p[1]);return r[0]+'/'+r[1]};const seen=new Set([k(c)]);const out=[];for(const p of ds){if(!p||p[1]<=0||p[0]<0)continue;const kk=k(p);if(!seen.has(kk)){seen.add(kk);out.push(fr(p[0],p[1]))}if(out.length>=3)break}let x=1;while(out.length<3){const p=[c[0]+x,c[1]];const kk=k(p);if(!seen.has(kk)){seen.add(kk);out.push(fr(p[0],p[1]))}x++}return mc(text,visual,fr(c[0],c[1]),out,explain)}
function num(text,visual,ans,explain,unit){return{type:'num',text,visual:visual||'',ans,explain:explain||'',unit:unit||''}}
const DG=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function read3(n,full){const h=Math.floor(n/100),t=Math.floor(n/10)%10,u=n%10,s=[];if(full||h>0)s.push(DG[h]+' trăm');if(t===0){if(u>0){if(full||h>0)s.push('linh');s.push(DG[u])}}else if(t===1){s.push('mười');if(u===5)s.push('lăm');else if(u>0)s.push(DG[u])}else{s.push(DG[t]+' mươi');if(u===1)s.push('mốt');else if(u===5)s.push('lăm');else if(u===4)s.push('tư');else if(u>0)s.push(DG[u])}return s.join(' ')}
function readVN(n){if(n===0)return'không';const g=[];while(n>0){g.push(n%1000);n=Math.floor(n/1000)}const U=['','nghìn','triệu'],p=[];for(let k=g.length-1;k>=0;k--){if(g[k]===0)continue;p.push(read3(g[k],k!==g.length-1)+(U[k]?' '+U[k]:''))}return p.join(' ')}
function roman(n){const m=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let s='';for(const[v,r]of m)while(n>=v){s+=r;n-=v}return s}
function swapVariants(n,cnt=3){const s=String(n),out=new Set();let g=0;while(out.size<cnt&&g++<60){const a=s.split('');const i=R(0,a.length-2);if(a[i]===a[i+1])continue;[a[i],a[i+1]]=[a[i+1],a[i]];if(a[0]==='0')continue;const v=Number(a.join(''));if(v!==n)out.add(v)}while(out.size<cnt)out.add(n+R(1,9)*Math.pow(10,R(0,s.length-2)));return[...out]}
function colOp(a,b,op){const w=Math.max(String(a).length,String(b).length)+2;const pad=x=>String(x).padStart(w,' ');return`<div class="vert">${pad(a)}\n${op}${pad(b).slice(1)}<div class="ln">${' '.repeat(w-1)}?</div></div>`}
const H=['đơn vị','chục','trăm','nghìn','chục nghìn','trăm nghìn','triệu'];

function angleSVG(d){const cx=110,cy=120,L=92,a=d*Math.PI/180,x2=cx+L*Math.cos(a),y2=cy-L*Math.sin(a),r=28,ax=cx+r*Math.cos(a),ay=cy-r*Math.sin(a);const arc=d===90?`<path d="M${cx+18},${cy} L${cx+18},${cy-18} L${cx},${cy-18}" fill="none" stroke="#fb5607" stroke-width="3"/>`:`<path d="M${cx+r},${cy} A${r},${r} 0 0 0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="none" stroke="#fb5607" stroke-width="3"/>`;return`<svg viewBox="0 0 220 140" width="260"><line x1="${cx}" y1="${cy}" x2="${cx+L}" y2="${cy}" stroke="#10243e" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#10243e" stroke-width="4" stroke-linecap="round"/>${arc}<circle cx="${cx}" cy="${cy}" r="5" fill="#ff006e"/><text x="${cx-6}" y="${cy+18}" font-size="15" font-weight="700">O</text></svg>`}
function shapeSVG(t){const P={hbh:'<polygon points="30,115 160,115 200,35 70,35"/>',thoi:'<polygon points="115,10 170,72 115,134 60,72"/>',cn:'<rect x="30" y="35" width="170" height="80"/>',vuong:'<rect x="65" y="20" width="100" height="100"/>'};return`<svg viewBox="0 0 230 145" width="250"><g fill="#cfe8ff" stroke="#1d4ed8" stroke-width="4" stroke-linejoin="round">${P[t]}</g></svg>`}
function linesSVG(t){let s='<svg viewBox="0 0 220 140" width="250"><g stroke="#10243e" stroke-width="4" stroke-linecap="round">';if(t==='ss')s+='<line x1="20" y1="45" x2="200" y2="25"/><line x1="20" y1="115" x2="200" y2="95"/>';else if(t==='vg')s+='<line x1="20" y1="80" x2="200" y2="80"/><line x1="110" y1="10" x2="110" y2="135"/></g><path d="M110,64 L126,64 L126,80" fill="none" stroke="#fb5607" stroke-width="3"/><g>';else s+='<line x1="20" y1="120" x2="200" y2="30"/><line x1="40" y1="30" x2="190" y2="125"/>';return s+'</g></svg>'}
function fracBar(a,b){const w=Math.min(56,320/b);let s=`<svg viewBox="0 0 ${w*b+8} 60" width="${Math.min(360,w*b+8)}">`;for(let i=0;i<b;i++)s+=`<rect x="${4+i*w}" y="6" width="${w}" height="48" fill="${i<a?'#ffb703':'#fff'}" stroke="#10243e" stroke-width="2.5"/>`;return s+'</svg>'}
function fracPie(a,b){let s='<svg viewBox="0 0 140 140" width="150">';for(let i=0;i<b;i++){const a1=i/b*2*Math.PI-Math.PI/2,a2=(i+1)/b*2*Math.PI-Math.PI/2;const x1=70+60*Math.cos(a1),y1=70+60*Math.sin(a1),x2=70+60*Math.cos(a2),y2=70+60*Math.sin(a2);s+=`<path d="M70,70 L${x1.toFixed(1)},${y1.toFixed(1)} A60,60 0 ${1/b>.5?1:0} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i<a?'#4cc9f0':'#fff'}" stroke="#10243e" stroke-width="2.5"/>`}return s+'</svg>'}


const GRADES={};
/* ============ NGÂN HÀNG CÂU HỎI LỚP 4 (SGK Kết nối tri thức) ============ */
GRADES[4]={name:'Lớp 4',ready:true,topics:{
 so:{n:'Hàng & lớp, đọc – viết số',hk:1},
 sosanh:{n:'So sánh, làm tròn, chẵn – lẻ',hk:1},
 goc:{n:'Góc nhọn, vuông, tù, bẹt',hk:1},
 donvi:{n:'Đơn vị đo (yến tạ tấn, m² dm² mm², giây, thế kỉ)',hk:1},
 congtru:{n:'Cộng, trừ số nhiều chữ số',hk:1},
 bieuthuc:{n:'Biểu thức chứa chữ, toán 3 bước',hk:1},
 tonghieu:{n:'Tìm hai số khi biết tổng và hiệu',hk:1},
 hinh:{n:'Vuông góc, song song, HBH, hình thoi',hk:1},
 nhanchia:{n:'Nhân, chia số nhiều chữ số',hk:2},
 tbc:{n:'Số trung bình cộng',hk:2},
 phanso:{n:'Phân số: khái niệm, rút gọn, so sánh',hk:2},
 pstinh:{n:'Phép tính với phân số',hk:2}
},gen:{
 so(){const v=R(0,3);
  if(v<2){let n,dg,p;do{n=R(1000000,9999999);dg=String(n).split('').reverse().map(Number);p=R(0,6)}while(dg[p]===0||dg.filter(x=>x===dg[p]).length>1);const d=dg[p];
   if(v===0)return mc(`Trong số <b>${fmt(n)}</b>, chữ số <b>${d}</b> thuộc hàng nào?`,'','Hàng '+H[p],shuffle(H.filter((_,i)=>i!==p)).map(x=>'Hàng '+x),`Đếm từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn, trăm nghìn, triệu → chữ số ${d} ở hàng ${H[p]}.`);
   const val=d*10**p;return mc(`Giá trị của chữ số <b>${d}</b> trong số <b>${fmt(n)}</b> là:`,'',fmt(val),[fmt(d*10**((p+1)%7)),fmt(d*10**(p===0?2:p-1)),fmt(d),fmt(d*10**((p+2)%7))],`Chữ số ${d} ở hàng ${H[p]} nên có giá trị ${fmt(val)}.`)}
  const ds=Array.from({length:R(6,7)},(_,i)=>i===0?R(1,9):(Math.random()<.3?0:R(1,9)));const n=Number(ds.join(''));
  if(v===2)return mc(`Số “<i>${cap(readVN(n))}</i>” viết là:`,'',fmt(n),swapVariants(n).map(fmt),`Viết lần lượt từ lớp triệu → lớp nghìn → lớp đơn vị, mỗi lớp 3 chữ số: ${fmt(n)}.`);
  const parts=String(n).split('').reverse().map((x,i)=>[Number(x),i]).filter(x=>x[0]>0).reverse().map(([x,i])=>`${x} ${H[i]}`);return mc(`Số gồm <b>${parts.join(', ')}</b> viết là:`,'',fmt(n),swapVariants(n).map(fmt),`Hàng nào không có thì viết chữ số 0: ${fmt(n)}.`)},
 sosanh(){const v=R(0,5);
  if(v===0){const base=R(100000,999999),arr=new Set([base]);while(arr.size<4){const s=String(base).split('');const i=R(1,5),j=R(1,5);[s[i],s[j]]=[s[j],s[i]];s[R(1,5)]=String(R(0,9));arr.add(Number(s.join('')))}const a=[...arr],big=R(0,1),ans=big?Math.max(...a):Math.min(...a);return mc(`Số <b>${big?'lớn nhất':'bé nhất'}</b> trong các số sau là:`,'',fmt(ans),a.filter(x=>x!==ans).map(fmt),`So sánh lần lượt từ hàng cao nhất (từ trái sang phải).`)}
  if(v===1){let a=R(100000,9999999),b;const k=R(0,2);if(k===0){const s=String(a).split('');const i=R(1,s.length-1);s[i]=String((+s[i]+R(1,9))%10);b=Number(s.join(''))}else if(k===1)b=a;else b=R(10000,999999);const sg=a>b?'&gt;':a<b?'&lt;':'=';return mc(`Chọn dấu thích hợp:<br><span style="font-size:30px">${fmt(a)} ☐ ${fmt(b)}</span>`,'',sg,['&gt;','&lt;','='],`Số nào nhiều chữ số hơn thì lớn hơn; nếu bằng nhau thì so sánh từng hàng từ trái sang phải.`)}
  if(v<=3){const n=R(1000000,9999999),pl=pick([1000,10000,100000]),nm={1000:'nghìn',10000:'chục nghìn',100000:'trăm nghìn'}[pl];const dn=Math.floor(n/pl)*pl,up=dn+pl,dig=Math.floor(n/(pl/10))%10,ans=dig>=5?up:dn;return mc(`Làm tròn số <b>${fmt(n)}</b> đến hàng <b>${nm}</b>:`,'',fmt(ans),[fmt(dig>=5?dn:up),fmt(Math.round(n/(pl*10))*pl*10),fmt(Math.round(n/(pl/10))*pl/10),fmt(dn-pl),fmt(up+pl)],`Xét chữ số ngay bên phải hàng ${nm} là ${dig}: ${dig>=5?'≥ 5 nên làm tròn lên':'< 5 nên làm tròn xuống'} → ${fmt(ans)}.`)}
  const k=R(0,3);
  if(k===0)return num('Số chẵn lớn nhất có 5 chữ số là:','',99998,'Số lớn nhất có 5 chữ số là 99 999 (lẻ), nên số chẵn lớn nhất là 99 998.');
  if(k===1)return num('Số lẻ bé nhất có 6 chữ số là:','',100001,'Số bé nhất có 6 chữ số là 100 000 (chẵn), nên số lẻ bé nhất là 100 001.');
  if(k===2){const a=R(10,40),b=a+R(10,30);const c=Math.floor(b/2)-Math.floor((a-1)/2);return num(`Từ <b>${a}</b> đến <b>${b}</b> có bao nhiêu số chẵn?`,'',c,`Liệt kê các số chẵn từ ${a%2?a+1:a} đến ${b%2?b-1:b}, cách nhau 2 đơn vị → có ${c} số.`)}
  const odd=R(0,1);const arr=shuffle([R(1000,99999)*2+(odd?1:0),R(1000,99999)*2+(odd?0:1),R(1000,99999)*2+(odd?0:1),R(1000,99999)*2+(odd?0:1)]);const ans=arr.find(x=>x%2===(odd?1:0));return mc(`Số nào là số <b>${odd?'lẻ':'chẵn'}</b>?`,'',fmt(ans),arr.filter(x=>x!==ans).map(fmt),`Số ${odd?'lẻ có chữ số tận cùng 1, 3, 5, 7, 9':'chẵn có chữ số tận cùng 0, 2, 4, 6, 8'}.`)},
 goc(){const T=[['nhọn',()=>R(3,8)*10],['vuông',()=>90],['tù',()=>R(10,17)*10],['bẹt',()=>180]];const EX='Góc nhọn bé hơn góc vuông; góc vuông = 90°; góc tù lớn hơn góc vuông nhưng bé hơn góc bẹt; góc bẹt = 180° (bằng 2 góc vuông).';const v=R(0,3);
  if(v===0){const[t,f]=pick(T);return mc('Góc đỉnh O dưới đây là góc gì?',angleSVG(f()),'Góc '+t,T.filter(x=>x[0]!==t).map(x=>'Góc '+x[0]),EX)}
  if(v===1){const[t,f]=pick(T);const d=f();return mc(`Góc có số đo <b>${d}°</b> là góc gì?`,'','Góc '+t,T.filter(x=>x[0]!==t).map(x=>'Góc '+x[0]),EX)}
  if(v===2){const f=pick([['Góc vuông bằng bao nhiêu độ?',90],['Góc bẹt bằng bao nhiêu độ?',180],['Góc bẹt bằng mấy góc vuông?',2]]);return num(f[0],'',f[1],EX,f[1]>2?'°':'')}
  const h=pick([1,2,3,4,5,6,9,10,11]);const t=h===3||h===9?'vuông':h===6?'bẹt':(h<3||h>9)?'nhọn':'tù';return mc(`Lúc <b>${h} giờ đúng</b>, kim giờ và kim phút tạo thành góc gì?`,'','Góc '+t,T.filter(x=>x[0]!==t).map(x=>'Góc '+x[0]),`Mỗi khoảng giữa 2 số trên đồng hồ là 30°. Lúc ${h} giờ góc là ${Math.min(h,12-h)*30}° → góc ${t}.`)},
 donvi(){const a=R(2,9),b=R(1,9)*R(1,9);const L=[
  ()=>num(`${a} tấn = ? kg`,'',a*1000,'1 tấn = 1000 kg','kg'),()=>num(`${a} tạ = ? kg`,'',a*100,'1 tạ = 100 kg','kg'),()=>num(`${a} yến = ? kg`,'',a*10,'1 yến = 10 kg','kg'),
  ()=>num(`${a} tấn ${b} kg = ? kg`,'',a*1000+b,`${a} tấn = ${a*1000} kg; ${a*1000} + ${b} = ${a*1000+b}`,'kg'),()=>num(`${a*1000} kg = ? tấn`,'',a,'1000 kg = 1 tấn','tấn'),
  ()=>num(`${a} tạ = ? yến`,'',a*10,'1 tạ = 10 yến','yến'),()=>num(`${a} tấn = ? tạ`,'',a*10,'1 tấn = 10 tạ','tạ'),
  ()=>num(`${a} m² = ? dm²`,'',a*100,'1 m² = 100 dm²','dm²'),()=>num(`${a} dm² = ? cm²`,'',a*100,'1 dm² = 100 cm²','cm²'),()=>num(`${a} cm² = ? mm²`,'',a*100,'1 cm² = 100 mm²','mm²'),
  ()=>num(`${a*100} dm² = ? m²`,'',a,'100 dm² = 1 m²','m²'),()=>num(`${a} m² ${b} dm² = ? dm²`,'',a*100+b,`${a} m² = ${a*100} dm²; ${a*100} + ${b} = ${a*100+b}`,'dm²'),
  ()=>num(`${a} phút = ? giây`,'',a*60,'1 phút = 60 giây','giây'),()=>num(`${a} phút ${b%60} giây = ? giây`,'',a*60+b%60,`${a} × 60 + ${b%60} = ${a*60+b%60}`,'giây'),
  ()=>num(`${a} thế kỉ = ? năm`,'',a*100,'1 thế kỉ = 100 năm','năm'),()=>num(`${a} giờ = ? phút`,'',a*60,'1 giờ = 60 phút','phút'),
  ()=>{const y=pick([[938,'Chiến thắng Bạch Đằng'],[1010,'Vua Lý Thái Tổ dời đô về Thăng Long'],[1789,'Vua Quang Trung đại phá quân Thanh'],[1945,'Cách mạng tháng Tám thành công'],[1975,'Giải phóng miền Nam'],[2000,'Năm 2000'],[2001,'Năm 2001'],[2026,'Năm nay – 2026']]);const c=Math.ceil(y[0]/100);return num(`${y[1]} (năm <b>${y[0]}</b>) thuộc thế kỉ thứ mấy?`,'',c,`Thế kỉ thứ ${c} (${roman(c)}) tính từ năm ${(c-1)*100+1} đến năm ${c*100}.`)}];return pick(L)()},
 congtru(){const v=R(0,4);
  if(v===0){const a=R(10000,899999),b=R(1000,99999);return num(`Đặt tính rồi tính: <b>${fmt(a)} + ${fmt(b)}</b>`,colOp(a,b,'+'),a+b,`Viết thẳng cột, cộng từ phải sang trái, nhớ sang hàng bên trái: ${fmt(a+b)}.`)}
  if(v===1){const a=R(100000,999999),b=R(10000,a-1);return num(`Đặt tính rồi tính: <b>${fmt(a)} − ${fmt(b)}</b>`,colOp(a,b,'−'),a-b,`Trừ từ phải sang trái, nhớ khi mượn: ${fmt(a-b)}.`)}
  if(v===2){const x=R(10000,99999),b=R(1000,99999);if(R(0,1))return num(`Tìm x, biết: <b>x + ${fmt(b)} = ${fmt(x+b)}</b>`,'',x,`Muốn tìm số hạng, lấy tổng trừ số hạng kia: x = ${fmt(x+b)} − ${fmt(b)} = ${fmt(x)}.`);const c=R(1000,x-1);return num(`Tìm x, biết: <b>x − ${fmt(c)} = ${fmt(x-c)}</b>`,'',x,`Muốn tìm số bị trừ, lấy hiệu cộng số trừ: x = ${fmt(x-c)} + ${fmt(c)} = ${fmt(x)}.`)}
  if(v===3){const a=R(1,9)*100+R(0,99),b=R(100,999),c=1000-a;return num(`Tính nhanh: <b>${a} + ${b} + ${c}</b>`,'',a+b+c,`Đổi chỗ, nhóm ${a} + ${c} = 1000 trước: 1000 + ${b} = ${1000+b}.`)}
  const a=R(20000,80000),b=R(1000,15000),more=R(0,1);return num(`Tháng 1, sân bay đón <b>${fmt(a)}</b> lượt khách. Tháng 2 đón ${more?'nhiều':'ít'} hơn tháng 1 là <b>${fmt(b)}</b> lượt khách. Hỏi tháng 2 sân bay đón bao nhiêu lượt khách?`,'✈️',more?a+b:a-b,`${fmt(a)} ${more?'+':'−'} ${fmt(b)} = ${fmt(more?a+b:a-b)} (lượt khách).`,'lượt')},
 bieuthuc(){const v=R(0,4);
  if(v===0){const m=R(10,200),n=R(2,30),p=R(2,9);return num(`Tính giá trị của biểu thức <b>m + n × p</b> với m = ${m}, n = ${n}, p = ${p}.`,'',m+n*p,`Nhân trước, cộng sau: ${m} + ${n} × ${p} = ${m} + ${n*p} = ${m+n*p}.`)}
  if(v===1){const a=R(10,90),b=R(10,90),c=R(2,9);return num(`Tính giá trị của biểu thức <b>(a + b) × c</b> với a = ${a}, b = ${b}, c = ${c}.`,'',(a+b)*c,`Trong ngoặc trước: (${a} + ${b}) × ${c} = ${a+b} × ${c} = ${(a+b)*c}.`)}
  if(v===2){if(R(0,1)){const a=R(5,40);return num(`Hình vuông có cạnh a = <b>${a} cm</b>. Chu vi P = a × 4 là bao nhiêu?`,'',a*4,`P = ${a} × 4 = ${a*4} (cm).`,'cm')}const a=R(10,40),b=R(3,a-1);return num(`Hình chữ nhật có chiều dài a = ${a} cm, chiều rộng b = ${b} cm. Chu vi P = (a + b) × 2 là bao nhiêu?`,'',(a+b)*2,`P = (${a} + ${b}) × 2 = ${(a+b)*2} (cm).`,'cm')}
  if(v===3){const r=R(20,35),s=6,e=R(5,30);return num(`Một máy bay có <b>${r}</b> hàng ghế, mỗi hàng <b>${s}</b> ghế. Chuyến bay sáng nay còn trống <b>${e}</b> ghế. Hỏi có bao nhiêu hành khách trên chuyến bay?`,'✈️',r*s-e,`Số ghế: ${r} × ${s} = ${r*s}. Số khách: ${r*s} − ${e} = ${r*s-e}.`,'hành khách')}
  const t=R(3,6),k=R(12,24),m=R(5,15),n=R(5,15);return num(`Cửa hàng ở sân bay có <b>${t}</b> thùng nước, mỗi thùng <b>${k}</b> chai. Buổi sáng bán ${m} chai, buổi chiều bán ${n} chai. Hỏi còn lại bao nhiêu chai nước?`,'🥤',t*k-m-n,`Có: ${t} × ${k} = ${t*k} chai. Đã bán: ${m} + ${n} = ${m+n}. Còn: ${t*k} − ${m+n} = ${t*k-m-n} chai.`,'chai')},
 tonghieu(){const v=R(0,2);let big,small,S_,D,q,ans,unit='';
  if(v===2){small=R(6,14);D=R(24,34);big=small+D}else{small=R(20,400);D=R(4,120);big=small+D}S_=big+small;const askBig=R(0,1);ans=askBig?big:small;
  if(v===0)q=`Tổng của hai số là <b>${S_}</b>, hiệu của hai số là <b>${D}</b>. Tìm số ${askBig?'lớn':'bé'}.`;
  else if(v===1){q=`Hai chuyến bay chở tất cả <b>${S_}</b> hành khách. Chuyến thứ nhất chở nhiều hơn chuyến thứ hai <b>${D}</b> hành khách. Hỏi chuyến thứ ${askBig?'nhất':'hai'} chở bao nhiêu hành khách?`;unit='hành khách'}
  else{q=`Tổng số tuổi của bố và con là <b>${S_}</b> tuổi. Bố hơn con <b>${D}</b> tuổi. Tính tuổi của ${askBig?'bố':'con'}.`;unit='tuổi'}
  return num(q,v===1?'✈️ ✈️':'',ans,`Số lớn = (Tổng + Hiệu) : 2 = (${S_} + ${D}) : 2 = ${big}.<br>Số bé = (Tổng − Hiệu) : 2 = (${S_} − ${D}) : 2 = ${small}.`,unit)},
 hinh(){const v=R(0,3);const NM={hbh:'Hình bình hành',thoi:'Hình thoi',cn:'Hình chữ nhật',vuong:'Hình vuông'};
  if(v===0){const t=pick(Object.keys(NM));return mc('Hình dưới đây là hình gì?',shapeSVG(t),NM[t],Object.values(NM).filter(x=>x!==NM[t]),'Hình bình hành: 2 cặp cạnh đối song song và bằng nhau. Hình thoi: thêm 4 cạnh bằng nhau. Hình chữ nhật: 4 góc vuông. Hình vuông: 4 góc vuông và 4 cạnh bằng nhau.')}
  if(v===1){const t=pick(['ss','vg','cn']);const N={ss:'Song song với nhau',vg:'Vuông góc với nhau',cn:'Cắt nhau nhưng không vuông góc'};return mc('Hai đường thẳng dưới đây:',linesSVG(t),N[t],Object.values(N).filter(x=>x!==N[t]),'Hai đường thẳng song song không bao giờ cắt nhau; hai đường thẳng vuông góc cắt nhau tạo thành 4 góc vuông.')}
  if(v===2){const f=pick([['Hình thoi có đặc điểm nào?','Bốn cạnh bằng nhau, hai cặp cạnh đối diện song song',['Bốn góc đều là góc vuông, các cạnh dài khác nhau','Chỉ có một cặp cạnh song song','Chỉ có ba cạnh bằng nhau']],['Hình bình hành có đặc điểm nào?','Hai cặp cạnh đối diện song song và bằng nhau',['Bốn cạnh bằng nhau và bốn góc vuông','Chỉ có một cặp cạnh song song','Không có cặp cạnh nào song song']],['Hai đường thẳng vuông góc tạo thành mấy góc vuông?','4 góc vuông',['1 góc vuông','2 góc vuông','3 góc vuông']],['Hai đường thẳng song song thì…','không bao giờ cắt nhau',['cắt nhau tại một điểm','tạo thành góc vuông','tạo thành góc bẹt']],['Hình chữ nhật có mấy cặp cạnh song song?','2 cặp',['1 cặp','3 cặp','4 cặp']],['Hình nào sau đây luôn có 4 góc vuông?','Hình chữ nhật',['Hình thoi','Hình bình hành','Hình tam giác']]]);return mc(f[0],'',f[1],f[2],`Đáp án: ${f[1]}.`)}
  const a=R(5,25);return num(`Hình thoi có độ dài mỗi cạnh là <b>${a} cm</b>. Chu vi hình thoi là bao nhiêu?`,shapeSVG('thoi'),a*4,`Hình thoi có 4 cạnh bằng nhau: ${a} × 4 = ${a*4} (cm).`,'cm')},
 nhanchia(){const v=R(0,5);
  if(v===0){const a=R(1000,9999),b=R(2,9);return num(`Đặt tính rồi tính: <b>${fmt(a)} × ${b}</b>`,colOp(a,b,'×'),a*b,`Nhân từ phải sang trái, nhớ sang hàng bên trái: ${fmt(a*b)}.`)}
  if(v===1){const a=R(100,999),b=R(11,99);return num(`Đặt tính rồi tính: <b>${a} × ${b}</b>`,colOp(a,b,'×'),a*b,`${a} × ${b%10} = ${a*(b%10)}; ${a} × ${Math.floor(b/10)} = ${a*Math.floor(b/10)} (viết lùi sang trái 1 cột). Cộng lại: ${fmt(a*b)}.`)}
  if(v===2){const d=R(2,9),q=R(1000,9999);return num(`Đặt tính rồi tính: <b>${fmt(q*d)} : ${d}</b>`,'',q,`Chia lần lượt từ trái sang phải: ${fmt(q*d)} : ${d} = ${fmt(q)}.`)}
  if(v===3){const d=R(12,49),q=R(11,250);return num(`Đặt tính rồi tính: <b>${fmt(q*d)} : ${d}</b>`,'',q,`Ước lượng thương từng bước; thử lại: ${q} × ${d} = ${fmt(q*d)}.`)}
  if(v===4){const a=R(12,999),k=pick([10,100,1000]);return R(0,1)?num(`<b>${a} × ${fmt(k)}</b> = ?`,'',a*k,`Nhân với ${fmt(k)}: viết thêm ${String(k).length-1} chữ số 0 vào bên phải.`):num(`<b>${fmt(a*k)} : ${fmt(k)}</b> = ?`,'',a,`Chia cho ${fmt(k)}: bỏ bớt ${String(k).length-1} chữ số 0 ở bên phải.`)}
  if(R(0,1)){const p=R(150,280),f=R(12,36);return num(`Mỗi chuyến bay chở <b>${p}</b> hành khách. Hỏi <b>${f}</b> chuyến bay như thế chở được bao nhiêu hành khách?`,'✈️',p*f,`${p} × ${f} = ${fmt(p*f)} (hành khách).`,'hành khách')}
  const n=R(3,9),q=R(120,480);return num(`Có <b>${fmt(n*q)} kg</b> hàng hóa được xếp đều lên <b>${n}</b> máy bay chở hàng. Hỏi mỗi máy bay chở bao nhiêu ki-lô-gam?`,'🛩️',q,`${fmt(n*q)} : ${n} = ${q} (kg).`,'kg')},
 tbc(){const v=R(0,2);
  if(v<2){const n=R(2,4),avg=R(25,250);const a=[];for(let i=0;i<n-1;i++)a.push(avg+R(-20,20));a.push(avg*n-a.reduce((x,y)=>x+y,0));
   if(v===0)return num(`Tìm số trung bình cộng của các số: <b>${a.join('; ')}</b>`,'',avg,`(${a.join(' + ')}) : ${n} = ${avg*n} : ${n} = ${avg}.`);
   return num(`${n} chuyến bay chở lần lượt <b>${a.join(', ')}</b> hành khách. Trung bình mỗi chuyến chở bao nhiêu hành khách?`,'✈️',avg,`Tổng: ${a.join(' + ')} = ${avg*n}. Trung bình: ${avg*n} : ${n} = ${avg}.`,'hành khách')}
  const avg=R(20,90),x=R(10,avg*2-10);return num(`Trung bình cộng của hai số là <b>${avg}</b>. Biết một số là <b>${x}</b>, tìm số kia.`,'',avg*2-x,`Tổng hai số: ${avg} × 2 = ${avg*2}. Số kia: ${avg*2} − ${x} = ${avg*2-x}.`)},
 phanso(){const v=R(0,4);
  if(v===0){const b=R(3,10),a=R(1,b-1);return mcF('Phân số chỉ phần đã tô màu là:',b<=8&&R(0,1)?fracPie(a,b):fracBar(a,b),[a,b],[[b-a,b],[b,a],[a,b-a],[a,b+1]],`Hình được chia thành ${b} phần bằng nhau (mẫu số), tô màu ${a} phần (tử số).`)}
  if(v===1){let x,y;do{y=R(2,9);x=R(1,y-1)}while(gcd(x,y)!==1);const k=R(2,7);return mcF(`Rút gọn phân số ${fr(k*x,k*y)} được phân số tối giản là:`,'',[x,y],[[y,x],[x+1,y],[x,y+1],[k*x,y]],`Chia cả tử và mẫu cho ${k}: ${k*x} : ${k} = ${x}; ${k*y} : ${k} = ${y}.`)}
  if(v===2){const t=R(0,2);let a,b,c,d;if(t===0){b=d=R(5,12);a=R(1,b-1);c=R(1,b-1)}else if(t===1){a=c=R(1,6);b=R(a+1,12);d=R(a+1,12)}else{b=R(2,6);d=b*R(2,3);a=R(1,b-1);c=R(1,d-1)}const L=a*d,Rr=c*b;const sg=L>Rr?'&gt;':L<Rr?'&lt;':'=';const ex=t===0?'Cùng mẫu số: tử số nào lớn hơn thì phân số đó lớn hơn.':t===1?'Cùng tử số: mẫu số nào bé hơn thì phân số đó lớn hơn.':`Quy đồng: ${fr(a,b)} = ${fr(a*d/b,d)} rồi so sánh với ${fr(c,d)}.`;return mc(`Chọn dấu thích hợp: <span style="font-size:30px">${fr(a,b)} ☐ ${fr(c,d)}</span>`,'',sg,['&gt;','&lt;','='],ex)}
  if(v===3){let x,y;do{y=R(2,9);x=R(1,y-1)}while(gcd(x,y)!==1);const k=R(2,6);const ok=fr(k*x,k*y);return mc(`Phân số nào <b>bằng</b> phân số ${fr(x,y)}?`,'',ok,[fr(k*x,k*y+1),fr(x+k,y+k),fr(k*y,k*x)],`Nhân cả tử và mẫu của ${fr(x,y)} với ${k} được ${ok}.`)}
  const t=R(0,2),w=['lớn hơn 1','bé hơn 1','bằng 1'][t];const m=R(3,9);const c=t===0?[m+R(1,4),m]:t===1?[R(1,m-1),m]:[m,m];const ds=[[R(1,m-1),m+1],[m+2,m+2],[m+3,m+1],[R(1,m-1),m+2]].filter(p=>t===0?p[0]<=p[1]:t===1?p[0]>=p[1]:p[0]!==p[1]);return mc(`Phân số nào <b>${w}</b>?`,'',fr(c[0],c[1]),ds.map(p=>fr(p[0],p[1])),'Tử số lớn hơn mẫu số → phân số lớn hơn 1; tử bé hơn mẫu → bé hơn 1; tử bằng mẫu → bằng 1.')},
 pstinh(){const v=R(0,7);let a,b,c,d,n,dd,ex,op;
  const fin=(text,n0,d0,wrong,exp)=>{const[x,y]=red(n0,d0);return mcF(text+'<br><small style="font-size:15px;color:#666">(kết quả viết dưới dạng phân số tối giản)</small>','',[x,y],wrong,exp)};
  if(v===0){b=R(4,15);a=R(1,b-2);c=R(1,b-a-1);return fin(`${fr(a,b)} + ${fr(c,b)} = ?`,a+c,b,[[a+c,2*b],[a+c+1,b],[a*c,b]],`Cùng mẫu: cộng hai tử, giữ nguyên mẫu: ${fr(a+c,b)}${gcd(a+c,b)>1?' rồi rút gọn':''}.`)}
  if(v===1){b=R(4,15);a=R(2,b-1);c=R(1,a-1);return fin(`${fr(a,b)} − ${fr(c,b)} = ?`,a-c,b,[[a-c,0+b*2],[a-c+1,b],[a+c,b]],`Cùng mẫu: trừ hai tử, giữ nguyên mẫu: ${fr(a-c,b)}${gcd(a-c,b)>1?' rồi rút gọn':''}.`)}
  if(v===2){b=R(2,5);d=b*R(2,3);a=R(1,b-1);c=R(1,d-1);n=a*(d/b)+c;return fin(`${fr(a,b)} + ${fr(c,d)} = ?`,n,d,[[a+c,b+d],[a+c,d],[n+1,d]],`Quy đồng: ${fr(a,b)} = ${fr(a*d/b,d)}; ${fr(a*d/b,d)} + ${fr(c,d)} = ${fr(n,d)}.`)}
  if(v===3){b=R(2,5);const m=R(2,3);d=b*m;a=R(1,b-1);const A=a*m;c=R(1,A-1);n=A-c;return fin(`${fr(a,b)} − ${fr(c,d)} = ?`,n,d,[[Math.abs(a-c)||1,d-b],[n+1,d],[A+c,d]],`Quy đồng: ${fr(a,b)} = ${fr(A,d)}; ${fr(A,d)} − ${fr(c,d)} = ${fr(n,d)}.`)}
  if(v===4){b=R(2,9);a=R(1,b-1);d=R(2,9);c=R(1,d);return fin(`${fr(a,b)} × ${fr(c,d)} = ?`,a*c,b*d,[[a*d,b*c],[a+c,b+d],[a*c,b+d]],`Nhân tử với tử, mẫu với mẫu: ${fr(a*c,b*d)}.`)}
  if(v===5){b=R(2,9);a=R(1,b-1);d=R(2,9);c=R(1,d-1);return fin(`${fr(a,b)} : ${fr(c,d)} = ?`,a*d,b*c,[[a*c,b*d],[b*c,a*d],[a*d+1,b*c]],`Chia cho phân số = nhân với phân số đảo ngược: ${fr(a,b)} × ${fr(d,c)} = ${fr(a*d,b*c)}.`)}
  if(v===6){b=R(3,12);a=R(1,b-1);const k=R(2,5);return fin(`${fr(a,b)} × ${k} = ?`,a*k,b,[[a*k,b*k],[a+k,b],[a,b*k]],`Nhân tử số với ${k}, giữ nguyên mẫu: ${fr(a*k,b)}.`)}
  let x,y;do{y=R(2,6);x=R(1,y-1)}while(gcd(x,y)!==1);const N=y*R(4,40);if(R(0,1))return num(`Tìm ${fr(x,y)} của <b>${N}</b>.`,'',N/y*x,`${N} × ${fr(x,y)} = ${N} : ${y} × ${x} = ${N/y*x}.`);return num(`Máy bay có <b>${N}</b> ghế, trong đó ${fr(x,y)} số ghế đã có khách. Hỏi có bao nhiêu ghế đã có khách?`,'✈️',N/y*x,`${N} : ${y} × ${x} = ${N/y*x} (ghế).`,'ghế')}
}};

/* ============ TIỆN ÍCH BỔ SUNG CHO LỚP 2, 3, 5 ============ */
const fd=x=>{x=Math.round(x*1e6)/1e6;const neg=x<0;let [i,d]=String(Math.abs(x)).split('.');i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return (neg?'−':'')+(d?i+','+d:i)};
const NAMES2=['Lan','Minh','Hà','Nam','Mai','Bình','An','Hoa','Khôi','Linh'];
const DAYS2=['thứ Hai','thứ Ba','thứ Tư','thứ Năm','thứ Sáu','thứ Bảy','Chủ nhật'];
/* mcN: câu trắc nghiệm số, đáp án là số (có thể thập phân), tự sinh phương án nhiễu nếu thiếu */
function mcN(text,visual,ans,ds,explain,unit){const u=unit?' '+unit:'';const key=x=>Math.round(x*1e6);const seen=new Set([key(ans)]);const out=[];
 const pool=(ds||[]).concat(autoD(ans));for(const d of pool){if(d===undefined||!isFinite(d)||d<0)continue;const k=key(d);if(seen.has(k))continue;seen.add(k);out.push(d);if(out.length>=3)break}
 return mc(text,visual,fd(ans)+u,out.map(x=>fd(x)+u),explain)}
function autoD(a){const dec=(String(Math.round(a*1e6)/1e6).split('.')[1]||'').length;const st=dec?Math.pow(10,-dec):1;const c=[a+st,a-st,a+10*st,a-10*st,a+2*st,a*10,a/10,a+100*st,a-2*st,a+5*st];return shuffle(c.slice(0,5)).concat(c.slice(5)).map(x=>Math.round(x*1e6)/1e6)}
function clockSVG2(h,m){let s=`<svg viewBox="0 0 200 200" width="180" height="180"><circle cx="100" cy="100" r="92" fill="#fff" stroke="#4361ee" stroke-width="8"/>`;for(let i=0;i<60;i++){const a=i*6*Math.PI/180,r1=i%5?84:80;s+=`<line x1="${(100+r1*Math.sin(a)).toFixed(1)}" y1="${(100-r1*Math.cos(a)).toFixed(1)}" x2="${(100+88*Math.sin(a)).toFixed(1)}" y2="${(100-88*Math.cos(a)).toFixed(1)}" stroke="#888" stroke-width="${i%5?1:2.5}"/>`}
 for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+=`<text x="${(100+66*Math.sin(a)).toFixed(1)}" y="${(100-66*Math.cos(a)+7).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="700" fill="#333">${i}</text>`}
 const ha=((h%12)+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;s+=`<line x1="100" y1="100" x2="${(100+42*Math.sin(ha)).toFixed(1)}" y2="${(100-42*Math.cos(ha)).toFixed(1)}" stroke="#ef476f" stroke-width="9" stroke-linecap="round"/><line x1="100" y1="100" x2="${(100+70*Math.sin(ma)).toFixed(1)}" y2="${(100-70*Math.cos(ma)).toFixed(1)}" stroke="#4361ee" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#333"/></svg>`;return s}
const hm=(h,m)=>m?`${h} giờ ${m} phút`:`${h} giờ`;
function rectSVG(a,b,u,sq){const W=sq?130:Math.min(230,60+a*12),Hh=sq?130:Math.max(60,Math.min(120,30+b*10));return`<svg viewBox="0 0 ${W+90} ${Hh+60}" width="${W+90}"><rect x="45" y="20" width="${W}" height="${Hh}" fill="#d8f3dc" stroke="#2d6a4f" stroke-width="4"/><text x="${45+W/2}" y="${Hh+48}" text-anchor="middle" font-size="18" font-weight="700">${a} ${u}</text><text x="${W+52}" y="${20+Hh/2+6}" font-size="18" font-weight="700">${sq?'':b+' '+u}</text></svg>`}
function circleSVG(lbl,dia){return`<svg viewBox="0 0 200 170" width="200"><circle cx="100" cy="85" r="70" fill="#e0f2ff" stroke="#1d4ed8" stroke-width="4"/>${dia?'<line x1="30" y1="85" x2="170" y2="85" stroke="#ef476f" stroke-width="4"/>':'<line x1="100" y1="85" x2="170" y2="85" stroke="#ef476f" stroke-width="4"/>'}<circle cx="100" cy="85" r="5" fill="#333"/><text x="92" y="108" font-size="16" font-weight="700">O</text><text x="${dia?100:135}" y="76" text-anchor="middle" font-size="17" font-weight="800" fill="#c1121f">${lbl}</text></svg>`}
function triSVG(a,h,u){return`<svg viewBox="0 0 260 170" width="250"><polygon points="30,140 230,140 90,25" fill="#fff1c1" stroke="#b5651d" stroke-width="4"/><line x1="90" y1="25" x2="90" y2="140" stroke="#c1121f" stroke-width="3" stroke-dasharray="6 5"/><text x="130" y="162" text-anchor="middle" font-size="16" font-weight="700">đáy ${a} ${u}</text><text x="96" y="95" font-size="16" font-weight="700" fill="#c1121f">cao ${h} ${u}</text></svg>`}
function trapSVG(a,b,h,u){return`<svg viewBox="0 0 270 175" width="260"><polygon points="20,140 250,140 190,35 70,35" fill="#e3f9e5" stroke="#2d6a4f" stroke-width="4"/><line x1="110" y1="35" x2="110" y2="140" stroke="#c1121f" stroke-width="3" stroke-dasharray="6 5"/><text x="135" y="164" text-anchor="middle" font-size="16" font-weight="700">đáy lớn ${a} ${u}</text><text x="130" y="26" text-anchor="middle" font-size="16" font-weight="700">đáy bé ${b} ${u}</text><text x="116" y="96" font-size="16" font-weight="700" fill="#c1121f">cao ${h} ${u}</text></svg>`}
function boxSVG(a,b,c,u){return`<svg viewBox="0 0 260 180" width="250"><g stroke="#4a3070" stroke-width="3" stroke-linejoin="round"><polygon points="30,60 80,20 230,20 180,60" fill="#ffd6a5"/><polygon points="180,60 230,20 230,120 180,160" fill="#ffb4a2"/><rect x="30" y="60" width="150" height="100" fill="#ffe5b4"/></g><text x="105" y="176" text-anchor="middle" font-size="15" font-weight="700">dài ${a} ${u}</text><text x="236" y="150" font-size="15" font-weight="700">rộng ${b} ${u}</text><text x="5" y="114" font-size="15" font-weight="700" transform="rotate(-90 14 110)">cao ${c} ${u}</text></svg>`}
function polySVG(ls,u){const pts=[[20,120]];let x=20,y=120;ls.forEach((L,i)=>{x+=55+L*3;y=i%2?120:40;pts.push([x,y])});const W=x+30;let s=`<svg viewBox="0 0 ${W} 160" width="${Math.min(420,W)}"><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linejoin="round"/>`;
 const L='ABCDEFG';pts.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#333"/><text x="${p[0]-6}" y="${p[1]+(p[1]>80?24:-10)}" font-size="16" font-weight="800">${L[i]}</text>`;if(i>0){const q=pts[i-1];s+=`<text x="${(p[0]+q[0])/2+6}" y="${(p[1]+q[1])/2}" font-size="15" font-weight="700" fill="#c1121f">${ls[i-1]} ${u}</text>`}});return s+'</svg>'}
function picChart(rows,unitIcon){return`<table style="margin:0 auto;font-size:26px;border-collapse:collapse">${rows.map(r=>`<tr><td style="padding:4px 10px;font-size:18px;font-weight:700;text-align:right">${r[0]}</td><td style="padding:4px 8px;text-align:left;letter-spacing:2px">${r[1].repeat(r[2])}</td></tr>`).join('')}</table>`}
function dataTable(head,rows){return`<table style="margin:0 auto;font-size:18px;border-collapse:collapse;background:#fff">${'<tr>'+head.map(h=>`<th style="border:2px solid #999;padding:6px 10px;background:#eef">${h}</th>`).join('')+'</tr>'}${rows.map(r=>'<tr>'+r.map(c=>`<td style="border:2px solid #999;padding:6px 10px;text-align:center">${c}</td>`).join('')+'</tr>').join('')}</table>`}
const sign=(a,b)=>a>b?'&gt;':a<b?'&lt;':'=';
const SIGNS=['&gt;','&lt;','='];
const mixN=(a,b,c)=>`<b>${a}</b>${fr(b,c)}`;
function readDec(x,places){/* đọc số thập phân kiểu Việt Nam */const s=x.toFixed(places);let [i,d]=s.split('.');let r=readVN(Number(i));if(d){r+=' phẩy ';const z=d.match(/^0*/)[0].length;r+='không '.repeat(z);r+=Number(d.slice(z))?readVN(Number(d.slice(z))):'';}return r.trim()}

/* ============ LỚP 2 (SGK Kết nối tri thức) ============ */
GRADES[2]={name:'Lớp 2',ready:true,topics:{
 on100:{n:'Ôn tập các số đến 100',hk:1},
 thanhphan:{n:'Số hạng – tổng, số bị trừ – số trừ – hiệu',hk:1},
 cong:{n:'Phép cộng có nhớ trong phạm vi 100',hk:1},
 tru:{n:'Phép trừ có nhớ trong phạm vi 100',hk:1},
 nhieuit:{n:'Bài toán nhiều hơn, ít hơn',hk:1},
 kglit:{n:'Ki-lô-gam, lít',hk:1},
 ngaygio:{n:'Ngày – giờ, giờ – phút, xem lịch',hk:1},
 hinh:{n:'Đoạn thẳng, đường gấp khúc, hình tứ giác',hk:1},
 nhan:{n:'Phép nhân – bảng nhân 2, 5',hk:2},
 chia:{n:'Phép chia – bảng chia 2, 5',hk:2},
 so1000:{n:'Các số trong phạm vi 1000',hk:2},
 ct1000:{n:'Cộng, trừ trong phạm vi 1000',hk:2},
 dodai:{n:'Mét, đề-xi-mét, mi-li-mét, ki-lô-mét',hk:2},
 khoi:{n:'Khối trụ, khối cầu',hk:2},
 bieudo:{n:'Biểu đồ tranh; chắc chắn – có thể – không thể',hk:2}
},gen:{
 on100(){const v=R(0,4);
  if(v===0){const n=R(10,98),af=R(0,1);return num(`Số liền ${af?'sau':'trước'} của <b>${n}</b> là:`,'',af?n+1:n-1,`Liền ${af?'sau':'trước'} thì ${af?'thêm':'bớt'} 1: ${af?n+1:n-1}.`)}
  if(v===1){const t=R(1,9),u=R(0,9);return num(`Số gồm <b>${t} chục</b> và <b>${u} đơn vị</b> là:`,'',t*10+u,`${t} chục ${u} đơn vị viết là ${t*10+u}.`)}
  if(v===2){let a=R(10,99),b=R(10,99);if(R(0,5)===0)b=a;return mc(`Chọn dấu thích hợp: <b>${a} ☐ ${b}</b>`,'',sign(a,b),SIGNS,`So sánh hàng chục trước, rồi đến hàng đơn vị.`)}
  if(v===3){const s=new Set();while(s.size<4)s.add(R(10,99));const a=[...s],mx=R(0,1),ans=mx?Math.max(...a):Math.min(...a);return mc(`Số <b>${mx?'lớn nhất':'bé nhất'}</b> là:`,'',String(ans),a.filter(x=>x!==ans).map(String),`So sánh chữ số hàng chục trước.`)}
  const n=R(10,99),ch=n%2===0;return mc(`Số <b>${n}</b> là số chẵn hay số lẻ?`,'',ch?'Số chẵn':'Số lẻ',[ch?'Số lẻ':'Số chẵn'],`Chữ số hàng đơn vị là ${n%10} nên ${n} là số ${ch?'chẵn':'lẻ'}.`)},
 thanhphan(){const v=R(0,3);
  if(v===0){const a=R(10,60),b=R(5,39),s=a+b;return num(`Tìm số hạng: <b>☐ + ${b} = ${s}</b>`,'',a,`Muốn tìm số hạng, lấy tổng trừ số hạng kia: ${s} − ${b} = ${a}.`)}
  if(v===1){const a=R(30,99),h=R(5,a-5),b=a-h;return num(`Tìm số trừ: <b>${a} − ☐ = ${h}</b>`,'',b,`Số trừ = số bị trừ − hiệu: ${a} − ${h} = ${b}.`)}
  if(v===2){const b=R(5,40),h=R(5,50);return num(`Tìm số bị trừ: <b>☐ − ${b} = ${h}</b>`,'',b+h,`Số bị trừ = hiệu + số trừ: ${h} + ${b} = ${b+h}.`)}
  const a=R(20,60),b=R(5,30),k=R(0,2);if(R(0,1)){const nm=['Số hạng','Số hạng','Tổng'][k],sh=[a,b,a+b][k];return mc(`Trong phép tính <b>${a} + ${b} = ${a+b}</b>, số <b>${sh}</b> gọi là gì?`,'',nm,['Số hạng','Tổng','Hiệu','Số trừ'].filter(x=>x!==nm),`Trong phép cộng: số hạng + số hạng = tổng.`)}
  const nm=['Số bị trừ','Số trừ','Hiệu'][k],sh=[a+b,b,a][k];return mc(`Trong phép tính <b>${a+b} − ${b} = ${a}</b>, số <b>${sh}</b> gọi là gì?`,'',nm,['Số bị trừ','Số trừ','Hiệu','Tổng'].filter(x=>x!==nm),`Trong phép trừ: số bị trừ − số trừ = hiệu.`)},
 cong(){const v=R(0,2);
  if(v===0){const a=R(5,9),b=R(11-a,9);return num(`<b>${a} + ${b} = ?</b>`,'',a+b,`Tách ${b} = ${10-a} + ${b-(10-a)}: ${a} + ${10-a} = 10, 10 + ${b-(10-a)} = ${a+b}.`)}
  let a,b;do{a=R(11,89);b=R(5,89)}while(a%10+b%10<10||a+b>100);
  if(v===1)return num('Đặt tính rồi tính:',colOp(a,b,'+'),a+b,`${a%10} + ${b%10} = ${a%10+b%10}, viết ${(a+b)%10} nhớ 1; cộng hàng chục rồi thêm 1 → ${a+b}.`);
  const t=pick([[`Lớp 2A có ${a} bạn đã trồng cây, lớp 2B có ${b} bạn. Hỏi cả hai lớp có bao nhiêu bạn trồng cây?`,'bạn'],[`Bác Ba hái được ${a} quả cam, bác Tư hái được ${b} quả cam. Hỏi cả hai bác hái được bao nhiêu quả cam?`,'quả'],[`Thư viện có ${a} quyển truyện tranh và ${b} quyển truyện chữ. Hỏi có tất cả bao nhiêu quyển truyện?`,'quyển']]);return num(t[0],'📝',a+b,`${a} + ${b} = ${a+b} (${t[1]}).`,t[1])},
 tru(){const v=R(0,2);
  if(v===0){const s=R(11,18),b=R(s-9,9);return num(`<b>${s} − ${b} = ?</b>`,'',s-b,`Tách ${b} = ${s-10} + ${b-(s-10)}: ${s} − ${s-10} = 10, 10 − ${b-(s-10)} = ${s-b}.`)}
  let a,b;do{a=R(21,99);b=R(6,a-3)}while(a%10>=b%10);
  if(v===1)return num('Đặt tính rồi tính:',colOp(a,b,'−'),a-b,`${a%10} không trừ được ${b%10}, lấy ${a%10+10} − ${b%10} = ${a%10+10-b%10}, viết ${a%10+10-b%10} nhớ 1 sang hàng chục → ${a-b}.`);
  const t=pick([[`Cửa hàng có ${a} quả bóng, đã bán ${b} quả bóng. Hỏi cửa hàng còn lại bao nhiêu quả bóng?`,'quả'],[`Trên xe buýt có ${a} người, đến bến có ${b} người xuống. Hỏi trên xe còn bao nhiêu người?`,'người'],[`Đàn gà có ${a} con, có ${b} con gà mái. Hỏi có bao nhiêu con gà trống?`,'con']]);return num(t[0],'📝',a-b,`${a} − ${b} = ${a-b} (${t[1]}).`,t[1])},
 nhieuit(){const n1=pick(NAMES2);let n2;do{n2=pick(NAMES2)}while(n2===n1);const it=pick(['nhãn vở','viên bi','bông hoa','quả táo','cái kẹo']);const more=R(0,1);const a=R(20,60),d=R(5,Math.min(30,a-5));
  if(more)return num(`${n1} có ${a} ${it}. ${n2} có <b>nhiều hơn</b> ${n1} ${d} ${it}. Hỏi ${n2} có bao nhiêu ${it}?`,'📝',a+d,`Nhiều hơn thì làm phép cộng: ${a} + ${d} = ${a+d} (${it}).`,it);
  return num(`${n1} có ${a} ${it}. ${n2} có <b>ít hơn</b> ${n1} ${d} ${it}. Hỏi ${n2} có bao nhiêu ${it}?`,'📝',a-d,`Ít hơn thì làm phép trừ: ${a} − ${d} = ${a-d} (${it}).`,it)},
 kglit(){const v=R(0,3);
  if(v===0){const a=R(5,50),b=R(5,45);return num(`<b>${a} kg + ${b} kg = ?</b>`,'',a+b,`${a} + ${b} = ${a+b}, nhớ ghi đơn vị kg.`,'kg')}
  if(v===1){const a=R(2,6),b=R(1,4),c=R(1,a+b-1);return num(`Cân thăng bằng. Quả dưa nặng bao nhiêu ki-lô-gam?`,`<div style="font-size:30px;font-weight:800">🍉 + ${c} kg &nbsp;⚖️&nbsp; ${a} kg + ${b} kg</div>`,a+b-c,`Hai bên nặng bằng nhau: ${a} + ${b} = ${a+b} kg; quả dưa nặng ${a+b} − ${c} = ${a+b-c} kg.`,'kg')}
  if(v===2){const a=R(10,40),b=R(2,a-2);return num(`Can to có ${a} l nước, đã rót ra ${b} l. Hỏi trong can còn bao nhiêu lít nước?`,'🪣',a-b,`${a} − ${b} = ${a-b} (l).`,'l')}
  const it=pick([['Bao gạo','kg'],['Thùng nước mắm','l'],['Bao đường','kg'],['Can dầu','l']]);const a=R(10,50),b=R(10,50);return num(`${it[0]} thứ nhất có ${a} ${it[1]}, ${it[0].toLowerCase()} thứ hai có ${b} ${it[1]}. Cả hai có bao nhiêu ${it[1]==='kg'?'ki-lô-gam':'lít'}?`,'📝',a+b,`${a} + ${b} = ${a+b} (${it[1]}).`,it[1])},
 ngaygio(){const v=R(0,4);
  if(v===0){const k=pick([['Một ngày có bao nhiêu giờ?',24,'giờ'],['Một giờ có bao nhiêu phút?',60,'phút'],['Một tuần có bao nhiêu ngày?',7,'ngày']]);return num(k[0],'⏰',k[1],`${k[0].replace('?','')}: ${k[1]} ${k[2]}.`,k[2])}
  if(v===1){const h=R(13,23);return num(`<b>${h} giờ</b> còn gọi là mấy giờ chiều (tối)?`,'🌇',h-12,`${h} − 12 = ${h-12} → ${h-12} giờ ${h<18?'chiều':'tối'}.`,'giờ')}
  if(v===2){const h=R(1,12),m=pick([0,15,30]);const ds=[hm(h,(m+30)%60),hm(h===12?1:h+1,m),hm(m===0?12:m/5,h*5%60)];return mc('Đồng hồ chỉ mấy giờ?',clockSVG2(h,m),hm(h,m),ds,`Kim ngắn chỉ giờ, kim dài chỉ phút: ${hm(h,m)}.`)}
  if(v===3){const d=R(1,20),i=R(0,6),k=R(1,9);const j=(i+k)%7;return mc(`Ngày ${d} là <b>${DAYS2[i]}</b>. Hỏi ngày ${d+k} là thứ mấy?`,'📅',cap(DAYS2[j]),shuffle(DAYS2.filter((_,x)=>x!==j)).map(cap),`Từ ngày ${d} đến ngày ${d+k} là ${k} ngày${k===7?' (đúng 1 tuần)':''}: đếm tiếp ${k} ngày từ ${DAYS2[i]} → ${DAYS2[j]}.`)}
  const d=R(1,23),i=R(0,6);return num(`Thứ Hai tuần này là ngày ${d}. Thứ Hai tuần sau là ngày bao nhiêu?`,'📅',d+7,`Mỗi tuần có 7 ngày: ${d} + 7 = ${d+7}.`)},
 hinh(){const v=R(0,2);
  if(v===0){const n=R(2,4),ls=Array.from({length:n},()=>R(2,9));const s=ls.reduce((a,b)=>a+b,0);return num(`Tính độ dài đường gấp khúc ${'ABCDE'.slice(0,n+1)}:`,polySVG(ls,'cm'),s,`Cộng độ dài các đoạn thẳng: ${ls.join(' + ')} = ${s} (cm).`,'cm')}
  if(v===1){const n=R(2,5);const nm='ABCDEF'.slice(0,n+1);return num(`Đường gấp khúc <b>${nm}</b> gồm mấy đoạn thẳng?`,'',n,`Các đoạn: ${Array.from({length:n},(_,i)=>nm[i]+nm[i+1]).join(', ')} → ${n} đoạn.`)}
  const P={tg:'<polygon points="50,10 92,88 8,88"/>',tu:'<polygon points="12,20 85,8 92,85 20,75"/>',tron:'<circle cx="50" cy="50" r="40"/>',ngu:'<polygon points="50,8 92,40 76,90 24,90 8,40"/>'};const sv=k=>`<svg viewBox="0 0 100 100" width="80"><g fill="#ffd6e8" stroke="#4a3070" stroke-width="3">${P[k]}</g></svg>`;
  return mc('Hình nào là <b>hình tứ giác</b>?','',sv('tu'),[sv('tg'),sv('tron'),sv('ngu')],'Hình tứ giác có 4 cạnh và 4 đỉnh.')},
 nhan(){const v=R(0,3);const t=pick([2,5]);
  if(v===0){const k=R(1,10);return num(`<b>${t} × ${k} = ?</b>`,'',t*k,`Bảng nhân ${t}: ${t} × ${k} = ${t*k}.`)}
  if(v===1){const n=R(3,5);const s=Array(n).fill(t).join(' + ');return mc(`Viết thành phép nhân: <b>${s}</b>`,'',`${t} × ${n}`,[`${t} + ${n}`,`${t} × ${t}`,`${n} + ${n}`,`${t} × ${n+1}`],`${t} được lấy ${n} lần: ${t} × ${n} = ${t*n}.`)}
  if(v===2){const n=R(2,6);const e=pick(['🍓','🌸','🐟','🍪']);return num(`Mỗi đĩa có ${t} ${e}. ${n} đĩa có tất cả bao nhiêu ${e}?`,`<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${Array.from({length:n},()=>`<div style="border:3px solid #ccc;border-radius:50%;padding:8px 10px;font-size:22px;max-width:110px">${e.repeat(t)}</div>`).join('')}</div>`,t*n,`${t} được lấy ${n} lần: ${t} × ${n} = ${t*n}.`)}
  const k=R(2,10);const w=t===2?[`Mỗi con gà có 2 chân. Hỏi ${k} con gà có bao nhiêu chân?`,'chân']:[`Mỗi bàn tay có 5 ngón. Hỏi ${k} bàn tay có bao nhiêu ngón?`,'ngón'];return num(w[0],'📝',t*k,`${t} × ${k} = ${t*k} (${w[1]}).`,w[1])},
 chia(){const v=R(0,3);const t=pick([2,5]),q=R(1,10),p=t*q;
  if(v===0)return num(`<b>${p} : ${t} = ?</b>`,'',q,`Vì ${t} × ${q} = ${p} nên ${p} : ${t} = ${q}.`);
  if(v===1)return num(`Có ${p} cái kẹo chia đều cho ${t} bạn. Hỏi mỗi bạn được mấy cái kẹo?`,'🍬',q,`${p} : ${t} = ${q} (cái kẹo).`,'cái');
  if(v===2)return num(`Có ${p} bông hoa cắm vào các lọ, mỗi lọ ${t} bông. Hỏi cắm được mấy lọ?`,'💐',q,`${p} : ${t} = ${q} (lọ).`,'lọ');
  const k=R(0,2),nm=['Số bị chia','Số chia','Thương'][k],sh=[p,t,q][k];return mc(`Trong phép chia <b>${p} : ${t} = ${q}</b>, số <b>${sh}</b> gọi là gì?`,'',nm,['Số bị chia','Số chia','Thương','Tích'].filter(x=>x!==nm),`Số bị chia : số chia = thương.`)},
 so1000(){const v=R(0,4);const n=R(101,999);
  if(v===0)return mc(`Số “<i>${cap(readVN(n))}</i>” viết là:`,'',String(n),swapVariants(n).map(String),`Viết lần lượt chữ số hàng trăm, chục, đơn vị: ${n}.`);
  if(v===1){const h=Math.floor(n/100),t=Math.floor(n/10)%10,u=n%10;return num(`Số gồm <b>${h} trăm, ${t} chục, ${u} đơn vị</b> là:`,'',n,`${h} trăm ${t} chục ${u} đơn vị viết là ${n}.`)}
  if(v===2){let b=R(0,1)?n+pick([-10,10,1,-1,100]):R(101,999);if(R(0,5)===0)b=n;return mc(`Chọn dấu: <b>${n} ☐ ${b}</b>`,'',sign(n,b),SIGNS,`So sánh từ hàng trăm, đến hàng chục, rồi hàng đơn vị.`)}
  if(v===3){const k=pick([['Số lớn nhất có ba chữ số',999],['Số bé nhất có ba chữ số',100],['Số tròn trăm lớn nhất có ba chữ số',900],['Số lớn nhất có ba chữ số khác nhau',987]]);return num(k[0]+' là:','',k[1],`${k[0]} là ${k[1]}.`)}
  const st=pick([1,10,100]);const a0=st===100?R(1,5)*100:R(100,900);const arr=[0,1,2,3,4].map(i=>a0+i*st);const k=R(1,3);return num('Số nào còn thiếu?',`<div class="seq">${arr.map((x,i)=>`<span class="${i===k?'q':''}" style="width:auto;padding:0 10px">${i===k?'?':x}</span>`).join('')}</div>`,arr[k],`Mỗi số hơn số liền trước ${st} đơn vị → ${arr[k]}.`)},
 ct1000(){const v=R(0,3);
  if(v===0){const a=R(1,8)*100,b=R(1,9-a/100)*100;return R(0,1)?num(`<b>${a} + ${b} = ?</b>`,'',a+b,`${a/100} trăm + ${b/100} trăm = ${(a+b)/100} trăm.`):num(`<b>${a+b} − ${b} = ?</b>`,'',a,`${(a+b)/100} trăm − ${b/100} trăm = ${a/100} trăm.`)}
  if(v===1){let a,b;do{a=R(100,799);b=R(10,199)}while(a+b>999);return num('Đặt tính rồi tính:',colOp(a,b,'+'),a+b,`Cộng từ phải sang trái (nhớ nếu có): ${a} + ${b} = ${a+b}.`)}
  if(v===2){const a=R(300,999),b=R(50,a-100);return num('Đặt tính rồi tính:',colOp(a,b,'−'),a-b,`Trừ từ phải sang trái (nhớ nếu có): ${a} − ${b} = ${a-b}.`)}
  const a=R(200,500),b=R(100,400);return num(`Trường học có ${a} học sinh nam và ${b} học sinh nữ. Hỏi trường có tất cả bao nhiêu học sinh?`,'🏫',a+b,`${a} + ${b} = ${a+b} (học sinh).`,'học sinh')},
 dodai(){const v=R(0,3);
  if(v===0){const k=pick([['m','dm',10],['dm','cm',10],['m','cm',100],['cm','mm',10],['km','m',1000]]);const a=k[2]===1000?1:R(1,9);return num(`<b>${a} ${k[0]} = ? ${k[1]}</b>`,'📏',a*k[2],`1 ${k[0]} = ${k[2]} ${k[1]} nên ${a} ${k[0]} = ${a*k[2]} ${k[1]}.`,k[1])}
  if(v===1){const u=pick(['dm','m','km']);const a=R(10,60),b=R(5,39);return R(0,1)?num(`<b>${a} ${u} + ${b} ${u} = ?</b>`,'',a+b,`${a} + ${b} = ${a+b} (${u}).`,u):num(`<b>${a+b} ${u} − ${b} ${u} = ?</b>`,'',a,`${a+b} − ${b} = ${a} (${u}).`,u)}
  if(v===2){const k=pick([['Chiếc bút chì dài khoảng 15 ...','cm'],['Cột cờ trường em cao khoảng 10 ...','m'],['Quãng đường Hà Nội – Hải Phòng dài khoảng 100 ...','km'],['Bề dày cuốn sách Toán khoảng 8 ...','mm'],['Chiếc bàn học dài khoảng 12 ...','dm']]);return mc(`Chọn đơn vị thích hợp: <b>${k[0]}</b>`,'📏',k[1],['cm','m','km','mm','dm'].filter(x=>x!==k[1]),`${k[0].replace('...',k[1])}.`)}
  const a=R(20,90),b=R(20,90);return num(`Đoạn thẳng AB dài ${a} cm, đoạn thẳng CD dài ${b} cm. Cả hai đoạn dài bao nhiêu xăng-ti-mét?`,'📝',a+b,`${a} + ${b} = ${a+b} (cm).`,'cm')},
 khoi(){const it=pick([['🥫','Lon nước','tru'],['⚽','Quả bóng','cau'],['🎲','Con xúc xắc','lp'],['📦','Hộp quà','hcn'],['🍊','Quả cam','cau'],['🔋','Cục pin','tru'],['🌍','Quả địa cầu','cau'],['🧃','Hộp sữa','hcn']]);const NM={tru:'Khối trụ',cau:'Khối cầu',lp:'Khối lập phương',hcn:'Khối hộp chữ nhật'};
  return mc(`${it[1]} có dạng khối gì?`,`<div class="word" style="font-size:70px">${it[0]}</div>`,NM[it[2]],Object.values(NM).filter(x=>x!==NM[it[2]]),`${it[1]} có dạng ${NM[it[2]].toLowerCase()}.`)},
 bieudo(){const v=R(0,3);
  if(v<3){const F=shuffle([['Táo','🍎'],['Cam','🍊'],['Chuối','🍌'],['Dưa hấu','🍉']]).slice(0,3).map(f=>[f[0],f[1],R(2,7)]);while(new Set(F.map(f=>f[2])).size<3)F[R(0,2)][2]=R(2,7);const vis=picChart(F);
   if(v===0){const f=pick(F);return num(`Theo biểu đồ, có bao nhiêu quả <b>${f[0].toLowerCase()}</b>?`,vis,f[2],`Đếm số hình ${f[1]}: ${f[2]} quả.`,'quả')}
   if(v===1){const mx=R(0,1);const ans=F.slice().sort((a,b)=>mx?b[2]-a[2]:a[2]-b[2])[0];return mc(`Loại quả nào <b>${mx?'nhiều nhất':'ít nhất'}</b>?`,vis,ans[0],F.filter(f=>f!==ans).map(f=>f[0]),`${ans[0]} có ${ans[2]} quả, ${mx?'nhiều':'ít'} nhất.`)}
   const [a,b]=F.slice().sort((x,y)=>y[2]-x[2]);return num(`Số quả ${a[0].toLowerCase()} nhiều hơn số quả ${b[0].toLowerCase()} là bao nhiêu?`,vis,a[2]-b[2],`${a[2]} − ${b[2]} = ${a[2]-b[2]} (quả).`,'quả')}
  const mix=R(0,1);const r=R(3,6),x=mix?R(2,4):0;const ask=pick(['đỏ','xanh']);const ans=!mix?(ask==='đỏ'?'Chắc chắn':'Không thể'):'Có thể';
  return mc(`Trong hộp có ${r} viên bi đỏ${mix?` và ${x} viên bi xanh`:''}. Lấy ra 1 viên bi, ... lấy được bi <b>${ask}</b>.`,`<div style="font-size:30px">${'🔴'.repeat(r)}${'🔵'.repeat(x)}</div>`,ans,['Chắc chắn','Có thể','Không thể'],mix?'Trong hộp có cả bi đỏ và bi xanh nên có thể lấy được bi màu nào cũng được.':(ask==='đỏ'?'Hộp chỉ có bi đỏ nên chắc chắn lấy được bi đỏ.':'Hộp không có bi xanh nên không thể lấy được bi xanh.'))}
}};

/* ============ LỚP 3 (SGK Kết nối tri thức) ============ */
GRADES[3]={name:'Lớp 3',ready:true,topics:{
 bangnhan:{n:'Bảng nhân 3, 4, 5, 6, 7, 8, 9',hk:1},
 bangchia:{n:'Bảng chia 3, 4, 5, 6, 7, 8, 9',hk:1},
 gaplen:{n:'Gấp lên, giảm đi một số lần; một phần mấy',hk:1},
 nhan1:{n:'Nhân số có hai, ba chữ số với số có một chữ số',hk:1},
 chia1:{n:'Chia cho số có một chữ số; phép chia có dư',hk:1},
 bieuthuc:{n:'Biểu thức số, tính giá trị biểu thức',hk:1},
 hinh3:{n:'Góc vuông, trung điểm, hình tròn',hk:1},
 donvi3:{n:'Mi-li-mét, gam, mi-li-lít, nhiệt độ',hk:1},
 so100k:{n:'Các số đến 10 000 và 100 000',hk:2},
 lamtron:{n:'Làm tròn số; chữ số La Mã',hk:2},
 chuvi:{n:'Chu vi, diện tích hình chữ nhật, hình vuông',hk:2},
 pt100k:{n:'Cộng, trừ, nhân, chia trong phạm vi 100 000',hk:2},
 thoigian:{n:'Xem đồng hồ, tháng – năm',hk:2},
 tien:{n:'Tiền Việt Nam',hk:2},
 solieu:{n:'Bảng số liệu, khả năng xảy ra',hk:2}
},gen:{
 bangnhan(){const a=R(3,9),b=R(2,10);if(R(0,2)===0)return num(`<b>${a} × ☐ = ${a*b}</b>`,'',b,`Vì ${a} × ${b} = ${a*b}.`);return num(`<b>${a} × ${b} = ?</b>`,'',a*b,`Bảng nhân ${a}: ${a} × ${b} = ${a*b}.`)},
 bangchia(){const a=R(3,9),b=R(2,10),p=a*b;if(R(0,2)===0){const n=R(3,9);return num(`Có ${n*a} quyển vở chia đều cho ${n} bạn. Mỗi bạn được mấy quyển?`,'📚',a,`${n*a} : ${n} = ${a} (quyển).`,'quyển')}return num(`<b>${p} : ${a} = ?</b>`,'',b,`Vì ${a} × ${b} = ${p} nên ${p} : ${a} = ${b}.`)},
 gaplen(){const v=R(0,4);
  if(v===0){const a=R(3,15),k=R(2,6);return num(`Gấp <b>${a}</b> lên <b>${k}</b> lần được:`,'',a*k,`Gấp lên ${k} lần thì nhân với ${k}: ${a} × ${k} = ${a*k}.`)}
  if(v===1){const k=R(2,6),a=k*R(3,15);return num(`Giảm <b>${a}</b> đi <b>${k}</b> lần được:`,'',a/k,`Giảm đi ${k} lần thì chia cho ${k}: ${a} : ${k} = ${a/k}.`)}
  if(v===2){const k=R(2,9),n=k*R(2,9);return num(`${fr(1,k)} của <b>${n}</b> là bao nhiêu?`,'',n/k,`Lấy ${n} chia cho ${k}: ${n} : ${k} = ${n/k}.`)}
  if(v===3){const k=R(2,8);return mcF('Đã tô màu vào một phần mấy của hình?',fracPie(1,k),[1,k],[[1,k+1],[1,k-1>1?k-1:k+2],[k-1,k]],`Hình chia thành ${k} phần bằng nhau, tô 1 phần → ${'một phần '+DG[k]}.`)}
  const b=R(2,9),k=R(2,9);return num(`Số <b>${b*k}</b> gấp mấy lần số <b>${b}</b>?`,'',k,`${b*k} : ${b} = ${k} (lần).`,'lần')},
 nhan1(){const v=R(0,2);
  if(v===0){const a=R(12,49),b=R(2,9);return num('Đặt tính rồi tính:',colOp(a,b,'×'),a*b,`Nhân từ phải sang trái: ${a} × ${b} = ${a*b}.`)}
  if(v===1){const b=R(2,4),a=R(102,Math.floor(999/b));return num('Đặt tính rồi tính:',colOp(a,b,'×'),a*b,`Nhân lần lượt hàng đơn vị, chục, trăm (nhớ nếu có): ${a*b}.`)}
  const a=R(12,45),b=R(3,9);return num(`Mỗi thùng có ${a} hộp sữa. Hỏi ${b} thùng như thế có bao nhiêu hộp sữa?`,'📦',a*b,`${a} × ${b} = ${a*b} (hộp).`,'hộp')},
 chia1(){const v=R(0,3);
  if(v===0){const b=R(2,9),q=R(11,Math.floor(999/b));return num(`<b>${q*b} : ${b} = ?</b>`,'',q,`Chia lần lượt từ hàng cao đến hàng thấp: ${q*b} : ${b} = ${q}.`)}
  if(v===1){const b=R(3,9),q=R(3,15),r=R(1,b-1),a=q*b+r;const lab=(x,y)=>`${x} (dư ${y})`;return mc(`<b>${a} : ${b} = ?</b>`,'',lab(q,r),[lab(q,r===b-1?r-1:r+1),lab(q+1,r),lab(q-1,r+b)],`${b} × ${q} = ${q*b}, ${a} − ${q*b} = ${r} → ${a} : ${b} = ${q} (dư ${r}).`)}
  if(v===2){const b=R(3,9);return num(`Trong phép chia cho <b>${b}</b>, số dư lớn nhất có thể là:`,'',b-1,`Số dư luôn bé hơn số chia nên số dư lớn nhất là ${b-1}.`)}
  const b=R(3,6),a=b*R(3,9)+R(1,b-1);const q=Math.ceil(a/b);return num(`Lớp có ${a} học sinh, mỗi bàn ngồi ${b} bạn. Cần <b>ít nhất</b> bao nhiêu bàn?`,'🪑',q,`${a} : ${b} = ${Math.floor(a/b)} (dư ${a%b}). Còn ${a%b} bạn cần thêm 1 bàn: ${Math.floor(a/b)} + 1 = ${q} (bàn).`,'bàn')},
 bieuthuc(){const v=R(0,3);
  if(v===0){const a=R(10,90),b=R(2,9),c=R(2,9);return num(`Tính: <b>${a} + ${b} × ${c}</b>`,'',a+b*c,`Nhân trước, cộng sau: ${b} × ${c} = ${b*c}; ${a} + ${b*c} = ${a+b*c}.`)}
  if(v===1){const a=R(2,20),b=R(2,20),c=R(2,6);return num(`Tính: <b>(${a} + ${b}) × ${c}</b>`,'',(a+b)*c,`Trong ngoặc trước: ${a} + ${b} = ${a+b}; ${a+b} × ${c} = ${(a+b)*c}.`)}
  if(v===2){const c=R(2,9),q=R(2,9),a=R(q+10,99);return num(`Tính: <b>${a} − ${q*c} : ${c}</b>`,'',a-q,`Chia trước, trừ sau: ${q*c} : ${c} = ${q}; ${a} − ${q} = ${a-q}.`)}
  const a=R(2,9),b=R(2,9),c=pick([a,b]);return num(`Tính: <b>${a} × ${b} : ${c}</b>`,'',a*b/c,`Tính từ trái sang phải: ${a} × ${b} = ${a*b}; ${a*b} : ${c} = ${a*b/c}.`)},
 hinh3(){const v=R(0,3);
  if(v===0){const r=R(2,9);return num('Hình tròn tâm O có bán kính như hình. Đường kính dài bao nhiêu?',circleSVG(r+' cm',false),2*r,`Đường kính gấp 2 lần bán kính: ${r} × 2 = ${2*r} (cm).`,'cm')}
  if(v===1){const d=2*R(2,9);return num('Hình tròn tâm O có đường kính như hình. Bán kính dài bao nhiêu?',circleSVG(d+' cm',true),d/2,`Bán kính bằng một nửa đường kính: ${d} : 2 = ${d/2} (cm).`,'cm')}
  if(v===2){const x=R(3,20);return num(`M là trung điểm của đoạn thẳng AB. AB = ${2*x} cm. Độ dài đoạn AM là:`,`<svg viewBox="0 0 300 50" width="300"><line x1="20" y1="25" x2="280" y2="25" stroke="#333" stroke-width="4"/><circle cx="20" cy="25" r="5"/><circle cx="150" cy="25" r="5" fill="#c1121f"/><circle cx="280" cy="25" r="5"/><text x="12" y="48" font-weight="800">A</text><text x="143" y="48" font-weight="800" fill="#c1121f">M</text><text x="272" y="48" font-weight="800">B</text></svg>`,x,`Trung điểm chia đoạn thẳng thành 2 phần bằng nhau: ${2*x} : 2 = ${x} (cm).`,'cm')}
  const k=pick([['Hình vuông',4],['Hình chữ nhật',4],['Hình tam giác vuông',1]]);return num(`${k[0]} có mấy góc vuông?`,'📐',k[1],`${k[0]} có ${k[1]} góc vuông.`,'góc')},
 donvi3(){const v=R(0,3);
  if(v===0){const k=pick([['kg','g',1000],['l','ml',1000],['cm','mm',10]]);const a=R(1,9);return num(`<b>${a} ${k[0]} = ? ${k[1]}</b>`,'⚖️',a*k[2],`1 ${k[0]} = ${k[2]} ${k[1]} nên ${a} ${k[0]} = ${a*k[2]} ${k[1]}.`,k[1])}
  if(v===1){const a=R(1,9)*50,b=R(1,9)*50;const it=pick([['Gói kẹo','gói bánh','g'],['Chai nước cam','chai sữa','ml']]);return num(`${it[0]} có ${it[2]==='g'?'cân nặng':'dung tích'} ${a} ${it[2]}, ${it[1]} ${b} ${it[2]}. Cả hai là bao nhiêu ${it[2]==='g'?'gam':'mi-li-lít'}?`,'📝',a+b,`${a} + ${b} = ${a+b} (${it[2]}).`,it[2])}
  if(v===2){const k=pick([['Nhiệt độ cơ thể người khỏe mạnh khoảng','37 °C',['17 °C','73 °C','100 °C']],['Nước sôi ở nhiệt độ','100 °C',['37 °C','0 °C','50 °C']],['Nước đá bắt đầu tan ở nhiệt độ','0 °C',['10 °C','37 °C','100 °C']]]);return mc(k[0]+':','🌡️',k[1],k[2],`${k[0]} ${k[1]}.`)}
  const a=R(2,9)*100,b=R(1,a/100-1)*100;return num(`Bình có ${a} ml nước, rót ra ${b} ml. Trong bình còn bao nhiêu mi-li-lít nước?`,'🫗',a-b,`${a} − ${b} = ${a-b} (ml).`,'ml')},
 so100k(){const v=R(0,4);const n=R(10001,99999);
  if(v===0)return mc(`Số “<i>${cap(readVN(n))}</i>” viết là:`,'',fmt(n),swapVariants(n).map(fmt),`Viết lần lượt từ hàng chục nghìn đến hàng đơn vị: ${fmt(n)}.`);
  if(v===1){const ds=String(n).split('').map(Number);return num(`Số gồm <b>${ds[0]} chục nghìn, ${ds[1]} nghìn, ${ds[2]} trăm, ${ds[3]} chục, ${ds[4]} đơn vị</b> là:`,'',n,`Viết lần lượt các chữ số: ${fmt(n)}.`)}
  if(v===2){let b=R(0,1)?n+pick([1000,-1000,10,-100,9000]):R(10000,99999);if(R(0,5)===0)b=n;b=Math.min(99999,Math.max(10000,b));return mc(`Chọn dấu: <b>${fmt(n)} ☐ ${fmt(b)}</b>`,'',sign(n,b),SIGNS,'So sánh lần lượt từ hàng chục nghìn.')}
  if(v===3){const af=R(0,1);return mc(`Số liền ${af?'sau':'trước'} của <b>${fmt(n)}</b> là:`,'',fmt(af?n+1:n-1),[fmt(af?n-1:n+1),fmt(af?n+10:n-10),fmt(af?n+1000:n-1000)],`Liền ${af?'sau thêm':'trước bớt'} 1 đơn vị.`)}
  let p,d;do{p=R(0,4);d=Math.floor(n/10**p)%10}while(d===0||String(n).split('').filter(x=>+x===d).length>1&&R(0,2));return mc(`Trong số <b>${fmt(n)}</b>, chữ số <b>${d}</b> ở hàng nào?`,'','Hàng '+H[p],H.slice(0,5).filter((_,i)=>i!==p).map(x=>'Hàng '+x),`Từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn.`)},
 lamtron(){const v=R(0,2);
  if(v<2){const p=pick([1,2,3]);const n=p===1?R(11,999):p===2?R(101,9999):R(1001,99999);const m=10**p;const ans=Math.round(n/m)*m;const nm=['','chục','trăm','nghìn'][p];return mc(`Làm tròn số <b>${fmt(n)}</b> đến hàng <b>${nm}</b>:`,'',fmt(ans),[fmt(Math.floor(n/m)*m===ans?ans+m:Math.floor(n/m)*m),fmt(n),fmt(Math.round(n/(m*10))*m*10),fmt(ans+m),fmt(Math.max(0,ans-m)),fmt(ans+2*m)],`Xét chữ số hàng ${['','đơn vị','chục','trăm'][p]}: bé hơn 5 thì làm tròn xuống, từ 5 trở lên thì làm tròn lên → ${fmt(ans)}.`)}
  const n=R(1,20);if(R(0,1))return mc(`Số La Mã <b>${roman(n)}</b> đọc là:`,'🏛️',String(n),[String(n+1),String(Math.max(1,n-1)),String(n+5>20?n-5:n+5),String(n+10>20?n-10>0?n-10:n+2:n+10)],`${roman(n)} = ${n}.`);
  return mc(`Số <b>${n}</b> viết bằng chữ số La Mã là:`,'🏛️',roman(n),[roman(n+1),roman(n>1?n-1:n+2),roman(n<=10?n+10:n-10),roman(n+5<=20?n+5:n-5)],`${n} = ${roman(n)}.`)},
 chuvi(){const v=R(0,4);
  if(v===0){const a=R(5,20),b=R(2,a-1);return num('Tính chu vi hình chữ nhật:',rectSVG(a,b,'cm'),(a+b)*2,`Chu vi HCN = (dài + rộng) × 2 = (${a} + ${b}) × 2 = ${(a+b)*2} (cm).`,'cm')}
  if(v===1){const a=R(3,15);return num(`Tính chu vi hình vuông có cạnh <b>${a} cm</b>:`,rectSVG(a,a,'cm',true),a*4,`Chu vi HV = cạnh × 4 = ${a} × 4 = ${a*4} (cm).`,'cm')}
  if(v===2){const a=R(4,12),b=R(2,a-1);return num('Tính diện tích hình chữ nhật:',rectSVG(a,b,'cm'),a*b,`Diện tích HCN = dài × rộng = ${a} × ${b} = ${a*b} (cm²).`,'cm²')}
  if(v===3){const a=R(2,9);return num(`Tính diện tích hình vuông có cạnh <b>${a} cm</b>:`,rectSVG(a,a,'cm',true),a*a,`Diện tích HV = cạnh × cạnh = ${a} × ${a} = ${a*a} (cm²).`,'cm²')}
  const a=R(3,15);return num(`Hình vuông có chu vi <b>${a*4} cm</b>. Cạnh hình vuông dài:`,'⬜',a,`Cạnh = chu vi : 4 = ${a*4} : 4 = ${a} (cm).`,'cm')},
 pt100k(){const v=R(0,4);
  if(v===0){const a=R(10000,60000),b=R(1000,39999);return num('Đặt tính rồi tính:',colOp(a,b,'+'),a+b,`Cộng từ phải sang trái, nhớ nếu có: ${fmt(a+b)}.`)}
  if(v===1){const a=R(30000,99999),b=R(1000,a-1000);return num('Đặt tính rồi tính:',colOp(a,b,'−'),a-b,`Trừ từ phải sang trái, nhớ nếu có: ${fmt(a-b)}.`)}
  if(v===2){const b=R(2,8),a=R(1001,Math.floor(99999/b));return num('Đặt tính rồi tính:',colOp(a,b,'×'),a*b,`${fmt(a)} × ${b} = ${fmt(a*b)}.`)}
  if(v===3){const b=R(2,9),q=R(1001,Math.floor(99999/b));return num(`<b>${fmt(q*b)} : ${b} = ?</b>`,'',q,`Chia lần lượt từ trái sang phải: ${fmt(q)}.`)}
  const a=R(2,9),k=R(2,5);return num(`Tính nhẩm: <b>${fmt(a*1000)} × ${k}</b>`,'',a*1000*k,`${a} nghìn × ${k} = ${a*k} nghìn = ${fmt(a*k*1000)}.`)},
 thoigian(){const v=R(0,3);
  if(v===0){const h=R(1,12),m=R(1,11)*5;const ds=[hm(h,(m+15)%60||5),hm(h===12?1:h+1,m),hm(m/5,h*5%60||5)];return mc('Đồng hồ chỉ mấy giờ?',clockSVG2(h,m),hm(h,m),ds,`Kim ngắn qua số ${h}, kim dài chỉ số ${m/5} (mỗi số 5 phút) → ${hm(h,m)}.`)}
  if(v===1){const mo=pick([1,3,4,5,6,7,8,9,10,11,12]);const d=[4,6,9,11].includes(mo)?30:31;return num(`Tháng <b>${mo}</b> có bao nhiêu ngày?`,'📅',d,`Tháng ${mo} có ${d} ngày.`,'ngày')}
  if(v===2){const h=R(6,10),m=pick([0,15,30]),k=pick([15,20,30,45]);const t=h*60+m+k;return mc(`Bạn An bắt đầu làm bài lúc <b>${hm(h,m)}</b>, làm trong <b>${k} phút</b>. An làm xong lúc mấy giờ?`,'⏰',hm(Math.floor(t/60),t%60),[hm(Math.floor(t/60)+1,t%60),hm(h,(m+k+15)%60),hm(Math.floor(t/60),(t%60+10)%60),hm(h,m)],`${hm(h,m)} thêm ${k} phút là ${hm(Math.floor(t/60),t%60)}.`)}
  const k=pick([['Một năm có bao nhiêu tháng?',12,'tháng'],['Tháng 2 năm thường có bao nhiêu ngày?',28,'ngày'],['Một năm thường có bao nhiêu ngày?',365,'ngày']]);return num(k[0],'🗓️',k[1],`${k[0].replace('?','')}: ${k[1]} ${k[2]}.`,k[2])},
 tien(){const v=R(0,2);
  if(v===0){const ts=shuffle([1000,2000,5000,10000,20000,50000]).slice(0,R(2,3));const s=ts.reduce((a,b)=>a+b,0);return num(`Mẹ có các tờ tiền: ${ts.map(t=>'<b>'+fmt(t)+' đồng</b>').join(', ')}. Mẹ có tất cả bao nhiêu tiền?`,'💵',s,`${ts.map(fmt).join(' + ')} = ${fmt(s)} (đồng).`,'đồng')}
  if(v===1){const p=R(2,9)*1000+pick([0,500]),g=p<=5000?pick([10000,20000]):pick([10000,20000,50000]);return num(`Mua một cái bút giá <b>${fmt(p)} đồng</b>, đưa cô bán hàng <b>${fmt(g)} đồng</b>. Cô trả lại bao nhiêu tiền?`,'🛒',g-p,`${fmt(g)} − ${fmt(p)} = ${fmt(g-p)} (đồng).`,'đồng')}
  const p=R(3,9)*1000,n=R(2,5);return num(`Mỗi quyển vở giá <b>${fmt(p)} đồng</b>. Mua ${n} quyển hết bao nhiêu tiền?`,'📒',p*n,`${fmt(p)} × ${n} = ${fmt(p*n)} (đồng).`,'đồng')},
 solieu(){const v=R(0,3);const cls=['3A','3B','3C','3D'];const vals=cls.map(()=>R(5,20));while(new Set(vals).size<4)vals[R(0,3)]=R(5,20);const tb=dataTable(['Lớp',...cls],[['Số cây trồng',...vals]]);
  if(v===0){const i=R(0,3);return num(`Theo bảng, lớp <b>${cls[i]}</b> trồng được bao nhiêu cây?`,tb,vals[i],`Đọc ở cột ${cls[i]}: ${vals[i]} cây.`,'cây')}
  if(v===1){const mx=Math.max(...vals);return mc('Lớp nào trồng được <b>nhiều cây nhất</b>?',tb,cls[vals.indexOf(mx)],cls.filter((_,i)=>vals[i]!==mx),`Số lớn nhất trong bảng là ${mx}.`)}
  if(v===2){const s=vals.reduce((a,b)=>a+b,0);return num('Cả bốn lớp trồng được bao nhiêu cây?',tb,s,`${vals.join(' + ')} = ${s} (cây).`,'cây')}
  const k=pick([['Tung một đồng xu, đồng xu ... xuất hiện mặt sấp.','Có thể'],['Gieo một xúc xắc 6 mặt, ... xuất hiện mặt 7 chấm.','Không thể'],['Ngày mai, Mặt Trời ... mọc ở phía đông.','Chắc chắn'],['Rút 1 thẻ từ hộp có 3 thẻ đều ghi số 5, ... rút được thẻ số 5.','Chắc chắn']]);return mc('Chọn từ thích hợp: <b>'+k[0]+'</b>','🎲',k[1],['Chắc chắn','Có thể','Không thể'],`Đáp án: ${k[1].toLowerCase()}.`)}
}};

/* ============ LỚP 5 (SGK Kết nối tri thức) ============ */
GRADES[5]={name:'Lớp 5',ready:true,topics:{
 honso:{n:'Ôn phân số, hỗn số, phân số thập phân',hk:1},
 stp:{n:'Số thập phân: đọc, viết, hàng',hk:1},
 stpss:{n:'So sánh, làm tròn số thập phân',hk:1},
 stpct:{n:'Cộng, trừ số thập phân',hk:1},
 stpnhan:{n:'Nhân số thập phân',hk:1},
 stpchia:{n:'Chia số thập phân',hk:1},
 donvi5:{n:'Đơn vị đo viết dưới dạng số thập phân; ha, km²',hk:1},
 tamgiac:{n:'Diện tích hình tam giác, hình thang',hk:1},
 phantram:{n:'Tỉ số phần trăm, biểu đồ hình quạt',hk:2},
 tron:{n:'Hình tròn: chu vi, diện tích',hk:2},
 thetich:{n:'Hình hộp chữ nhật, hình lập phương: diện tích, thể tích',hk:2},
 thoigian5:{n:'Số đo thời gian, cộng trừ số đo thời gian',hk:2},
 vantoc:{n:'Vận tốc, quãng đường, thời gian',hk:2},
 tile:{n:'Tỉ lệ bản đồ',hk:2}
},gen:{
 honso(){const v=R(0,3);
  if(v===0){const c=R(2,9),b=R(1,c-1),a=R(1,5);return mcF(`Viết hỗn số ${mixN(a,b,c)} thành phân số:`,'',[a*c+b,c],[[a+b,c],[a*b+c,c],[a*c+b,c+1]],`Lấy phần nguyên nhân mẫu rồi cộng tử: ${a} × ${c} + ${b} = ${a*c+b}, giữ nguyên mẫu ${c}.`)}
  if(v===1){const c=R(2,9),b=R(1,c-1),a=R(1,5),n=a*c+b;return mc(`Viết phân số ${fr(n,c)} thành hỗn số:`,'',mixN(a,b,c),[mixN(a+1,b,c),mixN(a,c-b,c),mixN(b,a,c),mixN(a,b,c+1),mixN(a+2,b,c)],`${n} : ${c} = ${a} (dư ${b}) → ${a} và ${fr(b,c)}.`)}
  if(v===2){const m=pick([10,100,1000]),n=R(1,m===10?9:99);return mc('Phân số nào là <b>phân số thập phân</b>?','',fr(n,m),[fr(n,m+R(1,9)),fr(R(1,9),pick([3,7,15,25])),fr(R(1,9),pick([12,30,60]))],'Phân số thập phân có mẫu số là 10, 100, 1000, ...')}
  const m=pick([10,100,1000]),n=R(1,m-1);return mcN(`Viết ${fr(n,m)} dưới dạng số thập phân:`,'',n/m,[n/(m*10),n/(m/10),n],`Mẫu số có ${String(m).length-1} chữ số 0 thì phần thập phân có ${String(m).length-1} chữ số: ${fd(n/m)}.`)},
 stp(){const v=R(0,3);
  if(v===0){const a=R(0,30),b=R(0,9),c=R(1,9);const x=a+b/10+c/100;return mcN(`Số thập phân gồm <b>${a} đơn vị, ${b} phần mười, ${c} phần trăm</b> viết là:`,'',x,[a+c/10+b/100,a+b/100+c/1000,a+b/10],`Phần nguyên ${a}, phần thập phân là ${b}${c} → ${fd(x)}.`)}
  if(v===1){const ds=[R(1,9),R(1,9),R(1,9),R(1,9),R(1,9)];while(new Set(ds).size<5)ds[R(0,4)]=R(1,9);const x=ds[0]*10+ds[1]+ds[2]/10+ds[3]/100+ds[4]/1000;const nm=['hàng chục','hàng đơn vị','hàng phần mười','hàng phần trăm','hàng phần nghìn'];const p=R(0,4);return mc(`Trong số <b>${fd(x)}</b>, chữ số <b>${ds[p]}</b> thuộc hàng nào?`,'',cap(nm[p]),nm.filter((_,i)=>i!==p).map(cap),`Sau dấu phẩy lần lượt là hàng phần mười, phần trăm, phần nghìn.`)}
  if(v===2){const i=R(1,99),d=pick([R(1,9)*10+R(1,9),R(1,9),R(1,9)]);const pl=d<10?pick([1,2]):2;const x=i+d/10**pl;const ok=cap(readDec(x,pl));return mc(`Số <b>${fd(x)}</b> đọc là:`,'',ok,[cap(readDec(i+d/10**(pl===1?2:1),pl===1?2:1)),cap(readVN(i)+' phẩy '+readVN(d+1)),cap(readVN(i*10+(d>9?Math.floor(d/10):d))+' phẩy '+readVN(d%10||1))],`Đọc phần nguyên, đọc “phẩy”, rồi đọc phần thập phân: ${ok}.`)}
  const n=R(101,9999);return mcN(`Viết ${fr(n,100)} dưới dạng số thập phân:`,'',n/100,[n/10,n/1000],`Chia cho 100 thì dời dấu phẩy sang trái 2 chữ số: ${fd(n/100)}.`)},
 stpss(){const v=R(0,3);
  if(v===0){const a=R(10,999)/100;let b=pick([a+0.1,a-0.01,Math.round(a*10)/10,a+0.09,a]);b=Math.round(b*100)/100;return mc(`Chọn dấu: <b>${fd(a)} ☐ ${fd(b)}</b>`,'',sign(a,b),SIGNS,'So sánh phần nguyên trước, rồi lần lượt hàng phần mười, phần trăm.')}
  if(v===1){const base=R(1,9);const a=shuffle([base+R(1,9)/10,base+R(10,99)/100,base+R(1,9)/100,base+R(100,999)/1000]);const mx=R(0,1),ans=mx?Math.max(...a):Math.min(...a);return mc(`Số <b>${mx?'lớn nhất':'bé nhất'}</b> là:`,'',fd(ans),a.filter(x=>x!==ans).map(fd),'Cùng phần nguyên thì so sánh hàng phần mười, rồi phần trăm...')}
  if(v===2){const p=R(0,1),x=R(1000,99999)/1000,m=10**p,ans=Math.round(x*m)/m;return mcN(`Làm tròn số <b>${fd(x)}</b> đến <b>${p?'hàng phần mười':'số tự nhiên gần nhất'}</b>:`,'',ans,[Math.floor(x*m)/m===ans?ans+1/m:Math.floor(x*m)/m,Math.round(x*100)/100],`Xét chữ số ngay sau hàng cần làm tròn: từ 5 trở lên thì làm tròn lên → ${fd(ans)}.`)}
  const i=R(1,9),d=R(1,9);return mc(`Số thập phân nào <b>bằng</b> ${i},${d}?`,'',`${i},${d}0`,[`${i},0${d}`,`${i}${d},0`,`${i},00${d}`],`Viết thêm chữ số 0 vào tận cùng bên phải phần thập phân thì giá trị không đổi: ${i},${d} = ${i},${d}0.`)},
 stpct(){const v=R(0,2);const a=R(100,9999)/100,b=R(10,999)/100;
  if(v===0){const s=Math.round((a+b)*100)/100;return mcN(`<b>${fd(a)} + ${fd(b)} = ?</b>`,'',s,[s+0.1,s-1,s+1.1],`Đặt các dấu phẩy thẳng cột rồi cộng: ${fd(s)}.`)}
  if(v===1){const x=Math.max(a,b)+1,y=Math.min(a,b);const d=Math.round((x-y)*100)/100;return mcN(`<b>${fd(x)} − ${fd(y)} = ?</b>`,'',d,[d+0.1,d-1,d+1],`Đặt các dấu phẩy thẳng cột rồi trừ: ${fd(d)}.`)}
  const p=R(15,60)/10,q=R(5,Math.round(p*10)-1)/10;return mcN(`Một sợi dây dài ${fd(p)} m, cắt đi ${fd(q)} m. Sợi dây còn lại dài bao nhiêu mét?`,'🧵',Math.round((p-q)*10)/10,[],`${fd(p)} − ${fd(q)} = ${fd(Math.round((p-q)*10)/10)} (m).`,'m')},
 stpnhan(){const v=R(0,3);
  if(v===0){const x=R(101,9999)/100,m=pick([10,100,1000]);return mcN(`<b>${fd(x)} × ${fmt(m)} = ?</b>`,'',x*m,[x*m/10,x*m*10],`Nhân với ${fmt(m)} thì dời dấu phẩy sang phải ${String(m).length-1} chữ số: ${fd(x*m)}.`)}
  if(v===1){const x=R(11,999)/10,m=pick([0.1,0.01]);const ans=Math.round(x*m*1e4)/1e4;return mcN(`<b>${fd(x)} × ${fd(m)} = ?</b>`,'',ans,[ans*10,ans/10,x/m],`Nhân với ${fd(m)} thì dời dấu phẩy sang trái ${m===0.1?1:2} chữ số: ${fd(ans)}.`)}
  if(v===2){const x=R(11,99)/10,k=R(2,9);const ans=Math.round(x*k*10)/10;return mcN(`<b>${fd(x)} × ${k} = ?</b>`,'',ans,[ans*10,ans/10,ans+1],`Nhân như số tự nhiên rồi đặt dấu phẩy (1 chữ số phần thập phân): ${fd(ans)}.`)}
  const x=R(11,49)/10,y=R(2,9)/10;const ans=Math.round(x*y*100)/100;return mcN(`<b>${fd(x)} × ${fd(y)} = ?</b>`,'',ans,[ans*10,Math.round(ans*1000)/10000,ans+0.1],`Nhân như số tự nhiên, rồi đếm tổng số chữ số phần thập phân (2 chữ số): ${fd(ans)}.`)},
 stpchia(){const v=R(0,3);
  if(v===0){const x=R(11,9999)/10,m=pick([10,100]);const ans=Math.round(x/m*1e4)/1e4;return mcN(`<b>${fd(x)} : ${m} = ?</b>`,'',ans,[ans*10,ans/10,x*m],`Chia cho ${m} thì dời dấu phẩy sang trái ${m===10?1:2} chữ số: ${fd(ans)}.`)}
  if(v===1){const q=R(11,99)/10,k=R(2,9);const p=Math.round(q*k*10)/10;return mcN(`<b>${fd(p)} : ${k} = ?</b>`,'',q,[q*10,q+1,Math.round((q+0.1)*10)/10],`Chia như số tự nhiên, đến phần thập phân thì đặt dấu phẩy ở thương: ${fd(q)}.`)}
  if(v===2){const k=pick([2,4,5]),a=k*R(1,20)+pick(k===2?[1]:k===4?[1,2,3]:[1,2,3,4]);return mcN(`<b>${a} : ${k} = ?</b>`,'',a/k,[Math.floor(a/k),a/k+1,Math.round(a/k*10)/100],`Chia còn dư thì viết dấu phẩy ở thương, thêm 0 vào số dư rồi chia tiếp: ${fd(a/k)}.`)}
  const d=R(2,9)/10,q=R(2,12);const p=Math.round(d*q*10)/10;return mcN(`<b>${fd(p)} : ${fd(d)} = ?</b>`,'',q,[q/10,q*10,q+1],`Nhân cả số bị chia và số chia với 10: ${fd(p*10)} : ${fd(d*10)} = ${q}.`)},
 donvi5(){const v=R(0,3);
  if(v===0){const k=pick([['m','cm',100],['kg','g',1000],['tấn','kg',1000],['km','m',1000]]);const a=R(1,9),b=k[2]===100?R(1,99):pick([R(1,9)*100,R(1,99)*10,R(1,99)]);const ans=a+b/k[2];return mcN(`<b>${a} ${k[0]} ${b} ${k[1]} = ? ${k[0]}</b>`,'📏',ans,[a+b/(k[2]/10),a+b/(k[2]*10),a*10+b/k[2]],`1 ${k[1]} = ${fd(1/k[2])} ${k[0]} nên ${b} ${k[1]} = ${fd(b/k[2])} ${k[0]} → ${fd(ans)} ${k[0]}.`,k[0])}
  if(v===1){const k=pick([['m','cm',100],['kg','g',1000],['km','m',1000]]);const x=R(11,99)/10;return mcN(`<b>${fd(x)} ${k[0]} = ? ${k[1]}</b>`,'📏',Math.round(x*k[2]),[Math.round(x*k[2]/10),Math.round(x*k[2]*10)],`1 ${k[0]} = ${k[2]} ${k[1]}: ${fd(x)} × ${k[2]} = ${Math.round(x*k[2])} (${k[1]}).`,k[1])}
  if(v===2){const k=pick([['ha','m²',10000],['km²','ha',100]]);const a=R(2,9);return mcN(`<b>${a} ${k[0]} = ? ${k[1]}</b>`,'🗺️',a*k[2],[a*k[2]/10,a*k[2]*10,a*k[2]/100],`1 ${k[0]} = ${fmt(k[2])} ${k[1]}.`,k[1])}
  const a=R(1,9),b=R(1,99);return mcN(`<b>${a} m² ${b} dm² = ? m²</b>`,'',a+b/100,[a+b/10,a+b/1000],`1 m² = 100 dm² nên ${b} dm² = ${fd(b/100)} m².`,'m²')},
 tamgiac(){const v=R(0,2);
  if(v===0){const a=R(4,20),h=2*R(2,8);return mcN('Tính diện tích hình tam giác:',triSVG(a,h,'cm'),a*h/2,[a*h,a+h,(a+h)*2],`S = đáy × chiều cao : 2 = ${a} × ${h} : 2 = ${a*h/2} (cm²).`,'cm²')}
  if(v===1){const a=R(8,20),b=R(3,a-2),h=2*R(2,6);return mcN('Tính diện tích hình thang:',trapSVG(a,b,h,'cm'),(a+b)*h/2,[(a+b)*h,a*b*h/2,(a+b)*2],`S = (đáy lớn + đáy bé) × chiều cao : 2 = (${a} + ${b}) × ${h} : 2 = ${(a+b)*h/2} (cm²).`,'cm²')}
  const a=R(3,12),h=R(3,12);return mcN(`Tam giác vuông có hai cạnh góc vuông dài <b>${a} cm</b> và <b>${h} cm</b>. Diện tích là:`,'📐',a*h/2,[a*h,a+h],`S = ${a} × ${h} : 2 = ${fd(a*h/2)} (cm²).`,'cm²')},
 phantram(){const v=R(0,4);
  if(v===0){const p=pick([10,20,25,50,75,15,40]);const y=pick([20,40,60,80,100,120,200,300,400]);const ans=y*p/100;return mcN(`Tìm <b>${p}%</b> của <b>${y}</b>:`,'',ans,[y*100/p,ans*10,p],`${y} × ${p} : 100 = ${fd(ans)}.`)}
  if(v===1){const b=pick([20,25,40,50,80]),a=b*pick([1,2,3,4])/pick([4,5]);const ok=Math.round(a);const pct=ok/b*100;return mcN(`<b>${ok}</b> là bao nhiêu phần trăm của <b>${b}</b>?`,'',Math.round(pct*100)/100,[Math.round(b/ok*100),ok],`${ok} : ${b} = ${fd(ok/b)} = ${fd(pct)}%.`,'%')}
  if(v===2){const n=pick([20,25,30,40,50]),p=pick([20,40,60,80]);return mcN(`Lớp 5A có ${n} học sinh, trong đó <b>${p}%</b> là học sinh nữ. Lớp có bao nhiêu học sinh nữ?`,'👧',n*p/100,[n-n*p/100,p,n*p/10],`${n} × ${p} : 100 = ${fd(n*p/100)} (học sinh).`,'học sinh')}
  if(v===3){const x=R(1,99)/100;return mcN(`Viết <b>${fd(x)}</b> dưới dạng tỉ số phần trăm:`,'',Math.round(x*100),[Math.round(x*1000),Math.round(x*100)/10],`${fd(x)} = ${fr(Math.round(x*100),100)} = ${Math.round(x*100)}%.`,'%')}
  const tot=pick([40,80,120,200]);const ps=pick([[50,25,25],[40,35,25],[60,30,10],[45,30,25]]);const nm=['Bóng đá','Cầu lông','Bơi lội'];const i=R(0,2);
  const pie=(()=>{let a0=-Math.PI/2,s='<svg viewBox="0 0 300 160" width="300">';const C=['#4cc9f0','#f72585','#ffb703'];ps.forEach((p,k)=>{const a1=a0+p/100*2*Math.PI;const x0=80+70*Math.cos(a0),y0=80+70*Math.sin(a0),x1=80+70*Math.cos(a1),y1=80+70*Math.sin(a1);s+=`<path d="M80,80 L${x0.toFixed(1)},${y0.toFixed(1)} A70,70 0 ${p>50?1:0} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${C[k]}" stroke="#fff" stroke-width="2"/><rect x="170" y="${30+k*36}" width="18" height="18" fill="${C[k]}"/><text x="194" y="${44+k*36}" font-size="15" font-weight="700">${nm[k]} ${p}%</text>`;a0=a1});return s+'</svg>'})();
  return mcN(`Biểu đồ cho biết môn thể thao yêu thích của ${tot} học sinh. Có bao nhiêu bạn thích <b>${nm[i].toLowerCase()}</b>?`,pie,tot*ps[i]/100,[ps[i],tot*ps[(i+1)%3]/100],`${tot} × ${ps[i]} : 100 = ${tot*ps[i]/100} (bạn).`,'bạn')},
 tron(){const v=R(0,2);const r=R(1,10);
  if(v===0){const d=2*r;return mcN(`Tính chu vi hình tròn có đường kính <b>${d} cm</b> (π = 3,14):`,circleSVG(d+' cm',true),d*3.14,[d*d*3.14,r*3.14,d*3.14*2],`C = d × 3,14 = ${d} × 3,14 = ${fd(d*3.14)} (cm).`,'cm')}
  if(v===1)return mcN(`Tính chu vi hình tròn có bán kính <b>${r} cm</b>:`,circleSVG(r+' cm',false),r*2*3.14,[r*3.14,r*r*3.14,r*4*3.14],`C = r × 2 × 3,14 = ${r} × 2 × 3,14 = ${fd(r*2*3.14)} (cm).`,'cm');
  return mcN(`Tính diện tích hình tròn có bán kính <b>${r} cm</b>:`,circleSVG(r+' cm',false),r*r*3.14,[r*2*3.14,r*3.14,2*r*2*r*3.14],`S = r × r × 3,14 = ${r} × ${r} × 3,14 = ${fd(r*r*3.14)} (cm²).`,'cm²')},
 thetich(){const v=R(0,4);
  if(v===0){const a=R(3,12),b=R(2,a),c=R(2,10);return mcN('Tính thể tích hình hộp chữ nhật:',boxSVG(a,b,c,'cm'),a*b*c,[(a+b)*2*c,a*b+c,a*b*c*2],`V = dài × rộng × cao = ${a} × ${b} × ${c} = ${a*b*c} (cm³).`,'cm³')}
  if(v===1){const a=R(2,10);return mcN(`Tính thể tích hình lập phương có cạnh <b>${a} dm</b>:`,'🧊',a*a*a,[a*a*6,a*a*4,a*3],`V = cạnh × cạnh × cạnh = ${a} × ${a} × ${a} = ${a*a*a} (dm³).`,'dm³')}
  if(v===2){const a=R(3,12),b=R(2,a),c=R(2,10);return mcN('Tính diện tích xung quanh hình hộp chữ nhật:',boxSVG(a,b,c,'cm'),(a+b)*2*c,[a*b*c,(a+b)*c,(a+b)*2*c+2*a*b],`Sxq = (dài + rộng) × 2 × cao = (${a} + ${b}) × 2 × ${c} = ${(a+b)*2*c} (cm²).`,'cm²')}
  if(v===3){const a=R(2,10),tp=R(0,1);return mcN(`Tính diện tích <b>${tp?'toàn phần':'xung quanh'}</b> hình lập phương có cạnh <b>${a} cm</b>:`,'🎲',a*a*(tp?6:4),[a*a*(tp?4:6),a*a*a,a*4],`${tp?'Stp = cạnh × cạnh × 6':'Sxq = cạnh × cạnh × 4'} = ${a} × ${a} × ${tp?6:4} = ${a*a*(tp?6:4)} (cm²).`,'cm²')}
  const k=pick([['dm³','cm³',1000],['m³','dm³',1000]]),a=R(2,9);return mcN(`<b>${a} ${k[0]} = ? ${k[1]}</b>`,'',a*k[2],[a*100,a*10,a*10000],`1 ${k[0]} = 1000 ${k[1]}.`,k[1])},
 thoigian5(){const v=R(0,3);
  if(v===0){const k=pick([[1.5,'giờ','phút',60],[2.5,'giờ','phút',60],[0.25,'giờ','phút',60],[1.25,'giờ','phút',60],[0.5,'phút','giây',60],[2.5,'ngày','giờ',24]]);return mcN(`<b>${fd(k[0])} ${k[1]} = ? ${k[2]}</b>`,'⏱️',k[0]*k[3],[k[0]*100,k[0]*k[3]+10,k[0]*10],`1 ${k[1]} = ${k[3]} ${k[2]}: ${fd(k[0])} × ${k[3]} = ${k[0]*k[3]} (${k[2]}).`,k[2])}
  if(v===1){const h1=R(1,5),m1=R(1,11)*5,h2=R(1,4),m2=R(1,11)*5;const t=(h1+h2)*60+m1+m2;return mc(`<b>${hm(h1,m1)} + ${hm(h2,m2)} = ?</b>`,'⏱️',hm(Math.floor(t/60),t%60),[hm(h1+h2,m1+m2>=60?m1+m2:m1+m2+60),hm(Math.floor(t/60)+1,t%60),hm(h1+h2,(m1+m2)%60||5)],`Cộng giờ với giờ, phút với phút; đủ 60 phút đổi thành 1 giờ → ${hm(Math.floor(t/60),t%60)}.`)}
  if(v===2){const h1=R(3,8),m1=R(0,5)*5,h2=R(1,h1-1),m2=R(m1/5+1,11)*5;const t=h1*60+m1-(h2*60+m2);return mc(`<b>${hm(h1,m1)} − ${hm(h2,m2)} = ?</b>`,'⏱️',hm(Math.floor(t/60),t%60),[hm(h1-h2,m2-m1),hm(Math.floor(t/60)+1,t%60),hm(h1-h2,(t%60+10)%60||5)],`Số phút không trừ được thì đổi 1 giờ = 60 phút: kết quả ${hm(Math.floor(t/60),t%60)}.`)}
  const y=pick([1945,1975,2000,2026,1802,1010,1288]);const c=Math.ceil(y/100);return mc(`Năm <b>${y}</b> thuộc thế kỉ nào?`,'📜','Thế kỉ '+roman(c),['Thế kỉ '+roman(c-1),'Thế kỉ '+roman(c+1),'Thế kỉ '+roman(c+10>39?c-10:c+10)],`Từ năm ${(c-1)*100+1} đến năm ${c*100} là thế kỉ ${roman(c)}.`)},
 vantoc(){const v=R(0,3);const sp=pick([30,35,40,45,50,60,12,15]),t=R(2,5);const veh=sp<20?'Một người đi xe đạp':'Một ô tô';
  if(v===0)return mcN(`${veh} đi với vận tốc <b>${sp} km/giờ</b> trong <b>${t} giờ</b>. Quãng đường đi được là:`,'🚗',sp*t,[sp+t,sp*t+sp,sp*(t-1)],`s = v × t = ${sp} × ${t} = ${sp*t} (km).`,'km');
  if(v===1)return mcN(`${veh} đi quãng đường <b>${sp*t} km</b> hết <b>${t} giờ</b>. Vận tốc là:`,'🚗',sp,[sp*t*t,sp+t,sp-5],`v = s : t = ${sp*t} : ${t} = ${sp} (km/giờ).`,'km/giờ');
  if(v===2)return mcN(`${veh} đi quãng đường <b>${sp*t} km</b> với vận tốc <b>${sp} km/giờ</b>. Thời gian đi là:`,'🚗',t,[t+1,t*2,sp],`t = s : v = ${sp*t} : ${sp} = ${t} (giờ).`,'giờ');
  const h=R(6,9);return mc(`${veh} khởi hành lúc <b>${h} giờ</b>, đi quãng đường ${sp*t} km với vận tốc ${sp} km/giờ. Đến nơi lúc mấy giờ?`,'🕖',`${h+t} giờ`,[`${t} giờ`,`${h+t+1} giờ`,`${h+t-1} giờ`],`Thời gian đi: ${sp*t} : ${sp} = ${t} giờ; ${h} + ${t} = ${h+t} (giờ).`)},
 tile(){const k=pick([1000,10000,100000,500000,1000000]),d=R(2,9);
  if(k===1000)return mcN(`Bản đồ tỉ lệ <b>1 : 1000</b>. Độ dài ${d} cm trên bản đồ ứng với độ dài thật là bao nhiêu mét?`,'🗺️',d*10,[d*100,d,d*1000],`${d} × 1000 = ${fmt(d*1000)} cm = ${d*10} m.`,'m');
  if(k===10000)return mcN(`Bản đồ tỉ lệ <b>1 : 10 000</b>. Độ dài ${d} cm trên bản đồ ứng với độ dài thật là bao nhiêu mét?`,'🗺️',d*100,[d*10,d*1000,d],`${d} × 10 000 = ${fmt(d*10000)} cm = ${d*100} m.`,'m');
  const km=d*k/100000;return mcN(`Bản đồ tỉ lệ <b>1 : ${fmt(k).replace(/\./g,' ')}</b>. Quãng đường dài ${d} cm trên bản đồ thì dài thật bao nhiêu ki-lô-mét?`,'🗺️',km,[km*10,km/10,d],`${d} × ${fmt(k)} = ${fmt(d*k)} cm = ${fd(km)} km.`,'km')}
}};

function toQ(q){/* chuyển câu hỏi ngân hàng → dạng trắc nghiệm của ứng dụng */
 if(q.type==='mc')return{text:q.text,visual:q.visual||'',opts:q.opts.map((l,i)=>({l,v:String(i)})),ans:String(q.ai),explain:q.explain||''};
 const u=q.unit?' '+q.unit:'';const a=q.ans;const seen=new Set([a]);const out=[a];
 const ds=shuffle([a+1,a-1,a+10,a-10,a+2,a-2]).concat([a*10,a+100,a+5,a+3]);
 if(a>=1000)ds.unshift(...shuffle([a+1000,a-1000,a+100,a-100]),...swapVariants(a,2));
 for(const d of ds){if(out.length>=4)break;if(d<0||seen.has(d)||!Number.isInteger(d))continue;seen.add(d);out.push(d)}
 const opts=shuffle(out).map(x=>({l:fmt(x)+u,v:String(x)}));
 return{text:q.text,visual:q.visual||'',opts,ans:String(a),explain:q.explain||''}}
return{GRADES,toQ,fmt};
})();

/* ================== NHÂN VẬT (CHỦ ĐỀ) ================== */
const CITIES=['Hà Nội','Hạ Long','Hải Phòng','Điện Biên','Sa Pa','Vinh','Huế','Đà Nẵng','Hội An','Quy Nhơn','Nha Trang','Đà Lạt','TP. Hồ Chí Minh','Cần Thơ','Phú Quốc','Bangkok','Singapore','Kuala Lumpur','Jakarta','Manila','Hồng Kông','Bắc Kinh','Seoul','Tokyo','Sydney','Auckland','New Delhi','Dubai','Cairo','Nairobi','Cape Town','Istanbul','Athens','Rome','Paris','London','Berlin','Amsterdam','Madrid','Moscow','Reykjavik','New York','Washington','Toronto','Chicago','Los Angeles','Mexico City','Rio de Janeiro','Buenos Aires','Nam Cực'];
const TH={
 tm:{name:'Thỏ & Mèo',ava:'🐰',pick:'🐰🐱',defName:'Bé',unit:'Buổi',sec:['🌸','🌈'],resume:'🎀',next:'🌈',
  desc:'Học cùng Thỏ Bông và Mèo Mun, sưu tập nhãn dán dễ thương',
  stk:'🐰 🐱 🎀 💜 🌸 🦋 🍓 🧁 🌈 ⭐ 🍭 🎈 🐣 🦄 🍰 🌷 🐼 🐨 🍩 🎵 🪁 🌙 ☁️ 🍒 🐻 🐥 🍬 🌻 🧸 💎 🎠 🍉 🐳 🐹 🦊 🌟 🍦 🎁 🪄 🐾 🍀 🐬 🌺 🍪 🦢 🐿️ 🎂 🏰 💖 👑'.split(' '),
  ranks:['Bé Mèo tập sự 🐾','Bé Thỏ chăm chỉ 🐰','Bé Mèo thông minh 🐱','Thỏ Mèo siêu sao ⭐','Nàng tiên Toán học 🧚','Công chúa Thỏ Mèo 🎀','Nữ hoàng Toán học 👑'],
  praise:['🎉 Giỏi quá!','🌟 Đúng rồi!','💜 Tuyệt vời!','🐰 Xuất sắc!','🐱 Chính xác!'],conf:['⭐','💜','🎀','🌸','🐰','🐱','✨'],heart:'💜'},
 pc:{name:'Phi công',ava:'👨‍✈️',pick:'✈️👨‍✈️',defName:'Con',unit:'Chặng',sec:['🌏','🚀'],resume:'✈️',next:'🛫',
  desc:'Mỗi buổi học là một chặng bay vòng quanh thế giới',
  stk:'✈️ 🛩️ 🚁 🚀 🛰️ 🪂 🎈 🌍 🗺️ 🧭 🏝️ 🗼 🗽 🏯 🕌 🏰 🌋 🗻 🏜️ 🌉 🎡 🚂 🚢 ⛵ 🚤 🚗 🏎️ 🚓 🚒 🚜 🛸 🌙 ⭐ ☀️ 🌈 ⚡ 🌪️ ☁️ 🦅 🐬 🦁 🐘 🦒 🐼 🦘 🐧 🏆 🥇 🎖️ 👑'.split(' '),
  ranks:['Học viên bay 🎓','Phi công tập sự 🛩️','Cơ phó ✈️','Cơ trưởng 👨‍✈️','Phi công xuất sắc 🏅','Át chủ bài 🚀','Huyền thoại bầu trời 🌌'],
  praise:['🎉 Chính xác!','🚀 Siêu đỉnh!','✈️ Bay cao lắm!','🏆 Tuyệt vời!','⭐ Giỏi quá!'],conf:['⭐','✈️','🚀','🏆','☁️','✨','🎉'],heart:'🏅'}
};

/* ================== CÁC BUỔI HỌC THEO LỚP ================== */
GEN.B=(g,k)=>BANK.toQ(BANK.GRADES[g].gen[k]());
const GRADE_INFO={1:'Đếm, so sánh, cộng trừ trong phạm vi 100, hình, đồng hồ',2:'Cộng trừ có nhớ, nhân chia 2 và 5, số đến 1000, đo lường',3:'Bảng nhân chia, chia có dư, số đến 100 000, chu vi diện tích',4:'Số lớn, góc, đơn vị đo, tổng – hiệu, phân số',5:'Số thập phân, tỉ số phần trăm, hình học, vận tốc'};
function buildSessions(g){if(g===1)return SES.map((s,i)=>Object.assign({hk:i<25?1:2},s));
 const G=BANK.GRADES[g],out=[],all=[];
 [1,2].forEach(hk=>{const ks=Object.keys(G.topics).filter(k=>G.topics[k].hk===hk);const per=ks.length>=7?2:3;const tag=['','(luyện tập)','(nâng cao)'];
  ks.forEach((k,i)=>{for(let j=0;j<per;j++)out.push({hk,t:(G.topics[k].n+' '+tag[j]).trim(),g:[['B',g,k]]});
   if((i+1)%4===0&&i<ks.length-1){const part=ks.slice(i-3,i+1);out.push({hk,t:'⭐ Ôn tập: '+part.map(x=>G.topics[x].n.split(/[,;–(]/)[0].trim()).join(' · '),g:part.map(x=>['B',g,x])})}});
  const mix=ks.map(x=>['B',g,x]);all.push(...mix);
  out.push({hk,t:`Ôn tập cuối học kì ${hk}`,g:mix});
  out.push({hk,t:`🏆 Đề thi thử cuối học kì ${hk}`,g:mix})});
 out.push({hk:2,t:'👑 Đề thi thử cuối năm',g:all});return out}
const SESS={};for(const g of [1,2,3,4,5])SESS[g]=buildSessions(g);
function make(g,hk){
 const L=SESS[g].filter(s=>!hk||s.hk===hk);
 for(let k=0;k<12;k++){
  const s=pick(L);const [name,...args]=pick(s.g);
  try{const q=GEN[name](...args);
   if(q&&q.opts&&q.opts.length>=2&&q.opts.some(o=>o.v===q.ans))return {text:q.text,visual:q.visual||'',opts:q.opts,ans:q.ans,explain:q.explain||'',topic:name==='B'?args[1]:name};
  }catch(e){}
 }
 const a=R(1,9),b=R(1,9);return {text:`${a} + ${b} = ?`,visual:'',opts:nOpts(a+b,0,20),ans:String(a+b),explain:'',topic:'add'};
}
function batch(g,n,hk){const out=[],seen=new Set();let t=0;while(out.length<n&&t++<n*6){const q=make(g,hk);const k=q.text+q.visual;if(seen.has(k))continue;seen.add(k);out.push(q)}while(out.length<n)out.push(make(g,hk));return out}
root.QB={make,batch,info:GRADE_INFO};
})(typeof window!=='undefined'?window:globalThis);

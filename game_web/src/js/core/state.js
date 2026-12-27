/* ============ TRẠNG THÁI & LƯU TRỮ ============
   Lưu bằng localStorage: giữ lại khi tắt trình duyệt / tắt máy. Tự lưu mỗi 5 giây khi đang bay, khi tạm dừng, khi đóng tab.
   Bản app iOS (Capacitor) cũng dùng localStorage của WKWebView; có nút sao lưu ra file để dự phòng. */
/* Polyfill roundRect cho Safari/iOS cũ (iOS < 16) – thiếu hàm này game sẽ không chạy được */
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(typeof r==='number'?r:(r&&r[0])||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this}}
const IS_APP=!!(window.ReactNativeWebView||(window.Capacitor&&(window.Capacitor.isNativePlatform?window.Capacitor.isNativePlatform():true)));
const KEY='phicong_toanhoc_v1';
const APP_VERSION='1.0.2';
function def(){return{v:1,name:'Phi công nhí',grade:4,plane:'airliner',diff:'vua',chosen:false,lang:((navigator.languages&&navigator.languages[0])||navigator.language||'vi').toLowerCase().indexOf('vi')===0?'vi':'en',stars:500,fuel:0,level:1,cp:0,got:[],
 tp:{},st:{},correct:0,wrong:0,streak:0,best:0,trophies:[],visited:[],sound:true,wrongLog:[],pendingQ:null,hits:0,skins:['classic'],skin:'classic',badges:[],mission:null,flightHits:0}}
let STORE_OK=true;try{localStorage.setItem('__t','1');localStorage.removeItem('__t')}catch(e){STORE_OK=false}
/* Xin trình duyệt giữ dữ liệu lâu dài (không tự xóa khi máy thiếu dung lượng) */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
/* ============ NHIỀU NGƯỜI CHƠI ============
   Danh sách người chơi lưu ở PKEY; tiến độ của từng người lưu ở KEY + ':' + id.
   Lần đầu chạy bản mới: dữ liệu cũ (KEY) được chuyển thành người chơi đầu tiên, không mất gì. */
const PKEY='phicong_profiles_v1';
const AVATARS=['🧑‍✈️','👩‍✈️','👦','👧','🐯','🐼','🦊','🐰','🐻','🦄','🐬','🦁','🚀','⭐'];
const PDATA=id=>KEY+':'+id;
function loadIdx(){let ix=null;try{ix=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){}
 if(!ix||!Array.isArray(ix.list)||!ix.list.length){ix={active:'p1',list:[{id:'p1',name:'Phi công nhí',av:'🧑‍✈️'}]};
  try{const old=localStorage.getItem(KEY);if(old&&!localStorage.getItem(PDATA('p1'))){localStorage.setItem(PDATA('p1'),old);const o=JSON.parse(old);if(o&&o.name)ix.list[0].name=o.name}}catch(e){}
  try{localStorage.setItem(PKEY,JSON.stringify(ix))}catch(e){}}
 if(!ix.list.find(p=>p.id===ix.active))ix.active=ix.list[0].id;return ix}
let PIDX=loadIdx();
const curProf=()=>PIDX.list.find(p=>p.id===PIDX.active)||PIDX.list[0];
function saveIdx(){try{localStorage.setItem(PKEY,JSON.stringify(PIDX))}catch(e){STORE_OK=false}}
function load(id=PIDX.active){try{
 const s=JSON.parse(localStorage.getItem(PDATA(id))||'null');if(s&&s.v===1)return Object.assign(def(),s);
 // chuyển dữ liệu từ bản game Lớp 4 cũ (nếu có) – chỉ cho người chơi đầu tiên
 const o=id==='p1'?JSON.parse(localStorage.getItem('toan_lop4_phicong_v2')||'null'):null;
 if(o){const d=def();['name','plane','diff','chosen','stars','fuel','level','cp','got','correct','wrong','streak','best','trophies','sound','wrongLog','hits'].forEach(k=>{if(o[k]!==undefined)d[k]=o[k]});d.st[4]=o.stats||{};d.tp[4]=o.topics||[];return d}
}catch(e){}const d=def();const p=PIDX.list.find(x=>x.id===id);if(p){d.name=p.name;if(p.grade)d.grade=p.grade;if(p.lang)d.lang=p.lang}return d}
let S=load();
/* ============ NGÔN NGỮ (vi / en) ============
   L('tiếng Việt','English') trả về chuỗi theo ngôn ngữ đang chọn.
   TX(obj,'n') đọc obj.n hoặc obj.n_en (khi chọn tiếng Anh). */
const L=(vi,en)=>S.lang==='en'&&en!==undefined?en:vi;
const TX=(o,k)=>o?(S.lang==='en'&&o[k+'_en']!==undefined?o[k+'_en']:o[k]):'';
const LOC=()=>S.lang==='en'?'en-GB':'vi-VN';
function save(){S.saved=new Date().toISOString();try{localStorage.setItem(PDATA(PIDX.active),JSON.stringify(S))}catch(e){STORE_OK=false}
 const p=curProf();if(p){p.name=S.name;p.grade=S.grade;p.stars=S.stars;p.level=S.level;p.lang=S.lang;p.saved=S.saved}saveIdx()}
let _st=null;function saveSoon(){clearTimeout(_st);_st=setTimeout(save,800)}
function exportData(){save();const txt=JSON.stringify(S,null,1),fn='SaoLuu_PhiCongToanHoc_'+String(S.name).replace(/[^\p{L}\p{N}]+/gu,'_')+'_'+new Date().toISOString().slice(0,10)+'.json';
 // iPhone/iPad (app hoặc Safari): dùng bảng Chia sẻ để lưu vào Tệp / gửi Zalo, Mail…
 try{const f=new File([txt],fn,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:L('Sao lưu Phi Công Toán Học','Little Pilot Math backup')}).catch(()=>{});return}}catch(e){}
 if(IS_APP){showModal(`<h3 style="margin-top:0">💾 ${L('Sao lưu tiến độ','Back up progress')}</h3><p style="font-size:14px">${L('Chép đoạn mã dưới đây và dán vào Ghi chú để cất giữ:','Copy the text below and paste it into Notes to keep it safe:')}</p><textarea id="bk" style="width:100%;height:220px;font-size:12px">${esc(txt)}</textarea><div style="text-align:right;margin-top:8px"><button class="tbtn" onclick="const t=document.getElementById('bk');t.select();try{navigator.clipboard.writeText(t.value)}catch(e){document.execCommand('copy')}toast(L('Đã chép!','Copied!'))">📋 ${L('Chép','Copy')}</button> <button class="big blue" onclick="closeModal()">${L('Đóng','Close')}</button></div>`);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
document.getElementById('imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.v!==1||!d.tp)throw 0;S=Object.assign(def(),d);save();applyStatic();startLevel();closeModal();alert(L('Đã khôi phục tiến độ!','Progress restored!'))}catch(err){alert(L('File sao lưu không hợp lệ','Invalid backup file'))}};r.readAsText(f);e.target.value=''};
window.addEventListener('beforeunload',save);window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(!inModal())paused=true}});

/* ============ ÂM THANH ============ */
let AC=null;
// iOS/Safari chỉ cho phát âm thanh sau khi người dùng chạm – mở khóa AudioContext ở lần chạm/bấm phím đầu tiên
function unlockAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.01)}catch(e){}}
['pointerdown','touchend','keydown'].forEach(ev=>window.addEventListener(ev,unlockAudio,{passive:true}));
function tone(fs,d=.12,type='triangle'){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();let t=AC.currentTime;fs.forEach(f=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.9})}catch(e){}}
const sOk=()=>tone([660,880,1175]),sBad=()=>tone([300,200],.2),sCoin=()=>tone([988,1319],.08,'square'),sWin=()=>tone([523,659,784,1046,1318,1568],.14),sFlag=()=>tone([700,900],.1);
function speak(html){if(!html)return;try{speechSynthesis.cancel();const en=S.lang==='en';let t=html.replace(/<span class="fr"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g,en?' $1 over $2 ':' $1 phần $2 ').replace(/<[^>]+>/g,' ').replace(/☐/g,en?' blank ':' ô trống ').replace(/×/g,en?' times ':' nhân ').replace(/ : /g,en?' divided by ':' chia ').replace(/\+/g,en?' plus ':' cộng ').replace(/−/g,en?' minus ':' trừ ').replace(/=/g,en?' equals ':' bằng ');const u=new SpeechSynthesisUtterance(t);u.lang=en?'en-US':'vi-VN';u.rate=.9;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(en?'en':'vi'));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}

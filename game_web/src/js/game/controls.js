/* ---- điều khiển ---- */
function inModal(){return !!document.getElementById('modal').innerHTML}
const KM={ArrowUp:'u',w:'u',ArrowDown:'d',s:'d',ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r'};
window.addEventListener('keydown',e=>{if(inModal()||e.target.tagName==='INPUT')return;const k=e.key;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();
 if(paused){if(k===' '||k==='Enter'||((k==='p'||k==='P')&&started)){paused=false;started=true}return}
 if(KM[k])K[KM[k]]=true;else if(k==='p'||k==='P'||k===' '){paused=true;save()}});
window.addEventListener('keyup',e=>{if(KM[e.key])K[KM[e.key]]=false});
window.addEventListener('blur',()=>{K.u=K.d=K.l=K.r=false});


/* ---- điều khiển cảm ứng (iPhone / iPad): chạm và kéo, máy bay bay theo ngón tay ---- */
const IS_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
let touchY=null;
function cvY(e){const r=cv.getBoundingClientRect();return (e.clientY-r.top)*CH/r.height}
cv.addEventListener('pointerdown',e=>{if(inModal())return;if(paused){paused=false;started=true}touchY=cvY(e);cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(touchY!==null)touchY=cvY(e)});
['pointerup','pointercancel','pointerleave'].forEach(ev=>cv.addEventListener(ev,()=>{touchY=null;K.u=K.d=false}));
setInterval(()=>{if(touchY!==null&&!paused){K.u=touchY<pl.y-14;K.d=touchY>pl.y+14}},16);
function togglePause(){if(inModal())return;if(paused){paused=false;started=true}else{paused=true;K.u=K.d=K.l=K.r=false;save()}if(typeof setPz==='function')setPz()}
setInterval(()=>{if(typeof setPz==='function')setPz()},300);

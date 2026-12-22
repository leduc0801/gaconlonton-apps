// Kiểm tra phòng online thật: 2 máy giả lập vào cùng kênh Supabase Realtime, thấy nhau (presence) và nhận tin (broadcast).
const fs=require('fs');
if(typeof WebSocket==='undefined'){console.log('::error::Node không có WebSocket');process.exit(1)}
(0,eval)(fs.readFileSync('NhayMay/www/rt.js','utf8'));
const cfg=fs.readFileSync('NhayMay/www/config.js','utf8');
const url=cfg.match(/url:"([^"]+)"/)[1],key=cfg.match(/key:"([^"]+)"/)[1],prefix=cfg.match(/prefix:"([^"]+)"/)[1];
const room=prefix+'citest-'+Math.floor(Math.random()*1e6);
const a=new RT(url,key),b=new RT(url,key);const ca=a.channel(room,'A'),cb=b.channel(room,'B');
let joined=0,maxA=0,maxB=0,got=null,reply=null;
ca.track({id:'A',n:'Thỏ Bông',a:'🐰',h:1});cb.track({id:'B',n:'Mèo Mướp',a:'🐱',h:0});
ca.onsync=m=>{maxA=Math.max(maxA,m.length)};cb.onsync=m=>{maxB=Math.max(maxB,m.length)};
ca.onjoin=cb.onjoin=(ok,p)=>{console.log('join',ok,JSON.stringify(p||{}));if(ok)joined++};
cb.on('state',p=>{got=p;cb.send('sc',{id:'B',h:30})});ca.on('sc',p=>{reply=p});
ca.subscribe();cb.subscribe();
const t0=Date.now();
const iv=setInterval(()=>{if(joined>=2)ca.send('state',{ph:'lobby',g:2,d:120});
 if((got&&reply&&maxA>=2&&maxB>=2)||Date.now()-t0>20000){clearInterval(iv);
  console.log(JSON.stringify({joined,maxA,maxB,got,reply}));a.close();b.close();
  const ok=joined>=2&&maxA>=2&&maxB>=2&&got&&reply;console.log(ok?'REALTIME OK':'::error::Realtime chưa chạy được');process.exit(ok?0:1)}},1000);

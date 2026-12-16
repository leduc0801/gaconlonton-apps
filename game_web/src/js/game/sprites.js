/* ============ HÌNH ẢNH (SPRITE) ============
   Game tự vẽ hình mặc định. Nếu có thư mục "assets" đặt cạnh file HTML này
   chứa các file PNG đúng tên dưới đây, game sẽ tự dùng hình PNG đó thay thế. */
const SPR={},SPR_SRC={};
const ASSETS={
 plane_airliner:[240,120],plane_prop:[240,120],plane_jet:[240,120],plane_heli:[240,120],plane_biplane:[240,120],plane_shuttle:[240,120],
 cloud:[400,120],cloud_storm:[260,140],lightning:[70,240],bird:[120,90],enemy_plane:[240,110],star:[80,80],flag_off:[70,90],flag_on:[70,90],warning:[80,80],
 airport_start:[340,220],airport_end:[440,260],deco_cloud:[260,110],balloon:[140,180],bg_1:[1920,540],bg_2:[1920,540],bg_3:[1920,540],bg_4:[1920,540],
 /* Bộ hình vũ trụ (Hệ Mặt Trời & Vũ trụ) */
 asteroid:[120,100],ufo:[240,110],satellite:[180,140],ion_cloud:[260,140],laser:[70,240],deco_nebula:[260,110],space_dust:[400,120],launchpad:[340,220],spaceport:[440,260],
 comet:[200,100],alien_ship:[240,110],space_probe:[140,180],star_gate:[440,260],bg_5:[1920,540],bg_6:[1920,540],black_hole:[120,120],wormhole:[440,260],bg_7:[1920,540]};
function mk(name,fn){const[w,h]=ASSETS[name];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);SPR[name]=c;return c}
function rr(x,X,Y,W,H,r){x.beginPath();x.roundRect(X,Y,W,H,r)}
function windows(x,x0,x1,y,r,c){x.fillStyle=c;for(let i=x0;i<=x1;i+=16){x.beginPath();x.arc(i,y,r,0,7);x.fill()}}
function buildSprites(){
 // máy bay – tất cả quay đầu sang PHẢI
 mk('plane_airliner',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#1d3557';
  x.fillStyle='#457b9d';x.beginPath();x.moveTo(110,64);x.lineTo(70,112);x.lineTo(92,112);x.lineTo(150,66);x.closePath();x.fill();x.stroke();
  x.fillStyle='#e63946';x.beginPath();x.moveTo(30,58);x.lineTo(14,10);x.lineTo(40,10);x.lineTo(66,52);x.closePath();x.fill();x.stroke();
  x.fillStyle='#fff';x.beginPath();x.moveTo(22,52);x.quadraticCurveTo(20,80,40,82);x.lineTo(196,82);x.quadraticCurveTo(232,80,230,64);x.quadraticCurveTo(226,46,196,44);x.lineTo(40,44);x.quadraticCurveTo(24,44,22,52);x.fill();x.stroke();
  x.fillStyle='#e63946';x.fillRect(30,68,186,6);windows(x,60,180,58,5,'#4cc9f0');x.fillStyle='#1d3557';x.beginPath();x.moveTo(204,50);x.quadraticCurveTo(222,52,224,60);x.lineTo(206,60);x.fill();
  x.fillStyle='#a8dadc';x.beginPath();x.moveTo(104,60);x.lineTo(80,30);x.lineTo(96,30);x.lineTo(130,58);x.fill();x.stroke()});
 mk('plane_prop',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#5c3d00';
  x.fillStyle='#ffb703';x.beginPath();x.moveTo(20,50);x.lineTo(12,20);x.lineTo(34,20);x.lineTo(56,52);x.fill();x.stroke();
  x.beginPath();x.ellipse(118,66,96,22,0,0,7);x.fill();x.stroke();
  x.fillStyle='#fb8500';rr(x,70,30,110,14,7);x.fill();x.stroke();x.fillStyle='#8ecae6';rr(x,150,48,34,16,6);x.fill();x.stroke();
  x.fillStyle='#5c3d00';x.beginPath();x.arc(214,66,8,0,7);x.fill();x.fillStyle='rgba(60,60,60,.55)';x.beginPath();x.ellipse(220,66,5,40,0,0,7);x.fill();
  x.strokeStyle='#5c3d00';x.beginPath();x.moveTo(100,86);x.lineTo(96,108);x.moveTo(140,86);x.lineTo(144,108);x.stroke();x.fillStyle='#333';x.beginPath();x.arc(96,110,8,0,7);x.arc(144,110,8,0,7);x.fill()});
 mk('plane_jet',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#22333b';
  x.fillStyle='#6c757d';x.beginPath();x.moveTo(90,64);x.lineTo(60,112);x.lineTo(84,112);x.lineTo(160,66);x.fill();x.stroke();
  x.beginPath();x.moveTo(20,64);x.lineTo(10,22);x.lineTo(30,22);x.lineTo(60,58);x.fill();x.stroke();
  x.fillStyle='#adb5bd';x.beginPath();x.moveTo(14,54);x.lineTo(170,50);x.quadraticCurveTo(206,54,236,66);x.quadraticCurveTo(206,78,170,80);x.lineTo(14,78);x.closePath();x.fill();x.stroke();
  x.fillStyle='#4cc9f0';x.beginPath();x.moveTo(150,52);x.quadraticCurveTo(170,36,196,58);x.lineTo(150,58);x.fill();x.stroke();
  x.fillStyle='#e63946';x.beginPath();x.moveTo(84,58);x.lineTo(100,54);x.lineTo(100,74);x.lineTo(84,70);x.fill();
  x.fillStyle='#ff9f1c';x.beginPath();x.moveTo(14,58);x.lineTo(0,66);x.lineTo(14,74);x.fill()});
 mk('plane_heli',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#5a0d0d';
  x.fillStyle='#e63946';x.beginPath();x.moveTo(20,58);x.lineTo(110,62);x.lineTo(110,76);x.lineTo(20,66);x.fill();x.stroke();
  x.beginPath();x.arc(20,58,14,0,7);x.fillStyle='#ffb703';x.fill();x.stroke();
  x.fillStyle='#e63946';x.beginPath();x.ellipse(150,70,62,34,0,0,7);x.fill();x.stroke();
  x.fillStyle='#8ecae6';x.beginPath();x.ellipse(178,62,28,20,0,Math.PI*1.5,Math.PI*.5);x.fill();x.stroke();
  x.fillStyle='#333';x.fillRect(146,24,8,14);rr(x,40,16,220,8,4);x.fill();
  x.strokeStyle='#333';x.lineWidth=5;x.beginPath();x.moveTo(110,112);x.lineTo(200,112);x.moveTo(130,102);x.lineTo(126,112);x.moveTo(180,102);x.lineTo(184,112);x.stroke()});
 mk('plane_biplane',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#5a0d0d';
  x.fillStyle='#d62828';rr(x,70,22,130,14,7);x.fill();x.stroke();rr(x,70,82,130,14,7);x.fill();x.stroke();
  x.strokeStyle='#5a0d0d';x.beginPath();x.moveTo(90,36);x.lineTo(90,82);x.moveTo(180,36);x.lineTo(180,82);x.stroke();
  x.fillStyle='#f77f00';x.beginPath();x.moveTo(24,56);x.lineTo(12,24);x.lineTo(34,24);x.lineTo(56,56);x.fill();x.stroke();
  x.beginPath();x.moveTo(20,56);x.lineTo(196,52);x.quadraticCurveTo(220,62,196,76);x.lineTo(20,70);x.closePath();x.fill();x.stroke();
  x.fillStyle='#333';x.beginPath();x.arc(130,52,10,Math.PI,0);x.fill();x.fillStyle='rgba(60,60,60,.55)';x.beginPath();x.ellipse(214,64,5,38,0,0,7);x.fill()});
 mk('plane_shuttle',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#212529';
  x.fillStyle='#ff9f1c';x.beginPath();x.moveTo(20,52);x.lineTo(0,66);x.lineTo(20,80);x.fill();x.fillStyle='#ffd166';x.beginPath();x.moveTo(20,58);x.lineTo(8,66);x.lineTo(20,74);x.fill();
  x.fillStyle='#dee2e6';x.beginPath();x.moveTo(70,74);x.lineTo(110,112);x.lineTo(160,80);x.fill();x.stroke();
  x.beginPath();x.moveTo(30,52);x.lineTo(22,14);x.lineTo(44,14);x.lineTo(70,50);x.fill();x.stroke();
  x.fillStyle='#fff';x.beginPath();x.moveTo(22,50);x.lineTo(180,48);x.quadraticCurveTo(230,52,236,66);x.quadraticCurveTo(230,80,180,84);x.lineTo(22,84);x.closePath();x.fill();x.stroke();
  x.fillStyle='#212529';x.beginPath();x.moveTo(196,50);x.quadraticCurveTo(230,54,236,66);x.quadraticCurveTo(230,80,196,82);x.fill();
  x.fillStyle='#4361ee';x.fillRect(60,62,110,8);x.fillStyle='#8ecae6';rr(x,168,54,18,10,4);x.fill()});
 mk('cloud',(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(1,'#dbe9f7');x.fillStyle=g;[[70,60,48],[150,46,58],[240,50,54],[320,62,46],[200,74,50],[110,78,40],[290,80,38]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});rr(x,24,58,352,52,26);x.fill();x.fillStyle='rgba(120,160,210,.35)';rr(x,40,96,320,12,6);x.fill()});
 mk('cloud_storm',(x,w,h)=>{x.fillStyle='#5c677d';[[60,80,44],[120,60,56],[190,72,48],[230,92,30],[100,100,36]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});rr(x,20,80,230,44,22);x.fill();x.fillStyle='#3d4451';rr(x,30,110,210,14,7);x.fill()});
 mk('lightning',(x,w,h)=>{x.shadowColor='#fff3b0';x.shadowBlur=12;x.fillStyle='#ffd60a';x.strokeStyle='#ff9f1c';x.lineWidth=3;x.beginPath();x.moveTo(40,0);x.lineTo(14,90);x.lineTo(36,90);x.lineTo(16,170);x.lineTo(34,170);x.lineTo(24,240);x.lineTo(60,140);x.lineTo(40,140);x.lineTo(56,70);x.lineTo(38,70);x.lineTo(56,0);x.closePath();x.fill();x.stroke()});
 mk('bird',(x,w,h)=>{x.lineWidth=3;x.strokeStyle='#023047';x.fillStyle='#219ebc';x.beginPath();x.ellipse(58,52,36,24,0,0,7);x.fill();x.stroke();x.beginPath();x.arc(92,38,18,0,7);x.fill();x.stroke();
  x.fillStyle='#ffb703';x.beginPath();x.moveTo(106,36);x.lineTo(120,42);x.lineTo(106,46);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(96,34,6,0,7);x.fill();x.fillStyle='#000';x.beginPath();x.arc(98,34,3,0,7);x.fill();
  x.fillStyle='#8ecae6';x.beginPath();x.moveTo(40,46);x.quadraticCurveTo(50,4,76,12);x.quadraticCurveTo(70,40,66,50);x.fill();x.stroke();x.fillStyle='#219ebc';x.beginPath();x.moveTo(24,50);x.lineTo(2,40);x.lineTo(6,62);x.fill()});
 mk('enemy_plane',(x,w,h)=>{x.save();x.translate(w,0);x.scale(-1,1);x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#3c096c';x.fillStyle='#9d4edd';x.beginPath();x.moveTo(100,58);x.lineTo(70,100);x.lineTo(92,100);x.lineTo(150,60);x.fill();x.stroke();x.beginPath();x.moveTo(26,52);x.lineTo(14,12);x.lineTo(38,12);x.lineTo(62,50);x.fill();x.stroke();
  x.fillStyle='#e0aaff';x.beginPath();x.moveTo(20,46);x.lineTo(196,40);x.quadraticCurveTo(236,52,196,74);x.lineTo(20,72);x.closePath();x.fill();x.stroke();windows(x,60,180,56,5,'#3c096c');x.restore()});
 mk('star',(x,w,h)=>{x.fillStyle='#ffd60a';x.strokeStyle='#e85d04';x.lineWidth=4;x.lineJoin='round';x.beginPath();for(let i=0;i<10;i++){const r=i%2?16:36,a=-Math.PI/2+i*Math.PI/5;x.lineTo(40+r*Math.cos(a),42+r*Math.sin(a))}x.closePath();x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(32,32,6,0,7);x.fill()});
 const flag=c=>(x,w,h)=>{x.fillStyle='#6c757d';x.fillRect(12,6,7,84);x.fillStyle=c;x.strokeStyle='#333';x.lineWidth=3;x.beginPath();x.moveTo(19,8);x.lineTo(66,24);x.lineTo(19,42);x.closePath();x.fill();x.stroke()};
 mk('flag_off',flag('#e9ecef'));mk('flag_on',flag('#e63946'));
 mk('warning',(x,w,h)=>{x.fillStyle='#ffd60a';x.strokeStyle='#d00000';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(40,6);x.lineTo(76,72);x.lineTo(4,72);x.closePath();x.fill();x.stroke();x.fillStyle='#000';x.font='bold 44px Arial';x.textAlign='center';x.fillText('!',40,66)});
 mk('airport_start',(x,w,h)=>{x.fillStyle='#ced4da';rr(x,20,90,240,130,10);x.fill();x.fillStyle='#8ecae6';for(let i=0;i<5;i++)x.fillRect(36+i*45,110,30,30);x.fillStyle='#6c757d';x.fillRect(270,30,30,190);x.fillStyle='#4cc9f0';rr(x,258,6,54,32,8);x.fill();x.fillStyle='#e63946';x.fillRect(20,170,240,10)});
 mk('airport_end',(x,w,h)=>{x.fillStyle='#ced4da';rr(x,20,110,300,150,12);x.fill();x.fillStyle='#8ecae6';for(let i=0;i<6;i++)x.fillRect(36+i*47,130,32,34);x.fillStyle='#2bb673';x.fillRect(20,200,300,12);x.fillStyle='#6c757d';x.fillRect(340,40,36,220);x.fillStyle='#4cc9f0';rr(x,326,10,64,38,8);x.fill();x.fillStyle='#fff';x.fillRect(388,20,6,90);x.fillStyle='#ffb703';x.beginPath();x.moveTo(394,22);x.lineTo(436,36);x.lineTo(394,50);x.fill()});

 mk('balloon',(x,w,h)=>{x.lineWidth=4;x.strokeStyle='#5a189a';const cols=['#ef476f','#ffd166','#06d6a0','#118ab2'];for(let i=0;i<4;i++){x.fillStyle=cols[i];x.beginPath();x.ellipse(70,66,60-i*15,62,0,0,7);x.fill()}x.beginPath();x.ellipse(70,66,60,62,0,0,7);x.stroke();x.strokeStyle='#6d4c41';x.lineWidth=3;x.beginPath();x.moveTo(30,112);x.lineTo(52,146);x.moveTo(110,112);x.lineTo(88,146);x.stroke();x.fillStyle='#a1887f';x.strokeStyle='#5d4037';rr(x,48,144,44,30,6);x.fill();x.stroke()});
 mk('deco_cloud',(x,w,h)=>{x.fillStyle='#fff';[[60,70,36],[120,52,46],[190,66,38]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});rr(x,24,66,214,34,17);x.fill()});

 /* ---------- BỘ HÌNH VŨ TRỤ (hình mặc định – có thể thay bằng PNG cùng tên trong thư mục assets) ---------- */
 const glow=(x,c,b)=>{x.shadowColor=c;x.shadowBlur=b};
 mk('asteroid',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#3d2b1f';x.fillStyle='#8d6e63';x.beginPath();const pts=[[12,50],[22,20],[52,8],[86,14],[110,38],[106,72],[80,92],[40,90],[16,74]];pts.forEach(([a,b],k)=>k?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();x.stroke();
  x.fillStyle='#6d4c41';[[42,36,11],[76,58,14],[34,70,8],[86,30,6]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.ellipse(38,26,14,6,-.5,0,7);x.fill()});
 mk('ufo',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#14213d';x.fillStyle='rgba(144,224,239,.85)';x.beginPath();x.ellipse(120,44,46,32,0,Math.PI,0);x.fill();x.stroke();
  x.fillStyle='#06d6a0';x.beginPath();x.arc(120,40,14,0,7);x.fill();x.fillStyle='#14213d';x.beginPath();x.arc(115,37,3,0,7);x.arc(125,37,3,0,7);x.fill();
  const g=x.createLinearGradient(0,44,0,86);g.addColorStop(0,'#cdd5df');g.addColorStop(1,'#7d8597');x.fillStyle=g;x.beginPath();x.ellipse(120,62,112,24,0,0,7);x.fill();x.stroke();
  ['#ffd60a','#ff006e','#3a86ff','#ffd60a','#ff006e'].forEach((c,k)=>{x.fillStyle=c;glow(x,c,10);x.beginPath();x.arc(44+k*38,64,7,0,7);x.fill()});glow(x,'transparent',0)});
 mk('satellite',(x,w,h)=>{x.lineWidth=3;x.strokeStyle='#14213d';const panel=(px)=>{x.fillStyle='#1d4ed8';x.fillRect(px,46,60,48);x.strokeRect(px,46,60,48);x.strokeStyle='#93c5fd';for(let k=1;k<4;k++){x.beginPath();x.moveTo(px+k*15,46);x.lineTo(px+k*15,94);x.stroke()}x.beginPath();x.moveTo(px,70);x.lineTo(px+60,70);x.stroke();x.strokeStyle='#14213d'};
  panel(4);panel(116);x.fillStyle='#adb5bd';x.fillRect(64,66,52,8);x.fillStyle='#ffd166';rr(x,66,40,48,60,8);x.fill();x.stroke();x.fillStyle='#e5e5e5';x.beginPath();x.ellipse(90,26,22,10,0,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(90,26);x.lineTo(90,40);x.stroke();x.fillStyle='#ef476f';x.beginPath();x.arc(90,14,5,0,7);x.fill()});
 mk('ion_cloud',(x,w,h)=>{const g=x.createRadialGradient(130,70,10,130,70,130);g.addColorStop(0,'rgba(224,170,255,.95)');g.addColorStop(.5,'rgba(123,44,191,.85)');g.addColorStop(1,'rgba(60,9,108,0)');x.fillStyle=g;[[70,80,52],[130,60,62],[195,78,50],[110,100,40],[170,104,38]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
  x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;glow(x,'#e0aaff',12);x.beginPath();x.moveTo(90,70);x.lineTo(110,90);x.lineTo(100,96);x.lineTo(124,116);x.moveTo(160,60);x.lineTo(176,80);x.lineTo(168,84);x.lineTo(186,104);x.stroke();glow(x,'transparent',0)});
 mk('laser',(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,245,255,0)');g.addColorStop(.35,'rgba(0,245,255,.9)');g.addColorStop(.5,'#ffffff');g.addColorStop(.65,'rgba(255,0,200,.9)');g.addColorStop(1,'rgba(255,0,200,0)');x.fillStyle=g;glow(x,'#00f5ff',18);x.fillRect(14,0,42,h);glow(x,'transparent',0);x.fillStyle='rgba(255,255,255,.9)';for(let k=0;k<8;k++){x.beginPath();x.arc(35+(k%2?8:-8),20+k*28,3,0,7);x.fill()}});
 mk('deco_nebula',(x,w,h)=>{const g=x.createRadialGradient(130,55,5,130,55,125);g.addColorStop(0,'rgba(255,175,204,.55)');g.addColorStop(.6,'rgba(114,9,183,.25)');g.addColorStop(1,'rgba(58,12,163,0)');x.fillStyle=g;x.beginPath();x.ellipse(130,55,128,52,0,0,7);x.fill()});
 mk('space_dust',(x,w,h)=>{for(let k=0;k<60;k++){const a=Math.random()*w,b=20+Math.random()*(h-40),r=Math.random()*2.6+.6;x.fillStyle=`rgba(${200+Math.random()*55|0},${200+Math.random()*55|0},255,${.4+Math.random()*.5})`;x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
 mk('launchpad',(x,w,h)=>{x.lineWidth=4;x.strokeStyle='#14213d';x.fillStyle='#6c757d';rr(x,10,186,320,30,6);x.fill();x.stroke();x.fillStyle='#ef476f';x.fillRect(250,20,16,170);x.strokeRect(250,20,16,170);for(let k=0;k<8;k++){x.strokeStyle='#fff';x.beginPath();x.moveTo(250,30+k*20);x.lineTo(266,40+k*20);x.stroke()}x.strokeStyle='#14213d';
  x.fillStyle='#fff';x.beginPath();x.moveTo(170,40);x.quadraticCurveTo(200,70,200,130);x.lineTo(140,130);x.quadraticCurveTo(140,70,170,40);x.fill();x.stroke();x.fillStyle='#3a86ff';x.beginPath();x.arc(170,90,12,0,7);x.fill();x.stroke();x.fillStyle='#ef476f';x.beginPath();x.moveTo(140,130);x.lineTo(124,170);x.lineTo(146,160);x.moveTo(200,130);x.lineTo(216,170);x.lineTo(194,160);x.fill();x.fillStyle='#adb5bd';x.fillRect(150,130,40,40);x.strokeRect(150,130,40,40);
  x.fillStyle='#ffd166';x.fillRect(40,150,70,36);x.strokeRect(40,150,70,36);x.fillStyle='#8ecae6';x.fillRect(50,158,20,14);x.fillRect(80,158,20,14)});
 mk('spaceport',(x,w,h)=>{x.lineWidth=4;x.strokeStyle='#14213d';const g=x.createLinearGradient(0,190,0,260);g.addColorStop(0,'#8d99ae');g.addColorStop(1,'#4a4e69');x.fillStyle=g;x.beginPath();x.moveTo(0,260);x.quadraticCurveTo(40,196,140,204);x.quadraticCurveTo(220,190,300,206);x.quadraticCurveTo(400,196,440,260);x.fill();x.stroke();
  x.fillStyle='rgba(144,224,239,.7)';x.beginPath();x.arc(170,204,92,Math.PI,0);x.fill();x.stroke();x.fillStyle='#e9ecef';rr(x,110,150,120,54,10);x.fill();x.stroke();x.fillStyle='#ffd60a';for(let k=0;k<4;k++)x.fillRect(122+k*27,166,16,16);
  x.fillStyle='#adb5bd';x.fillRect(320,70,16,136);x.strokeRect(320,70,16,136);x.fillStyle='#e9ecef';x.beginPath();x.ellipse(328,64,40,16,-.3,0,7);x.fill();x.stroke();x.fillStyle='#ef476f';glow(x,'#ef476f',12);x.beginPath();x.arc(328,40,7,0,7);x.fill();glow(x,'transparent',0)});
 mk('comet',(x,w,h)=>{const g=x.createLinearGradient(60,0,w,0);g.addColorStop(0,'rgba(160,240,255,.95)');g.addColorStop(1,'rgba(100,180,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(50,30);x.quadraticCurveTo(140,22,w,10);x.lineTo(w,90);x.quadraticCurveTo(140,78,50,70);x.closePath();x.fill();
  glow(x,'#caf0f8',20);const c=x.createRadialGradient(46,50,4,50,50,30);c.addColorStop(0,'#fff');c.addColorStop(1,'#90e0ef');x.fillStyle=c;x.beginPath();x.arc(48,50,28,0,7);x.fill();glow(x,'transparent',0);x.strokeStyle='#0077b6';x.lineWidth=3;x.stroke()});
 mk('alien_ship',(x,w,h)=>{x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#081c15';x.fillStyle='#52b788';x.beginPath();x.moveTo(8,56);x.lineTo(70,24);x.lineTo(200,30);x.lineTo(232,56);x.lineTo(200,82);x.lineTo(70,88);x.closePath();x.fill();x.stroke();
  x.fillStyle='#d8f3dc';x.beginPath();x.ellipse(80,52,30,14,0,0,7);x.fill();x.stroke();x.fillStyle='#2d6a4f';x.beginPath();x.moveTo(150,30);x.lineTo(176,4);x.lineTo(190,30);x.moveTo(150,82);x.lineTo(176,106);x.lineTo(190,82);x.fill();x.stroke();
  x.fillStyle='#ffd60a';glow(x,'#ffd60a',14);x.beginPath();x.moveTo(232,48);x.lineTo(240,56);x.lineTo(232,64);x.fill();glow(x,'transparent',0)});
 mk('space_probe',(x,w,h)=>{x.lineWidth=3;x.strokeStyle='#14213d';x.fillStyle='#f1faee';x.beginPath();x.ellipse(70,46,58,22,0,0,Math.PI);x.lineTo(12,46);x.fill();x.stroke();x.beginPath();x.moveTo(70,46);x.lineTo(70,20);x.stroke();x.fillStyle='#ffd166';x.beginPath();x.arc(70,18,5,0,7);x.fill();
  x.fillStyle='#ffb703';rr(x,48,70,44,46,6);x.fill();x.stroke();x.fillStyle='#adb5bd';x.fillRect(66,116,8,40);x.strokeRect(66,116,8,40);x.beginPath();x.moveTo(92,90);x.lineTo(136,160);x.moveTo(48,90);x.lineTo(8,150);x.stroke();x.fillStyle='#e63946';x.beginPath();x.arc(70,162,8,0,7);x.fill()});
 mk('star_gate',(x,w,h)=>{x.lineWidth=4;x.strokeStyle='#14213d';x.fillStyle='#4a4e69';x.beginPath();x.moveTo(40,260);x.lineTo(80,220);x.lineTo(360,220);x.lineTo(400,260);x.fill();x.stroke();
  const g=x.createRadialGradient(220,120,10,220,120,96);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(114,239,221,.8)');g.addColorStop(1,'rgba(86,11,173,.6)');x.fillStyle=g;x.beginPath();x.arc(220,120,90,0,7);x.fill();
  x.lineWidth=18;x.strokeStyle='#ffb703';glow(x,'#ffd60a',18);x.beginPath();x.arc(220,120,98,0,7);x.stroke();glow(x,'transparent',0);x.lineWidth=4;x.strokeStyle='#14213d';x.beginPath();x.arc(220,120,107,0,7);x.stroke();x.fillStyle='#ef476f';for(let k=0;k<8;k++){const a=k*Math.PI/4;x.beginPath();x.arc(220+98*Math.cos(a),120+98*Math.sin(a),7,0,7);x.fill()}});
 const starfield=(x,w,h,n)=>{for(let k=0;k<n;k++){const a=Math.random()*w,b=Math.random()*h*.92,r=Math.random()<.08?2.2:Math.random()*1.3+.3;x.fillStyle=`rgba(255,255,255,${.4+Math.random()*.6})`;x.beginPath();x.arc(a,b,r,0,7);x.fill()}};
 mk('bg_5',(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#03071e');g.addColorStop(1,'#14213d');x.fillStyle=g;x.fillRect(0,0,w,h);starfield(x,w,h,520);
  const planet=(px,py,r,c1,c2,ring)=>{const p=x.createRadialGradient(px-r*.4,py-r*.4,r*.1,px,py,r);p.addColorStop(0,c1);p.addColorStop(1,c2);x.fillStyle=p;x.beginPath();x.arc(px,py,r,0,7);x.fill();if(ring){x.strokeStyle='rgba(255,224,170,.8)';x.lineWidth=6;x.beginPath();x.ellipse(px,py,r*1.9,r*.45,-.25,0,7);x.stroke()}};
  planet(1500,120,70,'#ffe8a3','#c77d18',true);planet(420,90,34,'#ff9e7a','#9a2f12');planet(980,170,18,'#bde0fe','#457b9d');
  x.fillStyle='#6c757d';x.beginPath();x.moveTo(0,h);for(let a=0;a<=w;a+=60)x.lineTo(a,470+20*Math.sin(a*.01)+10*Math.sin(a*.037));x.lineTo(w,h);x.fill();x.fillStyle='#495057';for(let k=0;k<26;k++){const a=k*76+20;x.beginPath();x.ellipse(a,505+(k%3)*8,18+(k%4)*6,6,0,0,7);x.fill()}});
 mk('bg_6',(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#10002b');g.addColorStop(1,'#240046');x.fillStyle=g;x.fillRect(0,0,w,h);
  [[300,180,260,'rgba(247,37,133,.28)'],[900,300,320,'rgba(72,149,239,.25)'],[1500,160,280,'rgba(114,9,183,.35)'],[1750,380,220,'rgba(76,201,240,.2)']].forEach(([a,b,r,c])=>{const n=x.createRadialGradient(a,b,10,a,b,r);n.addColorStop(0,c);n.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=n;x.fillRect(0,0,w,h)});starfield(x,w,h,700);
  x.save();x.translate(1150,110);x.rotate(-.35);for(let k=0;k<220;k++){const t=k/220*Math.PI*4,r=6+t*16;x.fillStyle=`rgba(255,240,220,${.5-k/500})`;x.beginPath();x.arc(r*Math.cos(t),r*Math.sin(t)*.45,1.6,0,7);x.arc(-r*Math.cos(t),-r*Math.sin(t)*.45,1.6,0,7);x.fill()}x.fillStyle='rgba(255,250,235,.9)';x.beginPath();x.arc(0,0,7,0,7);x.fill();x.restore();
  x.fillStyle='#3c096c';x.beginPath();x.moveTo(0,h);for(let a=0;a<=w;a+=80)x.lineTo(a,490+14*Math.sin(a*.013));x.lineTo(w,h);x.fill()});
 mk('black_hole',(x,w,h)=>{const g=x.createRadialGradient(60,60,8,60,60,58);g.addColorStop(0,'#000');g.addColorStop(.38,'#000');g.addColorStop(.5,'#ff9e00');g.addColorStop(.7,'rgba(247,37,133,.7)');g.addColorStop(1,'rgba(114,9,183,0)');x.fillStyle=g;x.beginPath();x.arc(60,60,58,0,7);x.fill();
  x.strokeStyle='rgba(255,214,10,.9)';x.lineWidth=3;for(let k=0;k<3;k++){x.beginPath();x.arc(60,60,30+k*8,k*2,k*2+3.6);x.stroke()}x.fillStyle='#000';x.beginPath();x.arc(60,60,20,0,7);x.fill()});
 mk('wormhole',(x,w,h)=>{x.lineWidth=4;x.strokeStyle='#14213d';x.fillStyle='#3c096c';x.beginPath();x.moveTo(40,260);x.lineTo(80,222);x.lineTo(360,222);x.lineTo(400,260);x.fill();x.stroke();
  for(let k=8;k>=0;k--){const r=14+k*11;x.fillStyle=`hsla(${190+k*14},90%,${30+k*5}%,${.35+k*.05})`;x.beginPath();x.ellipse(220,118,r*1.05,r,0,0,7);x.fill()}
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=3;for(let k=0;k<4;k++){x.beginPath();x.arc(220,118,24+k*20,k*1.6,k*1.6+2.4);x.stroke()}x.fillStyle='#fff';x.beginPath();x.arc(220,118,10,0,7);x.fill()});
 mk('bg_7',(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#020617');g.addColorStop(1,'#0b1a3a');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let k=0;k<5;k++){const b=x.createLinearGradient(0,150,0,390);b.addColorStop(0,'rgba(0,0,0,0)');b.addColorStop(.5,['rgba(255,236,200,.16)','rgba(180,200,255,.12)','rgba(255,190,220,.1)','rgba(255,236,200,.12)','rgba(160,220,255,.1)'][k]);b.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=b;x.fillRect(0,150+k*6-12,w,240)}
  starfield(x,w,h,600);for(let k=0;k<2600;k++){const a=Math.random()*w,b=270+(Math.random()+Math.random()+Math.random()-1.5)*90;x.fillStyle=`rgba(255,250,235,${.25+Math.random()*.6})`;x.fillRect(a,b,Math.random()<.1?2:1,Math.random()<.1?2:1)}
  x.fillStyle='rgba(30,20,40,.55)';for(let a=0;a<w;a+=140){x.beginPath();x.ellipse(a+40,268+18*Math.sin(a*.01),70,9,.1,0,7);x.fill()}
  x.fillStyle='#1b2a4a';x.beginPath();x.moveTo(0,h);for(let a=0;a<=w;a+=80)x.lineTo(a,492+12*Math.sin(a*.012));x.lineTo(w,h);x.fill()});
 [['bg_1','#4cc9f0','#caf0f8','#ffe066'],['bg_2','#f77f00','#fcbf49','#fff3b0'],['bg_3','#7b2cbf','#ffafcc','#ffd6ff'],['bg_4','#03045e','#0077b6','#f1faee']].forEach(([n,a,b,sun])=>mk(n,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=sun;x.globalAlpha=.85;x.beginPath();x.arc(1500,90,46,0,7);x.fill();x.globalAlpha=.25;x.fillStyle='#fff';for(let i=0;i<=8;i++){x.beginPath();x.ellipse(i*240,h+20,180,80,0,0,7);x.fill()}x.globalAlpha=1}));
}
buildSprites();
Object.keys(ASSETS).forEach(n=>{SPR_SRC[n]=(window.EMBED_ASSETS&&EMBED_ASSETS[n])||((window.ASSET_BASE||'assets/')+n+'.png');const im=new Image();im.onload=()=>{SPR[n]=im;SPR_SRC[n]=im.src;LOADED++;if(n.startsWith('plane_')){hud()}};im.src=(window.EMBED_ASSETS&&EMBED_ASSETS[n])||((window.ASSET_BASE||'assets/')+n+'.png')});
let LOADED=0;
function dfit(name,cx,cy,mw,mh,flip,rot){const im=SPR[name];const iw=im.width,ih=im.height;const s=Math.min(mw/iw,mh/ih);const w=iw*s,h=ih*s;ctx.save();ctx.translate(cx,cy);if(rot)ctx.rotate(rot);if(flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()}
function dbot(name,cx,by,mw,mh){const im=SPR[name];const s=Math.min(mw/im.width,mh/im.height);const w=im.width*s,h=im.height*s;ctx.drawImage(im,cx-w/2,by-h,w,h)}


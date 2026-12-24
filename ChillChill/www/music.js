// Nhạc chill tự chơi bằng nốt (Web Audio), không dùng file nhạc nào nên không dính bản quyền.
const Music=(()=>{let ac,master,timer,step=0,next=0,cur='snow',on=false;
const N=n=>440*2**((n-69)/12);
const T={
 snow:{name:'Tuyết rơi',bpm:70,ch:[[65,69,72,76],[64,67,71,74],[62,65,69,72],[60,64,67,71]],kit:0},
 lofi:{name:'Lo-fi hồng',bpm:78,ch:[[62,65,69,72],[67,71,74,77],[60,64,67,71],[57,60,64,67]],kit:1},
 sun:{name:'Nắng mai',bpm:98,ch:[[60,64,67,72],[67,71,74,79],[69,72,76,81],[65,69,72,77]],kit:2}};
function init(){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;master.connect(lp);lp.connect(ac.destination)}
function env(g,t,a,v,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function bell(f,t,d,v){[1,2.01,3.97].forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*h;env(g,t,.008,v/(i*2+1),d/(i+1));o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.1)})}
function pad(ns,t,d){ns.forEach(n=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=N(n-12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)})}
function bass(n,t,d){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=N(n-24);env(g,t,.02,.12,d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noise(t,len,v,hp){const b=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=ac.createBufferSource();s.buffer=b;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=ac.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(master);s.start(t)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(100,t);o.frequency.exponentialRampToValueAtTime(42,t+.15);env(g,t,.005,.22,.3);o.connect(g);g.connect(master);o.start(t);o.stop(t+.35)}
const PAT=[[0,2,1,3,2,1,3,-1],[3,2,1,2,0,1,2,-1],[0,1,2,3,2,3,1,2]];
function tick(){const tr=T[cur],s=60/tr.bpm/2;while(next<ac.currentTime+.25){const bar=Math.floor(step/8)%4,b=step%8,ch=tr.ch[bar],p=PAT[(Math.floor(step/32))%3];
 if(b==0){pad(ch,next,s*8);bass(ch[0],next,s*4)} if(b==4)bass(ch[0]+7,next,s*3);
 const i=p[b];if(i>=0&&(tr.kit||b%2==0||(step*7)%5<2))bell(N(ch[i]+12),next,tr.kit?1:1.6,b==0?.11:.07);
 if(tr.kit){if(b==0||b==5)kick(next);if(b==4)noise(next,.18,.1,1600);if(tr.kit==2||b%2==1)noise(next,.035,.035,7000)}
 next+=s;step++}}
function play(n){if(n)cur=n;if(!ac)init();ac.resume();if(!on){next=ac.currentTime+.06;step=0;timer=setInterval(tick,40);on=true}}
function stop(){clearInterval(timer);on=false}
function pause(){if(ac&&on){clearInterval(timer);ac.suspend()}}
function resume(){if(ac&&on){ac.resume();next=ac.currentTime+.06;timer=setInterval(tick,40)}}
return{play,stop,pause,resume,tracks:T,get on(){return on},get cur(){return cur}}})();

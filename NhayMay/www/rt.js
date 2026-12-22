/* Kết nối phòng chơi qua Supabase Realtime (kênh broadcast + presence, không dùng bảng, không lưu dữ liệu).
   Viết gọn theo giao thức Phoenix để không phải đóng gói thư viện ngoài. */
(function(root){
function RT(url,key){
  this.url=url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(key)+'&vsn=1.0.0';
  this.ws=null;this.ref=0;this.chans={};this.hb=null;this.open=false;this.closing=false;this.retry=0;this.onstatus=null;
}
RT.prototype.nextRef=function(){return String(++this.ref)};
RT.prototype.connect=function(){
  if(this.ws&&(this.ws.readyState===0||this.ws.readyState===1))return;
  const self=this;this.closing=false;
  let ws;try{ws=new WebSocket(this.url)}catch(e){this._later();return}
  this.ws=ws;
  ws.onopen=function(){self.open=true;self.retry=0;self.status('open');
    clearInterval(self.hb);self.hb=setInterval(function(){self.send({topic:'phoenix',event:'heartbeat',payload:{},ref:self.nextRef()})},20000);
    Object.values(self.chans).forEach(function(c){c._join()})};
  ws.onmessage=function(m){let d;try{d=JSON.parse(m.data)}catch(e){return}const c=self.chans[d.topic];if(c)c._msg(d)};
  ws.onclose=function(){self.open=false;clearInterval(self.hb);Object.values(self.chans).forEach(function(c){c.joined=false});self.status('closed');if(!self.closing)self._later()};
  ws.onerror=function(){};
};
RT.prototype._later=function(){const self=this;const t=Math.min(8000,600*Math.pow(1.7,this.retry++));clearTimeout(this._rt);this._rt=setTimeout(function(){if(!self.closing)self.connect()},t)};
RT.prototype.status=function(s){if(this.onstatus)try{this.onstatus(s)}catch(e){}};
RT.prototype.send=function(o){if(this.ws&&this.ws.readyState===1){this.ws.send(JSON.stringify(o));return true}return false};
RT.prototype.close=function(){this.closing=true;clearTimeout(this._rt);clearInterval(this.hb);Object.values(this.chans).forEach(function(c){c.leave()});this.chans={};try{this.ws&&this.ws.close()}catch(e){}this.ws=null;this.open=false};
RT.prototype.channel=function(name,presenceKey){const c=new Chan(this,'realtime:'+name,presenceKey);this.chans[c.topic]=c;return c};

function Chan(rt,topic,pkey){this.rt=rt;this.topic=topic;this.pkey=pkey||'';this.joined=false;this.joinRef=null;this.handlers={};this.presence={};this.meta=null;this.onjoin=null;this.onsync=null;}
Chan.prototype.on=function(ev,fn){(this.handlers[ev]=this.handlers[ev]||[]).push(fn);return this};
Chan.prototype._emit=function(ev,p){(this.handlers[ev]||[]).forEach(function(f){try{f(p)}catch(e){console.log(e)}})};
Chan.prototype._join=function(){this.joinRef=this.rt.nextRef();
  this.rt.send({topic:this.topic,event:'phx_join',ref:this.joinRef,join_ref:this.joinRef,
    payload:{config:{broadcast:{self:false,ack:false},presence:{key:this.pkey},private:false}}})};
Chan.prototype.subscribe=function(){if(this.rt.open)this._join();else this.rt.connect();return this};
Chan.prototype._msg=function(d){
  if(d.event==='phx_reply'&&d.ref===this.joinRef){
    if(d.payload&&d.payload.status==='ok'){this.joined=true;if(this.meta)this._track();if(this.onjoin)this.onjoin(true)}
    else if(this.onjoin)this.onjoin(false,d.payload);return}
  if(d.event==='broadcast'&&d.payload){this._emit(d.payload.event,d.payload.payload);return}
  if(d.event==='presence_state'){this.presence={};const self=this;Object.keys(d.payload||{}).forEach(function(k){self.presence[k]=d.payload[k].metas||[]});this._sync();return}
  if(d.event==='presence_diff'){const self=this,p=d.payload||{};
    Object.keys(p.leaves||{}).forEach(function(k){const refs=(p.leaves[k].metas||[]).map(function(m){return m.phx_ref});self.presence[k]=(self.presence[k]||[]).filter(function(m){return refs.indexOf(m.phx_ref)<0});if(!self.presence[k].length)delete self.presence[k]});
    Object.keys(p.joins||{}).forEach(function(k){self.presence[k]=(self.presence[k]||[]).concat(p.joins[k].metas||[])});
    this._sync();return}
  if(d.event==='phx_error'||d.event==='phx_close'){this.joined=false;const self=this;setTimeout(function(){if(self.rt.chans[self.topic]&&self.rt.open)self._join()},1500)}
};
Chan.prototype._sync=function(){if(this.onsync)this.onsync(this.members())};
Chan.prototype.members=function(){const out=[];const p=this.presence;Object.keys(p).forEach(function(k){const m=p[k][p[k].length-1];if(m)out.push(Object.assign({key:k},m))});return out};
Chan.prototype.track=function(meta){this.meta=meta;if(this.joined)this._track()};
Chan.prototype._track=function(){this.rt.send({topic:this.topic,event:'presence',ref:this.rt.nextRef(),join_ref:this.joinRef,payload:{type:'presence',event:'track',payload:this.meta}})};
Chan.prototype.send=function(ev,payload){if(!this.joined)return false;return this.rt.send({topic:this.topic,event:'broadcast',ref:this.rt.nextRef(),join_ref:this.joinRef,payload:{type:'broadcast',event:ev,payload:payload}})};
Chan.prototype.leave=function(){if(this.joined)this.rt.send({topic:this.topic,event:'phx_leave',ref:this.rt.nextRef(),join_ref:this.joinRef,payload:{}});this.joined=false;delete this.rt.chans[this.topic]};

root.RT=RT;
})(typeof window!=='undefined'?window:globalThis);

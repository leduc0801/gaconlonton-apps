#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện (không cần máy thật).
set -u
BID=com.leduc.nhaymay
APP=$(find build/sim -name "NhayMay.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js, giây chờ
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  SIMCTL_CHILD_NHAYMAY_DEMO="$2" xcrun simctl launch "$DEV" $BID >/dev/null
  sleep "${3:-6}"; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
# Hồ sơ mẫu chỉ có trong lần chụp này.
P="S=Object.assign(defState(),{name:'Gấu Mật',ava:'🐻',hat:'🎀',grade:2,stars:340,st:Object.assign(defState().st,{best:820,correct:156,bestStreak:14})});S.badges={first:'x',s5:'x',s10:'x',h100:'x',h300:'x',h600:'x',fast:'x',friend:'x',t100:'x',shop:'x'};S.mis={day:'',list:[]};"
shot 0_chon_ten "S=defState();onboard()"
shot 1_trang_chinh "${P}home()"
# Leo mây: trả lời đúng tự động vài câu để thấy nhân vật đã lên cao.
AUTO="var k=0,iv=setInterval(function(){if(!CUR||!CUR.r||!CUR.r.q||CUR.r.locked)return;var q=CUR.r.q,i=q.opts.findIndex(function(o){return o.v===q.ans});var b=document.querySelectorAll('.opt')[i];if(b)b.dispatchEvent(new Event('pointerdown'));if(++k>=N)clearInterval(iv)},700);"
shot 2_leo_may "${P}solo();var N=7;setTimeout(function(){${AUTO}},3400)" 13
shot 3_cao_hon "${P}solo();var N=26;setTimeout(function(){${AUTO}},3400)" 25
shot 4_ket_qua "${P}solo();var N=12;setTimeout(function(){${AUTO}},3400);setTimeout(function(){CUR.setEnd(Date.now()-1)},12500)" 15
shot 5_huy_hieu "${P}badgesScr()"
shot 6_cua_hang "${P}shop('ava')"
shot 7_choi_cung_ban "${P}friends()"
shot 8_hai_ban "${P}duoPlay([{ava:'🐱',grade:1,name:'Bạn 2'},{ava:'🐻',hat:'🎀',grade:2,name:'Gấu Mật'}])" 9
shot 9_vao_phong "${P}roomJoin('48')"
shot 10_phong_cho "${P}roomCreate()" 9
ls -la shots

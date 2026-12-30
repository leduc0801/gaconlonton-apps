#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện và làm ảnh App Store. Dữ liệu mẫu chỉ nằm trong máy giả lập.
set -u
BID=com.leduc.chillchill
APP=$(find build/sim -name "ChillChill.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
L=${1:-vi}; OUT=shots/$L; mkdir -p "$OUT"
shot(){ # tên, js
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  SIMCTL_CHILD_CHILL_LANG="$L" SIMCTL_CHILD_CHILL_DEMO="$2" xcrun simctl launch "$DEV" $BID >/dev/null
  sleep "${3:-5}"; xcrun simctl io "$DEV" screenshot "$OUT/$1.png" >/dev/null && echo "ok $1"; }
# lần đầu: xem lời mời bật nhắc
xcrun simctl terminate "$DEV" $BID 2>/dev/null; xcrun simctl uninstall "$DEV" $BID; xcrun simctl install "$DEV" "$APP"
SIMCTL_CHILD_CHILL_LANG="$L" xcrun simctl launch "$DEV" $BID >/dev/null; sleep 5; xcrun simctl io "$DEV" screenshot "$OUT/00_lan_dau.png" >/dev/null
DRAW="(function(){var r=pad.getBoundingClientRect(),W=r.width,H=r.height;function L(c,w,p){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(p[0]*W,p[1]*H);for(var i=2;i<p.length;i+=2)ctx.lineTo(p[i]*W,p[i+1]*H);ctx.stroke()}
L('#8fd3b4',6,[.5,.95,.5,.62,.49,.45]);L('#8fd3b4',6,[.5,.8,.4,.68,.36,.6]);L('#8fd3b4',6,[.5,.78,.6,.66,.64,.6]);
L('#f2799c',6,[.38,.2,.42,.38,.5,.45,.58,.38,.62,.2,.56,.3,.5,.16,.44,.3,.38,.2]);L('#f9c9d9',14,[.44,.32,.5,.38,.56,.32]);
L('#ffd966',6,[.8,.12,.84,.16,.8,.2,.76,.16,.8,.12]);L('#a9c6ff',6,[.15,.15,.2,.15]);dirty=true})();"
MOODS="for(var k=1;k<7;k++)moods[dayN-k]=[0,1,0,2,1,0][k-1];moods[dayN]=0;moodUI();"
shot 01_trang_dau "void 0"
shot 02_dem_ngay "Chill.go('count')"
shot 03_cau_vui "Chill.go('joke')"
shot 04_fun_fact "Chill.go('fact')"
shot 05_nhiem_vu "Chill.go('quest')"
shot 06_mon_an "Chill.go('food')"
shot 07_tam_trang "${MOODS}Chill.go('mood')"
shot 08_goc_ve "Chill.go('draw');setTimeout(function(){${DRAW}},600)" 6
shot 09_nhac "Chill.go('music')"
shot 10_bai_hat "Chill.go('song')"
shot 11_nhac_nho "Chill.go('remind');rem.on=true;rUI();document.getElementById('rTest').click()"
shot 13_bay_di_dau "Chill.go('trip');setTimeout(function(){document.getElementById('spin').click()},400)" 7
shot 12_phao_hoa "Chill.go('end');setInterval(function(){FX.show(3)},800)" 6
ls -la "$OUT"

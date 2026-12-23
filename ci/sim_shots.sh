#!/bin/bash
# Chụp ảnh + quay clip trên Simulator để tự kiểm tra đồ hoạ (không cần máy thật).
set -u
BID=com.leduc.thucuoikart
APP=$(find build/sim -name "ThuCuoi.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
run(){ # tên, demo, giây chờ trước khi chụp, giây quay (0 = không quay), tắt tính năng
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  SIMCTL_CHILD_THUCUOI_OFF="${5:-}" SIMCTL_CHILD_THUCUOI_DEMO="$2" xcrun simctl launch --console-pty "$DEV" $BID > "shots/$1.log" 2>&1 &
  LP=$!
  if [ "${4:-0}" != "0" ]; then
    sleep "$3"; xcrun simctl io "$DEV" recordVideo --codec=h264 --force "shots/$1.mp4" & RP=$!
    sleep "$4"; kill -INT $RP; wait $RP 2>/dev/null
  else sleep "$3"; fi
  xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"
  kill $LP 2>/dev/null; true
}
run 0_trang_chinh home 7
run 1_chon_thu pick 7
run 2a_xuat_phat race:keo 3
run 2_dua race:keo 9 12
run 2b_rung_nam race:nam 14
run 3_dua_sau race:keo 22
run 4_khong_lo item:giant:keo 11 5
run 5_phao_giay item:confetti:nam 11
run 6_lo_xo item:spring:bien 11
run 7_turbo item:turbo:keo 10
run 8_ban_nuoc item:balloon:bien 11
mkdir -p shots/crash; cp ~/Library/Logs/DiagnosticReports/*ThuCuoi* shots/crash/ 2>/dev/null || true
# bảng 15 bạn thú
run 9_ca_doan critters 8
ls -la shots

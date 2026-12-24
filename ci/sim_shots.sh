#!/bin/bash
# Chụp ảnh + quay clip trên Simulator để tự kiểm tra đồ hoạ (không cần máy thật).
set -u
BID=com.leduc.thucuoikart
APP=$(find build/sim -name "ThuCuoi.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro' in x['name'] and (('Max' in x['name']) == (sys.argv[1] == 'store'))];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])" "${SHOTSET:-check}")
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
if [ "${SHOTSET:-check}" = "store" ]; then
  # bộ ảnh App Store 6.9" (máy Pro Max): màn đua xoay ngang sau, trang chính/chọn thú để dọc
  run s9_duong tracks 7
  run s1_dua race:keo 13
  run s2_duong_tat race:keo:cutview 9
  run s3_sam_set item:thunder:hoa 10
  run s4_dem race:keo:night 10
  run s4b_dem race:hoa:night 12
  run s5_bien race:bien 15
  run s6_ket_qua race:nam:lap1 75
  run s7_trang_chinh home 6
  run s8_chon_thu pick 6
  run s9b_duong tracks 8
else
run 2_dua race:keo 12
run 9_bien_bao race:keo:cutsign 9
run 9b_trong_duong_tat race:keo:cutview 9
run 9c_tuyet_duong_tat race:tuyet:cutview 9
run 9d_vao_duong_tat race:hoa:cut 6.5
run 9e_vao_duong_tat race:keo:cut 7.2
run 10_nam race:nam 14
fi
mkdir -p shots/crash; cp ~/Library/Logs/DiagnosticReports/*ThuCuoi* shots/crash/ 2>/dev/null || true
# bảng 15 bạn thú
ls -la shots

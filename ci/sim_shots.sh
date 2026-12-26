#!/bin/bash
# Chụp màn hình app trên Simulator bằng dữ liệu minh hoạ (THUCHI_DEMO, không lưu).
set -u
APP=$(find build/sim -name "ThuChi.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, tab, report
  xcrun simctl terminate "$DEV" com.leduc.thuchigon 2>/dev/null
  SIMCTL_CHILD_THUCHI_DEMO=1 SIMCTL_CHILD_THUCHI_TAB="$2" SIMCTL_CHILD_THUCHI_REPORT="${3:-0}" SIMCTL_CHILD_THUCHI_PANE="${4:-0}" xcrun simctl launch "$DEV" com.leduc.thuchigon >/dev/null
  sleep "${5:-6}"; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
xcrun simctl terminate "$DEV" com.leduc.thuchigon 2>/dev/null
SIMCTL_CHILD_THUCHI_DEMO=1 SIMCTL_CHILD_THUCHI_WELCOME=1 xcrun simctl launch "$DEV" com.leduc.thuchigon >/dev/null
sleep 6; xcrun simctl io "$DEV" screenshot "shots/0_man_chao.png" >/dev/null && echo "ok 0_man_chao"
shot 1_ghi_nhanh 0
shot 2_so 1
shot 3_bao_cao_thang 2 0
shot 4_bao_cao_nam 2 1
shot 5_bao_cao_danh_muc 2 2
shot 6_tai_san 3
shot 7_cai_dat 4 0 0 10
shot 8_chuyen_tien 0 0 2
sleep 3
echo "== crash reports"; ls -t ~/Library/Logs/DiagnosticReports 2>/dev/null | head -5
for f in $(ls -t ~/Library/Logs/DiagnosticReports/ThuChi* 2>/dev/null | head -1); do head -c 4000 "$f"; done
ls -la shots

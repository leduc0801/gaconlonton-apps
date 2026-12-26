#!/bin/bash
# Chụp màn hình app trên Simulator bằng dữ liệu minh hoạ (LICH_DEMO, không lưu).
set -u
APP=$(find build/sim -name "LichGon.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, tab, scope, extra
  xcrun simctl terminate "$DEV" com.leduc.lichgon 2>/dev/null
  SIMCTL_CHILD_LICH_DEMO=1 SIMCTL_CHILD_LICH_TAB="$2" SIMCTL_CHILD_LICH_SCOPE="${3:-0}" SIMCTL_CHILD_LICH_SHEET="${4:-}" SIMCTL_CHILD_LICH_ONBOARD="${5:-0}" SIMCTL_CHILD_LICH_WEST="${6:-0}" SIMCTL_CHILD_LICH_ANCHOR="${7:-}" xcrun simctl launch "$DEV" com.leduc.lichgon >/dev/null
  sleep 6; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
shot 1_hom_nay 0
shot 2_lich_thang 1
shot 3_luu_y_ngay 2 0
shot 4_luu_y_thang 2 1
shot 5_luu_y_nam 2 2
shot 6_ngay_gio 3
shot 7_cai_dat 4
shot 8_chon_ngay 1 0 goodDays
shot 9_doi_ngay 1 0 convert
shot 0_chao 0 0 "" 1
shot w1_tay_ngay 2 0 "" 0 1
shot w2_tay_thang 2 1 "" 0 1
shot w3_tay_nam 2 2 "" 0 1
shot w4_hop_cung 2 0 "" 0 1 compat
shot w5_than_so 2 0 "" 0 1 numero
xcrun simctl ui "$DEV" appearance dark
shot d1_hom_nay_toi 0
shot d2_lich_toi 1
xcrun simctl ui "$DEV" appearance light
ls -la shots

#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện (không cần máy thật). Mỗi ảnh bắt đầu từ dữ liệu trống.
set -u
BID=com.leduc.giaido
APP=$(find build/sim -name "GiaiDo.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js, ngôn ngữ
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  xcrun simctl uninstall "$DEV" $BID >/dev/null 2>&1; xcrun simctl install "$DEV" "$APP"
  SIMCTL_CHILD_GIAIDO_DEMO="$2" xcrun simctl launch "$DEV" $BID -AppleLanguages "(${3:-vi})" -AppleLocale "${3:-vi}" >/dev/null
  sleep ${4:-6}; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
STARS="P.stars={khoi3:{intro:3,daisy:3,cross:2},thap:{n3:3}};save();"
shot 01_trang_chu "$STARS home()"
shot 02_ban_do_buoc "$STARS puzzle('khoi3')"
shot 03_ky_hieu "lesson('khoi3',0,3)"
shot 04_bai_goc_trang "lesson('khoi3',3,2)"
shot 05_luyen_goc_goi_y "practice('khoi3',3);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 06_luyen_2D "practice('khoi3',5);setTimeout(function(){document.getElementById('hintb').click();document.getElementById('v2d').click()},300)" vi 7
shot 07_thu_thach "extra('khoi3',0)"
shot 08_thap_ha_noi "practice('thap',1);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 09_chuc_mung "practice('khoi3',1);setTimeout(function(){celebrate('khoi3','daisy',3,null,function(){},function(){})},300)" vi 7
shot 10_cai_dat "settings()"
shot 11_giao_dien_B "P.theme='b';$STARS applyTheme();home()"
shot 12_giao_dien_C "P.theme='c';$STARS applyTheme();home()"
shot 13_giao_dien_B_luyen "P.theme='b';applyTheme();practice('khoi3',4);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 14_giao_dien_C_bai "P.theme='c';applyTheme();lesson('khoi3',4,1)"
shot 15_en_home "$STARS home()" en
shot 16_en_practice "practice('khoi3',3);setTimeout(function(){document.getElementById('hintb').click()},300)" en 7
shot 17_en_lesson "lesson('khoi3',1,1)" en
shot 18_truot_so "practice('truot',1);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 19_tat_den "practice('den',1);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 20_sudoku "practice('sudoku',1);setTimeout(function(){document.getElementById('hintb').click()},300)" vi 7
shot 21_trang_chu_cuon "$STARS home();setTimeout(function(){scrollTo(0,400)},200)" vi 7
shot 22_en_map "$STARS puzzle('khoi3')" en
shot 23_en_thap "practice('thap',1);setTimeout(function(){document.getElementById('hintb').click()},300)" en 7
shot 24_en_truot "practice('truot',1);setTimeout(function(){document.getElementById('hintb').click()},300)" en 7
shot 25_en_den "practice('den',1);setTimeout(function(){document.getElementById('hintb').click()},300)" en 7
shot 26_en_sudoku "practice('sudoku',1);setTimeout(function(){document.getElementById('hintb').click()},300)" en 7
shot 27_en_chuc_mung "practice('khoi3',1);setTimeout(function(){celebrate('khoi3','daisy',3,null,function(){},function(){})},300)" en 7
shot 28_cai_dat_cuon "settings();setTimeout(function(){scrollTo(0,2000)},200)" vi 7
ls -la shots

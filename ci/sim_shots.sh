#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện. Dữ liệu mẫu chỉ nằm trong bộ nhớ lần chụp.
set -u
APP=$(find build/sim -name "HocDuLieu.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js
  xcrun simctl terminate "$DEV" com.leduc.hocdulieu 2>/dev/null
  SIMCTL_CHILD_HOCDL_DEMO="$2" xcrun simctl launch "$DEV" com.leduc.hocdulieu >/dev/null
  sleep "${3:-5}"; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
MAU="save=function(){};KH.slice(0,3).forEach(function(k){k.bai.forEach(function(b){P.xong[b.id]=4});P.kt[k.id]=1});P.xong.b16=4;P.xong.b17=3;P.streak=6;P.last=key(new Date());P.dung=67;P.tong=78;P.sai['b12-1']=1;P.sai['b14-2']=2;"
shot 1_trang_hoc ""
shot 2_trang_hoc_dang_hoc "${MAU}home()"
shot 3_khoa "${MAU}khoa(KH[3])"
shot 4_the_bai "${MAU}lesson(KH[3].bai[2]);document.querySelector('.cta').click()"
shot 5_sql "${MAU}lesson(KH[6].bai[3]);for(var j=0;j<7;j++)document.querySelector('.cta').click()"
shot 6_cau_do "${MAU}quiz(KH[2].bai[0]);document.querySelector('#opts button[data-n=\"1\"]').click()"
shot 7_mo_khoa "${MAU}home();unlockSheet(KH[8])"
shot 8_on_tap "${MAU}tab='on';review()"
shot 9_sao "${MAU}me()"
shot 10_ket_qua "${MAU}quiz(KH[3].bai[2]);for(var j=0;j<4;j++){document.querySelector('#opts button[data-n=\"0\"]').click();document.querySelector('#aft .cta').click()}"
shot 11_kho "${MAU}me();kho()"
ls -la shots

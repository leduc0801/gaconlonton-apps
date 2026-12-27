#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện (không cần máy thật). Mỗi ảnh bắt đầu từ dữ liệu trống.
set -u
BID=com.leduc.vutru
APP=$(find build/sim -name "VuTru.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js, ngôn ngữ
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  xcrun simctl uninstall "$DEV" $BID >/dev/null 2>&1; xcrun simctl install "$DEV" "$APP"
  SIMCTL_CHILD_VUTRU_DEMO="$2" xcrun simctl launch "$DEV" $BID -AppleLanguages "(${3:-vi})" -AppleLocale "${3:-vi}" >/dev/null
  sleep 6; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
DONE="start();while(i<5){answer(i==2?(set[i].dap_an+1)%3:set[i].dap_an);if(++i<5)ask()}end();"
shot 01_hom_nay ""
shot 02_bai_doc "read(lessonOf(key(new Date())),'day')"
shot 03_bai_doc_2 "read(lessonOf(key(new Date())),'day');document.querySelector('.cta').click();document.querySelector('.cta').click()"
shot 04_cau_hoi "start()"
shot 05_tra_loi "start();answer(set[0].dap_an)"
shot 06_ket_qua "$DONE"
shot 07_da_hoc "$DONE home()"
shot 08_bai_hoc "P.read=BAIS.slice(0,9).map(function(b){return b.id});tab='hoc';learn()"
shot 09_bai_hoc_cuoi "P.read=BAIS.slice(0,9).map(function(b){return b.id});learn();scrollTo(0,900)"
shot 10_cai_dat "P.nhac={on:true,h:7,m:0};more()"
shot 11_giao_dien_B "P.theme='b';home()"
shot 12_giao_dien_C "P.theme='c';home()"
shot 13_giao_dien_B_cau "P.theme='b';start();answer(set[0].dap_an)"
shot 14_giao_dien_C_bai "P.theme='c';P.read=BAIS.slice(0,9).map(function(b){return b.id});learn()"
shot 15_en_home "" en
shot 16_en_cau_hoi "start();answer(set[0].dap_an)" en
shot 17_en_bai "read(lessonOf(key(new Date())),'day')" en
shot 18_en_cai_dat "more()" en
ls -la shots

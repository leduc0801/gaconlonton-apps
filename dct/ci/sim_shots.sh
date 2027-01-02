#!/bin/bash
# Chụp màn hình app Địa Chính Trị trên Simulator (không cần máy thật). Mỗi ảnh bắt đầu từ dữ liệu trống.
set -u
BID=com.leduc.diachinhtri
APP=$(find build/sim -name "DiaChinh.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
pip3 install --quiet --break-system-packages pillow 2>/dev/null || pip3 install --quiet pillow 2>/dev/null || true
shot(){ # tên, js, ngôn ngữ, giây chờ
  xcrun simctl terminate "$DEV" $BID 2>/dev/null
  xcrun simctl uninstall "$DEV" $BID >/dev/null 2>&1; xcrun simctl install "$DEV" "$APP"
  SIMCTL_CHILD_DCT_DEMO="$2" xcrun simctl launch "$DEV" $BID -AppleLanguages "(${3:-vi})" -AppleLocale "${3:-vi}" >/dev/null
  sleep ${4:-6}; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"
  # Ảnh trống (trang chưa kịp hiện) thì chụp lại một lần, chờ lâu hơn
  if python3 -c "import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert('L').resize((50,100));sys.exit(0 if len(set(im.getdata()))<80 else 1)" "shots/$1.png" 2>/dev/null; then
    [ "${5:-}" = again ] || { echo "trống, chụp lại $1"; shot "$1" "$2" "${3:-vi}" 12 again; }
  fi; }
SEED="P.read=ORDER.slice(0,11).map(function(b){return b.id});P.streak=4;P.best=6;P.last=key(new Date(Date.now()-864e5));P.dung=31;P.scores={'2026-12-28':4,'2026-12-29':5,'2026-12-30':3,'2026-12-31':4,'2027-01-01':5,'2027-01-02':4,'2027-01-03':5};P.tl=3;save();"
NEXT="setTimeout(function(){document.querySelector('.cta').click()},250);"
shot 01_hom_nay "$SEED home()"
shot 02_bai_hom_nay "$SEED read(lessonOf(key(new Date())),'day')"
shot 03_bai_hormuz "$SEED read(BY['hormuz'],'lib');$NEXT"
shot 04_cau_do "$SEED start();setTimeout(function(){answer(set[0].dap_an)},300)" vi 7
shot 05_ket_qua "$SEED start();[0,1,2,3,4].forEach(function(k){answer(k==2?(set[k].dap_an+1)%3:set[k].dap_an);if(k<4){i++;ask()}});end()" vi 7
shot 06_hanh_trinh "$SEED journeys()"
shot 07_bien "$SEED track('bien')"
shot 08_diem_nghen "$SEED so='eo';handbook()"
shot 09_dong_thoi_gian "$SEED so='moc';handbook()"
shot 10_xep_thoi_gian "$SEED xep();setTimeout(function(){var b=[].slice.call(document.querySelectorAll('.ord button'));var y=function(e){return SO.moc.find(function(m){return m[1]===e.querySelector('span').firstChild.textContent})[0]};b.sort(function(p,q){return y(p)-y(q)});b[0].click();b[1].click()},300)" vi 7
shot 11_cai_dat "$SEED more()"
shot 12_giao_dien_B "P.theme='b';$SEED home()"
shot 13_giao_dien_C "P.theme='c';$SEED journeys()"
shot 14_thuat_ngu "$SEED so='tu';handbook()"
shot 15_to_chuc "$SEED so='to';handbook()"
shot 16_en_home "$SEED home()" en
shot 17_en_bai "$SEED read(BY['malacca'],'lib');$NEXT" en
shot 18_en_hanh_trinh "$SEED journeys()" en
shot 19_en_so_tay "$SEED so='eo';handbook()" en
shot 20_en_cau_do "$SEED start();setTimeout(function(){answer(set[0].dap_an)},300)" en 7
shot 21_en_xep "$SEED xep();setTimeout(function(){var b=[].slice.call(document.querySelectorAll('.ord button'));var y=function(e){return SO.moc.find(function(m){return m[2]===e.querySelector('span').firstChild.textContent})[0]};b.sort(function(p,q){return y(p)-y(q)});b.forEach(function(e){e.click()})},300)" en 7
shot 22_en_cai_dat "$SEED more()" en
ls -la shots

#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện (không cần máy thật).
set -u
APP=$(find build/sim -name "SoVaSao.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js
  xcrun simctl terminate "$DEV" com.leduc.sovasao 2>/dev/null
  SIMCTL_CHILD_SOSAO_DEMO="$2" xcrun simctl launch "$DEV" com.leduc.sovasao >/dev/null
  sleep "${3:-6}"; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
shot 1_trang_chinh ""
shot 2_cau_hoi "start()"
shot 3_tra_loi "start();answer(set[0].dap_an)" 
shot 4_ket_qua "start();for(let n=0;n<5;n++){answer(n==1?(set[n].dap_an+1)%4:set[n].dap_an);i++};end()"
shot 5_da_choi "home()"
ls -la shots

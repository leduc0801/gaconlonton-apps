#!/bin/bash
# Chụp màn hình app trên Simulator để xem giao diện (không cần máy thật).
set -u
APP=$(find build/sim -name "BeVuiHocToan.app" -type d | head -1)
DEV=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'Pro Max' in x['name']];c=c or [x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')];print(c[-1]['udid'])")
echo "Simulator $DEV"; xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl status_bar "$DEV" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 || true
xcrun simctl install "$DEV" "$APP"
mkdir -p shots
shot(){ # tên, js
  xcrun simctl terminate "$DEV" com.leduc.bevuihoctoan 2>/dev/null
  SIMCTL_CHILD_BEVUI_DEMO="$2" xcrun simctl launch "$DEV" com.leduc.bevuihoctoan >/dev/null
  sleep "${3:-6}"; xcrun simctl io "$DEV" screenshot "shots/$1.png" >/dev/null && echo "ok $1"; }
shot 1_chon_nhan_vat "localStorage.clear();S=def();pickScreen()"
shot 2_chon_lop "S.theme='tm';gradeScreen()"
shot 3_ban_do "S.theme='tm';S.grade=1;G().done={0:1,1:1,2:1};G().best={0:3,1:2,2:3};home()"
shot 4_cau_hoi "S.theme='tm';S.grade=1;G().cur=null;start(3)"
shot 5_tra_loi_dung "S.theme='tm';S.grade=2;G().cur=null;start(2);setTimeout(function(){var q=G().cur.qs[0];var k=q.opts.findIndex(function(o){return o.v===q.ans});answer(k,document.querySelector('.opt[data-k=\"'+k+'\"]'))},300)" 4
shot 6_phi_cong "S.theme='pc';S.grade=3;G().cur=null;start(10)"
shot 7_doi_ten "S.theme='pc';S.grade=3;home();rename()"
shot 8_ket_thuc "S.theme='pc';S.grade=4;G().cur=null;start(0);var c=G().cur;c.score=10;c.i=9;c.locked=false;nextQ()" 5
ls -la shots

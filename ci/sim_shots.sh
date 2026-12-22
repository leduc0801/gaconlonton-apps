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
# flush bị tắt để ảnh chụp thử không làm sai số đếm
shot 2_cau_hoi "flush=function(){};start()"
shot 3_tra_loi "flush=function(){};start();answer(set[0].dap_an);P.queue=[];save()"
shot 4_ket_qua "flush=function(){};P.run=null;P.queue=[];start();while(i<5){answer(i==1?(set[i].dap_an+1)%4:set[i].dap_an);P.queue=[];save();if(++i<5)ask()}end()"
shot 5_da_choi "home()"
shot 6_tim_hieu "P.read=['mat-trang','kim-tinh','tho-tinh'];tab='hoc';learn();P.read=[];save()"
shot 7_bai_doc "read(HOC[3])"
shot 8_dua_hang "P.acc=null;tab='hang';rank()"
# Dữ liệu mẫu chỉ nằm trong bộ nhớ của lần chụp này, không gửi lên máy chủ và không lưu lại.
MAU="P.acc={vao:true,het:9e15,at:'',email:''};DUA.x={biet:'Sao Băng 27',ten:'Đức',hang:2,con:4,doi:3,het:null,dau:[],bang:[['Thỏ Ngọc 8',178],['Cú Đêm 41',164],['Sao Băng 27',152,1],['Số Pi 14',139],['Mèo Mun 63',120],['Hải Âu 5',104],['Tên Lửa 30',88],['Gió Mùa 12',70],['Cá Voi 9',52],['Kim Giờ 77',40],['Hạt Dẻ 3',25],['La Bàn 19',15]].map(function(a){return{n:a[0],d:a[1],toi:!!a[2]}}),nhom:{ten:'Hội Thỏ Ngọc',ma:'K7M2QX',tv:[{stt:1,n:'Minh',d:152,toi:true,ngay:[1,2,3]},{stt:2,n:'Lan',d:131,toi:false,ngay:[1,3]},{stt:3,n:'Hà',d:98,toi:false,ngay:[2,3]},{stt:4,n:'Bố Nam',d:74,toi:false,ngay:[1,2]}]}};tab='hang';"
shot 9_bang_hang "$MAU DUA.muc='hang';DUA.ve()"
shot 10_nhom "$MAU DUA.muc='nhom';DUA.ve()"
shot 11_rieng_tu "DUA.rieng(home)"
ls -la shots

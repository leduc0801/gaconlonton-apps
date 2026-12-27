#!/bin/bash
# Chụp ảnh màn hình App Store trên Simulator (chạy trên máy macOS của GitHub Actions).
# Ra: fastlane/screenshots/<locale>/*.png cho iPhone 6.9" và iPad 13".
set -euo pipefail
OUT=fastlane/screenshots
APP=build/dd/Build/Products/Debug-iphonesimulator/BirdUp.app
BID=com.leduc.birdup

xcodebuild build -project BirdUp.xcodeproj -scheme BirdUp -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build/dd \
  CODE_SIGNING_ALLOWED=NO -quiet

pick() { # $1 = regex tên máy; in UDID của máy mới nhất khớp
  xcrun simctl list devices available -j | python3 -c '
import json,re,sys
pat=re.compile(sys.argv[1]); best=None
for rt,devs in json.load(sys.stdin)["devices"].items():
    if "iOS" not in rt: continue
    ver=tuple(int(x) for x in re.findall(r"\d+", rt.split("iOS")[-1]))
    for d in devs:
        if pat.search(d["name"]):
            k=(ver,d["name"])
            if best is None or k>best[0]: best=(k,d["udid"],d["name"],rt)
if not best: sys.exit("no device for "+sys.argv[1])
print(best[1]); print(best[2], best[3], file=sys.stderr)' "$1"
}

shoot() { # $1 udid, $2 prefix, $3 locale thư mục, $4 ngôn ngữ app
  local U=$1 P=$2 LOC=$3 LG=$4
  xcrun simctl boot "$U" 2>/dev/null || true
  xcrun simctl bootstatus "$U" -b
  xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 || true
  xcrun simctl install "$U" "$APP"
  local i=1
  for spec in home:4 play:9 over:4 top:3 stats:3; do
    local mode=${spec%%:*} wait=${spec##*:}
    xcrun simctl terminate "$U" "$BID" 2>/dev/null || true
    xcrun simctl launch "$U" "$BID" -SNAP "$mode" -AppleLanguages "($LG)" >/dev/null
    sleep "$wait"
    mkdir -p "$OUT/$LOC"
    xcrun simctl io "$U" screenshot "$OUT/$LOC/${P}_0${i}_${mode}.png" >/dev/null
    i=$((i+1))
  done
  xcrun simctl shutdown "$U" || true
}

IP=$(pick 'iPhone .*Pro Max'); PAD=$(pick 'iPad Pro.*13')
shoot "$IP" iphone69 vi vi
shoot "$IP" iphone69 en-US en
shoot "$PAD" ipad13 vi vi
shoot "$PAD" ipad13 en-US en
sips -g pixelWidth -g pixelHeight "$OUT"/*/*.png | grep -E "png|pixel"

#!/bin/bash
# Chụp ảnh màn hình App Store trên Simulator (máy macOS của GitHub Actions), dữ liệu live.
# Ra: fastlane/screenshots/vi/*.png cho iPhone 6.9".
set -euo pipefail
OUT=fastlane/screenshots
APP=build/dd/Build/Products/Debug-iphonesimulator/VN30F.app
BID=com.leduc.vn30f

xcodebuild build -project VN30F.xcodeproj -scheme VN30F -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build/dd \
  CODE_SIGNING_ALLOWED=NO -quiet

pick() {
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

U=$(pick 'iPhone .*Pro Max')
xcrun simctl boot "$U" 2>/dev/null || true
xcrun simctl bootstatus "$U" -b
xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 || true
xcrun simctl install "$U" "$APP"
mkdir -p "$OUT/vi"
i=1
for mode in home signal indicators backtest settings; do
  xcrun simctl terminate "$U" "$BID" 2>/dev/null || true
  xcrun simctl launch "$U" "$BID" -SNAP "$mode" >/dev/null
  sleep 12
  xcrun simctl io "$U" screenshot "$OUT/vi/iphone69_0${i}_${mode}.png" >/dev/null
  i=$((i+1))
done
xcrun simctl shutdown "$U" || true
sips -g pixelWidth -g pixelHeight "$OUT"/vi/*.png | grep -E "png|pixel"

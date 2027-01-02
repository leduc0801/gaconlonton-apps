#!/usr/bin/env python3
"""Chép 5 icon (dct/ci/icon_src/{A..E}.png) vào Assets: icon chính (ICON_PRIMARY trong www/cauhinh.js) là AppIcon, còn lại là AppIcon-X.
Đồng thời tạo icons/X.png nhỏ cho màn Cài đặt và ghi danh sách icon phụ vào project.yml."""
import os, re, json, shutil
from PIL import Image
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = open(f"{D}/DiaChinh/www/cauhinh.js", encoding="utf-8").read()
P = re.search(r'ICON_PRIMARY = "(\w)"', cfg).group(1)
A = f"{D}/DiaChinh/Assets.xcassets"
for x in os.listdir(A):
    if x.startswith("AppIcon"): shutil.rmtree(f"{A}/{x}")
os.makedirs(f"{D}/DiaChinh/www/icons", exist_ok=True)
alts = []
for k in "ABCDE":
    name = "AppIcon" if k == P else f"AppIcon-{k}"
    if k != P: alts.append(name)
    os.makedirs(f"{A}/{name}.appiconset")
    Image.open(f"{D}/ci/icon_src/{k}.png").convert("RGB").save(f"{A}/{name}.appiconset/icon-1024.png")
    json.dump({"images": [{"filename": "icon-1024.png", "idiom": "universal", "platform": "ios", "size": "1024x1024"}], "info": {"author": "xcode", "version": 1}},
              open(f"{A}/{name}.appiconset/Contents.json", "w"), indent=1)
    Image.open(f"{D}/ci/icon_src/{k}.png").convert("RGB").resize((180, 180), Image.LANCZOS).save(f"{D}/DiaChinh/www/icons/{k}.png")
y = open(f"{D}/project.yml").read()
y = re.sub(r'ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES: ".*"', f'ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES: "{" ".join(alts)}"', y)
open(f"{D}/project.yml", "w").write(y)
pl = open(f"{D}/DiaChinh/Info.plist").read()
pl = re.sub(r'(<key>GCIconPrimary</key>\s*<string>)\w(</string>)', rf'\g<1>{P}\2', pl)
open(f"{D}/DiaChinh/Info.plist", "w").write(pl)
print("primary", P, "alts", alts)

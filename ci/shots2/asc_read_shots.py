#!/usr/bin/env python3
"""Tải ảnh màn hình đang dùng trên App Store (bản đang bán + bản mới nhất) của các app trong APPS, vào thư mục out/.
Chỉ đọc. Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8."""
import os, time, json, urllib.request, urllib.error, jwt
API = "https://api.appstoreconnect.apple.com"
APPS = os.environ.get("APPS", "com.leduc.phicongtoanhoc com.leduc.sovasao").split()
def tok():
    n = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": n, "exp": n + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def call(p):
    req = urllib.request.Request(API + p, headers={"Authorization": "Bearer " + tok()})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: return json.loads(r.read().decode())
    except urllib.error.HTTPError as e: print("HTTP", e.code, p, e.read().decode()[:300]); return {}
idx = []
for b in APPS:
    aid = call(f"/v1/apps?filter[bundleId]={b}")["data"][0]["id"]
    vers = call(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]
    for v in vers[:2]:
        vs, st = v["attributes"]["versionString"], v["attributes"]["appStoreState"]
        print(b, vs, st)
        for loc in call(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations?limit=50").get("data", []):
            lc = loc["attributes"]["locale"]
            sets = call(f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets?limit=50").get("data", [])
            for s in sets:
                t = s["attributes"]["screenshotDisplayType"]
                shots = call(f"/v1/appScreenshotSets/{s['id']}/appScreenshots?limit=20").get("data", [])
                for i, sh in enumerate(shots):
                    a = sh["attributes"]; ia = a.get("imageAsset") or {}
                    url = (ia.get("templateUrl") or "").replace("{w}", str(ia.get("width"))).replace("{h}", str(ia.get("height"))).replace("{f}", "png")
                    d = f"out/{b.split('.')[-1]}/{vs}/{lc}/{t}"; os.makedirs(d, exist_ok=True)
                    fn = f"{d}/{i+1:02d}.png"
                    try:
                        urllib.request.urlretrieve(url, fn); ok = True
                    except Exception as e: ok = False; print("  lỗi tải", e)
                    idx.append({"app": b, "ver": vs, "state": st, "locale": lc, "type": t, "n": i + 1, "w": ia.get("width"), "h": ia.get("height"), "file": fn if ok else None, "name": a.get("fileName")})
                print(f"  {lc} {t}: {len(shots)} ảnh")
os.makedirs("out", exist_ok=True); json.dump(idx, open("out/index.json", "w"), ensure_ascii=False, indent=1)

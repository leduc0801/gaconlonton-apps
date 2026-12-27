#!/usr/bin/env python3
"""Chỉ ĐỌC: liệt kê ngôn ngữ (locale) trên App Store Connect của mọi app — tên, phụ đề,
mô tả, từ khoá, có gì mới, ảnh chụp. Không ghi gì lên ASC. Kết quả mã hoá bằng ci/l10n/pub.pem."""
import os, time, json, urllib.request, urllib.error, subprocess, base64
import jwt
API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
OUT = {"generated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "apps": [], "errors": []}
def get_all(path):
    out, url = [], API + path
    while url:
        req = urllib.request.Request(url, headers={"Authorization": "Bearer " + TOK})
        try:
            with urllib.request.urlopen(req, timeout=120) as r: d = json.loads(r.read())
        except urllib.error.HTTPError as e:
            OUT["errors"].append([path, e.code, e.read().decode()[:300]]); break
        out += d.get("data", []); url = d.get("links", {}).get("next")
    return out
for a in get_all("/v1/apps?limit=200"):
    aid = a["id"]; at = a["attributes"]
    A = {"id": aid, "name": at["name"], "bundle": at["bundleId"], "primaryLocale": at.get("primaryLocale"), "appInfos": [], "versions": []}
    for i in get_all(f"/v1/apps/{aid}/appInfos"):
        locs = get_all(f"/v1/appInfos/{i['id']}/appInfoLocalizations")
        A["appInfos"].append({"state": i["attributes"].get("appStoreState") or i["attributes"].get("state"),
            "locs": {l["attributes"]["locale"]: {k: l["attributes"].get(k) for k in ("name", "subtitle", "privacyPolicyUrl")} for l in locs}})
    vers = get_all(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")
    for v in vers[:3]:
        V = {"version": v["attributes"]["versionString"], "state": v["attributes"]["appStoreState"], "locs": {}}
        for l in get_all(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations"):
            la = l["attributes"]; shots = {}
            for s in get_all(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets"):
                shots[s["attributes"]["screenshotDisplayType"]] = len(get_all(f"/v1/appScreenshotSets/{s['id']}/appScreenshots"))
            V["locs"][la["locale"]] = {k: la.get(k) for k in ("description", "keywords", "promotionalText", "whatsNew", "supportUrl", "marketingUrl")}
            V["locs"][la["locale"]]["shots"] = shots
        A["versions"].append(V)
    OUT["apps"].append(A)
open("/tmp/out.json", "w").write(json.dumps(OUT, ensure_ascii=False))
subprocess.run("openssl rand -hex 32 > /tmp/k && openssl enc -aes-256-cbc -pbkdf2 -salt -in /tmp/out.json -out /tmp/out.enc -pass file:/tmp/k && "
               "openssl pkeyutl -encrypt -pubin -inkey ci/l10n/pub.pem -in /tmp/k -out /tmp/k.enc", shell=True, check=True)
print("KEY_B64:" + base64.b64encode(open("/tmp/k.enc", "rb").read()).decode())
b = base64.b64encode(open("/tmp/out.enc", "rb").read()).decode()
for i in range(0, len(b), 8000): print("DATA_B64:" + b[i:i+8000])
print("apps:", len(OUT["apps"]), "errors:", len(OUT["errors"]))

#!/usr/bin/env python3
"""Chờ build của phiên bản WANT_VERSION xử lý xong (VALID) trước khi gửi duyệt. Env: ASC_*, BUNDLE_ID, WANT_VERSION."""
import os, sys, time, json, urllib.request, jwt
API = "https://api.appstoreconnect.apple.com"
def tok():
    n = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": n, "exp": n + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def get(p):
    return json.load(urllib.request.urlopen(urllib.request.Request(API + p, headers={"Authorization": "Bearer " + tok()})))
aid = get(f"/v1/apps?filter[bundleId]={os.environ['BUNDLE_ID']}")["data"][0]["id"]
want = os.environ["WANT_VERSION"]
for i in range(60):
    d = get(f"/v1/builds?filter[app]={aid}&filter[preReleaseVersion.version]={want}&sort=-uploadedDate&limit=1").get("data", [])
    st = d[0]["attributes"]["processingState"] if d else "chưa có"
    print(f"build {want}: {st}"); sys.stdout.flush()
    if st == "VALID": sys.exit(0)
    if st in ("FAILED", "INVALID"): sys.exit(1)
    time.sleep(30)
sys.exit(1)

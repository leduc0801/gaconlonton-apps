#!/usr/bin/env python3
"""Đăng ký Bundle ID (nếu chưa có) và kiểm tra app record trên App Store Connect.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID, APP_NAME. Exit 2 nếu chưa có app record."""
import os, sys, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
BID = os.environ["BUNDLE_ID"]
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:500]}

EXTRA = [x for x in os.environ.get("EXTRA_BUNDLES", "").split() if x]
for ident, nm in [(BID, os.environ.get("APP_NAME", "App"))] + [(BID + "." + x, os.environ.get("APP_NAME", "App") + " " + x) for x in EXTRA]:
    st, r = call("GET", f"/v1/bundleIds?filter[identifier]={ident}")
    ids = [b for b in r.get("data", []) if b["attributes"]["identifier"] == ident]
    if ids:
        print(f"Bundle ID {ident} đã có (id {ids[0]['id']})")
    else:
        st, r = call("POST", "/v1/bundleIds", {"data": {"type": "bundleIds", "attributes": {
            "identifier": ident, "name": nm, "platform": "IOS"}}})
        print(f"Tạo Bundle ID {ident}: HTTP {st} {json.dumps(r)[:300]}")
        if st >= 300:
            sys.exit(1)

wait = int(os.environ.get("WAIT_MINUTES", "0"))
deadline = time.time() + wait * 60
while True:
    now = int(time.time())
    TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                     os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
    st, r = call("GET", f"/v1/apps?filter[bundleId]={BID}")
    apps = r.get("data", [])
    if apps or time.time() >= deadline:
        break
    print("Chưa có app record, chờ 60 giây...", flush=True)
    time.sleep(60)
if apps:
    a = apps[0]["attributes"]
    print(f"App record: {a.get('name')} | id {apps[0]['id']} | locale {a.get('primaryLocale')} | sku {a.get('sku')}")
else:
    print(f"::warning::Chưa có app record cho {BID} trên App Store Connect (tạo ở Apps > + New App).")
    sys.exit(2)

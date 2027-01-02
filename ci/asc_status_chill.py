#!/usr/bin/env python3
"""In trạng thái các phiên bản App Store của Chill chill (chỉ đọc)."""
import os, time, json, urllib.request, jwt
API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def get(p):
    with urllib.request.urlopen(urllib.request.Request(API + p, headers={"Authorization": "Bearer " + TOK})) as r:
        return json.loads(r.read())
app = get(f"/v1/apps?filter[bundleId]={os.environ['BUNDLE_ID']}")["data"][0]["id"]
for v in get(f"/v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]:
    a = v["attributes"]; print("VERSION", a["versionString"], a["appStoreState"], a.get("createdDate"))
for b in get(f"/v1/builds?filter[app]={app}&sort=-uploadedDate&limit=5")["data"]:
    print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"])

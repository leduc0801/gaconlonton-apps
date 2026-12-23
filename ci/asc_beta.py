#!/usr/bin/env python3
"""Sau khi upload: tạo nhóm thử nội bộ "Nội bộ" (nhận mọi build) cho app và thêm các tester nội bộ
đang có ở nhóm nội bộ của các app khác trong tài khoản. Không gửi gì cho Apple duyệt.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID."""
import os, sys, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
BID = os.environ["BUNDLE_ID"]
GROUP = "Nội bộ"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            txt = r.read().decode()
            return r.status, (json.loads(txt) if txt else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:500]}

st, r = call("GET", f"/v1/apps?filter[bundleId]={BID}")
apps = r.get("data", [])
if not apps:
    print("::warning::Chưa có app record"); sys.exit(0)
app_id = apps[0]["id"]

st, r = call("GET", f"/v1/apps/{app_id}/betaGroups?limit=50")
mine = [g for g in r.get("data", []) if g["attributes"].get("isInternalGroup")]
if mine:
    gid = mine[0]["id"]; print(f"Nhóm nội bộ đã có: {mine[0]['attributes']['name']} ({gid})")
else:
    st, r = call("POST", "/v1/betaGroups", {"data": {"type": "betaGroups",
        "attributes": {"name": GROUP, "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
    print(f"Tạo nhóm {GROUP}: HTTP {st}")
    if st >= 300:
        print(json.dumps(r)[:400]); sys.exit(0)
    gid = r["data"]["id"]

# tester nội bộ ở các app khác (id tester gắn theo app, nên thêm lại bằng email)
cur = set()
st, r = call("GET", f"/v1/betaGroups/{gid}/betaTesters?limit=200")
for t in r.get("data", []):
    cur.add((t["attributes"].get("email") or "").lower())
emails = {}
st, r = call("GET", "/v1/betaGroups?filter[isInternalGroup]=true&limit=50")
for g in r.get("data", []):
    if g["id"] == gid:
        continue
    st2, r2 = call("GET", f"/v1/betaGroups/{g['id']}/betaTesters?limit=200")
    for t in r2.get("data", []):
        a = t["attributes"]; e = (a.get("email") or "").lower()
        if e and e not in cur:
            emails[e] = a
for e, a in sorted(emails.items()):
    st, r = call("POST", "/v1/betaTesters", {"data": {"type": "betaTesters",
        "attributes": {"email": e, "firstName": a.get("firstName") or "Tester", "lastName": a.get("lastName") or ""},
        "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}})
    print(f"Thêm tester nội bộ: HTTP {st}" + ("" if st < 300 else " " + json.dumps(r)[:300]))
if not emails:
    print("Không có tester mới cần thêm" if cur else "Không thấy tester nội bộ ở app khác")

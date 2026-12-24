#!/usr/bin/env python3
"""Gửi Apple duyệt bản đang soạn của APP_ID (đã điền hồ sơ bằng asc_apply.py).
Chờ build đúng phiên bản xử lý xong, gắn build, chép thông tin liên hệ duyệt từ bản đang bán nếu thiếu, rồi gửi.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APP_ID."""
import os, sys, time, json, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
def tok():
    n = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": n, "exp": n + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode(); return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:800]}
def need(st, r, what):
    print(f"{what}: HTTP {st}")
    if st >= 300: print("   ", json.dumps(r)[:800]); sys.exit(1)
    return r
aid = os.environ["APP_ID"]
vers = call("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")[1]["data"]
edit = [v for v in vers if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
live = [v for v in vers if v["attributes"]["appStoreState"] == "READY_FOR_SALE"][0]
vid, want = edit["id"], edit["attributes"]["versionString"]; print("Phiên bản", want)
for i in range(60):
    d = call("GET", f"/v1/builds?filter[app]={aid}&filter[preReleaseVersion.version]={want}&sort=-uploadedDate&limit=1")[1].get("data", [])
    st = d[0]["attributes"]["processingState"] if d else "chưa có"
    print("build:", st); sys.stdout.flush()
    if st == "VALID": break
    if st in ("FAILED", "INVALID"): sys.exit(1)
    time.sleep(30)
else:
    sys.exit(1)
bid = d[0]["id"]
need(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "gắn build " + d[0]["attributes"]["version"])
src = (call("GET", f"/v1/appStoreVersions/{live['id']}/appStoreReviewDetail")[1].get("data") or {}).get("attributes", {})
rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
attrs = {k: src.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail", "notes", "demoAccountRequired", "demoAccountName") if src.get(k) is not None}
if rd:
    cur = rd["attributes"]
    attrs = {k: v for k, v in attrs.items() if not cur.get(k)}
    if attrs: need(*call("PATCH", f"/v1/appStoreReviewDetails/{rd['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["id"], "attributes": attrs}}), "thông tin duyệt")
else:
    need(*call("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": attrs,
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "thông tin duyệt (mới)")
if src.get("demoAccountRequired"):
    print("::warning::Bản đang bán có tài khoản demo; mật khẩu không đọc được qua API.")
subs = call("GET", f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW")[1].get("data", [])
sid = subs[0]["id"] if subs else need(*call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
        "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}}), "tạo lượt duyệt")["data"]["id"]
if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
    need(*call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
        "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "thêm phiên bản")
r = need(*call("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}), "GỬI DUYỆT")
print("Trạng thái:", r.get("data", {}).get("attributes", {}).get("state"))

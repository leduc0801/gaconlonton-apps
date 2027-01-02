#!/usr/bin/env python3
"""Thử từng tên trong ci/names.json trên bản địa hoá vi và en-US của app (App Store Connect báo lỗi nếu tên đã có app khác dùng),
ghi kết quả, rồi đặt lại tên đầu tiên còn trống. Không gửi gì cho Apple duyệt."""
import os, sys, json, time, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
BID = os.environ["BUNDLE_ID"]
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def call(m, p, b=None):
    req = urllib.request.Request(API + p, data=json.dumps(b).encode() if b is not None else None, method=m,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode(); return r.status, (json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:400]}
NAMES = json.load(open(os.path.join(os.path.dirname(__file__), "names.json"), encoding="utf-8"))
st, r = call("GET", f"/v1/apps?filter[bundleId]={BID}")
if not r.get("data"): print("::warning::Chưa có app record"); sys.exit(2)
app = r["data"][0]["id"]
st, r = call("GET", f"/v1/apps/{app}/appInfos")
info = [i for i in r["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
def locs():
    st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")
    return {x["attributes"]["locale"]: (x["id"], x["attributes"]["name"]) for x in r["data"]}
L = locs(); print("hiện tại:", {k: v[1] for k, v in L.items()})
res = {}
for vi, en in NAMES:
    for loc, nm in (("vi", vi), ("en-US", en)):
        L = locs()
        if loc in L:
            st, r = call("PATCH", f"/v1/appInfoLocalizations/{L[loc][0]}", {"data": {"type": "appInfoLocalizations", "id": L[loc][0], "attributes": {"name": nm}}})
        else:
            st, r = call("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": {"locale": loc, "name": nm},
                          "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info}}}}})
        ok = st < 300
        res[f"{loc}|{nm}"] = "TRỐNG" if ok else "ĐÃ CÓ NGƯỜI DÙNG / LỖI " + json.dumps(r)[:200]
        print(f"{loc:6} {nm!r:40} -> {res[f'{loc}|{nm}']}")
# đặt lại tên đầu tiên còn trống cho cả hai ngôn ngữ
for vi, en in NAMES:
    if res.get(f"vi|{vi}") == "TRỐNG" and res.get(f"en-US|{en}") == "TRỐNG":
        L = locs()
        for loc, nm in (("vi", vi), ("en-US", en)):
            call("PATCH", f"/v1/appInfoLocalizations/{L[loc][0]}", {"data": {"type": "appInfoLocalizations", "id": L[loc][0], "attributes": {"name": nm}}})
        print("Đặt lại tên:", vi, "/", en); break

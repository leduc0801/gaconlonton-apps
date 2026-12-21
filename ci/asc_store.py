#!/usr/bin/env python3
"""Điền hồ sơ App Store cho phiên bản đang soạn (không gửi duyệt, không khai báo độ tuổi/quyền riêng tư):
mô tả, từ khoá, phụ đề, link hỗ trợ/quyền riêng tư, copyright, danh mục, ảnh chụp màn hình iPhone 6.9", gắn build mới nhất.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID. Arg: thư mục ảnh."""
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
BID = os.environ["BUNDLE_ID"]
SHOTS = sys.argv[1]
META = json.load(open(os.path.join(os.path.dirname(__file__), "store_meta.json"), encoding="utf-8"))
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
FAIL = []

def call(method, path, body=None, url=None, raw=None, headers=None):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    h = headers or {"Authorization": "Bearer " + TOK, "Content-Type": "application/json"}
    req = urllib.request.Request(url or (API + path), data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode() if r.status != 204 else ""
            return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:600]}

def ok(st, r, what):
    print(f"{what}: HTTP {st}")
    if st >= 300:
        print("   ", json.dumps(r)[:600]); FAIL.append(what)

st, r = call("GET", f"/v1/apps?filter[bundleId]={BID}")
app_id = r["data"][0]["id"]

# version đang soạn
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
ver = [v for v in r["data"] if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
vid = ver["id"]; print("Version", ver["attributes"]["versionString"], vid)
ok(*call("PATCH", f"/v1/appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid, "attributes": {
    "copyright": META["copyright"], "releaseType": "AFTER_APPROVAL"}}}), "copyright")

# build mới nhất đã xử lý xong
st, r = call("GET", f"/v1/builds?filter[app]={app_id}&filter[processingState]=VALID&sort=-uploadedDate&limit=1")
if r.get("data"):
    bid = r["data"][0]["id"]; print("Build", r["data"][0]["attributes"]["version"])
    ok(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "attach build")

# app info: danh mục + bản địa hoá
st, r = call("GET", f"/v1/apps/{app_id}/appInfos")
info = [i for i in r["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
ok(*call("PATCH", f"/v1/appInfos/{info}", {"data": {"type": "appInfos", "id": info, "relationships": {
    "primaryCategory": {"data": {"type": "appCategories", "id": META["primaryCategory"]}}}}}), "category")
st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")
ilocs = {x["attributes"]["locale"]: x["id"] for x in r["data"]}
for loc, m in META["locales"].items():
    attrs = {"subtitle": m["subtitle"], "privacyPolicyUrl": META["privacyPolicyUrl"]}
    if loc in ilocs:
        ok(*call("PATCH", f"/v1/appInfoLocalizations/{ilocs[loc]}", {"data": {"type": "appInfoLocalizations", "id": ilocs[loc], "attributes": attrs}}), f"info {loc}")

# version localizations
st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")
vlocs = {x["attributes"]["locale"]: x["id"] for x in r["data"]}
for loc, m in META["locales"].items():
    attrs = {"description": m["description"], "keywords": m["keywords"], "promotionalText": m["promotionalText"], "supportUrl": META["supportUrl"]}
    if loc in vlocs:
        st, rr = call("PATCH", f"/v1/appStoreVersionLocalizations/{vlocs[loc]}", {"data": {"type": "appStoreVersionLocalizations", "id": vlocs[loc], "attributes": attrs}})
    else:
        st, rr = call("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": dict(attrs, locale=loc),
                      "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
        if st < 300: vlocs[loc] = rr["data"]["id"]
    ok(st, rr, f"version {loc}")

# ảnh chụp màn hình (thay bộ cũ)
for loc, lid in vlocs.items():
    st, r = call("GET", f"/v1/appStoreVersionLocalizations/{lid}/appScreenshotSets")
    sets = {s["attributes"]["screenshotDisplayType"]: s["id"] for s in r.get("data", [])}
    sid = sets.get("APP_IPHONE_67")
    if not sid:
        st, r = call("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
                     "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": lid}}}}})
        ok(st, r, f"screenshot set {loc}")
        if st >= 300: continue
        sid = r["data"]["id"]
    st, r = call("GET", f"/v1/appScreenshotSets/{sid}/appScreenshots")
    for old in r.get("data", []):
        call("DELETE", f"/v1/appScreenshots/{old['id']}")
    for fn in META["screenshots"]:
        p = os.path.join(SHOTS, fn); data = open(p, "rb").read()
        st, r = call("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": fn, "fileSize": len(data)},
                     "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sid}}}}})
        if st >= 300: ok(st, r, f"shot {loc} {fn}"); continue
        shot = r["data"]
        for op in shot["attributes"]["uploadOperations"]:
            chunk = data[op["offset"]:op["offset"] + op["length"]]
            hh = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
            call(op["method"], None, url=op["url"], raw=chunk, headers=hh)
        ok(*call("PATCH", f"/v1/appScreenshots/{shot['id']}", {"data": {"type": "appScreenshots", "id": shot["id"], "attributes": {
            "uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}}), f"shot {loc} {fn}")

print("XONG" if not FAIL else f"::warning::Lỗi ở: {FAIL}")

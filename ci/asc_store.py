#!/usr/bin/env python3
"""Hồ sơ App Store cho app sticker iMessage. STEP=prep: điền hồ sơ (không gửi). STEP=submit: gửi Apple duyệt. STEP=cancel: rút.
STEP=read: chỉ đọc trạng thái. Mô tả, từ khoá, phụ đề, link, copyright, danh mục Stickers, ảnh iMessage iPhone 6.7" + iPad 12.9",
gắn build mới nhất, độ tuổi, liên hệ duyệt. Giá + quốc gia chỉ đặt khi meta có "price": "free".
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID, APP (gacon|dino)."""
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
BID = os.environ["BUNDLE_ID"]
APPK = os.environ["APP"]
BASE = os.path.join(os.path.dirname(__file__), "store", APPK)
SHOTS = os.path.join(BASE, "shots")
STEP = os.environ.get("STEP", "prep")
META = json.load(open(os.path.join(BASE, "meta.json"), encoding="utf-8"))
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
print("App", app_id)
if STEP == "cancel":
    st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[platform]=IOS&limit=10")
    for rs in r.get("data", []):
        stt = rs["attributes"]["state"]; print("reviewSubmission", rs["id"], stt)
        if stt in ("WAITING_FOR_REVIEW", "IN_REVIEW", "READY_FOR_REVIEW"):
            ok(*call("PATCH", f"/v1/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"canceled": True}}}), "cancel")
    sys.exit(0)
if STEP == "read":
    st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
    for v in r.get("data", []): print("version", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    st, r = call("GET", f"/v1/builds?filter[app]={app_id}&sort=-uploadedDate&limit=3")
    for b in r.get("data", []): print("build", b["attributes"]["version"], b["attributes"]["processingState"])
    st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&limit=5")
    for x in r.get("data", []): print("reviewSubmission", x["id"], x["attributes"]["state"])
    sys.exit(0)
if STEP == "submit":
    ok(*call("PATCH", f"/v1/apps/{app_id}", {"data": {"type": "apps", "id": app_id, "attributes": {
        "contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}}), "content rights")
    exec(open(os.path.join(os.path.dirname(__file__), "asc_submit.py"), encoding="utf-8").read()); sys.exit(0)

# version đang soạn
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
ver = [v for v in r["data"] if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
vid = ver["id"]; print("Version", ver["attributes"]["versionString"], vid)
ok(*call("PATCH", f"/v1/appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid, "attributes": {
    "copyright": META["copyright"], "releaseType": "AFTER_APPROVAL"}}}), "copyright")

# build mới nhất đã xử lý xong
st, r = call("GET", f"/v1/builds?filter[app]={app_id}&filter[processingState]=VALID&limit=20")
if r.get("data"):
    top = max(r["data"], key=lambda b: int(b["attributes"]["version"]))  # bản số lớn nhất
    bid = top["id"]; print("Build", top["attributes"]["version"])
    ok(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "attach build")

# app info: danh mục + bản địa hoá
st, r = call("GET", f"/v1/apps/{app_id}/appInfos")
info = [i for i in r["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
st, rc = call("GET", "/v1/appCategories?filter[platforms]=IOS&limit=200&include=subcategories")
print("categories:", [c["id"] for c in rc.get("data", [])])
print("sub:", sorted(x["id"] for x in rc.get("included", []) if x["id"].startswith("STICK")))
c0, c1, c2 = META["category"]
ok(*call("PATCH", f"/v1/appInfos/{info}", {"data": {"type": "appInfos", "id": info, "relationships": {
    "primaryCategory": {"data": {"type": "appCategories", "id": c0}},
    "primarySubcategoryOne": {"data": {"type": "appCategories", "id": c1}},
    "primarySubcategoryTwo": {"data": {"type": "appCategories", "id": c2}}}}}), "category")
st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")
ilocs = {x["attributes"]["locale"]: x["id"] for x in r["data"]}
for loc, m in META["locales"].items():
    attrs = {"subtitle": m["subtitle"], "privacyPolicyUrl": META["privacyPolicyUrl"]}
    if m.get("name"): attrs["name"] = m["name"]
    if loc in ilocs:
        ok(*call("PATCH", f"/v1/appInfoLocalizations/{ilocs[loc]}", {"data": {"type": "appInfoLocalizations", "id": ilocs[loc], "attributes": attrs}}), f"info {loc}")
    else:
        ok(*call("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": dict(attrs, locale=loc),
            "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info}}}}}), f"info {loc} (new)")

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

# ảnh chụp màn hình iMessage (thay bộ cũ)
SETS = {"IMESSAGE_APP_IPHONE_67": "iphone", "IMESSAGE_APP_IPAD_PRO_3GEN_129": "ipad",
        "APP_IPHONE_67": "iphone", "APP_IPAD_PRO_3GEN_129": "ipad"}  # Apple đòi cả bộ ảnh thường khi nộp
for loc, lid in vlocs.items():
    st, r = call("GET", f"/v1/appStoreVersionLocalizations/{lid}/appScreenshotSets")
    sets = {s_["attributes"]["screenshotDisplayType"]: s_["id"] for s_ in r.get("data", [])}
    for dtype, dev in SETS.items():
        sid = sets.get(dtype)
        if not sid:
            st, r = call("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": dtype},
                         "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": lid}}}}})
            ok(st, r, f"screenshot set {loc} {dtype}")
            if st >= 300: continue
            sid = r["data"]["id"]
        st, r = call("GET", f"/v1/appScreenshotSets/{sid}/appScreenshots")
        for old in r.get("data", []):
            call("DELETE", f"/v1/appScreenshots/{old['id']}")
        for n in (1, 2, 3):
            fn = f"{dev}_{n}.png"; p = os.path.join(SHOTS, loc, fn); data = open(p, "rb").read()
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


# ===== phần thêm: bản quyền nội dung, độ tuổi, liên hệ duyệt, giá, quốc gia =====
st, r = call("GET", "/v1/apps?filter[bundleId]=com.leduc.bevuihoctoan")
ref_app = r["data"][0]["id"]
st, r = call("GET", f"/v1/apps/{ref_app}/appInfos")
ref_info = r["data"][0]["id"]
st, ra = call("GET", f"/v1/appInfos/{ref_info}/ageRatingDeclaration")
st, rb = call("GET", f"/v1/appInfos/{info}/ageRatingDeclaration")
if ra.get("data") and rb.get("data"):
    attrs = {k: v for k, v in ra["data"]["attributes"].items() if v is not None and k != "ageRatingOverride"}
    print("age values:", json.dumps(attrs))
    print("age attrs:", sorted(attrs))
    ok(*call("PATCH", f"/v1/ageRatingDeclarations/{rb['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": rb["data"]["id"], "attributes": attrs}}), "age rating")
else:
    FAIL.append("age rating read")

st, r = call("GET", f"/v1/apps/{ref_app}/appStoreVersions?limit=3")
ref_v = r["data"][0]["id"]
st, rd = call("GET", f"/v1/appStoreVersions/{ref_v}/appStoreReviewDetail")
contact = {k: v for k, v in (rd.get("data") or {}).get("attributes", {}).items() if k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail") and v}
print("contact fields copied:", sorted(contact))
attrs = dict(contact, demoAccountRequired=False, notes=META["reviewNotes"])
st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
if r.get("data"):
    rid = r["data"]["id"]
    ok(*call("PATCH", f"/v1/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": attrs}}), "review detail")
else:
    ok(*call("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": attrs,
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "review detail")

if META.get("price") != "free":
    print("Chưa đặt giá/quốc gia (chờ anh Đức chọn)."); print("XONG" if not FAIL else f"::warning::Lỗi ở: {FAIL}"); sys.exit(0)
# giá: miễn phí
st, r = call("GET", f"/v1/apps/{app_id}/appPriceSchedule")
has_price = st < 300 and r.get("data")
st, r = call("GET", f"/v1/apps/{app_id}/appPricePoints?filter[territory]=USA&limit=200")
free = [p for p in r.get("data", []) if float(p["attributes"].get("customerPrice") or 1) == 0.0]
if free:
    ok(*call("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {
        "app": {"data": {"type": "apps", "id": app_id}},
        "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
        "manualPrices": {"data": [{"type": "appPrices", "id": "${p0}"}]}}},
        "included": [{"type": "appPrices", "id": "${p0}", "attributes": {"startDate": None},
                      "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free[0]["id"]}}}}]}), "price free")
else:
    FAIL.append("price point")

# quốc gia: giống Bé vui học Toán (không có Trung Quốc)
st, r = call("GET", f"/v1/apps/{ref_app}/appAvailabilityV2")
terr = []
if r.get("data"):
    aid = r["data"]["id"]; url = f"/v2/appAvailabilities/{aid}/territoryAvailabilities?limit=200&include=territory"
    while url:
        st, rr = call("GET", url.replace("https://api.appstoreconnect.apple.com", ""))
        for t in rr.get("data", []):
            if t["attributes"].get("available"):
                terr.append(t["relationships"]["territory"]["data"]["id"])
        url = rr.get("links", {}).get("next")
terr = [t for t in terr if t != "CHN"]
print("territories:", len(terr))
st, r = call("GET", f"/v1/apps/{app_id}/appAvailabilityV2")
if st < 300 and r.get("data"):
    print("availability already set")
elif terr:
    st, rt = call("GET", "/v1/territories?limit=200")
    allt = [t["id"] for t in rt.get("data", [])]
    print("all territories:", len(allt))
    inc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": t in terr},
            "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for i, t in enumerate(allt)]
    ok(*call("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": False},
        "relationships": {"app": {"data": {"type": "apps", "id": app_id}},
                          "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": x["id"]} for x in inc]}}},
        "included": inc}), "availability")
else:
    FAIL.append("territories read")

print("XONG" if not FAIL else f"::warning::Lỗi ở: {FAIL}")

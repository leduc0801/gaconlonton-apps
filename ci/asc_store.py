#!/usr/bin/env python3
"""Hồ sơ App Store cho Số & Sao.
  asc_store.py dien <thư mục ảnh>  : mô tả, danh mục, độ tuổi, quốc gia, liên hệ duyệt, ảnh, build mới nhất. KHÔNG gửi duyệt.
  asc_store.py gui                 : kiểm tra đủ hồ sơ, gắn build mới nhất rồi GỬI APPLE DUYỆT.
Quyền riêng tư (App Privacy) không có trong API, phải khai trên trang App Store Connect.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID, PHONE_FROM (app cùng tài khoản để lấy liên hệ duyệt),
DUYET_MA (mã của tài khoản duyệt, để trống thì bỏ qua)."""
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt

API, ACT = "https://api.appstoreconnect.apple.com", sys.argv[1]
META = json.load(open(os.path.join(os.path.dirname(__file__), "store_meta.json"), encoding="utf-8"))
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
FAIL = []

def call(method, path, body=None, url=None, raw=None, headers=None):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url or API + path, data=data, method=method,
                                 headers=headers or {"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode()
            return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:3000]}

def ok(what, res):
    st, r = res
    print(f"{what}: HTTP {st}")
    if st >= 300:
        print("   ", r.get("body", r)); FAIL.append(what)
    return r

def res(kind, id_=None, attrs=None, **rel):
    d = {"type": kind}
    if id_: d["id"] = id_
    if attrs: d["attributes"] = attrs
    if rel: d["relationships"] = {k: {"data": {"type": t, "id": i}} for k, (t, i) in rel.items()}
    return {"data": d}

def app_id(b): return call("GET", f"/v1/apps?filter[bundleId]={b}")[1]["data"][0]["id"]
def finish():
    print("XONG" if not FAIL else f"::error::Lỗi ở: {FAIL}"); sys.exit(1 if FAIL else 0)

aid = app_id(os.environ["BUNDLE_ID"])
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY")
ver = [v for v in call("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=5")[1]["data"] if v["attributes"]["appStoreState"] in EDIT][0]
vid = ver["id"]; print("Phiên bản", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
builds = call("GET", f"/v1/builds?filter[app]={aid}&filter[processingState]=VALID&sort=-uploadedDate&limit=1")[1]["data"]
print("Build mới nhất:", builds[0]["attributes"]["version"])
ok("gắn build", call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": builds[0]["id"]}}))
# Thông tin duyệt: liên hệ lấy từ app khác của chính tài khoản, không in ra log
src = {}
for v in call("GET", f"/v1/apps/{app_id(os.environ['PHONE_FROM'])}/appStoreVersions?limit=5")[1].get("data", []):
    a = (call("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")[1].get("data") or {}).get("attributes", {})
    if a.get("contactPhone"): src = a; break
rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
attrs = {"notes": META["notes"], **{k: src.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail") if src.get(k)}}
ma = os.environ.get("DUYET_MA", "")
if ma: attrs.update(demoAccountRequired=True, demoAccountName="apple.review@sovasao.test", demoAccountPassword=ma)
ok("thông tin duyệt", call("PATCH", f"/v1/appStoreReviewDetails/{rd['id']}", res("appStoreReviewDetails", rd["id"], attrs)) if rd
   else call("POST", "/v1/appStoreReviewDetails", res("appStoreReviewDetails", None, attrs, appStoreVersion=("appStoreVersions", vid))))

def mo_ban():
    """Miễn phí, và không bán ở Trung Quốc đại lục (nơi đó đòi số ICP cùng tờ khai riêng)."""
    st, r = call("GET", f"/v1/appPriceSchedules/{aid}/manualPrices?limit=1")
    if st == 200 and r.get("data"): print("Giá: đã có")
    else:
        free = [p for p in call("GET", f"/v1/apps/{aid}/appPricePoints?filter[territory]=USA&limit=200")[1]["data"] if float(p["attributes"]["customerPrice"]) == 0][0]["id"]
        ok("giá miễn phí", call("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {
            "app": {"data": {"type": "apps", "id": aid}}, "baseTerritory": {"data": {"type": "territories", "id": "USA"}}, "manualPrices": {"data": [{"type": "appPrices", "id": "${gia}"}]}}},
            "included": [{"type": "appPrices", "id": "${gia}", "attributes": {"startDate": None}, "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free}}}}]}))
    st, r = call("GET", f"/v2/appAvailabilities/{aid}/territoryAvailabilities?include=territory&limit=200")
    for t in r.get("data", []):
        if t["relationships"]["territory"]["data"]["id"] == "CHN" and t["attributes"]["available"]:
            ok("bỏ Trung Quốc đại lục", call("PATCH", f"/v1/territoryAvailabilities/{t['id']}", res("territoryAvailabilities", t["id"], {"available": False})))
    print("Số nơi bán:", sum(bool(t["attributes"]["available"]) for t in r.get("data", [])), "(trước khi bỏ Trung Quốc)")

if ACT == "gui":
    mo_ban()
    rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1]["data"]["attributes"]
    if not rd.get("demoAccountRequired") or not rd.get("demoAccountName"): FAIL.append("chưa có tài khoản cho người duyệt")
    if not META["policyUrl"]: FAIL.append("chưa có link quyền riêng tư")
    ok("cách phát hành", call("PATCH", f"/v1/appStoreVersions/{vid}", res("appStoreVersions", vid, {"releaseType": META["releaseType"]})))
    info = [i for i in call("GET", f"/v1/apps/{aid}/appInfos")[1]["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
    for x in call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")[1]["data"]:
        ok("link quyền riêng tư", call("PATCH", f"/v1/appInfoLocalizations/{x['id']}", res("appInfoLocalizations", x["id"], {"privacyPolicyUrl": META["policyUrl"]})))
    for x in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")[1]["data"]:
        ok("link hỗ trợ", call("PATCH", f"/v1/appStoreVersionLocalizations/{x['id']}", res("appStoreVersionLocalizations", x["id"], {"supportUrl": META["policyUrl"]})))
    if FAIL: finish()
    subs = call("GET", f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW")[1].get("data", [])
    if not subs:
        subs = [ok("tạo lượt duyệt", call("POST", "/v1/reviewSubmissions", res("reviewSubmissions", None, {"platform": "IOS"}, app=("apps", aid)))).get("data")]
        if FAIL: finish()
    sid = subs[0]["id"]
    if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
        ok("thêm phiên bản", call("POST", "/v1/reviewSubmissionItems", res("reviewSubmissionItems", None, None, reviewSubmission=("reviewSubmissions", sid), appStoreVersion=("appStoreVersions", vid))))
    if FAIL: finish()
    r = ok("GỬI DUYỆT", call("PATCH", f"/v1/reviewSubmissions/{sid}", res("reviewSubmissions", sid, {"submitted": True})))
    print("Trạng thái:", r.get("data", {}).get("attributes", {}).get("state")); finish()

# ---- Điền hồ sơ ----
vi = META["vi"]
ok("bản quyền, cách phát hành", call("PATCH", f"/v1/appStoreVersions/{vid}", res("appStoreVersions", vid, {"copyright": META["copyright"], "releaseType": META["releaseType"]})))
ok("nội dung bên thứ ba", call("PATCH", f"/v1/apps/{aid}", res("apps", aid, {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"})))
info = [i for i in call("GET", f"/v1/apps/{aid}/appInfos")[1]["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
ok("danh mục", call("PATCH", f"/v1/appInfos/{info}", res("appInfos", info, None, primaryCategory=("appCategories", META["primaryCategory"]))))
ok("độ tuổi", call("PATCH", f"/v1/ageRatingDeclarations/{info}", res("ageRatingDeclarations", info, META["age"])))
for x in call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")[1]["data"]:
    a = {"subtitle": vi["subtitle"]}
    if META["policyUrl"]: a["privacyPolicyUrl"] = META["policyUrl"]
    ok("phụ đề", call("PATCH", f"/v1/appInfoLocalizations/{x['id']}", res("appInfoLocalizations", x["id"], a)))
st, r = call("GET", f"/v1/apps/{aid}/appAvailabilityV2")
if st == 200 and r.get("data"): print("Quốc gia: đã có, giữ nguyên")
else:
    terr = [t["id"] for t in call("GET", "/v1/territories?limit=200")[1]["data"]]
    ids = [f"${{t{n}}}" for n in range(len(terr))]
    ok(f"mở {len(terr)} quốc gia", call("POST", "/v2/appAvailabilities", {
        "data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True}, "relationships": {
            "app": {"data": {"type": "apps", "id": aid}}, "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": n} for n in ids]}}},
        "included": [{"type": "territoryAvailabilities", "id": n, "attributes": {"available": True}, "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for n, t in zip(ids, terr)]}))
loc = [x for x in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")[1]["data"] if x["attributes"]["locale"] == "vi"][0]["id"]
a = {k: vi[k] for k in ("description", "keywords", "promotionalText")}
if META["policyUrl"]: a["supportUrl"] = META["policyUrl"]
ok("mô tả", call("PATCH", f"/v1/appStoreVersionLocalizations/{loc}", res("appStoreVersionLocalizations", loc, a)))
sets = {s["attributes"]["screenshotDisplayType"]: s["id"] for s in call("GET", f"/v1/appStoreVersionLocalizations/{loc}/appScreenshotSets")[1].get("data", [])}
sid = sets.get("APP_IPHONE_67") or ok("bộ ảnh", call("POST", "/v1/appScreenshotSets", res("appScreenshotSets", None, {"screenshotDisplayType": "APP_IPHONE_67"}, appStoreVersionLocalization=("appStoreVersionLocalizations", loc))))["data"]["id"]
for old in call("GET", f"/v1/appScreenshotSets/{sid}/appScreenshots")[1].get("data", []): call("DELETE", f"/v1/appScreenshots/{old['id']}")
for n in META["screenshots"]:
    data = open(os.path.join(sys.argv[2], n + ".jpg"), "rb").read()
    r = ok(f"ảnh {n}", call("POST", "/v1/appScreenshots", res("appScreenshots", None, {"fileName": n + ".jpg", "fileSize": len(data)}, appScreenshotSet=("appScreenshotSets", sid))))
    if "data" not in r: continue
    for op in r["data"]["attributes"]["uploadOperations"]:
        call(op["method"], None, url=op["url"], raw=data[op["offset"]:op["offset"] + op["length"]], headers={h["name"]: h["value"] for h in op["requestHeaders"]})
    ok(f"xong ảnh {n}", call("PATCH", f"/v1/appScreenshots/{r['data']['id']}", res("appScreenshots", r["data"]["id"], {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()})))
finish()

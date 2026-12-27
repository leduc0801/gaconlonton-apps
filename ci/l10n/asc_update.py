#!/usr/bin/env python3
"""Bản cập nhật App Store cho các app gaconlonton, theo ci/l10n/jobs.json (chỉ các job có "run": true).
Mỗi job: tạo phiên bản mới (nếu chưa có), ghi "Có gì mới" cho từng ngôn ngữ, thêm ngôn ngữ mới
(tên, phụ đề, mô tả, từ khoá, quảng cáo), thay ảnh cho ngôn ngữ chỉ định, gắn build đúng phiên bản,
và chỉ gửi Apple duyệt khi job có "submit": true (anh Đức đã đồng ý 27/12).
Không đụng phiên bản đang chờ duyệt. Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8."""
import os, sys, time, json, hashlib, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
HERE = os.path.dirname(os.path.abspath(__file__))
JOBS = json.load(open(os.path.join(HERE, "jobs.json"), encoding="utf-8"))
FAIL = []
def call(method, path, body=None, url=None, raw=None, headers=None):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    h = headers or {"Authorization": "Bearer " + TOK, "Content-Type": "application/json"}
    req = urllib.request.Request(url or (API + path), data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            t = r.read().decode() if r.status != 204 else ""
            return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:700]}
def ok(st, r, what):
    print(f"  {what}: HTTP {st}")
    if st >= 300: print("     ", json.dumps(r, ensure_ascii=False)[:700]); FAIL.append(what)
    return st < 300
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")
PENDING = ("WAITING_FOR_REVIEW", "IN_REVIEW", "PENDING_DEVELOPER_RELEASE", "PROCESSING_FOR_APP_STORE")

def upload_shots(lid, dtype, folder, files):
    st, r = call("GET", f"/v1/appStoreVersionLocalizations/{lid}/appScreenshotSets")
    sets = {s["attributes"]["screenshotDisplayType"]: s["id"] for s in r.get("data", [])}
    sid = sets.get(dtype)
    if not sid:
        st, r = call("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": dtype},
                     "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": lid}}}}})
        if not ok(st, r, f"set {dtype}"): return
        sid = r["data"]["id"]
    st, r = call("GET", f"/v1/appScreenshotSets/{sid}/appScreenshots")
    for old in r.get("data", []): call("DELETE", f"/v1/appScreenshots/{old['id']}")
    for fn in files:
        data = open(os.path.join(folder, fn), "rb").read()
        st, r = call("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": fn, "fileSize": len(data)},
                     "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sid}}}}})
        if not ok(st, r, f"shot {fn}"): continue
        shot = r["data"]
        for op in shot["attributes"]["uploadOperations"]:
            hh = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
            call(op["method"], None, url=op["url"], raw=data[op["offset"]:op["offset"] + op["length"]], headers=hh)
        ok(*call("PATCH", f"/v1/appScreenshots/{shot['id']}", {"data": {"type": "appScreenshots", "id": shot["id"], "attributes": {
            "uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}}), f"commit {fn}")

for J in JOBS:
    if not J.get("run"): continue
    print("\n=====", J["bundle"], J["version"])
    st, r = call("GET", f"/v1/apps?filter[bundleId]={J['bundle']}"); aid = r["data"][0]["id"]
    st, r = call("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")
    vers = r["data"]
    pend = [v for v in vers if v["attributes"]["appStoreState"] in PENDING]
    if pend:
        print("  ::warning::đang có bản chờ duyệt", [(v["attributes"]["versionString"], v["attributes"]["appStoreState"]) for v in pend], "-> bỏ qua"); FAIL.append(J["bundle"] + " pending"); continue
    eds = [v for v in vers if v["attributes"]["appStoreState"] in EDIT]
    if eds:
        ver = eds[0]
        if ver["attributes"]["versionString"] != J["version"]:
            ok(*call("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"versionString": J["version"]}}}), "version string")
    else:
        st, rr = call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": J["version"]},
                      "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
        if not ok(st, rr, "create version"): continue
        ver = rr["data"]
    vid = ver["id"]
    ok(*call("PATCH", f"/v1/appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid, "attributes": {"releaseType": "AFTER_APPROVAL", "copyright": "2026 gaconlonton"}}}), "release type")
    # app info (name/subtitle) cho ngôn ngữ mới
    st, r = call("GET", f"/v1/apps/{aid}/appInfos")
    infs = r["data"]; inf = [i for i in infs if (i["attributes"].get("state") or i["attributes"].get("appStoreState")) not in ("READY_FOR_DISTRIBUTION", "READY_FOR_SALE")] or infs
    info = inf[0]["id"]
    st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")
    ilocs = {x["attributes"]["locale"]: x for x in r["data"]}
    base_info = next(iter(ilocs.values()))["attributes"] if ilocs else {}
    for loc, m in J.get("addLocales", {}).items():
        attrs = {k: m[k] for k in ("name", "subtitle") if m.get(k)}
        if base_info.get("privacyPolicyUrl"): attrs["privacyPolicyUrl"] = base_info["privacyPolicyUrl"]
        if loc in ilocs:
            ok(*call("PATCH", f"/v1/appInfoLocalizations/{ilocs[loc]['id']}", {"data": {"type": "appInfoLocalizations", "id": ilocs[loc]["id"], "attributes": attrs}}), f"info {loc}")
        else:
            ok(*call("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": dict(attrs, locale=loc),
                "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info}}}}}), f"info {loc} (mới)")
    # version localizations
    st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")
    vlocs = {x["attributes"]["locale"]: x for x in r["data"]}
    base = next(iter(vlocs.values()))["attributes"] if vlocs else {}
    for loc, m in J.get("addLocales", {}).items():
        attrs = {k: m[k] for k in ("description", "keywords", "promotionalText") if m.get(k)}
        for k in ("supportUrl", "marketingUrl"):
            if base.get(k): attrs[k] = base[k]
        if loc in vlocs:
            ok(*call("PATCH", f"/v1/appStoreVersionLocalizations/{vlocs[loc]['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": vlocs[loc]["id"], "attributes": attrs}}), f"version {loc}")
        else:
            st, rr = call("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": dict(attrs, locale=loc),
                          "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
            if ok(st, rr, f"version {loc} (mới)"): vlocs[loc] = rr["data"]
    LIVE = any(v["attributes"]["appStoreState"] == "READY_FOR_SALE" for v in vers)
    for loc, txt in J.get("whatsNew", {}).items():
        if loc in vlocs and LIVE:
            ok(*call("PATCH", f"/v1/appStoreVersionLocalizations/{vlocs[loc]['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": vlocs[loc]["id"], "attributes": {"whatsNew": txt}}}), f"whatsNew {loc}")
    for loc, sets in J.get("shots", {}).items():
        if loc not in vlocs: FAIL.append(f"shots {loc} no loc"); continue
        for dtype, spec in sets.items():
            folder = os.path.join(HERE, spec["dir"]); upload_shots(vlocs[loc]["id"], dtype, folder, spec.get("files") or sorted(os.listdir(folder)))
    if J.get("reviewNotes"):
        st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
        if r.get("data"):
            ok(*call("PATCH", f"/v1/appStoreReviewDetails/{r['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": r["data"]["id"], "attributes": {"notes": J["reviewNotes"]}}}), "review notes")
    # build
    bid = None
    for _ in range(int(J.get("waitBuildMin", 0)) * 2 + 1):
        st, r = call("GET", f"/v1/builds?filter[app]={aid}&filter[preReleaseVersion.version]={J['version']}&filter[processingState]=VALID&sort=-uploadedDate&limit=1")
        if r.get("data"): bid = r["data"][0]["id"]; print("  build", r["data"][0]["attributes"]["version"]); break
        time.sleep(30)
    if bid:
        st, r = call("PATCH", f"/v1/builds/{bid}", {"data": {"type": "builds", "id": bid, "attributes": {"usesNonExemptEncryption": False}}})
        print("  encryption:", st, "(409 = đã khai trong Info.plist, bỏ qua)" if st == 409 else "")
        ok(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "attach build")
    else:
        print("  ::warning::chưa có build hợp lệ cho", J["version"]); FAIL.append(J["bundle"] + " build")
    if J.get("submit") and bid and not [f for f in FAIL if f.startswith(J["bundle"])]:
        st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=1")
        if r.get("data"): sub = r["data"][0]["id"]
        else:
            st, r = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
                         "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
            if not ok(st, r, "reviewSubmission"): continue
            sub = r["data"]["id"]
        st, r = call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
        if st < 300 or "already" in json.dumps(r).lower():
            ok(*call("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"submitted": True}}}), "SUBMIT")
        else: ok(st, r, "submission item")
    st, r = call("GET", f"/v1/appStoreVersions/{vid}")
    print("  state:", r.get("data", {}).get("attributes", {}).get("appStoreState"))
print("\nXONG" if not FAIL else f"\n::warning::Lỗi: {FAIL}")
sys.exit(1 if FAIL else 0)

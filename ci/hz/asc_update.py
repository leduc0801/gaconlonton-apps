#!/usr/bin/env python3
"""Bản cập nhật App Store cho app gaconlonton ĐÃ LÊN STORE, theo ci/update/jobs.json (job có "run": true).
Mỗi job: tạo phiên bản mới (nếu chưa có bản sửa được), tự phát hành sau duyệt, copyright, "Có gì mới" cho mọi ngôn ngữ
(vi* dùng chữ "vi", ngôn ngữ khác dùng "en"), gắn đúng build ("build"), kiểm tra hồ sơ, và chỉ gửi Apple duyệt khi "submit": true
(anh Đức đồng ý 28/12 15:41 VN cho bản cập nhật của app đã lên store). Không đụng app/phiên bản đang chờ duyệt.
Log công khai: chỉ in trạng thái, độ dài chữ, số ảnh; không in thông tin liên hệ. Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8."""
import os, sys, time, json, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
HERE = os.path.dirname(os.path.abspath(__file__))
DEV = "https://claude.ai/artifact/87zbrNEGATnQhzbYgBD5jK"
JOBS = json.load(open(os.path.join(HERE, "jobs.json"), encoding="utf-8"))
FAIL = []
def tok():
    n = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": n, "exp": n + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            t = r.read().decode() if r.status != 204 else ""
            return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:700]}
def ok(st, r, what, tag):
    print(f"  {what}: HTTP {st}"); sys.stdout.flush()
    if st >= 300: print("     ", json.dumps(r, ensure_ascii=False)[:700]); FAIL.append(f"{tag}: {what}")
    return st < 300
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")
PENDING = ("WAITING_FOR_REVIEW", "IN_REVIEW", "PENDING_DEVELOPER_RELEASE", "PROCESSING_FOR_APP_STORE", "READY_FOR_REVIEW")

def check(vid, want_build, tag):
    good = True; anyshots = False
    v = call("GET", f"/v1/appStoreVersions/{vid}")[1]["data"]["attributes"]
    print("  Bản", v["versionString"], "|", v["appStoreState"], "| phát hành", v.get("releaseType"), "| copyright có:", bool(v.get("copyright")))
    if v.get("releaseType") != "AFTER_APPROVAL": print("  !! chưa đặt tự phát hành"); good = False
    b = call("GET", f"/v1/appStoreVersions/{vid}/build")[1].get("data")
    if not b: print("  !! chưa gắn build"); good = False
    else:
        a = b["attributes"]; print("  Build gắn:", a["version"], "|", a["processingState"], "| hết hạn:", a.get("expired"))
        if a["version"] != str(want_build) or a["processingState"] != "VALID" or a.get("expired"): print("  !! build không đúng"); good = False
    for loc in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations?limit=50")[1].get("data", []):
        a = loc["attributes"]
        sets = call("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets?include=appScreenshots&limit=50")[1]
        shots = {s["attributes"]["screenshotDisplayType"]: len(s["relationships"]["appScreenshots"]["data"] or []) for s in sets.get("data", [])}
        print(f"  {a['locale']}: mô tả {len(a.get('description') or '')}, từ khoá {len(a.get('keywords') or '')}, có gì mới {len(a.get('whatsNew') or '')}, support URL {bool(a.get('supportUrl'))}, ảnh {shots}")
        print("    có gì mới:", (a.get("whatsNew") or "").replace("\n", " "))
        if any(shots.values()): anyshots = True
        if not a.get("description") or not a.get("keywords") or not a.get("supportUrl") or not a.get("whatsNew"):
            print("  !! thiếu mục ở", a["locale"]); good = False
    # Ngôn ngữ không có ảnh riêng thì App Store dùng ảnh của ngôn ngữ chính (như bản đang bán)
    if not anyshots: print("  !! không có ảnh màn hình"); good = False
    rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
    if not rd: print("  !! chưa có thông tin duyệt"); good = False
    else:
        a = rd["attributes"]; have = all(a.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail"))
        print("  Liên hệ duyệt đủ:", have, "| ghi chú", len(a.get("notes") or ""), "ký tự | cần demo:", a.get("demoAccountRequired"))
        if not have: good = False
    print("  KIỂM TRA:", "ĐỦ" if good else "THIẾU")
    if not good: FAIL.append(tag + ": hồ sơ thiếu")
    return good

for J in JOBS:
    if not J.get("run"): continue
    tag = f"{J['bundle']} {J['version']}"
    print("\n=====", tag, "build", J["build"])
    st, r = call("GET", f"/v1/apps?filter[bundleId]={J['bundle']}"); aid = r["data"][0]["id"]
    vers = call("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")[1]["data"]
    for v in vers[:3]: print("  có bản", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    pend = [v for v in vers if v["attributes"]["appStoreState"] in PENDING]
    if pend:
        print("  ::warning::đang có bản chờ duyệt -> bỏ qua"); FAIL.append(tag + ": đang có bản chờ duyệt"); continue
    if not any(v["attributes"]["appStoreState"] == "READY_FOR_SALE" for v in vers):
        print("  ::warning::app chưa lên store -> bỏ qua"); FAIL.append(tag + ": chưa lên store"); continue
    eds = [v for v in vers if v["attributes"]["appStoreState"] in EDIT]
    if eds:
        ver = eds[0]
        if ver["attributes"]["versionString"] != J["version"]:
            ok(*call("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"versionString": J["version"]}}}), "đổi số bản", tag)
    else:
        st, rr = call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": J["version"]},
                      "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
        if not ok(st, rr, "tạo bản " + J["version"], tag): continue
        ver = rr["data"]
    vid = ver["id"]
    ok(*call("PATCH", f"/v1/appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid, "attributes": {"releaseType": "AFTER_APPROVAL", "copyright": "2026 gaconlonton"}}}), "tự phát hành + copyright", tag)
    vlocs = []
    for _ in range(10):
        vlocs = call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations?limit=50")[1].get("data", [])
        if vlocs: break
        time.sleep(10)
    for loc in vlocs:
        lc = loc["attributes"]["locale"]; txt = J["whatsNew"]["vi"] if lc.startswith("vi") else J["whatsNew"]["en"]
        attrs = {"whatsNew": txt, "marketingUrl": DEV}
        # Dòng thương hiệu còn nợ (ví dụ Bird Up): thêm cuối mô tả nếu chưa có chữ gaconlonton.
        desc = loc["attributes"].get("description") or ""
        if desc and "gaconlonton" not in desc:
            attrs["description"] = desc.rstrip() + ("\n\nPhát triển bởi gaconlonton." if lc.startswith("vi") else "\n\nMade by gaconlonton.")
        ok(*call("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": attrs}}), "có gì mới + marketing URL " + lc, tag)
    d = call("GET", f"/v1/builds?filter[app]={aid}&filter[preReleaseVersion.version]={J['version']}&filter[version]={J['build']}&limit=1")[1].get("data", [])
    if not d:
        # Dự phòng: lấy các build mới nhất của app rồi so số build + số bản
        rr = call("GET", f"/v1/builds?filter[app]={aid}&sort=-uploadedDate&limit=10&include=preReleaseVersion")[1]
        pv = {p["id"]: p["attributes"].get("version") for p in rr.get("included", []) if p["type"] == "preReleaseVersions"}
        d = [b for b in rr.get("data", []) if b["attributes"].get("version") == str(J["build"])
             and pv.get(((b.get("relationships", {}).get("preReleaseVersion") or {}).get("data") or {}).get("id")) == J["version"]]
        print("  tìm build dự phòng:", len(d))
    if not d or d[0]["attributes"]["processingState"] != "VALID" or d[0]["attributes"].get("expired"):
        print("  !! build không hợp lệ:", d and d[0]["attributes"]); FAIL.append(tag + ": build"); continue
    bid = d[0]["id"]
    st, r = call("PATCH", f"/v1/builds/{bid}", {"data": {"type": "builds", "id": bid, "attributes": {"usesNonExemptEncryption": False}}})
    print("  khai mã hoá:", st, "(409 = đã khai trong Info.plist)" if st == 409 else "")
    ok(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "gắn build " + str(J["build"]), tag)
    if not check(vid, J["build"], tag): continue
    if J.get("submit"):
        subs = call("GET", f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS&limit=20")[1].get("data", [])
        ready = [s for s in subs if s["attributes"]["state"] == "READY_FOR_REVIEW"]
        if ready: sid = ready[0]["id"]
        else:
            st, r = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
                         "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
            if not ok(st, r, "tạo lượt duyệt", tag): continue
            sid = r["data"]["id"]
        if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
            if not ok(*call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
                "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "thêm bản vào lượt duyệt", tag): continue
        st, r = call("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
        ok(st, r, "GỬI DUYỆT", tag)
        time.sleep(10)
    print("  trạng thái:", call("GET", f"/v1/appStoreVersions/{vid}")[1].get("data", {}).get("attributes", {}).get("appStoreState"))
print("\nXONG" if not FAIL else f"\n::warning::Lỗi: {FAIL}")
sys.exit(1 if FAIL else 0)

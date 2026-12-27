#!/usr/bin/env python3
"""Phi Công Toán Học: rút bản đang chờ duyệt (STEP=cancel), kiểm tra hồ sơ, gửi lại chính bản đó (STEP=submit).
Không đổi nội dung hồ sơ. Log công khai: chỉ in trạng thái, độ dài chữ, số ảnh; không in thông tin liên hệ.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APP_ID, STEP, WANT_BUILD."""
import os, sys, time, json, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
AID, STEP, WANT_BUILD = os.environ["APP_ID"], os.environ["STEP"], os.environ.get("WANT_BUILD", "5")
def now(): return time.strftime("%H:%M:%S UTC", time.gmtime())
def tok():
    n = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": n, "exp": n + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read().decode(); return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:600]}
def need(st, r, what):
    print(f"[{now()}] {what}: HTTP {st}"); sys.stdout.flush()
    if st >= 300: print("   ", json.dumps(r)[:600]); sys.exit(1)
    return r
def versions():
    return call("GET", f"/v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=10")[1]["data"]
def target():
    v = [x for x in versions() if x["attributes"]["versionString"] == "1.0.3"]
    if not v: print("Không thấy bản 1.0.3"); sys.exit(1)
    return v[0]
def subs():
    return call("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS&limit=20")[1].get("data", [])

def check(vid):
    ok = True
    v = call("GET", f"/v1/appStoreVersions/{vid}")[1]["data"]["attributes"]
    print("Bản", v["versionString"], "| trạng thái", v["appStoreState"], "| phát hành", v.get("releaseType"), "| copyright có:", bool(v.get("copyright")))
    b = call("GET", f"/v1/appStoreVersions/{vid}/build")[1].get("data")
    if not b: print("!! Chưa gắn build"); ok = False
    else:
        a = b["attributes"]; print("Build gắn:", a["version"], "|", a["processingState"], "| hết hạn:", a.get("expired"), "| tải lên", a.get("uploadedDate"))
        if a["version"] != WANT_BUILD or a["processingState"] != "VALID" or a.get("expired"): print("!! Build không đúng/không hợp lệ"); ok = False
    for loc in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations?limit=50")[1].get("data", []):
        a = loc["attributes"]
        sets = call("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets?include=appScreenshots&limit=50")[1]
        shots = {s["attributes"]["screenshotDisplayType"]: len(s["relationships"]["appScreenshots"]["data"] or []) for s in sets.get("data", [])}
        print(f"  {a['locale']}: mô tả {len(a.get('description') or '')} ký tự, từ khoá {len(a.get('keywords') or '')}, có gì mới {len(a.get('whatsNew') or '')}, promo {len(a.get('promotionalText') or '')}, support URL có: {bool(a.get('supportUrl'))}, ảnh {shots}")
        if not a.get("description") or not a.get("keywords") or not a.get("supportUrl") or not a.get("whatsNew") or not shots or not any(shots.values()):
            print("  !! Thiếu mục bắt buộc ở", a["locale"]); ok = False
    rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
    if not rd: print("!! Chưa có thông tin liên hệ duyệt"); ok = False
    else:
        a = rd["attributes"]; have = {k: bool(a.get(k)) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail")}
        print("Liên hệ duyệt đủ:", all(have.values()), "| ghi chú", len(a.get("notes") or ""), "ký tự | cần demo:", a.get("demoAccountRequired"))
        if not all(have.values()): ok = False
    live = [x for x in versions() if x["attributes"]["appStoreState"] == "READY_FOR_SALE"]
    print("Bản đang bán:", [x["attributes"]["versionString"] for x in live])
    print("App Privacy: khai ở cấp app, không đọc được qua API; bản đang bán đã có nên giữ nguyên.")
    print("KIỂM TRA:", "ĐỦ" if ok else "THIẾU")
    return ok

ver = target(); vid = ver["id"]
print(f"[{now()}] 1.0.3 trạng thái: {ver['attributes']['appStoreState']}")
for s in subs(): print("  lượt duyệt", s["id"][:8], s["attributes"]["state"], s["attributes"].get("submittedDate"))

if STEP == "cancel":
    hit = 0
    for s in subs():
        if s["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "READY_FOR_REVIEW", "UNRESOLVED_ISSUES"):
            if s["attributes"]["state"] == "IN_REVIEW": print("::warning::Apple đang xem (IN_REVIEW)")
            need(*call("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}}), "RÚT lượt duyệt " + s["id"][:8]); hit += 1
    for i in range(40):
        st = target()["attributes"]["appStoreState"]
        print(f"[{now()}] 1.0.3: {st}"); sys.stdout.flush()
        if st in ("DEVELOPER_REJECTED", "PREPARE_FOR_SUBMISSION"): break
        time.sleep(15)
    for s in subs(): print("  lượt duyệt", s["id"][:8], s["attributes"]["state"])
    check(vid)
    sys.exit(0)

if STEP == "submit":
    st = target()["attributes"]["appStoreState"]
    if st not in ("DEVELOPER_REJECTED", "PREPARE_FOR_SUBMISSION"): print("Không ở trạng thái gửi được:", st); sys.exit(1)
    if not check(vid): sys.exit(1)
    for i in range(20):
        busy = [s for s in subs() if s["attributes"]["state"] in ("CANCELING", "WAITING_FOR_REVIEW", "IN_REVIEW")]
        if not busy: break
        print("chờ lượt cũ xong:", [s["attributes"]["state"] for s in busy]); time.sleep(15)
    ready = [s for s in subs() if s["attributes"]["state"] == "READY_FOR_REVIEW"]
    sid = ready[0]["id"] if ready else need(*call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
        "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}}), "tạo lượt duyệt")["data"]["id"]
    if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
        need(*call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "thêm bản 1.0.3")
    r = need(*call("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}), "GỬI LẠI DUYỆT")
    print("Lượt duyệt:", r.get("data", {}).get("attributes", {}).get("state"))
    time.sleep(10)
    print(f"[{now()}] 1.0.3 trạng thái: {target()['attributes']['appStoreState']}")

if STEP == "readver":
    RV = os.environ.get("READ_VER", "1.0.4")
    for i in range(30):
        d = call("GET", f"/v1/builds?filter[app]={AID}&filter[preReleaseVersion.version]={RV}&sort=-uploadedDate&limit=5")[1].get("data", [])
        print(f"[{now()}] build {RV}:", [(b["attributes"]["version"], b["attributes"]["processingState"]) for b in d]); sys.stdout.flush()
        if d and d[0]["attributes"]["processingState"] != "PROCESSING": break
        time.sleep(30)
    bid = d[0]["id"] if d else None
    for g in call("GET", f"/v1/apps/{AID}/betaGroups?limit=20")[1].get("data", []):
        a = g["attributes"]
        has = [b["id"] for b in call("GET", f"/v1/betaGroups/{g['id']}/builds?limit=50")[1].get("data", [])]
        print("Nhóm TestFlight:", "nội bộ" if a.get("isInternalGroup") else "ngoài", "| tự phân phối:", a.get("hasAccessToAllBuilds"), "| có build mới:", bid in has)
        if bid and a.get("isInternalGroup") and bid not in has and not a.get("hasAccessToAllBuilds"):
            st, _ = call("POST", f"/v1/betaGroups/{g['id']}/relationships/builds", {"data": [{"type": "builds", "id": bid}]})
            print("  thêm build mới vào nhóm nội bộ: HTTP", st)
    sys.exit(0)

if STEP == "submit104":
    # Tạo bản 1.0.4 (chỉ đổi icon), gắn build 7, ghi "Có gì mới", tự phát hành sau duyệt, gửi duyệt.
    NV, NB = "1.0.4", "7"
    WN = {"vi": "Icon mới tươi sáng hơn.", "en": "A fresh new app icon."}
    v = [x for x in versions() if x["attributes"]["versionString"] == NV]
    if v: nid = v[0]["id"]; print("Đã có bản", NV, v[0]["attributes"]["appStoreState"])
    else:
        nid = need(*call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions",
            "attributes": {"platform": "IOS", "versionString": NV, "releaseType": "AFTER_APPROVAL", "copyright": "2026 gaconlonton"},
            "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}}), "tạo bản " + NV)["data"]["id"]
    need(*call("PATCH", f"/v1/appStoreVersions/{nid}", {"data": {"type": "appStoreVersions", "id": nid, "attributes": {"releaseType": "AFTER_APPROVAL"}}}), "tự phát hành sau duyệt")
    bd = None
    for i in range(10):
        d = call("GET", f"/v1/builds?filter[app]={AID}&filter[preReleaseVersion.version]={NV}&filter[version]={NB}&limit=1")[1].get("data", [])
        if d and d[0]["attributes"]["processingState"] == "VALID": bd = d[0]; break
        time.sleep(20)
    if not bd: print("!! build chưa sẵn sàng"); sys.exit(1)
    need(*call("PATCH", f"/v1/appStoreVersions/{nid}/relationships/build", {"data": {"type": "builds", "id": bd["id"]}}), "gắn build " + NB)
    for i in range(10):
        locs = call("GET", f"/v1/appStoreVersions/{nid}/appStoreVersionLocalizations?limit=50")[1].get("data", [])
        if locs: break
        time.sleep(10)
    for loc in locs:
        lc = loc["attributes"]["locale"]; txt = WN["vi"] if lc.startswith("vi") else WN["en"]
        need(*call("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": {"whatsNew": txt}}}), "có gì mới " + lc)
    # check() dùng WANT_BUILD
    WANT_BUILD = NB
    globals()["WANT_BUILD"] = NB
    if not check(nid): print("!! Hồ sơ thiếu, chưa gửi"); sys.exit(1)
    for i in range(20):
        busy = [x for x in subs() if x["attributes"]["state"] in ("CANCELING", "WAITING_FOR_REVIEW", "IN_REVIEW")]
        if not busy: break
        print("chờ lượt cũ:", [x["attributes"]["state"] for x in busy]); time.sleep(15)
    ready = [x for x in subs() if x["attributes"]["state"] == "READY_FOR_REVIEW"]
    sid = ready[0]["id"] if ready else need(*call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
        "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}}), "tạo lượt duyệt")["data"]["id"]
    if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
        need(*call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": nid}}}}}), "thêm bản " + NV)
    r = need(*call("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}), "GỬI DUYỆT")
    print("Lượt duyệt:", r.get("data", {}).get("attributes", {}).get("state"))
    time.sleep(10)
    nv = [x for x in versions() if x["attributes"]["versionString"] == NV][0]
    print(f"[{now()}] {NV} trạng thái: {nv['attributes']['appStoreState']}")
    sys.exit(0)

if STEP == "read":
    for i in range(30):
        d = call("GET", f"/v1/builds?filter[app]={AID}&filter[preReleaseVersion.version]=1.0.3&sort=-uploadedDate&limit=5")[1].get("data", [])
        print(f"[{now()}] build 1.0.3:", [(b["attributes"]["version"], b["attributes"]["processingState"]) for b in d]); sys.stdout.flush()
        if any(b["attributes"]["version"] == "6" and b["attributes"]["processingState"] != "PROCESSING" for b in d): break
        time.sleep(30)
    b = call("GET", f"/v1/appStoreVersions/{vid}/build")[1].get("data")
    print("Bản 1.0.3 đang gửi duyệt với build:", b and b["attributes"]["version"])

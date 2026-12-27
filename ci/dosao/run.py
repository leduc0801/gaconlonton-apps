#!/usr/bin/env python3
"""Đố Sao (ex Số & Sao: Đố vui, com.leduc.sovasao): đổi tên + gửi duyệt. STEP trong ci/dosao/STEP:
  read   : in trạng thái phiên bản, lượt duyệt, build, tên, ghi chú duyệt (không in liên hệ)
  cancel : rút lượt duyệt đang chờ
  newver : tạo phiên bản VERSION nếu chưa có bản sửa được
  prep   : đổi tên listing, mô tả, có gì mới, ghi chú duyệt, phát hành tự động, gắn build BUILD_NO
  submit : kiểm tra rồi GỬI APPLE DUYỆT
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, STEP, VERSION, BUILD_NO."""
import os, sys, time, json, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
STEP, VERSION, BUILD_NO = os.environ["STEP"], os.environ.get("VERSION", ""), os.environ.get("BUILD_NO", "")
NAME = "Đố Sao"
NAME_FALLBACK = ["Đố Sao: Đố vui kiến thức", "Đố Sao: Đố vui mỗi ngày"]
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY")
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
        return e.code, {"body": e.read().decode()[:800]}
def need(st, r, what, soft=False):
    print(f"[{now()}] {what}: HTTP {st}"); sys.stdout.flush()
    if st >= 300:
        print("   ", json.dumps(r, ensure_ascii=False)[:800])
        if not soft: sys.exit(1)
    return r
def res(kind, id_, attrs): return {"data": {"type": kind, "id": id_, "attributes": attrs}}
AID = call("GET", "/v1/apps?filter[bundleId]=com.leduc.sovasao")[1]["data"][0]["id"]
print("App id", AID)
def versions(): return call("GET", f"/v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=10")[1]["data"]
def subs(): return call("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS&limit=20")[1].get("data", [])
def editable():
    v = [x for x in versions() if x["attributes"]["appStoreState"] in EDIT]
    return v[0] if v else None
def show():
    for v in versions(): a = v["attributes"]; print("  bản", a["versionString"], a["appStoreState"], "| phát hành", a.get("releaseType"), "| tạo", a.get("createdDate"))
    for s in subs(): print("  lượt duyệt", s["id"][:8], s["attributes"]["state"], s["attributes"].get("submittedDate"))
    d = call("GET", f"/v1/builds?filter[app]={AID}&sort=-uploadedDate&limit=6&include=preReleaseVersion")[1]
    pre = {x["id"]: x["attributes"]["version"] for x in d.get("included", [])}
    for b in d.get("data", []):
        a = b["attributes"]; print("  build", pre.get(b["relationships"]["preReleaseVersion"]["data"]["id"]), "(", a["version"], ")", a["processingState"], a.get("uploadedDate"), "hết hạn" if a.get("expired") else "")
    for i in call("GET", f"/v1/apps/{AID}/appInfos")[1]["data"]:
        names = [(l["attributes"]["locale"], l["attributes"].get("name"), l["attributes"].get("subtitle")) for l in call("GET", f"/v1/appInfos/{i['id']}/appInfoLocalizations")[1]["data"]]
        print("  appInfo", i["attributes"].get("appStoreState"), names)
def check(vid):
    ok = True
    v = call("GET", f"/v1/appStoreVersions/{vid}")[1]["data"]["attributes"]
    print("Bản", v["versionString"], "|", v["appStoreState"], "| phát hành", v.get("releaseType"), "| copyright có:", bool(v.get("copyright")))
    if v.get("releaseType") != "AFTER_APPROVAL": print("!! Chưa đặt tự phát hành"); ok = False
    b = call("GET", f"/v1/appStoreVersions/{vid}/build")[1].get("data")
    if not b: print("!! Chưa gắn build"); ok = False
    else:
        a = b["attributes"]; print("Build gắn:", a["version"], "|", a["processingState"], "| hết hạn:", a.get("expired"))
        if (BUILD_NO and a["version"] != BUILD_NO) or a["processingState"] != "VALID" or a.get("expired"): print("!! Build không đúng"); ok = False
    for loc in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations?limit=50")[1].get("data", []):
        a = loc["attributes"]
        sets = call("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets?include=appScreenshots&limit=50")[1]
        shots = {s["attributes"]["screenshotDisplayType"]: len(s["relationships"]["appScreenshots"]["data"] or []) for s in sets.get("data", [])}
        print(f"  {a['locale']}: mô tả {len(a.get('description') or '')}, từ khoá {len(a.get('keywords') or '')}, có gì mới {len(a.get('whatsNew') or '')}, support URL {bool(a.get('supportUrl'))}, ảnh {shots}")
        print("    mô tả mở đầu:", (a.get("description") or "")[:60].replace("\n", " "))
        if not a.get("description") or not a.get("keywords") or not a.get("supportUrl") or not any(shots.values()): ok = False; print("  !! thiếu mục")
    rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
    if not rd: print("!! Chưa có thông tin duyệt"); ok = False
    else:
        a = rd["attributes"]; have = all(a.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail"))
        att = call("GET", f"/v1/appStoreReviewDetails/{rd['id']}/appStoreReviewAttachments")[1].get("data", [])
        print("Liên hệ đủ:", have, "| demo:", a.get("demoAccountRequired"), bool(a.get("demoAccountName")), bool(a.get("demoAccountPassword")), "| tệp đính kèm:", len(att), [x["attributes"].get("fileName") for x in att])
        print("Ghi chú duyệt:", (a.get("notes") or "")[:2500])
        if not have: ok = False
    print("KIỂM TRA:", "ĐỦ" if ok else "THIẾU"); return ok

show()
if STEP == "read":
    e = editable()
    if e: check(e["id"])
    else:
        live = [x for x in versions()][0]; check(live["id"])

if STEP == "cancel":
    for s in subs():
        if s["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "READY_FOR_REVIEW", "UNRESOLVED_ISSUES"):
            need(*call("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}}), "RÚT lượt " + s["id"][:8])
    for i in range(40):
        st = [x["attributes"]["appStoreState"] for x in versions() if x["attributes"]["versionString"] == VERSION]
        print(f"[{now()}] {VERSION}: {st}"); sys.stdout.flush()
        if st and st[0] in EDIT: break
        time.sleep(15)
    show()

if STEP == "newver":
    if editable(): print("Đã có bản sửa được:", editable()["attributes"]["versionString"])
    else:
        need(*call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": VERSION, "releaseType": "AFTER_APPROVAL", "copyright": "2026 gaconlonton"},
            "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}}), "tạo bản " + VERSION)
    show()

if STEP == "prep":
    e = editable(); vid = e["id"]; print("Sửa bản", e["attributes"]["versionString"])
    need(*call("PATCH", f"/v1/appStoreVersions/{vid}", res("appStoreVersions", vid, {"releaseType": "AFTER_APPROVAL"})), "tự phát hành sau khi duyệt")
    info = [i for i in call("GET", f"/v1/apps/{AID}/appInfos")[1]["data"] if i["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
    for l in call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")[1]["data"]:
        done = False
        for nm in [NAME] + NAME_FALLBACK:
            st, r = call("PATCH", f"/v1/appInfoLocalizations/{l['id']}", res("appInfoLocalizations", l["id"], {"name": nm}))
            need(st, r, f"tên {l['attributes']['locale']} = {nm}", soft=True)
            if st < 300: done = True; break
        if not done: print("::error::Không đặt được tên"); sys.exit(1)
    WHATS = "Đổi tên app thành Đố Sao. Vẫn 5 câu đố vũ trụ mỗi ngày, bài đọc Tìm hiểu, nhóm và bảng hạng như cũ."
    for loc in call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")[1]["data"]:
        a = loc["attributes"]; d = (a.get("description") or "")
        for old in ("Số & Sao: Đố vui kiến thức là app", "Số & Sao: Đố vui là app"): d = d.replace(old, "Đố Sao (tên cũ Số & Sao) là app")
        d = d.replace("Số & Sao: Đố vui kiến thức", "Đố Sao").replace("Số & Sao: Đố vui", "Đố Sao")
        attrs = {"description": d}
        if VERSION != "1.0" : attrs["whatsNew"] = WHATS
        need(*call("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}", res("appStoreVersionLocalizations", loc["id"], attrs)), "mô tả + có gì mới " + a["locale"])
    rd = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")[1].get("data")
    if rd:
        n = rd["attributes"].get("notes") or ""
        n = n.replace('So & Sao ("Numbers & Stars") is', 'Do Sao ("Star Quiz", renamed from So & Sao: Do vui in this version) is')
        if "renamed" not in n: n = "This version renames the app from So & Sao: Do vui to Do Sao. Features are unchanged.\n\n" + n
        need(*call("PATCH", f"/v1/appStoreReviewDetails/{rd['id']}", res("appStoreReviewDetails", rd["id"], {"notes": n})), "ghi chú duyệt")
    if BUILD_NO:
        for i in range(60):
            d = call("GET", f"/v1/builds?filter[app]={AID}&filter[preReleaseVersion.version]={e['attributes']['versionString']}&filter[version]={BUILD_NO}&limit=1")[1].get("data", [])
            st = d[0]["attributes"]["processingState"] if d else "chưa có"
            print(f"[{now()}] build {BUILD_NO}: {st}"); sys.stdout.flush()
            if st == "VALID": break
            if st in ("FAILED", "INVALID"): sys.exit(1)
            time.sleep(30)
        else: sys.exit(1)
        bid = d[0]["id"]
        need(*call("PATCH", f"/v1/builds/{bid}", res("builds", bid, {"usesNonExemptEncryption": False})), "khai mã hoá", soft=True)
        need(*call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}), "gắn build " + BUILD_NO)
    check(vid); show()

if STEP == "submit":
    e = editable()
    if not e: print("Không có bản gửi được"); sys.exit(1)
    vid = e["id"]
    if not check(vid): sys.exit(1)
    for i in range(20):
        busy = [s for s in subs() if s["attributes"]["state"] in ("CANCELING", "WAITING_FOR_REVIEW", "IN_REVIEW")]
        if not busy: break
        print("chờ lượt cũ:", [s["attributes"]["state"] for s in busy]); time.sleep(15)
    ready = [s for s in subs() if s["attributes"]["state"] == "READY_FOR_REVIEW"]
    sid = ready[0]["id"] if ready else need(*call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
        "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}}), "tạo lượt duyệt")["data"]["id"]
    if not call("GET", f"/v1/reviewSubmissions/{sid}/items")[1].get("data"):
        need(*call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
            "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), "thêm phiên bản")
    r = need(*call("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}), "GỬI DUYỆT")
    print("Lượt duyệt:", r.get("data", {}).get("attributes", {}).get("state"))
    time.sleep(10); show()

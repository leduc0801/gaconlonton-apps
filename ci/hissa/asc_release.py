#!/usr/bin/env python3
"""Hissa (com.leduc.hissa) - bản 1.0.1 trên App Store Connect. KHÔNG đổi metadata (tên, mô tả, từ khoá...).
STEP=status : chỉ đọc - trạng thái phiên bản, build, hồ sơ duyệt (chỉ in có/không, không in nội dung cá nhân).
STEP=attach : gắn build hợp lệ mới nhất của phiên bản VERSION vào phiên bản đó.
STEP=submit : gắn build (như attach) rồi gửi Apple duyệt.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, VERSION (mặc định 1.0.1)."""
import os, sys, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
BID = "com.leduc.hissa"
VERSION = os.environ.get("VERSION", "1.0.1")
STEP = os.environ.get("STEP", "status")
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode() if r.status != 204 else ""
            return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:800]}


def has(v):
    return "có" if v else "TRỐNG"


st, r = call("GET", f"/v1/apps?filter[bundleId]={BID}")
app_id = r["data"][0]["id"]
print("App", app_id)

st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=10")
vers = r["data"]
for v in vers:
    a = v["attributes"]
    print(f"Version {a['versionString']}: {a['appStoreState']} (release {a.get('releaseType')})")
ver = [v for v in vers if v["attributes"]["versionString"] == VERSION]
if not ver:
    sys.exit(f"Không thấy phiên bản {VERSION}")
vid = ver[0]["id"]
state = ver[0]["attributes"]["appStoreState"]

st, r = call("GET", f"/v1/builds?filter[app]={app_id}&sort=-uploadedDate&limit=15&include=preReleaseVersion")
pre = {i["id"]: i["attributes"]["version"] for i in r.get("included", []) if i["type"] == "preReleaseVersions"}
builds = []
for b in r.get("data", []):
    a = b["attributes"]
    pv = pre.get((b["relationships"]["preReleaseVersion"].get("data") or {}).get("id"), "?")
    builds.append((b["id"], pv, a["version"], a["processingState"], a.get("expired")))
    print(f"Build {pv} ({a['version']}): {a['processingState']} uploaded {a['uploadedDate'][:16]} expired={a.get('expired')}")

st, r = call("GET", f"/v1/appStoreVersions/{vid}/build")
cur = (r.get("data") or {})
print("Build đang gắn vào", VERSION, ":", cur.get("attributes", {}).get("version") if cur else "chưa có")

st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
d = (r.get("data") or {}).get("attributes", {})
print("Hồ sơ duyệt:", "có" if d else "CHƯA CÓ")
if d:
    print("  liên hệ: tên", has(d.get("contactFirstName")), "| email", has(d.get("contactEmail")), "| SĐT", has(d.get("contactPhone")))
    print("  cần tài khoản demo:", d.get("demoAccountRequired"), "| tên demo", has(d.get("demoAccountName")),
          "| mật khẩu demo", has(d.get("demoAccountPassword")), "| ghi chú", len(d.get("notes") or ""), "ký tự")

if STEP == "status":
    sys.exit(0)

if state not in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"):
    sys.exit(f"Phiên bản {VERSION} đang ở {state}, không gắn/gửi được")

ok = [b for b in builds if b[1] == VERSION and b[3] == "VALID" and not b[4]]
if not ok:
    sys.exit(f"Chưa có build {VERSION} xử lý xong (VALID)")
bid = ok[0][0]
st, r = call("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}})
print(f"Gắn build {VERSION} ({ok[0][2]}): HTTP {st}", "" if st < 300 else json.dumps(r)[:600])
if st >= 300:
    sys.exit(1)

if STEP != "submit":
    sys.exit(0)

st, r = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
             "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
print("reviewSubmission:", st, "" if st < 300 else json.dumps(r)[:600])
if st >= 300:
    st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[state]=READY_FOR_REVIEW&limit=1")
sub = r["data"][0]["id"] if isinstance(r.get("data"), list) else r["data"]["id"]
st, r = call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems",
             "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub}},
                               "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
print("item:", st, "" if st < 300 else json.dumps(r)[:1500])
if st >= 300 and "already" not in json.dumps(r):
    sys.exit(1)
st, r = call("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"submitted": True}}})
print("submit:", st, "" if st < 300 else json.dumps(r)[:1500])
sys.exit(0 if st < 300 else 1)

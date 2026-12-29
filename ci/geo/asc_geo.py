#!/usr/bin/env python3
"""Phân tích chi tiết theo địa bàn/thiết bị/nguồn (CHỈ ĐỌC số liệu Analytics của chính tài khoản).
Chỉ tạo analyticsReportRequest ONGOING nếu app chưa có (không đổi app/metadata).
Kết quả mã hoá bằng ci/geo/pub.pem rồi in base64 ra log."""
import os, time, json, gzip, io, csv, urllib.request, urllib.error, collections, subprocess, base64
import jwt

API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1150, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
OUT = {"generated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "apps": [], "errors": [], "created": []}


def call(url, data=None):
    req = urllib.request.Request(url if url.startswith("http") else API + url,
                                 data=json.dumps(data).encode() if data else None,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:400]}


def get_all(path, cap=3000):
    out, url = [], path
    while url and len(out) < cap:
        st, r = call(url)
        if st >= 300:
            OUT["errors"].append([path, st, r]); break
        out += r.get("data", []); url = r.get("links", {}).get("next")
    return out


WANT = ("App Store Discovery and Engagement", "App Downloads", "App Store Installation and Deletion",
        "App Sessions", "App Store Purchases", "App Crashes")
DROP = {"App Name", "App Apple Identifier", "Platform Version", "App Bundle Identifier"}
NUM_HINT = ("Count", "Devices", "Sessions", "Duration", "Proceeds", "Purchases", "Crashes", "Units")


def rows_of(rep_id):
    agg, cols, ninst, dates = collections.Counter(), [], 0, set()
    insts = get_all(f"/v1/analyticsReports/{rep_id}/instances?filter[granularity]=DAILY&limit=200")
    ninst = len(insts)
    for ins in insts:
        for seg in get_all(f"/v1/analyticsReportInstances/{ins['id']}/segments"):
            u = seg["attributes"].get("url")
            if not u:
                continue
            try:
                raw = urllib.request.urlopen(u, timeout=120).read()
            except Exception as e:
                OUT["errors"].append(["seg", rep_id, str(e)[:200]]); continue
            try: raw = gzip.decompress(raw)
            except Exception: pass
            rd = csv.DictReader(io.StringIO(raw.decode("utf-8")), delimiter="\t")
            cols = rd.fieldnames or cols
            num = [c for c in cols if any(h in c for h in NUM_HINT)]
            dim = [c for c in cols if c not in num and c not in DROP]
            for r in rd:
                dates.add(r.get("Date", ""))
                k = tuple(r.get(c, "") for c in dim)
                for c in num:
                    try: agg[(k, c)] += float(r.get(c) or 0)
                    except ValueError: pass
    num = [c for c in cols if any(h in c for h in NUM_HINT)]
    dim = [c for c in cols if c not in num and c not in DROP]
    rows = collections.defaultdict(dict)
    for (k, c), v in agg.items():
        rows[k][c] = v
    return {"instances": ninst, "dims": dim, "nums": num, "dates": sorted(dates),
            "rows": [list(k) + [rows[k].get(c, 0) for c in num] for k in rows]}


for a in get_all("/v1/apps?limit=200"):
    aid = a["id"]
    A = {"id": aid, "name": a["attributes"]["name"], "bundle": a["attributes"]["bundleId"]}
    vers = get_all(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=20")
    A["versions"] = [[v["attributes"]["versionString"], v["attributes"]["appStoreState"],
                      v["attributes"].get("createdDate"), v["attributes"].get("earliestReleaseDate")] for v in vers]
    revs = get_all(f"/v1/apps/{aid}/customerReviews?sort=-createdDate&limit=50", cap=200)
    A["reviews"] = [[r["attributes"].get("createdDate"), r["attributes"].get("rating"),
                     r["attributes"].get("territory")] for r in revs]
    reqs = get_all(f"/v1/apps/{aid}/analyticsReportRequests")
    A["requests"] = [[q["attributes"]["accessType"], q["attributes"].get("stoppedDueToInactivity")] for q in reqs]
    if not any(q["attributes"]["accessType"] == "ONGOING" for q in reqs):
        st, r = call("/v1/analyticsReportRequests", {"data": {"type": "analyticsReportRequests",
                     "attributes": {"accessType": "ONGOING"},
                     "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
        OUT["created"].append([aid, st])
    A["reports"] = {}
    for q in reqs:
        acc = q["attributes"]["accessType"]
        for rep in get_all(f"/v1/analyticsReportRequests/{q['id']}/reports?limit=200"):
            nm = rep["attributes"]["name"]
            if not nm.startswith(WANT):
                continue
            A["reports"][acc + "|" + nm] = rows_of(rep["id"])
    OUT["apps"].append(A)

open("/tmp/out.json", "w").write(json.dumps(OUT, ensure_ascii=False))
subprocess.run("gzip -9 -k /tmp/out.json && openssl rand -hex 32 > /tmp/k && openssl enc -aes-256-cbc -pbkdf2 -salt -in /tmp/out.json.gz -out /tmp/out.enc -pass file:/tmp/k && "
               "openssl pkeyutl -encrypt -pubin -inkey ci/geo/pub.pem -in /tmp/k -out /tmp/k.enc", shell=True, check=True)
print("KEY_B64:" + base64.b64encode(open("/tmp/k.enc", "rb").read()).decode())
b = base64.b64encode(open("/tmp/out.enc", "rb").read()).decode()
for i in range(0, len(b), 8000):
    print("DATA_B64:" + b[i:i + 8000])
print("apps:", len(OUT["apps"]), "errors:", len(OUT["errors"]), "created:", OUT["created"])

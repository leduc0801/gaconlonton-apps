#!/usr/bin/env python3
"""ASO: đọc hồ sơ App Store hiện tại của mọi app + số liệu Analytics Reports API.
Kết quả được mã hoá bằng ci/aso/pub.pem (kho công khai) rồi in base64 ra log.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, MODE (read|analytics)."""
import os, sys, time, json, gzip, io, csv, urllib.request, urllib.error, collections
import jwt

API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
OUT = {"generated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "apps": [], "errors": []}

def call(method, path, body=None, url=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url or (API + path), data=data, method=method,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read()
            try: return r.status, json.loads(t)
            except Exception: return r.status, {}
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:400]}

def get_all(path):
    out, url = [], API + path
    while url:
        st, r = call("GET", None, url=url)
        if st >= 300: OUT["errors"].append([path, st, r]); break
        out += r.get("data", []); url = r.get("links", {}).get("next")
    return out

WANT = ["App Store Discovery and Engagement Standard", "App Downloads Standard", "App Store Installation and Deletion Standard",
        "App Sessions Standard", "App Crashes Expanded", "App Store Purchases Standard"]

def fetch_report(rep_id):
    """tải mọi instance DAILY, gộp các dòng"""
    rows = []
    insts = get_all(f"/v1/analyticsReports/{rep_id}/instances?filter[granularity]=DAILY&limit=200")
    for ins in insts:
        for seg in get_all(f"/v1/analyticsReportInstances/{ins['id']}/segments"):
            u = seg["attributes"].get("url")
            if not u: continue
            raw = urllib.request.urlopen(u, timeout=120).read()
            try: raw = gzip.decompress(raw)
            except Exception: pass
            rows += list(csv.DictReader(io.StringIO(raw.decode("utf-8")), delimiter="\t"))
    return len(insts), rows

def summarize(name, rows):
    """gộp theo (ngày, loại sự kiện/nguồn, lãnh thổ) để gọn"""
    num_cols = [c for c in ("Counts", "Unique Counts", "Sessions", "Total Session Duration", "Unique Devices", "Crashes", "Unique Devices") if rows and c in rows[0]]
    keys = [c for c in ("Date", "Event", "Download Type", "Source Type", "Territory", "Page Type", "App Version") if rows and c in rows[0]]
    agg = collections.defaultdict(lambda: collections.Counter())
    for r in rows:
        k = tuple(r.get(c, "") for c in keys)
        for c in num_cols:
            try: agg[k][c] += float(r.get(c) or 0)
            except ValueError: pass
    return {"keys": keys, "cols": num_cols, "rows": [list(k) + [agg[k][c] for c in num_cols] for k in sorted(agg)]}

MODE = os.environ.get("MODE", "read")
apps = get_all("/v1/apps?limit=200")
for a in apps:
    aid = a["id"]; A = {"id": aid, "name": a["attributes"]["name"], "bundle": a["attributes"]["bundleId"],
                        "primaryLocale": a["attributes"].get("primaryLocale")}
    vers = get_all(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")
    A["versions"] = [[v["id"], v["attributes"]["versionString"], v["attributes"]["appStoreState"], v["attributes"].get("createdDate")] for v in vers]
    infos = get_all(f"/v1/apps/{aid}/appInfos")
    A["appInfos"] = []
    for i in infos:
        locs = get_all(f"/v1/appInfos/{i['id']}/appInfoLocalizations")
        A["appInfos"].append({"id": i["id"], "state": i["attributes"].get("appStoreState") or i["attributes"].get("state"),
            "locs": {l["attributes"]["locale"]: {k: l["attributes"].get(k) for k in ("name", "subtitle")} for l in locs}})
    A["versionLocs"] = {}
    for v in vers[:2]:
        vl = {}
        for l in get_all(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations"):
            at = l["attributes"]; sets = get_all(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")
            shots = {}
            for s in sets:
                ss = get_all(f"/v1/appScreenshotSets/{s['id']}/appScreenshots")
                shots[s["attributes"]["screenshotDisplayType"]] = [x["attributes"].get("fileName") for x in ss]
            vl[at["locale"]] = {"id": l["id"], "keywords": at.get("keywords"), "promotionalText": at.get("promotionalText"),
                                "description": at.get("description"), "whatsNew": at.get("whatsNew"), "shots": shots}
        A["versionLocs"][v["attributes"]["versionString"] + " " + v["attributes"]["appStoreState"]] = vl
    if MODE == "analytics":
        st, r = call("GET", f"/v1/apps/{aid}/analyticsReportRequests")
        reqs = r.get("data", []) if st < 300 else []
        if st >= 300: OUT["errors"].append(["reqs", aid, st, r])
        have = {x["attributes"]["accessType"] for x in reqs}
        for t in ("ONGOING", "ONE_TIME_SNAPSHOT"):
            if t not in have and st < 300:
                s2, r2 = call("POST", "/v1/analyticsReportRequests", {"data": {"type": "analyticsReportRequests",
                    "attributes": {"accessType": t}, "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
                A.setdefault("created", []).append([t, s2, r2.get("data", {}).get("id") if s2 < 300 else r2])
                if s2 < 300: reqs.append(r2["data"])
        A["analytics"] = {}
        for q in reqs:
            reps = get_all(f"/v1/analyticsReportRequests/{q['id']}/reports?limit=200")
            for rep in reps:
                nm = rep["attributes"]["name"]
                if nm not in WANT: continue
                n, rows = fetch_report(rep["id"])
                key = q["attributes"]["accessType"] + " | " + nm
                A["analytics"][key] = {"instances": n, "summary": summarize(nm, rows) if rows else None}
    OUT["apps"].append(A)

# mã hoá: khoá AES ngẫu nhiên, bọc bằng RSA
import subprocess, base64
open("/tmp/out.json", "w").write(json.dumps(OUT, ensure_ascii=False))
subprocess.run("openssl rand -hex 32 > /tmp/k && openssl enc -aes-256-cbc -pbkdf2 -salt -in /tmp/out.json -out /tmp/out.enc -pass file:/tmp/k && "
               "openssl pkeyutl -encrypt -pubin -inkey ci/aso/pub.pem -in /tmp/k -out /tmp/k.enc", shell=True, check=True)
print("KEY_B64:" + base64.b64encode(open("/tmp/k.enc", "rb").read()).decode())
b = base64.b64encode(open("/tmp/out.enc", "rb").read()).decode()
for i in range(0, len(b), 8000): print("DATA_B64:" + b[i:i+8000])
print("apps:", len(OUT["apps"]), "errors:", len(OUT["errors"]))

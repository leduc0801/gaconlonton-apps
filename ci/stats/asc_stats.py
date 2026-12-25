#!/usr/bin/env python3
"""Số liệu App Store hằng ngày cho mọi app (CHỈ ĐỌC, không sửa gì trên App Store Connect).
- Analytics Reports API: hiển thị, xem trang (Discovery and Engagement), lượt tải (Downloads), gộp theo ngày.
- customerReviews: nhận xét gần nhất.
Kết quả mã hoá bằng ci/stats/pub.pem (kho công khai) rồi in base64 ra log.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8."""
import os, time, json, gzip, io, csv, urllib.request, urllib.error, collections, subprocess, base64
import jwt

API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
OUT = {"generated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "apps": [], "errors": []}


def call(url):
    req = urllib.request.Request(url if url.startswith("http") else API + url, headers={"Authorization": "Bearer " + TOK})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:300]}


def get_all(path, cap=2000):
    out, url = [], path
    while url and len(out) < cap:
        st, r = call(url)
        if st >= 300:
            OUT["errors"].append([path, st, r]); break
        out += r.get("data", []); url = r.get("links", {}).get("next")
    return out


WANT = {"App Store Discovery and Engagement Standard": "disc", "App Downloads Standard": "dl"}
GROUP = {"disc": ("Event", "Source Type"), "dl": ("Download Type", "Source Type")}


def rows_of(rep_id):
    rows, cols = [], []
    insts = get_all(f"/v1/analyticsReports/{rep_id}/instances?filter[granularity]=DAILY&limit=200")
    for ins in insts:
        for seg in get_all(f"/v1/analyticsReportInstances/{ins['id']}/segments"):
            u = seg["attributes"].get("url")
            if not u:
                continue
            raw = urllib.request.urlopen(u, timeout=120).read()
            try: raw = gzip.decompress(raw)
            except Exception: pass
            rd = csv.DictReader(io.StringIO(raw.decode("utf-8")), delimiter="\t")
            cols = rd.fieldnames or cols
            rows += list(rd)
    return len(insts), cols, rows


for a in get_all("/v1/apps?limit=200"):
    aid = a["id"]
    A = {"id": aid, "name": a["attributes"]["name"], "bundle": a["attributes"]["bundleId"]}
    vers = get_all(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=5")
    A["versions"] = [[v["attributes"]["versionString"], v["attributes"]["appStoreState"]] for v in vers]
    # nhận xét
    revs = get_all(f"/v1/apps/{aid}/customerReviews?sort=-createdDate&limit=50", cap=200)
    A["reviews"] = [{"date": r["attributes"].get("createdDate"), "rating": r["attributes"].get("rating"),
                     "territory": r["attributes"].get("territory")} for r in revs]
    # analytics: {access: {kind: {date: {"group|key": count}}}}
    A["analytics"], A["instances"], A["cols"] = {}, {}, {}
    for q in get_all(f"/v1/apps/{aid}/analyticsReportRequests"):
        acc = q["attributes"]["accessType"]
        for rep in get_all(f"/v1/analyticsReportRequests/{q['id']}/reports?limit=200"):
            kind = WANT.get(rep["attributes"]["name"])
            if not kind:
                continue
            n, cols, rows = rows_of(rep["id"])
            A["instances"][acc + "|" + kind] = n
            A["cols"][kind] = cols
            agg = collections.defaultdict(collections.Counter)
            for r in rows:
                key = "|".join(r.get(c, "") for c in GROUP[kind])
                try: agg[r.get("Date", "")][key] += float(r.get("Counts") or 0)
                except ValueError: pass
            A["analytics"].setdefault(acc, {})[kind] = {d: dict(c) for d, c in agg.items()}
    OUT["apps"].append(A)

open("/tmp/out.json", "w").write(json.dumps(OUT, ensure_ascii=False))
subprocess.run("openssl rand -hex 32 > /tmp/k && openssl enc -aes-256-cbc -pbkdf2 -salt -in /tmp/out.json -out /tmp/out.enc -pass file:/tmp/k && "
               "openssl pkeyutl -encrypt -pubin -inkey ci/stats/pub.pem -in /tmp/k -out /tmp/k.enc", shell=True, check=True)
print("KEY_B64:" + base64.b64encode(open("/tmp/k.enc", "rb").read()).decode())
b = base64.b64encode(open("/tmp/out.enc", "rb").read()).decode()
for i in range(0, len(b), 8000):
    print("DATA_B64:" + b[i:i + 8000])
print("apps:", len(OUT["apps"]), "errors:", len(OUT["errors"]))

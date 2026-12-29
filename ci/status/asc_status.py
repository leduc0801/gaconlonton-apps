#!/usr/bin/env python3
"""Trạng thái duyệt mọi app (CHỈ ĐỌC, không sửa gì trên App Store Connect).
In ra log: phiên bản App Store gần nhất + trạng thái, lượt gửi duyệt gần nhất, build TestFlight mới nhất.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8."""
import os, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def call(path):
    req = urllib.request.Request(path if path.startswith("http") else API + path, headers={"Authorization": "Bearer " + TOK})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return {"error": e.code, "body": e.read().decode()[:200]}


out = []
for a in call("/v1/apps?limit=200").get("data", []):
    aid, at = a["id"], a["attributes"]
    A = {"id": aid, "name": at["name"], "bundle": at["bundleId"]}
    vs = call(f"/v1/apps/{aid}/appStoreVersions?limit=4&include=build&fields[builds]=version,uploadedDate")
    builds = {b["id"]: b["attributes"].get("version") for b in vs.get("included", []) if b["type"] == "builds"}
    A["versions"] = []
    for v in vs.get("data", []):
        va = v["attributes"]
        bid = ((v.get("relationships", {}).get("build") or {}).get("data") or {}).get("id")
        A["versions"].append({"v": va.get("versionString"), "state": va.get("appStoreState"),
                              "appVersionState": va.get("appVersionState"), "release": va.get("releaseType"),
                              "created": va.get("createdDate"), "build": builds.get(bid)})
    subs = call(f"/v1/reviewSubmissions?filter[app]={aid}&limit=5")
    A["submissions"] = [{"id": s["id"], "state": s["attributes"].get("state"), "submitted": s["attributes"].get("submittedDate"),
                         "platform": s["attributes"].get("platform")}
                        for s in subs.get("data", [])]
    bl = call(f"/v1/builds?filter[app]={aid}&sort=-uploadedDate&limit=1&include=preReleaseVersion")
    pv = {p["id"]: p["attributes"].get("version") for p in bl.get("included", []) if p["type"] == "preReleaseVersions"}
    for b in bl.get("data", []):
        pid = ((b.get("relationships", {}).get("preReleaseVersion") or {}).get("data") or {}).get("id")
        A["latest_build"] = {"version": pv.get(pid), "build": b["attributes"].get("version"),
                             "uploaded": b["attributes"].get("uploadedDate"),
                             "processing": b["attributes"].get("processingState"),
                             "expired": b["attributes"].get("expired")}
    out.append(A)
print("STATUS_JSON:" + json.dumps({"generated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "apps": out}, ensure_ascii=False))

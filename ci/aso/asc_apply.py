#!/usr/bin/env python3
"""ASO apply. STEP=promo: chỉ sửa promotional text trên bản đang bán (không cần Apple duyệt).
STEP=prep: tạo phiên bản mới (PREPARE_FOR_SUBMISSION) và điền tên, phụ đề, từ khoá, mô tả, promo, what's new. KHÔNG gửi duyệt."""
import os, sys, time, json, urllib.request, urllib.error
import jwt
API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
STEP = os.environ.get("STEP", "promo")
META = json.load(open("ci/aso/aso_meta.json", encoding="utf-8"))
FAIL = []
def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read().decode(); return r.status, (json.loads(t) if t.strip().startswith("{") else {})
    except urllib.error.HTTPError as e:
        return e.code, {"body": e.read().decode()[:600]}
def ok(st, r, what):
    print(f"{what}: HTTP {st}")
    if st >= 300: print("   ", json.dumps(r, ensure_ascii=False)[:600]); FAIL.append(what)
for aid, m in META.items():
    lab = m["label"]
    st, r = call("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=10")
    vers = r["data"]
    live = [v for v in vers if v["attributes"]["appStoreState"] == "READY_FOR_SALE"][0]
    if STEP == "promo":
        st, r = call("GET", f"/v1/appStoreVersions/{live['id']}/appStoreVersionLocalizations")
        for l in r["data"]:
            loc = l["attributes"]["locale"]
            if loc in m["locales"]:
                ok(*call("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"],
                    "attributes": {"promotionalText": m["locales"][loc]["promotionalText"]}}}), f"{lab} promo {loc}")
        continue
    # prep
    edit = [v for v in vers if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")]
    if edit:
        vid = edit[0]["id"]; print(lab, "dùng bản đang soạn", edit[0]["attributes"]["versionString"])
    else:
        st, r = call("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": m["newVersion"], "releaseType": "AFTER_APPROVAL"},
            "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
        ok(st, r, f"{lab} tạo bản {m['newVersion']}")
        if st >= 300: continue
        vid = r["data"]["id"]
    st, r = call("GET", f"/v1/apps/{aid}/appInfos")
    infos = [i for i in r["data"] if (i["attributes"].get("appStoreState") or i["attributes"].get("state")) not in ("READY_FOR_SALE", "READY_FOR_DISTRIBUTION")]
    if infos:
        info = infos[0]["id"]
        st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations")
        il = {x["attributes"]["locale"]: x["id"] for x in r["data"]}
        for loc, x in m["locales"].items():
            at = {"name": x["name"], "subtitle": x["subtitle"]}
            if loc in il:
                ok(*call("PATCH", f"/v1/appInfoLocalizations/{il[loc]}", {"data": {"type": "appInfoLocalizations", "id": il[loc], "attributes": at}}), f"{lab} info {loc}")
            else:
                st, r = call("GET", f"/v1/appInfos/{info}/appInfoLocalizations"); 
                src = r["data"][0]["attributes"] if r.get("data") else {}
                at["privacyPolicyUrl"] = src.get("privacyPolicyUrl")
                ok(*call("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": dict(at, locale=loc),
                    "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info}}}}}), f"{lab} info {loc} (mới)")
    else:
        FAIL.append(f"{lab} không có appInfo sửa được"); print(lab, "không có appInfo sửa được")
    st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")
    vl = {x["attributes"]["locale"]: x for x in r["data"]}
    support = next((x["attributes"].get("supportUrl") for x in r["data"] if x["attributes"].get("supportUrl")), None)
    for loc, x in m["locales"].items():
        at = {k: x[k] for k in ("keywords", "promotionalText", "description", "whatsNew")}
        if loc in vl:
            ok(*call("PATCH", f"/v1/appStoreVersionLocalizations/{vl[loc]['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": vl[loc]["id"], "attributes": at}}), f"{lab} version {loc}")
        else:
            at.pop("whatsNew"); at["supportUrl"] = support
            ok(*call("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": dict(at, locale=loc),
                "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}), f"{lab} version {loc} (mới)")
print("FAIL:", FAIL)
sys.exit(1 if FAIL else 0)

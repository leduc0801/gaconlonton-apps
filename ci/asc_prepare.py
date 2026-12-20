#!/usr/bin/env python3
"""Chuẩn bị app trên App Store Connect (không gửi duyệt):
1. Bật tất cả vùng lãnh thổ trừ Trung Quốc đại lục (nếu chưa chọn).
2. Giá: Free (nếu chưa có lịch giá).
3. Nhóm TestFlight nội bộ có quyền mọi build, thêm tất cả user của tài khoản.
4. Số điện thoại liên hệ duyệt app lấy từ app khác của chính tài khoản (không in ra log, không commit).
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID, PHONE_FROM."""
import os, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"
now = int(time.time())
TOK = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                 os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method,
                                 headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            txt = r.read()
            return r.status, (json.loads(txt) if txt else {})
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:600]

def app_id(bundle):
    st, j = call("GET", f"/v1/apps?filter[bundleId]={bundle}")
    return j["data"][0]["id"]

aid = app_id(os.environ["BUNDLE_ID"])
print("App id:", aid)

# 1. Availability (no China mainland)
st, j = call("GET", f"/v1/apps/{aid}/appAvailabilityV2")
if st == 200 and isinstance(j, dict) and j.get("data"):
    print("Availability: đã có, giữ nguyên.")
else:
    terr, path = [], "/v1/territories?limit=200"
    while path:
        st, j = call("GET", path)
        terr += [t["id"] for t in j["data"]]
        nxt = j.get("links", {}).get("next")
        path = nxt.replace(API, "") if nxt else None
    ids = [f"${{t{i}}}" for i in range(len(terr))]
    body = {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
                     "relationships": {"app": {"data": {"type": "apps", "id": aid}},
                                       "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": i} for i in ids]}}},
            "included": [{"type": "territoryAvailabilities", "id": i, "attributes": {"available": t != "CHN"},
                          "relationships": {"territory": {"data": {"type": "territories", "id": t}}}}
                         for i, t in zip(ids, terr)]}
    st, j = call("POST", "/v2/appAvailabilities", body)
    print(f"Availability: {len(terr)} vùng (trừ CHN) -> HTTP {st}", "" if st in (200, 201) else j)

# 2. Price: Free
st, j = call("GET", f"/v1/apps/{aid}/appPriceSchedule")
if st == 200 and isinstance(j, dict) and j.get("data"):
    print("Giá: đã có lịch giá, giữ nguyên.")
else:
    st, pts = call("GET", f"/v1/apps/{aid}/appPricePoints?filter[territory]=USA&limit=200")
    free = next((p["id"] for p in pts.get("data", []) if float(p["attributes"].get("customerPrice") or 0) == 0), None) if isinstance(pts, dict) else None
    if free:
        body = {"data": {"type": "appPriceSchedules",
                         "relationships": {"app": {"data": {"type": "apps", "id": aid}},
                                           "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
                                           "manualPrices": {"data": [{"type": "appPrices", "id": "${price1}"}]}}},
                "included": [{"type": "appPrices", "id": "${price1}", "attributes": {"startDate": None},
                              "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free}}}}]}
        st, j = call("POST", "/v1/appPriceSchedules", body)
        print(f"Giá Free -> HTTP {st}", "" if st in (200, 201) else j)
    else:
        print("Giá: không tìm thấy mức 0 USD", pts if not isinstance(pts, dict) else "")

# 3. Internal TestFlight group
st, j = call("GET", f"/v1/apps/{aid}/betaGroups")
groups = j.get("data", []) if isinstance(j, dict) else []
grp = next((g for g in groups if g["attributes"].get("isInternalGroup")), None)
if not grp:
    st, j = call("POST", "/v1/betaGroups", {"data": {"type": "betaGroups",
        "attributes": {"name": "Nội bộ", "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
    print(f"Nhóm TestFlight nội bộ -> HTTP {st}", "" if st in (200, 201) else j)
    grp = j.get("data") if isinstance(j, dict) else None
else:
    print("Nhóm TestFlight nội bộ: đã có")
if grp:
    st, users = call("GET", "/v1/users?limit=50")
    for u in (users.get("data", []) if isinstance(users, dict) else []):
        a = u["attributes"]
        st, j = call("POST", "/v1/betaTesters", {"data": {"type": "betaTesters",
            "attributes": {"email": a.get("username"), "firstName": a.get("firstName"), "lastName": a.get("lastName")},
            "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": grp["id"]}]}}}})
        print(f"  thêm tester (user ASC) -> HTTP {st}", "" if st in (200, 201, 409) else str(j)[:300])

# 4. Review phone
src = os.environ.get("PHONE_FROM")
if src:
    st, j = call("GET", f"/v1/apps/{app_id(src)}/appStoreVersions?limit=5")
    phone = None
    for v in j.get("data", []):
        st2, r = call("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
        if st2 == 200 and isinstance(r, dict) and r.get("data") and r["data"]["attributes"].get("contactPhone"):
            phone = r["data"]["attributes"]["contactPhone"]; break
    if phone:
        open("fastlane/metadata/review_information/phone_number.txt", "w").write(phone)
        print("Review phone: đã lấy từ app", src)
    else:
        print("Review phone: không tìm thấy")

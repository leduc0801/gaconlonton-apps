#!/usr/bin/env python3
"""Chuẩn bị trước khi fastlane deliver chạy (gọi App Store Connect API bằng API key).
1. Nếu app chưa chọn quốc gia phân phối: bật tất cả vùng lãnh thổ (+ vùng mới sau này).
2. Ghi số điện thoại liên hệ duyệt app (lấy từ app khác của chính tài khoản) vào
   fastlane/metadata/review_information/phone_number.txt — không in ra log, không commit.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, APP_ID (bundle id), PHONE_FROM (bundle id nguồn)."""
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
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:500]

def app_id(bundle):
    st, j = call("GET", f"/v1/apps?filter[bundleId]={bundle}")
    return j["data"][0]["id"]

aid = app_id(os.environ["APP_ID"])

# 1. Availability
st, j = call("GET", f"/v1/apps/{aid}/appAvailabilityV2")
if st == 200 and j.get("data"):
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
            "included": [{"type": "territoryAvailabilities", "id": i, "attributes": {"available": True},
                          "relationships": {"territory": {"data": {"type": "territories", "id": t}}}}
                         for i, t in zip(ids, terr)]}
    st, j = call("POST", "/v2/appAvailabilities", body)
    print(f"Availability: bật {len(terr)} vùng -> HTTP {st}", "" if st in (200, 201) else j)
    if st not in (200, 201, 409):
        raise SystemExit(1)

# 2. Review contact phone
src = os.environ.get("PHONE_FROM")
if src:
    st, j = call("GET", f"/v1/apps/{app_id(src)}/appStoreVersions?limit=5")
    phone = None
    for v in j.get("data", []):
        st2, r = call("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")
        if st2 == 200 and r.get("data") and r["data"]["attributes"].get("contactPhone"):
            phone = r["data"]["attributes"]["contactPhone"]; break
    if phone:
        open("fastlane/metadata/review_information/phone_number.txt", "w").write(phone)
        print("Review phone: đã lấy từ app", src)
    else:
        print("Review phone: không tìm thấy")

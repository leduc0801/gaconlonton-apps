# Gửi phiên bản đang soạn cho Apple duyệt (chạy bên trong asc_store.py với STEP=submit).
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
ver = [v for v in r["data"] if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
vid = ver["id"]
st, r = call("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
             "relationships": {"app": {"data": {"type": "apps", "id": app_id}}}}})
print("reviewSubmission:", st, json.dumps(r)[:600])
if st >= 300:
    st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[state]=READY_FOR_REVIEW&limit=1")
sub = r["data"][0]["id"] if isinstance(r.get("data"), list) else r["data"]["id"]
st, r = call("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems",
             "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub}},
                               "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
print("item:", st, json.dumps(r)[:1500])
if st < 300 or "already" in json.dumps(r):
    st, r = call("PATCH", f"/v1/reviewSubmissions/{sub}", {"data": {"type": "reviewSubmissions", "id": sub, "attributes": {"submitted": True}}})
    print("submit:", st, json.dumps(r)[:1500])
    if st >= 300: sys.exit(1)
else:
    sys.exit(1)

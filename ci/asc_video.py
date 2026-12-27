#!/usr/bin/env python3
"""Rút bản đang chờ duyệt, gắn video vào App Review, sửa ghi chú, gửi lại. Env như asc_store.py. Arg: file video."""
import os, sys, time, json, hashlib
sys.argv = [sys.argv[0], "ci/store_shots", sys.argv[1]]
VIDEO = sys.argv[2]
os.environ["STEP"] = "lib"
src = open(os.path.join(os.path.dirname(__file__), "asc_store.py"), encoding="utf-8").read()
head = src.split("# version đang soạn")[0].replace('if STEP == "cancel":', 'if False:').replace('if STEP == "submit":', 'if False:')
exec(head)
ONLY = os.environ.get("REPLACE_ONLY") == "1"   # chỉ thay video, không rút bản
# 1) rút khỏi hàng chờ
st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[platform]=IOS&limit=10")
for rs in r.get("data", []):
    stt = rs["attributes"]["state"]; print("reviewSubmission", rs["id"], stt)
    if not ONLY and stt in ("WAITING_FOR_REVIEW", "READY_FOR_REVIEW"):
        ok(*call("PATCH", f"/v1/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"canceled": True}}}), "cancel")
        for i in range(40):
            time.sleep(15)
            st, x = call("GET", f"/v1/reviewSubmissions/{rs['id']}")
            s2 = x["data"]["attributes"]["state"]; print("  state", s2)
            if s2 not in ("CANCELING", "WAITING_FOR_REVIEW"): break
# 2) version + review detail
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
for v in r["data"]: print("version", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
ver = [v for v in r["data"] if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED") + (("WAITING_FOR_REVIEW",) if ONLY else ())][0]
vid = ver["id"]
st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
rid = r["data"]["id"]
notes = META["reviewNotes"] + " A screen recording made on a physical iPhone is attached, showing the app's main flows."
ok(*call("PATCH", f"/v1/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": {"notes": notes}}}), "notes")
# 3) gắn video (thay video cũ nếu có)
st, r = call("GET", f"/v1/appStoreReviewDetails/{rid}/appStoreReviewAttachments")
for old in r.get("data", []): call("DELETE", f"/v1/appStoreReviewAttachments/{old['id']}")
data = open(VIDEO, "rb").read(); fn = "TaiChinhGon_iPhone.mp4"
st, r = call("POST", "/v1/appStoreReviewAttachments", {"data": {"type": "appStoreReviewAttachments", "attributes": {"fileName": fn, "fileSize": len(data)},
             "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": rid}}}}})
ok(st, r, "attachment create")
if st >= 300: sys.exit(1)
att = r["data"]
for op in att["attributes"]["uploadOperations"]:
    chunk = data[op["offset"]:op["offset"] + op["length"]]
    hh = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
    s3, _ = call(op["method"], None, url=op["url"], raw=chunk, headers=hh)
    if s3 >= 300: print("upload part", s3); FAIL.append("upload")
ok(*call("PATCH", f"/v1/appStoreReviewAttachments/{att['id']}", {"data": {"type": "appStoreReviewAttachments", "id": att["id"], "attributes": {
    "uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}}), "attachment commit")
for i in range(20):
    time.sleep(10)
    st, x = call("GET", f"/v1/appStoreReviewAttachments/{att['id']}")
    ds = (x.get("data") or {}).get("attributes", {}).get("assetDeliveryState", {}); print("  delivery", ds)
    if ds.get("state") in ("COMPLETE", "FAILED"): break
if FAIL: print("::error::", FAIL); sys.exit(1)
# 4) gửi lại
if ONLY: print("XONG thay video"); sys.exit(0)
exec(open(os.path.join(os.path.dirname(__file__), "asc_submit.py"), encoding="utf-8").read())

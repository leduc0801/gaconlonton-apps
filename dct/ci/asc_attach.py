# Gắn video quay trên iPhone thật vào App Review của bản đang chờ duyệt (chạy trong asc_store.py với STEP=attach).
# Không rút, không gửi lại. Repo công khai nên video được mã hoá: khoá riêng suy ra từ secret ASC_KEY_P8, chỉ CI giải được.
# Lần chạy đầu (chưa có review_video.enc) chỉ in PUBKEY để mã hoá video.
import hashlib, os, sys, json, time
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
seed = hashlib.sha256((os.environ["ASC_KEY_P8"] + "|dct-review-video").encode()).digest()
priv = X25519PrivateKey.from_private_bytes(seed)
print("PUBKEY", priv.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw).hex())
ENC = os.path.join(os.path.dirname(__file__), "review_video.enc")
if not os.path.exists(ENC):
    print("no video yet"); sys.exit(0)
blob = open(ENC, "rb").read()
eph, nonce, ct = blob[:32], blob[32:44], blob[44:]
key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=b"dct-video").derive(priv.exchange(X25519PublicKey.from_public_bytes(eph)))
data = AESGCM(key).decrypt(nonce, ct, None)
fn = "GeoCompass_iPhone_recording.mp4"
print("video bytes", len(data))
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
for v in r["data"]: print("Version", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
ver = [v for v in r["data"] if v["attributes"]["appStoreState"] in ("WAITING_FOR_REVIEW", "PREPARE_FOR_SUBMISSION")][0]
st, r = call("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreReviewDetail")
rid = r["data"]["id"]
st, r = call("GET", f"/v1/appStoreReviewDetails/{rid}/appStoreReviewAttachments")
names = [a["attributes"].get("fileName") for a in r.get("data", [])]
print("existing attachments:", names)
if fn not in names:
    st, r = call("POST", "/v1/appStoreReviewAttachments", {"data": {"type": "appStoreReviewAttachments", "attributes": {"fileName": fn, "fileSize": len(data)},
                 "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": rid}}}}})
    ok(st, r, "attachment create")
    if st >= 300: sys.exit(1)
    att = r["data"]
    for op in att["attributes"]["uploadOperations"]:
        hh = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        s2, _ = call(op["method"], None, url=op["url"], raw=data[op["offset"]:op["offset"] + op["length"]], headers=hh)
        if s2 >= 300: print("upload part", s2); FAIL.append("upload")
    ok(*call("PATCH", f"/v1/appStoreReviewAttachments/{att['id']}", {"data": {"type": "appStoreReviewAttachments", "id": att["id"],
         "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}}), "attachment commit")
    for i in range(20):
        time.sleep(10)
        st, x = call("GET", f"/v1/appStoreReviewAttachments/{att['id']}")
        ds = (x.get("data") or {}).get("attributes", {}).get("assetDeliveryState", {}); print("  delivery", ds)
        if ds.get("state") in ("COMPLETE", "FAILED"):
            if ds.get("state") == "FAILED": FAIL.append("delivery")
            break
st, r = call("GET", f"/v1/appStoreReviewDetails/{rid}")
notes = r["data"]["attributes"].get("notes") or ""
line = "A screen recording of the app on a physical iPhone is attached (" + fn + "), showing today's lesson, the quiz, a journey and the handbook timeline."
if line not in notes:
    ok(*call("PATCH", f"/v1/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": {"notes": notes + "\n\n" + line}}}), "notes")
st, r = call("GET", f"/v1/reviewSubmissions?filter[app]={app_id}&filter[platform]=IOS&limit=5")
for rs in r.get("data", []): print("reviewSubmission", rs["id"], rs["attributes"]["state"])
if FAIL: print("::error::", FAIL); sys.exit(1)
print("XONG gắn video")

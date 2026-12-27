# Gắn video quay trên iPhone thật vào phần App Review (chạy trong asc_store.py với STEP=attach).
# Video được mã hoá trước khi đưa lên repo (repo công khai): khoá riêng suy ra từ secret ASC_KEY_P8, chỉ CI giải được.
import hashlib, os, sys, json
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
seed = hashlib.sha256((os.environ["ASC_KEY_P8"] + "|lich-review-video").encode()).digest()
priv = X25519PrivateKey.from_private_bytes(seed)
pub = priv.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw).hex()
print("PUBKEY", pub)
ENC = os.path.join(os.path.dirname(__file__), "review_video.enc")
if not os.path.exists(ENC):
    print("no video yet"); sys.exit(0)
blob = open(ENC, "rb").read()
eph, nonce, ct = blob[:32], blob[32:44], blob[44:]
shared = priv.exchange(X25519PublicKey.from_public_bytes(eph))
key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=b"lich-video").derive(shared)
data = AESGCM(key).decrypt(nonce, ct, None)
fn = "LichGon_iPhone_recording.mp4"
print("video bytes", len(data))
st, r = call("GET", f"/v1/apps/{app_id}/appStoreVersions?filter[platform]=IOS&limit=5")
ver = r["data"][0]; vid = ver["id"]; print("Version", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
st, r = call("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
rid = r["data"]["id"]
st, r = call("GET", f"/v1/appStoreReviewDetails/{rid}/appStoreReviewAttachments")
print("existing attachments:", [a["attributes"].get("fileName") for a in r.get("data", [])])
if any(a["attributes"].get("fileName") == fn for a in r.get("data", [])):
    print("already attached"); sys.exit(0)
st, r = call("POST", "/v1/appStoreReviewAttachments", {"data": {"type": "appStoreReviewAttachments", "attributes": {"fileName": fn, "fileSize": len(data)},
             "relationships": {"appStoreReviewDetail": {"data": {"type": "appStoreReviewDetails", "id": rid}}}}})
print("reserve:", st, json.dumps(r)[:500] if st >= 300 else "ok")
if st >= 300: sys.exit(1)
att = r["data"]
for op in att["attributes"]["uploadOperations"]:
    chunk = data[op["offset"]:op["offset"] + op["length"]]
    hh = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
    s2, _ = call(op["method"], None, url=op["url"], raw=chunk, headers=hh)
    if s2 >= 300: print("chunk fail", s2)
st, r = call("PATCH", f"/v1/appStoreReviewAttachments/{att['id']}", {"data": {"type": "appStoreReviewAttachments", "id": att["id"],
             "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
print("commit:", st, json.dumps(r)[:300] if st >= 300 else r["data"]["attributes"].get("assetDeliveryState"))
st, r = call("GET", f"/v1/appStoreReviewDetails/{rid}")
notes = r["data"]["attributes"].get("notes") or ""
line = "A screen recording of the app on a physical iPhone is attached (" + fn + ")."
if line not in notes:
    st, r = call("PATCH", f"/v1/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": {"notes": notes + "\n\n" + line}}})
    print("notes:", st, json.dumps(r)[:300] if st >= 300 else "ok")

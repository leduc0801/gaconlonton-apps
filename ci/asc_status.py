#!/usr/bin/env python3
"""Read-only snapshot of App Store Connect state for every app on the account.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8. Prints a report; changes nothing."""
import os, sys, time, json, urllib.request, urllib.error
import jwt  # PyJWT

API = "https://api.appstoreconnect.apple.com"

def token():
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100,
                       "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY_P8"], algorithm="ES256",
                      headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

TOK = token()

def get(path):
    req = urllib.request.Request(API + path, headers={"Authorization": "Bearer " + TOK})
    try:
        with urllib.request.urlopen(req) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {"error": e.code, "body": e.read().decode()[:300]}

def mask(v):
    if not v: return "(trống)"
    return v[:2] + "***" + v[-2:] if len(v) > 4 else "***"

apps = get("/v1/apps?limit=50").get("data", [])
for a in apps:
    at = a["attributes"]
    aid = a["id"]
    print(f"\n### APP {at.get('name')} | bundle={at.get('bundleId')} | id={aid} | primaryLocale={at.get('primaryLocale')}")
    for info in get(f"/v1/apps/{aid}/appInfos").get("data", []):
        ia = info["attributes"]
        print(f"  appInfo state={ia.get('appStoreState') or ia.get('state')} ageRating={ia.get('appStoreAgeRating')}")
        cat = get(f"/v1/appInfos/{info['id']}/primaryCategory")
        print(f"    primaryCategory={(cat.get('data') or {}).get('id')}")
        for loc in get(f"/v1/appInfos/{info['id']}/appInfoLocalizations").get("data", []):
            la = loc["attributes"]
            print(f"    [{la.get('locale')}] name={la.get('name')!r} subtitle={la.get('subtitle')!r} privacyUrl={la.get('privacyPolicyUrl')!r}")
    for v in get(f"/v1/apps/{aid}/appStoreVersions?limit=5").get("data", []):
        va = v["attributes"]
        print(f"  version {va.get('versionString')} state={va.get('appVersionState') or va.get('appStoreState')} release={va.get('releaseType')} copyright={va.get('copyright')!r}")
        b = get(f"/v1/appStoreVersions/{v['id']}/build").get("data")
        print(f"    attachedBuild={(b or {}).get('attributes', {}).get('version') if b else None}")
        for loc in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations").get("data", []):
            la = loc["attributes"]
            print(f"    [{la.get('locale')}] desc={len(la.get('description') or '')}ch keywords={len(la.get('keywords') or '')}ch supportUrl={la.get('supportUrl')!r} marketingUrl={la.get('marketingUrl')!r}")
            sets = get(f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets").get("data", [])
            print(f"      screenshotSets={[s['attributes'].get('screenshotDisplayType') for s in sets]}")
        rd = get(f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail").get("data")
        if rd:
            r = rd["attributes"]
            print(f"    reviewContact name={r.get('contactFirstName')!r} {r.get('contactLastName')!r} phone={mask(r.get('contactPhone'))} email={mask(r.get('contactEmail'))} demoRequired={r.get('demoAccountRequired')}")
        else:
            print("    reviewContact=(chưa có)")
    for b in get(f"/v1/builds?filter[app]={aid}&sort=-uploadedDate&limit=5").get("data", []):
        ba = b["attributes"]
        print(f"  build {ba.get('version')} processing={ba.get('processingState')} uploaded={ba.get('uploadedDate')} expired={ba.get('expired')} encryption={ba.get('usesNonExemptEncryption')}")
    ps = get(f"/v1/apps/{aid}/appPriceSchedule")
    print(f"  priceSchedule={'có' if ps.get('data') else 'CHƯA CÓ'} {ps.get('error','')}")
    av = get(f"/v1/apps/{aid}/appAvailabilityV2")
    print(f"  availability={'có' if av.get('data') else 'CHƯA CÓ'} {av.get('error','')}")
print("\nDONE")

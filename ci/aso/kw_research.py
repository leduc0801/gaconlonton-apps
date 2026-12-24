#!/usr/bin/env python3
"""Nghiên cứu từ khoá công khai: gợi ý tìm kiếm App Store + top 10 kết quả (tên, số đánh giá) theo quốc gia."""
import json, urllib.request, urllib.parse, time
SF = {"vn": "143471", "pk": "143477", "ae": "143481", "in": "143467", "gb": "143444", "sa": "143479", "us": "143441"}
PLAN = json.load(open("ci/aso/kw_plan.json", encoding="utf-8"))
out = {}
def get(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: return r.read().decode("utf-8", "replace")
    except Exception as e: return "ERR " + str(e)
for app, spec in PLAN.items():
    for cc in spec["countries"]:
        for term in spec["terms"]:
            q = urllib.parse.quote(term)
            h = get(f"https://search.itunes.apple.com/WebObjects/MZSearchHints.woa/wa/hints?clientApplication=Software&term={q}",
                    {"User-Agent": "AppStore/3.0 iOS/17.0", "X-Apple-Store-Front": SF[cc] + "-1,29"})
            hints = []
            if not h.startswith("ERR"):
                import re
                hints = re.findall(r"<key>term</key>\s*<string>([^<]+)</string>", h)[:10]
                if not hints:
                    try: hints = [x["term"] for x in json.loads(h).get("hints", [])][:10]
                    except Exception: hints = [h[:120]]
            s = get(f"https://itunes.apple.com/search?term={q}&country={cc}&entity=software&limit=10")
            res = []
            try:
                for r in json.loads(s)["results"]:
                    res.append([r["trackName"][:50], r.get("userRatingCount", 0), r.get("formattedPrice"), r.get("sellerName", "")[:25]])
            except Exception: res = [s[:120]]
            out[f"{app}|{cc}|{term}"] = {"hints": hints, "top": res}
            time.sleep(0.4)
print("KW_JSON_BEGIN"); print(json.dumps(out, ensure_ascii=False)); print("KW_JSON_END")

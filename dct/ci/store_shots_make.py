#!/usr/bin/env python3
"""Ảnh App Store có tiêu đề cho Địa Chính Trị (nền trời đêm nhánh Kiến thức, giống khung ảnh Đố Sao).
Raw: dct/shots (ảnh Simulator 1320x2868). Out: dct/ci/store_shots/{vi,en}_NN.jpg. Font: Quicksand (OFL) ở /tmp/fonts/Quicksand.ttf."""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW = f"{D}/shots"; OUT = f"{D}/ci/store_shots"
QS = sys.argv[1] if len(sys.argv) > 1 else "/tmp/fonts/Quicksand.ttf"
def font(s, w=700):
    f = ImageFont.truetype(QS, s)
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f
def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def grad(w, h, stops):
    y = np.linspace(0, 1, h)[:, None]; x = np.linspace(0, 1, w)[None, :]; t = y * 0.8 + x * 0.2; out = np.zeros((h, w, 3))
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (t >= p0) & (t <= p1); k = ((t - p0) / (p1 - p0 + 1e-9))[..., None]
        out = np.where(m[..., None], np.array(hexc(c0)) * (1 - k) + np.array(hexc(c1)) * k, out)
    return Image.fromarray(out.clip(0, 255).astype("uint8"))
def rounded(im, r, border=0):
    w, h = im.size; m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0)); out.paste(im.convert("RGB"), (0, 0), m)
    if border: ImageDraw.Draw(out).rounded_rectangle((0, 0, w - 1, h - 1), r, outline=(255, 255, 255, 255), width=border)
    return out
def shadow(bg, card, xy):
    sh = Image.new("RGBA", bg.size, (0, 0, 0, 0)); a = card.split()[3].point(lambda v: 150 if v > 0 else 0)
    sh.paste(Image.new("RGBA", card.size, (8, 6, 40, 255)), (xy[0], xy[1] + 20), a)
    bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(40))); bg.alpha_composite(card, xy)
def wrap(d, t, f, mw):
    ws, ls, c = t.split(), [], ""
    for w in ws:
        x = (c + " " + w).strip()
        if d.textlength(x, font=f) <= mw or not c: c = x
        else: ls.append(c); c = w
    return ls + [c]
def text_c(d, cx, y, t, f, fill, sh=None, mw=10**9, lh=1.15):
    for ln in wrap(d, t, f, mw):
        w = d.textlength(ln, font=f)
        if sh: d.text((cx - w / 2 + 4, y + 6), ln, font=f, fill=sh)
        d.text((cx - w / 2, y), ln, font=f, fill=fill); y += int(f.size * lh)
    return y
SETS = {
 "vi": [("01_hom_nay", "Mỗi ngày một bài địa chính trị", "Đọc 2 phút, rồi 5 câu đố"),
        ("03_bai_hormuz", "Con số và ý chính dễ nhớ", "Eo biển, tài nguyên, ngoại giao, lịch sử"),
        ("04_cau_do", "Giải thích sau mỗi câu", "Mỗi câu đúng thắp một kim la bàn"),
        ("06_hanh_trinh", "5 hành trình, 40 bài", "Từ học thuyết kinh điển tới bài học lịch sử"),
        ("08_diem_nghen", "Sổ tay tra cứu nhanh", "Điểm nghẽn, tổ chức, dòng thời gian, thuật ngữ"),
        ("10_xep_thoi_gian", "Trò xếp dòng thời gian", "Sắp 4 sự kiện theo đúng thứ tự năm"),
        ("11_cai_dat", "Nhắc học mỗi ngày", "3 giao diện, 5 icon, không thu dữ liệu")],
 "en": [("16_en_home", "One geopolitics lesson a day", "A 2-minute read, then 5 questions"),
        ("17_en_bai", "Key numbers, clearly explained", "Straits, resources, diplomacy, history"),
        ("20_en_cau_do", "An explanation after every answer", "Each right answer lights your compass"),
        ("18_en_hanh_trinh", "5 journeys, 40 lessons", "From classic theories to lessons from history"),
        ("19_en_so_tay", "A handy handbook", "Chokepoints, organisations, timeline, glossary"),
        ("21_en_xep", "Timeline challenge", "Put 4 events in the right order"),
        ("22_en_cai_dat", "A daily reminder", "3 looks, 5 icons, no data collected")],
}
BADGE = {"vi": "Miễn phí · Không quảng cáo · Không cần mạng", "en": "Free · No ads · Works offline"}
os.makedirs(OUT, exist_ok=True)
for loc, rows in SETS.items():
    for n, (src, head, sub) in enumerate(rows, 1):
        W, H = 1320, 2868
        bg = grad(W, H, [(0, "#1b1257"), (0.5, "#2e2f9e"), (1, "#2b7bbf")]).convert("RGBA")
        rnd = np.random.default_rng(n); d = ImageDraw.Draw(bg)
        for _ in range(90):
            x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(1.5, 4.5)
            d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, int(rnd.uniform(60, 200))))
        y = text_c(d, W / 2, 150, head, font(104), "white", sh=(12, 8, 50), mw=W * 0.92)
        y = text_c(d, W / 2, y + 18, sub, font(56, 600), hexc("#ffd95e"), mw=W * 0.88)
        if n == 1:
            f = font(40); t = BADGE[loc]; w = d.textlength(t, font=f)
            d.rounded_rectangle((W / 2 - w / 2 - 28, y + 24, W / 2 + w / 2 + 28, y + 24 + 64), 32, fill=hexc("#ffd95e"))
            d.text((W / 2 - w / 2, y + 34), t, font=f, fill=hexc("#1b1250")); y += 90
        raw = Image.open(f"{RAW}/{src}.png").convert("RGB")
        top = y + 60; avail = H - top - 70; sc = min(avail / raw.height, 1080 / raw.width)
        shot = raw.resize((int(raw.width * sc), int(raw.height * sc)), Image.LANCZOS)
        card = rounded(shot, 80, border=10); shadow(bg, card, ((W - card.width) // 2, top))
        bg.convert("RGB").save(f"{OUT}/{loc}_{n:02d}.jpg", quality=92)
print("ok")

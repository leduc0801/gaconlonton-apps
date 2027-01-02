#!/usr/bin/env python3
"""Ảnh App Store có tiêu đề cho Bé Giải Đố (nền trời game & học). Raw: /mnt/project-files/giaido/shots. Out: ./out/{vi,en}_NN.jpg (1320x2868)."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = "/mnt/project-files/giaido/shots"; OUT = os.path.join(HERE, "out")
BLACK, XB = "/usr/share/fonts/opentype/inter/Inter-Black.otf", "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
def font(p, s): return ImageFont.truetype(p, s)
def grad(w, h, stops):
    t = np.linspace(0, 1, h)[:, None] + 0 * np.linspace(0, 1, w)[None, :]; out = np.zeros((h, w, 3))
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (t >= p0) & (t <= p1); k = ((t - p0) / (p1 - p0 + 1e-9))[..., None]
        out = np.where(m[..., None], np.array(c0) * (1 - k) + np.array(c1) * k, out)
    return Image.fromarray(out.clip(0, 255).astype("uint8"))
def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def rounded(im, r, border=0, bcol=(255, 255, 255)):
    w, h = im.size; m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0)); out.paste(im.convert("RGB"), (0, 0), m)
    if border: ImageDraw.Draw(out).rounded_rectangle((0, 0, w - 1, h - 1), r, outline=bcol + (255,), width=border)
    return out
def paste_shadow(bg, card, xy, blur=34, off=(0, 20), alpha=120):
    sh = Image.new("RGBA", bg.size, (0, 0, 0, 0)); a = card.split()[3].point(lambda v: alpha if v > 0 else 0)
    sh.paste(Image.new("RGBA", card.size, (10, 30, 80, 255)), (xy[0] + off[0], xy[1] + off[1]), a)
    bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur))); bg.alpha_composite(card, xy)
def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]
def text_c(d, cx, y, text, f, fill, shadow=None, maxw=10**9, lh=1.14):
    for ln in wrap(d, text, f, maxw):
        w = d.textlength(ln, font=f)
        if shadow: d.text((cx - w / 2 + 4, y + 6), ln, font=f, fill=shadow)
        d.text((cx - w / 2, y), ln, font=f, fill=fill); y += int(f.size * lh)
    return y
def clouds(bg, seed, n=7):
    rnd = np.random.default_rng(seed); W, H = bg.size; lay = Image.new("RGBA", bg.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(n):
        x, y, s = rnd.uniform(0, W), rnd.uniform(0, H * 0.9), rnd.uniform(0.6, 1.4) * H * 0.05
        for dx, dy, k in ((0, 0, 1.0), (-1.1, 0.3, 0.75), (1.1, 0.3, 0.8), (0.5, -0.4, 0.8)):
            d.ellipse((x + dx * s - k * s, y + dy * s - k * s, x + dx * s + k * s, y + dy * s + k * s), fill=(255, 255, 255, 80))
    bg.alpha_composite(lay.filter(ImageFilter.GaussianBlur(6)))
def pill(d, cx, y, text, f, bgc, fg):
    w = d.textlength(text, font=f); pad = f.size * 0.7
    d.rounded_rectangle((cx - w / 2 - pad, y, cx + w / 2 + pad, y + f.size * 1.6), f.size, fill=bgc)
    d.text((cx - w / 2, y + f.size * 0.25), text, font=f, fill=fg); return y + f.size * 1.6
SKY = [[(0, "#1E88E5"), (0.55, "#38BDF8"), (1, "#BAE6FD")], [(0, "#7C4DFF"), (0.55, "#A78BFA"), (1, "#E9D5FF")],
       [(0, "#F57C00"), (0.55, "#FFB74D"), (1, "#FFE0B2")], [(0, "#00897B"), (0.55, "#4DD0C1"), (1, "#C8F7EF")]]
SETS = {
 "vi": [("05_luyen_goc_goi_y", "Gà Con dạy bé giải khối 3x3", "Từng bước, có Gợi ý và Làm giúp"),
        ("02_ban_do_buoc", "8 bước nhỏ, dễ nhớ", "Từ bông hoa trắng đến xoay góc vàng"),
        ("04_bai_goc_trang", "Bài học ngắn, khối 3D xoay được", "Xem 3D hoặc trải phẳng 2D"),
        ("08_thap_ha_noi", "Tháp Hà Nội", "3, 4, 5 đĩa và thử thách 6 đĩa"),
        ("20_sudoku", "Sudoku trái cây 4x4", "Táo, chuối, nho, cam thay cho con số"),
        ("19_tat_den", "Tắt đèn", "Bảng 3x3, 4x4 và 5x5, rèn tư duy"),
        ("18_truot_so", "Trượt số", "Xếp lại 8 ô số, 3 mức"),
        ("01_trang_chu", "5 trò giải đố, một app", "Sưu tầm sao, lên danh hiệu")],
 "en": [("16_en_practice", "Chick teaches kids the 3x3 cube", "Step by step, with Hint and Do it"),
        ("22_en_map", "8 small, easy steps", "From white daisy to twisting yellow corners"),
        ("17_en_lesson", "Short lessons, a cube you can turn", "See it in 3D or as a flat 2D map"),
        ("23_en_thap", "Tower of Hanoi", "3, 4, 5 discs and a 6-disc challenge"),
        ("26_en_sudoku", "Fruit Sudoku 4x4", "Apples, bananas, grapes and oranges"),
        ("25_en_den", "Lights Out", "3x3, 4x4 and 5x5 boards"),
        ("24_en_truot", "Slide Puzzle", "Put the 8 tiles back in order, 3 levels"),
        ("15_en_home", "5 puzzles in one app", "Collect stars and earn ranks")]}
BADGE = {"vi": "Miễn phí · Không quảng cáo · Không cần mạng", "en": "Free · No ads · Works offline"}
W, H = 1320, 2868
os.makedirs(OUT, exist_ok=True)
for loc, items in SETS.items():
    for n, (src, head, sub) in enumerate(items, 1):
        p = os.path.join(RAW, src + ".png")
        if not os.path.exists(p): print("thiếu", src); continue
        bg = grad(W, H, [(a, hexc(c)) for a, c in SKY[(n - 1) % 4]]).convert("RGBA"); clouds(bg, n)
        d = ImageDraw.Draw(bg)
        y = text_c(d, W / 2, 150, head, font(BLACK, 104), "white", shadow=(12, 50, 120), maxw=W * 0.9)
        y = text_c(d, W / 2, y + 16, sub, font(XB, 54), (255, 249, 196), maxw=W * 0.88)
        if n == 1: y = pill(d, W / 2, y + 30, BADGE[loc], font(XB, 40), (255, 255, 255), (13, 71, 161)) + 10
        raw = Image.open(p).convert("RGB")
        top = int(y + 60); avail = H - top - 80; sc = min(avail / raw.height, 1080 / raw.width)
        shot = raw.resize((int(raw.width * sc), int(raw.height * sc)), Image.LANCZOS)
        card = rounded(shot, 84, border=12)
        paste_shadow(bg, card, ((W - card.width) // 2, top))
        bg.convert("RGB").save(os.path.join(OUT, f"{loc}_{n:02d}.jpg"), quality=92)
print("ok")

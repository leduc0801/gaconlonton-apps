#!/usr/bin/env python3
"""Ghép ảnh App Store mới (chữ lợi ích + ảnh thật trên store) cho Phi Công và Đố Sao.
Raw: /tmp/cur (ảnh đang dùng trên store, tải bằng workflow Shots2 read). Out: /mnt/project-files/aso_shots/out/"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
RAW = "/tmp/cur"; OUT = "/mnt/project-files/aso_shots/out"
def font(path, size, wght=800):
    f = ImageFont.truetype(path, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
NUN, QS = "/tmp/fonts/Nunito.ttf", "/tmp/fonts/Quicksand.ttf"

def grad(w, h, stops, diag=False):
    y = np.linspace(0, 1, h)[:, None]; x = np.linspace(0, 1, w)[None, :]
    t = (y * 0.8 + x * 0.2) if diag else (y + 0 * x)
    out = np.zeros((h, w, 3))
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (t >= p0) & (t <= p1); k = ((t - p0) / (p1 - p0 + 1e-9))[..., None]
        out = np.where(m[..., None], np.array(c0) * (1 - k) + np.array(c1) * k, out)
    return Image.fromarray(out.clip(0, 255).astype("uint8"))

def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def rounded(im, r, border=0, bcol=(255, 255, 255)):
    w, h = im.size
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0)); out.paste(im.convert("RGB"), (0, 0), m)
    if border:
        ImageDraw.Draw(out).rounded_rectangle((0, 0, w - 1, h - 1), r, outline=bcol + (255,), width=border)
    return out

def paste_shadow(bg, card, xy, blur=30, off=(0, 18), alpha=110):
    sh = Image.new("RGBA", bg.size, (0, 0, 0, 0))
    a = card.split()[3].point(lambda v: alpha if v > 0 else 0)
    sh.paste(Image.new("RGBA", card.size, (10, 20, 60, 255)), (xy[0] + off[0], xy[1] + off[1]), a)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    bg.alpha_composite(sh); bg.alpha_composite(card, xy)

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def text_c(d, cx, y, text, f, fill, shadow=None, maxw=10**9, lh=1.12):
    lines = wrap(d, text, f, maxw); size = f.size
    for ln in lines:
        w = d.textlength(ln, font=f)
        if shadow: d.text((cx - w / 2 + 4, y + 6), ln, font=f, fill=shadow)
        d.text((cx - w / 2, y), ln, font=f, fill=fill); y += int(size * lh)
    return y

def clouds(bg, seed, n=7):
    rnd = np.random.default_rng(seed); W, H = bg.size
    lay = Image.new("RGBA", bg.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(n):
        x, y, s = rnd.uniform(0, W), rnd.uniform(0, H * 0.9), rnd.uniform(0.6, 1.4) * H * 0.07
        for dx, dy, k in ((0, 0, 1.0), (-1.1, 0.3, 0.75), (1.1, 0.3, 0.8), (0.5, -0.4, 0.8)):
            d.ellipse((x + dx * s - k * s, y + dy * s - k * s, x + dx * s + k * s, y + dy * s + k * s), fill=(255, 255, 255, 70))
    bg.alpha_composite(lay.filter(ImageFilter.GaussianBlur(6)))

def pill(d, cx, y, text, f, bgc, fg):
    w = d.textlength(text, font=f); pad = f.size * 0.7
    d.rounded_rectangle((cx - w / 2 - pad, y, cx + w / 2 + pad, y + f.size * 1.6), f.size, fill=bgc)
    d.text((cx - w / 2, y + f.size * 0.22), text, font=f, fill=fg)

# ---------------- Phi Công ----------------
PC = {
 "vi": [("02", "Bay lên trời, giỏi Toán hơn", "Trả lời đúng bài toán để nạp nhiên liệu, bay tiếp", "03"),
        ("03", "Toán lớp 1 đến lớp 5", "Mỗi bài đều có lời giải thích và nút đọc đề", None),
        ("04", "4 thế giới, 400 chặng bay", "Từ Trái Đất ra Hệ Mặt Trời, Ngân Hà và Vũ trụ", None),
        ("01", "Chọn máy bay, lớp và độ khó", "Vừa sức với từng bé", None),
        ("05", "Né chướng ngại, nhặt sao", "Mỗi chặng là một chuyến bay mới", None),
        ("06", "Hộ chiếu ghi lại mọi chuyến bay", "Xem bé đã bay tới những đâu", None)],
 "en-US": [("02", "Fly high, get better at maths", "Answer a maths question to refuel and keep flying", "03"),
        ("03", "Maths for grades 1 to 5", "Every question has an explanation and read-aloud", None),
        ("04", "4 worlds, 400 flight gates", "From Earth to the Solar System, the Milky Way and beyond", None),
        ("01", "Pick a plane, grade and difficulty", "Just right for every child", None),
        ("05", "Dodge obstacles, collect stars", "Every gate is a new flight", None),
        ("06", "A passport for every flight", "See how far your child has flown", None)],
}
BADGE = {"vi": "Miễn phí · Không quảng cáo · Chơi không cần mạng", "en-US": "Free · No ads · Works offline"}
def modal_crop(im):
    a = np.array(im.convert("RGB")).astype(int); w = a.min(axis=2) > 235
    for t in (0.4, 0.25, 0.15, 0.1):
        r = np.where(w.mean(axis=1) > t)[0]; c = np.where(w.mean(axis=0) > t)[0]
        if len(r) and len(c): break
    return im.crop((max(c.min() - 6, 0), max(r.min() - 6, 0), c.max() + 6, r.max() + 6))

def phicong(loc, dtype, W, H):
    os.makedirs(f"{OUT}/phicong/{loc}/{dtype}", exist_ok=True)
    for n, (src, head, sub, inset) in enumerate(PC[loc], 1):
        bg = grad(W, H, [(0, hexc("#1E88E5")), (0.55, hexc("#38BDF8")), (1, hexc("#BAE6FD"))]).convert("RGBA")
        clouds(bg, n)
        d = ImageDraw.Draw(bg)
        ipad = dtype.startswith("APP_IPAD")
        fh, fs = (int(H * 0.085), int(H * 0.036)) if not ipad else (int(H * 0.062), int(H * 0.03))
        y = text_c(d, W / 2, int(H * 0.03), head, font(NUN, fh, 900), "white", shadow=(12, 60, 140), maxw=W * 0.92)
        y = text_c(d, W / 2, y + int(H * 0.012), sub, font(NUN, fs, 700), (255, 249, 196), maxw=W * 0.92)
        raw = Image.open(f"{RAW}/phicongtoanhoc/1.0.5/{loc}/{dtype}/{src}.png").convert("RGB")
        top = y + int(H * 0.03); avail_h = H - top - int(H * 0.035); avail_w = int(W * 0.9)
        sc = min(avail_h / raw.height, avail_w / raw.width)
        shot = raw.resize((int(raw.width * sc), int(raw.height * sc)), Image.LANCZOS)
        card = rounded(shot, int(H * 0.035), border=max(6, int(H * 0.008)))
        x0 = (W - card.width) // 2; paste_shadow(bg, card, (x0, top))
        if inset:
            m = modal_crop(Image.open(f"{RAW}/phicongtoanhoc/1.0.5/{loc}/{dtype}/{inset}.png"))
            s2 = (card.width * 0.56) / m.width
            m = m.resize((int(m.width * s2), int(m.height * s2)), Image.LANCZOS)
            mc = rounded(m, int(H * 0.025), border=max(5, int(H * 0.006)), bcol=(255, 209, 102))
            paste_shadow(bg, mc, (x0 + card.width - mc.width - int(W * 0.02), top + card.height - mc.height - int(H * 0.03)), blur=24, alpha=140)
            bf = font(NUN, int(fs * 0.85), 800); d = ImageDraw.Draw(bg)
            pill(d, x0 + card.width * 0.27, top + card.height - int(fs * 2.4), BADGE[loc], bf, (255, 255, 255), (13, 71, 161))
        bg.convert("RGB").save(f"{OUT}/phicong/{loc}/{dtype}/{n:02d}.jpg", quality=93)

# ---------------- Đố Sao ----------------
DS = [("01", "5 câu đố mỗi ngày", "Vũ trụ, con số, lịch, khoa học, địa lý"),
      ("02", "Giải thích sau mỗi câu", "Đúng càng nhiều, trăng càng tròn"),
      ("03", "Biết ngay mình đúng mấy câu", "Chia sẻ kết quả, rủ bạn chơi cùng"),
      ("04", "Bài đọc ngắn mỗi ngày", "Trăng tối nay, sao băng, Mặt Trời và hơn thế"),
      ("05", "Sự thật thú vị, dễ nhớ", "Đọc trong một phút, nhớ cả ngày"),
      ("06", "Đua hạng mỗi tuần", "Leo hạng từ Mặt Trăng tới Mặt Trời"),
      ("07", "Lập nhóm với gia đình, bạn bè", "Mời bằng mã, cùng so điểm mỗi tuần")]
def dosao():
    W, H = 1320, 2868; os.makedirs(f"{OUT}/dosao/vi/APP_IPHONE_67", exist_ok=True)
    for n, (src, head, sub) in enumerate(DS, 1):
        bg = grad(W, H, [(0, hexc("#1f1160")), (0.5, hexc("#4b2bb8")), (1, hexc("#9a5cf0"))], diag=True).convert("RGBA")
        rnd = np.random.default_rng(n); d = ImageDraw.Draw(bg)
        for _ in range(90):
            x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(1.5, 4.5)
            d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, int(rnd.uniform(60, 200))))
        y = text_c(d, W / 2, 150, head, font(QS, 104, 700), "white", shadow=(20, 8, 60), maxw=W * 0.94, lh=1.15)
        y = text_c(d, W / 2, y + 18, sub, font(QS, 54, 600), hexc("#ffd95e"), maxw=W * 0.88)
        if n == 1:
            pill(d, W / 2, y + 26, "Miễn phí · Không quảng cáo", font(QS, 40, 700), (255, 217, 94, 255), hexc("#24104f")); y += 90
        raw = Image.open(f"{RAW}/sovasao/1.0.4/vi/APP_IPHONE_67/{src}.png").convert("RGB")
        top = y + 60; avail = H - top - 70; sc = min(avail / raw.height, 1080 / raw.width)
        shot = raw.resize((int(raw.width * sc), int(raw.height * sc)), Image.LANCZOS)
        card = rounded(shot, 80, border=10, bcol=(255, 255, 255))
        paste_shadow(bg, card, ((W - card.width) // 2, top), blur=40, alpha=150)
        bg.convert("RGB").save(f"{OUT}/dosao/vi/APP_IPHONE_67/{n:02d}.jpg", quality=93)

for loc in ("vi", "en-US"):
    phicong(loc, "APP_IPHONE_61", 2622, 1206)
    phicong(loc, "APP_IPAD_PRO_3GEN_129", 2752, 2064)
dosao()
print("ok")

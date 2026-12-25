#!/usr/bin/env python3
"""Ảnh App Store (iMessage) cho 2 app sticker: cảnh trò chuyện có sticker + khay sticker.
Chạy: python3 tools/shots.py  -> ci/store/<app>/shots/<locale>/<thiết bị>_<n>.png"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
DEV = {"iphone": (1320, 2868), "ipad": (2064, 2752)}  # iPhone 6.9", iPad 13"

APP = {
    "gacon": dict(bg=((176, 226, 255), (255, 240, 190)), accent=(56, 32, 110), bubble=(86, 140, 245),
                  chat=[("them", "02_vui"), ("me", "04_yeu"), ("them", "20_ca-phe")],
                  text={"vi": [("Gà con nhắn tin dễ thương", "24 sticker gà con gaconlonton"), ("Đủ mọi cảm xúc", "Vui, buồn, yêu, ngủ gật, lì xì..."), ("Chạm là gửi", "Kéo thả lên tin nhắn cũng được")],
                        "en-US": [("Cute chick stickers", "24 gaconlonton chick stickers"), ("Every mood covered", "Happy, sad, love, sleepy and more"), ("Tap to send", "Or drag one onto a message")]},
                  msgs={"vi": ["Tối nay đi ăn không?", "Đi luôn!", "Mai gặp nhé"], "en-US": ["Dinner tonight?", "Yes please!", "See you tomorrow"]}),
    "dino": dict(bg=((255, 214, 226), (255, 243, 205)), accent=(120, 70, 40), bubble=(255, 120, 150),
                 chat=[("them", "01_chao"), ("me", "03_tang-tim"), ("them", "11_tiec")],
                 text={"en-US": [("Dinoheart stickers", "16 cozy rainbow-heart dinos"), ("Little moments", "Coffee, reading, rain, sunflowers"), ("Tap to send", "Or drag one onto a message")],
                       "vi": [("Sticker khủng long Dinoheart", "16 bé khủng long tim cầu vồng"), ("Những khoảnh khắc nhỏ", "Cà phê, đọc sách, mưa, hoa hướng dương"), ("Chạm là gửi", "Kéo thả lên tin nhắn cũng được")]},
                 msgs={"en-US": ["Good morning!", "Morning! Miss you", "Party on Friday?"], "vi": ["Chào buổi sáng!", "Chào nha, nhớ ghê", "Thứ Sáu đi tiệc nhé?"]}),
}


def stickers(app):
    d = os.path.join(ROOT, "art", app)
    return sorted(f[:-4] for f in os.listdir(d) if f.endswith(".png") and not f.startswith("_"))


def st(app, name, px):
    return Image.open(os.path.join(ROOT, "art", app, name + ".png")).convert("RGBA").resize((px, px), Image.LANCZOS)


def grad(w, h, a, b):
    im = Image.new("RGB", (w, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / (h - 1); d.line([(0, y), (w, y)], fill=tuple(round(x + (z - x) * t) for x, z in zip(a, b)))
    return im


def rrect(size, r, fill):
    m = Image.new("L", size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], r, fill=255)
    im = Image.new("RGBA", size, fill); im.putalpha(m); return im


def centered(d, cx, y, text, font, fill):
    w = d.textlength(text, font=font); d.text((cx - w / 2, y), text, font=font, fill=fill)


def drawer(app, W, H, start, cols, rows, pad):
    """Khay sticker ở đáy màn hình."""
    names = stickers(app)
    cell = (W - pad * 2) // cols
    tray = Image.new("RGBA", (W, rows * cell + pad * 2 + 60), (246, 244, 250, 255))
    d = ImageDraw.Draw(tray)
    d.rounded_rectangle([W // 2 - 60, 18, W // 2 + 60, 28], 5, fill=(200, 198, 210))
    for i in range(cols * rows):
        n = names[(start + i) % len(names)]
        r, c = divmod(i, cols)
        s = st(app, n, int(cell * 0.92))
        tray.alpha_composite(s, (pad + c * cell + (cell - s.width) // 2, 50 + r * cell + (cell - s.height) // 2))
    return tray


def phone(app, loc, W, H, k, mode):
    cfg = APP[app]
    scr = Image.new("RGBA", (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(scr)
    f = ImageFont.truetype(FR, int(46 * k)); fb = ImageFont.truetype(FB, int(44 * k))
    # thanh trên: tên người nhận
    d.rectangle([0, 0, W, int(250 * k)], fill=(248, 248, 250))
    d.ellipse([W // 2 - 70 * k, 40 * k, W // 2 + 70 * k, 180 * k], fill=(190, 196, 210))
    centered(d, W // 2, 80 * k, "M" if loc == "vi" else "A", ImageFont.truetype(FB, int(64 * k)), (255, 255, 255))
    centered(d, W // 2, 190 * k, "Mai" if loc == "vi" else "Alex", f, (40, 40, 50))
    y = int(300 * k)
    if mode == "chat":
        tray = drawer(app, W, H, 4, 4, 1, int(30 * k))
        limit = H - tray.height - int(150 * k)
        msgs = cfg["msgs"][loc]
        for i, (who, s) in enumerate(cfg["chat"]):
            txt = msgs[i]
            tw = d.textlength(txt, font=f) + 70 * k; th = 100 * k
            if y + th > limit: break
            x = W - tw - 40 * k if who == "me" else 40 * k
            d.rounded_rectangle([x, y, x + tw, y + th], 50 * k, fill=cfg["bubble"] if who == "me" else (233, 233, 238))
            d.text((x + 35 * k, y + 24 * k), txt, font=f, fill=(255, 255, 255) if who == "me" else (30, 30, 35))
            y += int(th + 30 * k)
            sp = int(min(W * 0.36, 330 * k))
            if y + sp > limit: break
            img = st(app, s, sp)
            sx = W - sp - 30 * k if who == "me" else 30 * k
            scr.alpha_composite(img, (int(sx), y)); y += int(sp + 20 * k)
    else:
        cols = 4 if W / H > 0.6 else 3
        rows = 3 if cols == 4 else 4
        start = 0 if mode == "grid1" else cols * rows
        tray = drawer(app, W, H, start, cols, rows, int(30 * k))
    # ô soạn tin
    by = H - tray.height - int(140 * k)
    d.rounded_rectangle([40 * k, by + 25 * k, W - 40 * k, by + 115 * k], 45 * k, outline=(200, 200, 210), width=max(2, int(3 * k)))
    d.text((80 * k, by + 45 * k), "iMessage", font=f, fill=(170, 170, 180))
    scr.alpha_composite(tray, (0, H - tray.height))
    return scr


def shot(app, loc, dev, n):
    W, H = DEV[dev]; cfg = APP[app]
    im = grad(W, H, *cfg["bg"]).convert("RGBA"); d = ImageDraw.Draw(im)
    title, sub = cfg["text"][loc][n]
    k = W / 1290 if dev == "iphone" else 1.26
    fs = int(92 * k)
    while ImageFont.truetype(FB, fs).getlength(title) > W * 0.9: fs -= 2
    centered(d, W // 2, int(150 * k), title, ImageFont.truetype(FB, fs), cfg["accent"])
    centered(d, W // 2, int(285 * k), sub, ImageFont.truetype(FR, int(56 * k)), cfg["accent"])
    pw = int(W * (0.80 if dev == "iphone" else 0.70)); ph = int(H * 0.74)
    scr = phone(app, loc, pw, ph, pw / 1290 * (1.55 if dev == "iphone" else 1.2), ["chat", "grid1", "grid2"][n])
    frame = rrect((pw + 40, ph + 40), 90, (30, 30, 36, 255))
    mask = Image.new("L", (pw, ph), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, pw - 1, ph - 1], 70, fill=255)
    scr.putalpha(mask); frame.alpha_composite(scr, (20, 20))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sm = Image.new("L", im.size, 0)
    x0 = (W - frame.width) // 2; y0 = H - frame.height - int(H * 0.04)
    ImageDraw.Draw(sm).rounded_rectangle([x0, y0 + 20, x0 + frame.width, y0 + frame.height + 20], 90, fill=90)
    sh.putalpha(sm.filter(ImageFilter.GaussianBlur(30)))
    im.alpha_composite(sh); im.alpha_composite(frame, (x0, y0))
    out = os.path.join(ROOT, "ci", "store", app, "shots", loc); os.makedirs(out, exist_ok=True)
    p = os.path.join(out, f"{dev}_{n + 1}.png"); im.convert("RGB").save(p, optimize=True); return p


if __name__ == "__main__":
    for app, cfg in APP.items():
        for loc in cfg["text"]:
            for dev in DEV:
                for n in range(3):
                    shot(app, loc, dev, n)
    print("ok")

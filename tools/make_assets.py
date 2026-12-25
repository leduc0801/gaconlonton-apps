#!/usr/bin/env python3
"""Tạo Stickers.xcstickers (gói sticker + bộ icon iMessage) cho 2 app từ ảnh nguồn trong art/.
Chạy: python3 tools/make_assets.py   (từ thư mục gốc repo). Cần Pillow."""
import json, os, shutil
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INFO = {"version": 1, "author": "xcode"}
STICKER_PX = 408          # lưới "regular" (3 sticker/hàng), Apple: 408x408
GRID = "regular"

LABELS = {
    "gacon": {
        "hi": "Hi", "vui": "Happy", "cuoi-lon": "Laughing", "yeu": "Love", "cam-on": "Thank you",
        "ok": "OK", "buon": "Sad", "khoc": "Crying", "gian": "Angry", "ngac-nhien": "Surprised",
        "ngu": "Sleepy", "suy-nghi": "Thinking", "bay": "Flying", "chuc-mung": "Congrats",
        "xin-loi": "Sorry", "ngon": "Yummy", "co-len": "You got this", "ngai": "Shy", "bye": "Bye",
        "ca-phe": "Coffee", "hoc": "Studying", "wow": "Wow", "li-xi": "Lucky money", "bay-tim": "Heart",
    },
    "dino": {
        "chao": "Hello", "ngu": "Sleeping", "tang-tim": "Sending love", "cuoi-lon": "Laughing",
        "doc-sach": "Reading", "ca-phe": "Coffee", "viet-nhat-ky": "Writing a diary", "nhay-mua": "Dancing",
        "cam-on": "Thank you", "mo-cau-vong": "Dreaming of rainbows", "tiec": "Party", "ao-mua": "Raincoat",
        "tang-qua": "Gift", "hoa-huong-duong": "Sunflower", "om-tho": "Hug", "binh-yen": "Calm",
    },
}

APPS = {
    # app: (thư mục đích, ảnh dùng cho icon, màu nền trên, màu nền dưới)
    "gacon": ("GaConStickers", "18_ngai.png", (176, 226, 255), (255, 236, 179)),
    "dino": ("DinoheartStickers", "03_tang-tim.png", (255, 214, 226), (255, 243, 205)),
}

ICON_SLOTS = [  # (size pt, idiom, scale, platform, px w, px h)
    ("29x29", "iphone", "2x", None, 58, 58),
    ("29x29", "iphone", "3x", None, 87, 87),
    ("60x45", "iphone", "2x", None, 120, 90),
    ("60x45", "iphone", "3x", None, 180, 135),
    ("29x29", "ipad", "2x", None, 58, 58),
    ("67x50", "ipad", "2x", None, 134, 100),
    ("74x55", "ipad", "2x", None, 148, 110),
    ("1024x1024", "ios-marketing", "1x", None, 1024, 1024),
    ("1024x768", "ios-marketing", "1x", "ios", 1024, 768),
    ("27x20", "universal", "2x", "ios", 54, 40),
    ("27x20", "universal", "3x", "ios", 81, 60),
    ("32x24", "universal", "2x", "ios", 64, 48),
    ("32x24", "universal", "3x", "ios", 96, 72),
]


def wjson(path, obj):
    with open(path, "w") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)


def subject(src):
    """Cắt sát phần có hình (bỏ viền trong suốt)."""
    im = Image.open(src).convert("RGBA")
    return im.crop(im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox())


def icon_master(app, w, h):
    _, art, top, bot = APPS[app]
    W, H = w * 4, h * 4
    bg = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(bg)
    for y in range(H):  # nền chuyển màu dọc
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip(top, bot)))
    # chấm tròn trang trí
    for cx, cy, r in ((0.12, 0.18, 0.05), (0.88, 0.22, 0.035), (0.85, 0.85, 0.06), (0.1, 0.82, 0.03)):
        d.ellipse([W * cx - H * r, H * cy - H * r, W * cx + H * r, H * cy + H * r], fill=(255, 255, 255))
    sub = subject(os.path.join(ROOT, "art", app, art))
    k = min(W * 0.84 / sub.width, H * 0.86 / sub.height)
    sub = sub.resize((round(sub.width * k), round(sub.height * k)), Image.LANCZOS)
    bg.paste(sub, ((W - sub.width) // 2, (H - sub.height) // 2 + round(H * 0.02)), sub)
    return bg.resize((w, h), Image.LANCZOS)


def build(app):
    folder, *_ = APPS[app]
    cat = os.path.join(ROOT, folder, "Stickers.xcstickers")
    shutil.rmtree(cat, ignore_errors=True)
    os.makedirs(cat)
    wjson(os.path.join(cat, "Contents.json"), {"info": INFO})

    pack = os.path.join(cat, "Sticker Pack.stickerpack")
    os.makedirs(pack)
    names = sorted(f for f in os.listdir(os.path.join(ROOT, "art", app)) if f.endswith(".png") and not f.startswith("_"))
    stickers = []
    for fn in names:
        base = fn[:-4]
        key = base.split("_", 1)[1]
        sd = os.path.join(pack, base + ".sticker")
        os.makedirs(sd)
        im = Image.open(os.path.join(ROOT, "art", app, fn)).convert("RGBA")
        im = im.resize((STICKER_PX, STICKER_PX), Image.LANCZOS)
        im.save(os.path.join(sd, fn), optimize=True)
        assert os.path.getsize(os.path.join(sd, fn)) < 500_000, fn
        wjson(os.path.join(sd, "Contents.json"),
              {"info": INFO, "properties": {"filename": fn, "accessibility-label": LABELS[app][key]}})
        stickers.append({"filename": base + ".sticker"})
    wjson(os.path.join(pack, "Contents.json"),
          {"info": INFO, "properties": {"grid-size": GRID}, "stickers": stickers})

    ic = os.path.join(cat, "iMessage App Icon.stickersiconset")
    os.makedirs(ic)
    images = []
    for size, idiom, scale, plat, w, h in ICON_SLOTS:
        fn = f"icon_{w}x{h}.png"
        if not os.path.exists(os.path.join(ic, fn)):
            icon_master(app, w, h).save(os.path.join(ic, fn))  # RGB, không alpha
        e = {"size": size, "idiom": idiom, "filename": fn, "scale": scale}
        # ios-marketing 1024x1024 KHÔNG có platform; không dùng ô 1024x768 vì actool chỉ lấy 1 ảnh marketing
        # (khi có 1024x768 thì mất ảnh 1024x1024 mà App Store Connect bắt buộc). Khoá MSMessagesExtensionStoreIconName ghi tay trong Info.plist.
        if idiom == "universal" or size == "1024x768":
            e["platform"] = "ios"
        images.append(e)
    wjson(os.path.join(ic, "Contents.json"), {"images": images, "info": INFO})
    # app chứa: AppIcon kiểu cũ có ios-marketing 1024 (App Store Connect đòi "large app icon" + CFBundleIconName)
    main = os.path.join(ROOT, {"gacon": "GaConApp", "dino": "DinoheartApp"}[app], "Assets.xcassets")
    shutil.rmtree(main, ignore_errors=True)
    ai = os.path.join(main, "AppIcon.appiconset"); os.makedirs(ai)
    wjson(os.path.join(main, "Contents.json"), {"info": INFO})
    ims = []
    for size, idiom, scale, px in (("60x60", "iphone", "2x", 120), ("60x60", "iphone", "3x", 180), ("76x76", "ipad", "2x", 152),
                                   ("83.5x83.5", "ipad", "2x", 167), ("1024x1024", "ios-marketing", "1x", 1024)):
        fn = f"app_{px}.png"
        icon_master(app, px, px).save(os.path.join(ai, fn))
        ims.append({"size": size, "idiom": idiom, "filename": fn, "scale": scale})
    wjson(os.path.join(ai, "Contents.json"), {"images": ims, "info": INFO})
    # bản sao trong phần mở rộng: App Store Connect đòi ảnh 1024x1024 trong Assets.car của phần mở rộng
    ext = os.path.join(ROOT, folder, "Assets.xcassets")
    shutil.rmtree(ext, ignore_errors=True); shutil.copytree(main, ext)
    print(app, len(stickers), "stickers")


if __name__ == "__main__":
    for a in APPS:
        build(a)

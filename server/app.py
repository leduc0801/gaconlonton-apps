"""
VN30F1M live backend  —  chạy trên laptop cá nhân.

Chức năng:
  • Backfill 1 lần: tải lịch sử 1 phút (mặc định 2 năm) -> cache ra parquet.
  • Poller nền: trong giờ giao dịch, cứ POLL_SECONDS giây lại lấy nến 1m mới
    của hôm nay và ghép vào cache.
  • Phục vụ luôn dashboard.html ở cùng cổng  =>  KHÔNG vướng CORS.

Endpoints:
  GET /                -> dashboard.html
  GET /vn30f?n=1500    -> n nến gần nhất, JSON [{time,open,high,low,close,volume}]
  GET /status          -> tình trạng cache & poller

Chạy:
  pip install -r requirements.txt
  python app.py
  # mở http://localhost:8000
"""

import os, time, threading, datetime as dt
from pathlib import Path

import pandas as pd
from fastapi import FastAPI
from fastapi.responses import JSONResponse, FileResponse, PlainTextResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# ----------------------- cấu hình -----------------------
SYMBOL        = "VN30F1M"
SOURCE        = "VCI"          # đổi sang "KBS" nếu VCI bị chặn/limit
BACKFILL_DAYS = 730           # 2 năm
POLL_SECONDS  = 20            # nhịp cập nhật trong phiên
CACHE         = Path("vn30f_1m.parquet")
HERE          = Path(__file__).parent

# Giờ giao dịch phái sinh (phút trong ngày). Sáng 9:00–11:30, chiều 13:00–14:45.
SESS = [(9*60, 11*60+30), (13*60, 14*60+45)]

_lock = threading.Lock()
_df = pd.DataFrame(columns=["time","open","high","low","close","volume"])
_last_update = None
_last_error  = None


# ----------------------- vnstock helpers -----------------------
def _quote():
    from vnstock import Quote
    return Quote(symbol=SYMBOL, source=SOURCE)

def _fetch(start: str, end: str) -> pd.DataFrame:
    """Lấy nến 1m trong [start, end] (YYYY-MM-DD). Trả về df chuẩn hoá."""
    q = _quote()
    try:
        df = q.history(start=start, end=end, interval="1m")
    except TypeError:
        # bản vnstock cũ/khác dùng start_date/end_date
        df = q.history(start_date=start, end_date=end, interval="1m")
    if df is None or len(df) == 0:
        return pd.DataFrame(columns=["time","open","high","low","close","volume"])
    df = df.rename(columns=str.lower)
    keep = ["time","open","high","low","close","volume"]
    for c in keep:
        if c not in df.columns:
            df[c] = 0
    df = df[keep].copy()
    df["time"] = pd.to_datetime(df["time"])
    for c in ["open","high","low","close","volume"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    return df.dropna(subset=["close"]).sort_values("time").reset_index(drop=True)

def _merge(base: pd.DataFrame, new: pd.DataFrame) -> pd.DataFrame:
    if len(new) == 0:
        return base
    out = pd.concat([base, new], ignore_index=True)
    out = out.drop_duplicates(subset="time", keep="last").sort_values("time")
    return out.reset_index(drop=True)


# ----------------------- backfill + poll -----------------------
def backfill():
    global _df, _last_update, _last_error
    today = dt.date.today()
    if CACHE.exists():
        try:
            _df = pd.read_parquet(CACHE)
            print(f"[cache] nạp {len(_df)} nến từ {CACHE}")
        except Exception as e:
            print("[cache] lỗi đọc:", e)
    # bù khoảng trống: từ ngày cuối trong cache đến hôm nay
    need_start = (today - dt.timedelta(days=BACKFILL_DAYS)).isoformat()
    try:
        if _df.empty:
            print(f"[backfill] tải toàn bộ {SYMBOL} 1m từ {need_start} ... (có thể vài phút)")
            _df = _fetch(need_start, today.isoformat())
        else:
            last_day = pd.to_datetime(_df["time"]).max().date()
            gap_start = last_day.isoformat()   # lấy lại cả ngày cuối, _merge tự khử trùng
            print(f"[catch-up] bù dữ liệu từ {gap_start} đến {today} ...")
            new = _fetch(gap_start, today.isoformat())
            before = len(_df)
            _df = _merge(_df, new)
            print(f"[catch-up] thêm {len(_df) - before} nến mới")
        _df.to_parquet(CACHE)
        _last_update = dt.datetime.now()
        print(f"[backfill] sẵn sàng: {len(_df)} nến, mới nhất {pd.to_datetime(_df['time']).max()}")
    except Exception as e:
        _last_error = str(e)
        print("[backfill] LỖI:", e)

def in_session(now: dt.datetime) -> bool:
    if now.weekday() >= 5:      # T7, CN
        return False
    m = now.hour*60 + now.minute
    return any(a <= m <= b for a, b in SESS)

def poller():
    global _df, _last_update, _last_error
    while True:
        now = dt.datetime.now()
        try:
            if in_session(now):
                today = now.date().isoformat()
                new = _fetch(today, today)
                with _lock:
                    _df = _merge(_df, new)
                    _last_update = now
                    _last_error = None
                # lưu định kỳ (mỗi ~5 phút)
                if now.minute % 5 == 0:
                    try: _df.to_parquet(CACHE)
                    except Exception: pass
                time.sleep(POLL_SECONDS)
            else:
                time.sleep(60)   # ngoài phiên: nghỉ
        except Exception as e:
            _last_error = str(e)
            print("[poll] lỗi:", e)
            time.sleep(POLL_SECONDS)


# ----------------------- API -----------------------
app = FastAPI(title="VN30F1M live")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/")
def home():
    f = HERE / "dashboard.html"
    if f.exists():
        return FileResponse(f)
    return PlainTextResponse("Đặt file dashboard.html cạnh app.py để xem giao diện.")

@app.get("/vn30f")
def vn30f(n: int = 1500):
    with _lock:
        d = _df.tail(n).copy()
    d["time"] = d["time"].dt.strftime("%Y-%m-%dT%H:%M:%S")
    return JSONResponse(d.to_dict(orient="records"))

@app.get("/status")
def status():
    with _lock:
        rows = len(_df)
        first = _df["time"].min() if rows else None
        last  = _df["time"].max() if rows else None
    return {
        "symbol": SYMBOL, "source": SOURCE, "rows": rows,
        "first": str(first), "last": str(last),
        "last_update": str(_last_update), "last_error": _last_error,
        "in_session": in_session(dt.datetime.now()),
    }


if __name__ == "__main__":
    import socket
    backfill()
    threading.Thread(target=poller, daemon=True).start()
    # tìm IP nội bộ để mở trên điện thoại cùng Wi-Fi
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80)); lan = s.getsockname()[0]; s.close()
    except Exception:
        lan = "127.0.0.1"
    print("\n" + "="*48)
    print("  Trên laptop :  http://localhost:8000")
    print(f"  Trên iPhone :  http://{lan}:8000   (cùng Wi-Fi)")
    print("="*48 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000)

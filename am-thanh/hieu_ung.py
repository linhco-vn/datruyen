"""Thư viện tiếng động tự tạo bằng code cho Dạ Truyện (không dùng file của ai, không lo bản quyền).

Dùng:  from hieu_ung import TAO, SR ; a = TAO["go-cua-3"]()      # numpy float32, 48 kHz mono
Nghe thử tất cả:  python am-thanh/hieu_ung.py   → am-thanh/nghe-thu/hieu-ung.mp3 + danh sách mốc giây.
Tiếng nền (gió, mưa, dế...) nhận tham số số giây: TAO["gio-dem"](30).
"""
import numpy as np

SR = 48000
_rng = np.random.default_rng(11)


def _t(sec):
    return np.arange(int(sec * SR)) / SR


def _norm(x, peak=0.9):
    m = np.abs(x).max()
    return (x / m * peak if m > 0 else x).astype(np.float32)


def _lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, "same")


def _reverb(x, taps=((0.045, 0.35), (0.09, 0.2), (0.16, 0.1))):
    out = x.copy()
    for d, g in taps:
        n = int(d * SR)
        out[n:] += x[:-n] * g
    return out


def _brown(n):
    x = np.cumsum(_rng.standard_normal(n))
    x -= _lowpass(x, 4800)
    return x / (np.abs(x).max() + 1e-9)


# ---------- tiếng gõ ----------
def _knock(pitch=95, hard=1.0):
    t = _t(0.22)
    body = 0.6 * np.sin(2 * np.pi * pitch * t) + 0.35 * np.sin(2 * np.pi * pitch * 1.8 * t)
    noise = _rng.standard_normal(len(t)) * np.exp(-t * 90) * 0.5 * hard
    return (body + noise) * np.exp(-t * 28)


def go_cua(n=3, gap=0.62, pitch=95, vol=0.9):
    parts = []
    for i in range(n):
        parts += [_knock(pitch), np.zeros(int(gap * SR))]
    return _norm(_reverb(np.concatenate(parts[:-1] + [np.zeros(int(0.4 * SR))])), vol)


def go_cua_xa():
    x = go_cua(3, 0.7, 90, 0.35)
    return _norm(_lowpass(x, 12), 0.3)


def go_mo():  # tiếng mõ gỗ
    t = _t(0.3)
    x = np.sin(2 * np.pi * 620 * t) * np.exp(-t * 35) + 0.3 * np.sin(2 * np.pi * 1490 * t) * np.exp(-t * 60)
    return _norm(_reverb(np.concatenate([x, np.zeros(int(0.5 * SR))])), 0.7)


# ---------- nước ----------
def _drop():
    t = _t(0.06)
    f = 1700 - 9000 * t
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 70)


def nuoc_nho_giot(sec=8):
    x = np.zeros(int(sec * SR))
    i = int(0.3 * SR)
    while i < len(x) - SR // 10:
        d = _drop() * _rng.uniform(0.5, 1.0)
        x[i:i + len(d)] += d
        i += int(_rng.uniform(0.8, 1.7) * SR)
    return _norm(_reverb(x), 0.6)


def nuoc_lop_bop(sec=3):  # lội nước, lõm bõm
    x = np.zeros(int(sec * SR))
    for k in range(int(sec / 0.7)):
        t = _t(0.35)
        s = _lowpass(_rng.standard_normal(len(t)), 6) * np.exp(-t * 12) * np.sin(np.pi * t / 0.35)
        i = int((0.1 + k * 0.7) * SR)
        x[i:i + len(s)] += s[: len(x) - i]
    return _norm(x, 0.6)


# ---------- thời tiết, tiếng nền ----------
def gio_dem(sec=20):
    t = _t(sec)
    return _norm(_brown(len(t)) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t + 1)), 0.5)


def gio_manh(sec=12):
    t = _t(sec)
    x = _brown(len(t)) + 0.3 * _lowpass(_rng.standard_normal(len(t)), 3)
    return _norm(x * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 0.11 * t))), 0.7)


def mua(sec=15, to=False):
    n = int(sec * SR)
    x = _lowpass(_rng.standard_normal(n), 2 if to else 4) * (0.6 if to else 0.3)
    k = 60 if to else 20  # tiếng hạt mưa lộp độp
    for _ in range(int(k * sec)):
        i = _rng.integers(0, n - 500)
        x[i:i + 300] += _rng.standard_normal(300) * np.exp(-np.arange(300) / 40) * _rng.uniform(0.3, 1)
    return _norm(x, 0.6 if to else 0.4)


def sam(xa=True):
    t = _t(4 if xa else 3)
    rumble = _lowpass(_brown(len(t)), 40 if xa else 15) * np.exp(-t * (0.9 if xa else 1.4))
    if not xa:
        crack = _rng.standard_normal(int(0.15 * SR)) * np.exp(-_t(0.15) * 25)
        rumble[: len(crack)] += crack * 1.5
    return _norm(rumble, 0.8 if xa else 0.95)


def de_keu(sec=15):  # dế đêm đồng quê
    t = _t(sec)
    chirp = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0.3)
    gate = (np.sin(2 * np.pi * 1.3 * t + _rng.uniform(0, 6)) > 0.2)
    return _norm(chirp * gate, 0.15)


def ech_nhai(sec=12):
    x = np.zeros(int(sec * SR))
    i = int(0.5 * SR)
    while i < len(x) - SR:
        t = _t(0.18)
        c = np.sign(np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 25 * t)) * t)) * np.exp(-t * 10)
        c = _lowpass(c, 8)
        for r in range(_rng.integers(1, 4)):
            j = i + int(r * 0.22 * SR)
            x[j:j + len(c)] += c[: len(x) - j]
        i += int(_rng.uniform(1.0, 2.5) * SR)
    return _norm(x, 0.35)


def cu_meo(sec=6):  # cú mèo kêu xa
    x = np.zeros(int(sec * SR))
    for start in (0.5, 1.3, 3.6, 4.4):
        t = _t(0.55)
        h = np.sin(2 * np.pi * (390 - 40 * t) * t) * np.sin(np.pi * t / 0.55) ** 2
        i = int(start * SR)
        x[i:i + len(h)] += h[: len(x) - i]
    return _norm(_reverb(x, ((0.12, 0.4), (0.3, 0.25))), 0.4)


# ---------- người, đồ vật ----------
def tim_dap(sec=8, bpm=72):
    x = np.zeros(int(sec * SR))
    beat = lambda: np.sin(2 * np.pi * 55 * _t(0.12)) * np.exp(-_t(0.12) * 30)
    i = 0
    while i < len(x) - SR // 2:
        for off, g in ((0, 1.0), (0.22, 0.6)):
            b = beat() * g
            j = i + int(off * SR)
            x[j:j + len(b)] += b
        i += int(60 / bpm * SR)
    return _norm(x, 0.8)


def buoc_chan_dat(n=8, gap=0.6):
    parts = []
    for _ in range(n):
        t = _t(0.18)
        s = _lowpass(_rng.standard_normal(len(t)), 10) * np.exp(-t * 25) + 0.4 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 30)
        parts += [s, np.zeros(int(gap * SR * _rng.uniform(0.9, 1.1)))]
    return _norm(np.concatenate(parts), 0.6)


def cuoc_dat(n=4, gap=1.1):
    parts = []
    for _ in range(n):
        t = _t(0.4)
        thud = np.sin(2 * np.pi * 80 * t) * np.exp(-t * 18)
        grit = _rng.standard_normal(len(t)) * np.exp(-t * 9) * 0.35
        parts += [thud + grit, np.zeros(int(gap * SR))]
    return _norm(np.concatenate(parts), 0.8)


def chuong_chua():
    t = _t(7)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
            for f, a, d in ((196, 1.0, 0.5), (392.5, 0.6, 0.8), (512, 0.4, 1.1), (731, 0.25, 1.6), (1013, 0.15, 2.2)))
    return _norm(x, 0.6)


def cua_ken_ket(sec=2.2):  # cửa gỗ cót két
    t = _t(sec)
    f = 520 + 180 * np.sin(2 * np.pi * 0.8 * t) + 40 * _rng.standard_normal(len(t)).cumsum() / np.sqrt(len(t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    env = np.sin(np.pi * t / sec) * (0.6 + 0.4 * (np.sin(2 * np.pi * 9 * t) > 0))
    return _norm(_lowpass(saw * env, 3), 0.4)


def vut(sec=1.4, ma=False):  # tiếng "vút" lướt qua; ma=True: chậm hơn, có vọng
    n = int(sec * SR)
    x = _rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    out = np.zeros(n)
    k = 24
    win = np.hanning(2 * n // k)
    for i in range(k):
        c = 300 + 2500 * np.sin(np.pi * (i + 0.5) / k)
        Y = X * np.exp(-((f - c) / (c * 0.6)) ** 2)
        y = np.fft.irfft(Y, n)
        s = max(0, i * n // k - n // (2 * k)); e = min(n, s + len(win))
        out[s:e] += y[s:e] * win[: e - s]
    out *= np.sin(np.pi * np.arange(n) / n) ** 2
    if ma:
        out = _reverb(out, ((0.11, 0.45), (0.24, 0.3), (0.4, 0.18)))
    return _norm(out, 0.7)


# ---------- quạt nan, dép tổ ong (Người xông đất) ----------
def _band(n, lo, hi):
    X = np.fft.rfft(_rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, n)


def _phay(dai=0.42, lo=250, hi=2800, phach=26, rat=0.0):
    """Một nhát quạt: luồng gió phồng lên rồi tắt, nan giấy rung 'phành phạch'; rat>0 thêm tiếng rè của nan gãy."""
    n = int(dai * SR); t = np.arange(n) / SR
    env = np.sin(np.pi * t / dai) ** 1.6
    x = _band(n, lo, hi) * env * (0.72 + 0.28 * np.sign(np.sin(2 * np.pi * phach * t)))
    if rat:
        cr = (_rng.random(n) < 0.004 * rat) * _rng.uniform(0.5, 1.0, n)
        x += _lowpass(cr * np.sign(_rng.standard_normal(n)), 3) * env * 4
    clk = np.zeros(n); k = int(0.012 * SR)
    clk[-k - int(0.03 * SR):-int(0.03 * SR)] = _band(k, 1200, 5000) * np.exp(-np.arange(k) / (0.003 * SR)) * 0.8
    return x / (np.abs(x).max() + 1e-9) + clk


def quat_nan(sec=4, chu_ky=1.1):
    """Quạt nan phẩy đều, chậm, như có người ngồi quạt cho người ốm (Tập 1)."""
    x = np.zeros(int(sec * SR) + SR); i, k = 0, 0
    while i < sec * SR:
        a = _phay() * (1.0 if k % 2 == 0 else 0.7)
        x[i:i + len(a)] += a; i += int(chu_ky / 2 * SR * _rng.uniform(0.95, 1.05)); k += 1
    return _norm(_reverb(x[: int(sec * SR)], ((0.03, 0.25), (0.07, 0.12))), 0.55)


def quat_gay(sec=3, chu_ky=1.3):
    """Nửa cái quạt cháy, nan gãy cào vào không khí: 'xoạt... xoạt' khô và rè (Tập 4)."""
    x = np.zeros(int(sec * SR) + SR); i = 0
    while i < sec * SR:
        a = _phay(0.5, 900, 6500, 0, rat=1.0)
        x[i:i + len(a)] += a; i += int(chu_ky * SR * _rng.uniform(0.9, 1.1))
    return _norm(x[: int(sec * SR)], 0.5)


def dep_to_ong(n=6, gap=0.5, kieu="xa"):
    """Dép tổ ong quá cỡ của trẻ con: 'lẹp xẹp' – gót đập, đế vỗ vào gót, kéo lê.
    kieu: 'xa' nhỏ và đục dần (đi xa), 'gan' to dần (đi lại gần), 'dung' đều."""
    parts = []
    for i in range(n):
        g = {"xa": 1 - 0.8 * i / max(1, n - 1), "gan": 0.25 + 0.75 * i / max(1, n - 1)}.get(kieu, 1.0)
        t1 = _t(0.07); dap = (_lowpass(_rng.standard_normal(len(t1)), 6) + 0.6 * np.sin(2 * np.pi * 140 * t1)) * np.exp(-t1 * 60)
        t2 = _t(0.05); vo = _band(len(t2), 900, 4500) * np.exp(-t2 * 120) * 1.4
        t3 = _t(0.14); le = _band(len(t3), 400, 2500) * np.sin(np.pi * t3 / 0.14) * 0.35
        b = np.zeros(int(0.32 * SR))
        b[:len(dap)] += dap; j = int(_rng.uniform(0.08, 0.11) * SR); b[j:j + len(vo)] += vo
        j2 = j + int(0.05 * SR); b[j2:j2 + len(le)] += le
        b = b / (np.abs(b).max() + 1e-9) * g
        if kieu == "xa" and i > n // 2:
            b = _lowpass(b, 2 + 2 * (i - n // 2))
        parts += [b, np.zeros(int(gap * SR * _rng.uniform(0.85, 1.15)))]
    return _norm(_reverb(np.concatenate(parts), ((0.05, 0.2), (0.11, 0.1))), 0.5)


TAO = {
    "go-cua-3": go_cua,
    "go-cua-xa": go_cua_xa,
    "go-mo": go_mo,
    "nuoc-nho-giot": nuoc_nho_giot,
    "nuoc-lop-bop": nuoc_lop_bop,
    "gio-dem": gio_dem,
    "gio-manh": gio_manh,
    "mua-nho": lambda sec=15: mua(sec, False),
    "mua-to": lambda sec=15: mua(sec, True),
    "sam-xa": lambda: sam(True),
    "sam-gan": lambda: sam(False),
    "de-keu": de_keu,
    "ech-nhai": ech_nhai,
    "cu-meo": cu_meo,
    "tim-dap": tim_dap,
    "buoc-chan-dat": buoc_chan_dat,
    "cuoc-dat": cuoc_dat,
    "chuong-chua": chuong_chua,
    "cua-ken-ket": cua_ken_ket,
    "vut": vut,
    "vut-ma": lambda: vut(2.4, True),
    "quat-nan": quat_nan,
    "quat-gay": quat_gay,
    "dep-to-ong": dep_to_ong,
    "dep-to-ong-gan": lambda: dep_to_ong(6, 0.5, "gan"),
    "dep-to-ong-dung": lambda: dep_to_ong(6, 0.5, "dung"),
}

if __name__ == "__main__":
    import os, subprocess, soundfile as sf
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.join(here, "nghe-thu")
    os.makedirs(out, exist_ok=True)
    nen = {"nuoc-nho-giot": 6, "nuoc-lop-bop": 3, "gio-dem": 6, "gio-manh": 6, "mua-nho": 6, "mua-to": 6,
           "de-keu": 6, "ech-nhai": 6, "cu-meo": 6, "tim-dap": 5}
    parts, moc, pos = [], [], 0.0
    for ten, f in TAO.items():
        a = f(nen[ten]) if ten in nen else f()
        moc.append(f"{int(pos // 60)}:{pos % 60:04.1f}  {ten}")
        parts += [a, np.zeros(int(1.2 * SR), np.float32)]
        pos += len(a) / SR + 1.2
    sf.write(os.path.join(out, "_all.wav"), np.concatenate(parts), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(out, "_all.wav"),
                    "-b:a", "128k", os.path.join(out, "hieu-ung.mp3")], check=True)
    os.remove(os.path.join(out, "_all.wav"))
    open(os.path.join(out, "hieu-ung-moc-giay.txt"), "w", encoding="utf-8").write("\n".join(moc) + "\n")
    print("\n".join(moc))

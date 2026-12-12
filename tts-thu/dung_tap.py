# Dựng audio trọn một tập từ kịch bản đánh dấu (cú pháp: am-thanh/README.md).
# Dùng: python tts-thu/dung_tap.py <kich-ban.txt> <phan-vai.json>
import json, os, re, subprocess, sys, time
import numpy as np
import soundfile as sf
from vieneu import Vieneu

sys.path.insert(0, "am-thanh")
import hieu_ung as HU

SR = 48000
OUT = "tts-thu/out"
G = "am-thanh/giong"
NG = "am-thanh/hieu-ung-ngoai"
GAP = 0.38          # nghỉ giữa hai câu
NGUNG = 1.0         # (ngừng)
DOAN = 0.5          # dòng trống = sang đoạn
FX = {
    None: "",
    "tram": ",asetrate=45600,aresample=48000,atempo=1.05",
    "thi-tham": ",atempo=0.95,lowpass=f=5000,volume=0.6",
    "ky-uc": ",lowpass=f=6000,aecho=0.7:0.5:90:0.25,volume=0.9",
    "giac-mo": ",aecho=0.8:0.7:280|560:0.3|0.18,volume=0.85",
    "duoi-nuoc": ",atempo=0.92,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55",
    "tre-con": ",asetrate=51840,aresample=48000,atempo=0.926",      # nâng cao giọng ~8%, giữ tốc độ
    "tre-con-nhe": ",asetrate=50400,aresample=48000,atempo=0.952",  # nâng ~5%
    "dien-thoai": ",highpass=f=320,lowpass=f=3400,volume=1.3",       # giọng qua điện thoại
}

kb_path, pv_path = sys.argv[1], sys.argv[2]
ten = os.path.splitext(os.path.basename(kb_path))[0]
PV = json.load(open(pv_path, encoding="utf-8"))
os.makedirs(OUT, exist_ok=True)
tts = Vieneu()


def ff(a, af):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"
    sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", i, "-af", af, "-ar", str(SR), "-ac", "1", o], check=True)
    return sf.read(o, dtype="float32")[0]


def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr * (np.abs(a).max() + 1e-9))[0]
    return a if len(i) == 0 else a[max(0, i[0] - int(pad * SR)): i[-1] + int(pad * SR)]


def say(vai, text, fx=None):
    cfg = PV[vai]
    out, chu = [], []
    for s in [x for x in re.split(r"(?<=[.!?…:])\s+", text.strip()) if x]:
        kw = {"temperature": cfg.get("temperature", 0.8)}
        if "mau" in cfg:
            a = tts.infer(s, ref_audio=f"{G}/{cfg['mau']}.wav", denoise=cfg.get("denoise", True), **kw)
        else:
            a = tts.infer(s, voice=cfg["vieneu"], **kw)
        fxs = [x for x in (cfg.get("fx", "") + "+" + (fx or "")).split("+") if x]
        # Máy đọc đôi khi tự chèn khoảng lặng dài giữa câu: rút mọi khoảng lặng > 0,9 giây còn 0,4 giây.
        nen = "silenceremove=stop_periods=-1:stop_duration=0.9:stop_threshold=-42dB:stop_silence=0.4,"
        a = ff(trim(np.asarray(a, np.float32)), nen + f"atempo={cfg['tempo']}" + "".join(FX[x] for x in fxs))
        out += [a, np.zeros(int(cfg.get("gap", GAP) * SR), np.float32)]
        chu.append((s, len(a) / SR, cfg.get("gap", GAP)))
    return np.concatenate(out[:-1]), chu


def nguon(name, sec=None):
    if name in HU.TAO:
        f = HU.TAO[name]
        try:
            return np.asarray(f(sec) if sec else f(), np.float32)
        except TypeError:
            return np.asarray(f(), np.float32)
    return sf.read(f"{NG}/{name}.wav", dtype="float32")[0]


def sfx(spec):
    p = (spec.split("|") + ["", "", "", ""])[:4]
    name, gain, cut, af = p[0], float(p[1] or 1), p[2], p[3]
    a = nguon(name)
    if cut:
        tu, _, den = cut.partition("-")
        a = a[int(float(tu or 0) * SR): int(float(den) * SR) if den else None].copy()
        n = min(int(0.3 * SR), len(a) // 3)
        a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    if af:
        a = ff(a, af)
    return a * gain


main, pos = [], 0.0
beds = {}          # name -> [start, end, gain]
phude = []         # (bat_dau, ket_thuc, chu)
t0 = time.time()


def them(a):
    global pos
    main.append(a.astype(np.float32)); pos += len(a) / SR


for raw in open(kb_path, encoding="utf-8"):
    line = raw.strip()
    if line.startswith("#"):
        continue
    if not line:
        them(np.zeros(int(DOAN * SR))); continue
    if line == "(ngừng)":
        them(np.zeros(int(NGUNG * SR))); continue
    m = re.match(r"\[(\w[\w-]*)(?::([^\]]*))?\]\s*(.*)", line)
    if not m:
        raise SystemExit(f"Dòng không hiểu: {line}")
    tag, arg, text = m.group(1), m.group(2) or "", m.group(3)
    if tag == "z":
        them(np.zeros(int(float(arg) * SR)))
    elif tag == "sfx":
        them(sfx(arg))
    elif tag == "nen":
        if arg == "het":
            for b in beds.values():
                if b[1] is None: b[1] = pos
        else:
            n, _, g = arg.partition("|")
            beds.setdefault(n + f"@{pos:.1f}", [pos, None, float(g or 0.08), n])
    elif tag == "nen-het":
        for k, b in beds.items():
            if b[3] == arg and b[1] is None: b[1] = pos
    elif tag in ("ke", "vai"):
        vai, _, fx = (arg or "ke").partition("|") if tag == "vai" else ("ke", "", "")
        a, chu = say(vai, text, fx or None)
        t = pos
        for s, d, gp in chu:
            phude.append((t, t + d, s)); t += d + gp
        them(a)
        print(f"{pos/60:5.1f}′ [{vai}] {text[:50]}", flush=True)
    else:
        raise SystemExit(f"Thẻ lạ: {tag}")

voice = np.concatenate(main); n = len(voice)
bed = np.zeros(n, np.float32)
for s, e, g, name in beds.values():
    e = e if e is not None else n / SR
    a0, a1 = int(s * SR), int(e * SR)
    L = a1 - a0
    if L <= 0: continue
    src = nguon(name, min(30, L / SR + 1))
    seg = np.tile(src, L // len(src) + 1)[:L] * g
    f = min(int(1.5 * SR), L // 3)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    bed[a0:a1] += seg

sf.write(f"{OUT}/_mix.wav", voice + bed, SR)
subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", f"{OUT}/_mix.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/{ten}.mp3"], check=True)


def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")


with open(f"{OUT}/{ten}.srt", "w", encoding="utf-8") as f:
    for i, (a, b, s) in enumerate(phude, 1):
        f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{s}\n\n")
for x in os.listdir(OUT):
    if x.endswith(".wav"): os.remove(os.path.join(OUT, x))
if PV.get("_xuat_wav"):   # tùy chọn: xuất thêm WAV 48 kHz (cùng chuẩn âm lượng) vào out/wav/ (thư mục riêng để bước dọn .wav không xóa) để bàn giao cho Studio
    os.makedirs(f"{OUT}/wav", exist_ok=True); _m = voice + bed
    sf.write(f"{OUT}/_mix.wav", _m, SR)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", f"{OUT}/_mix.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{OUT}/wav/{ten}.wav"], check=True)
    os.remove(f"{OUT}/_mix.wav")
json.dump({"thoi_luong_giay": round(n / SR, 1), "thoi_luong_phut": round(n / SR / 60, 2),
           "so_cau": len(phude), "thoi_gian_dung_phut": round((time.time() - t0) / 60, 1)},
          open(f"{OUT}/{ten}.json", "w"), ensure_ascii=False, indent=1)
print("Xong:", round(n / SR / 60, 2), "phút")

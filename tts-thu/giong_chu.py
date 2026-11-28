# Thử giọng VieNeu cho truyện dài "Ngôi mộ hướng Bắc" – chỉ là bản nghe thử, không dùng để đăng.
# chạy lại sau khi thêm GIONG_KEY
# Tiếng động (gõ cửa, gió, nước nhỏ giọt) tự tạo bằng numpy, không dùng file có bản quyền.
import json, os, subprocess, time
import numpy as np
import soundfile as sf
from vieneu import Vieneu

SR = 48000
OUT = "tts-thu/out"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

HUNG = "Thiện Minh"      # nam Bắc, kể chuyện
ME = "Ngọc Linh"         # nữ Bắc, kể chuyện
CO_GAI = "Trúc Ly"       # nữ Bắc, tự nhiên – sẽ xử lý thành thì thầm dưới nước

DOAN = {
 "doan-1-tap2-dem-thu-ba": [
  ("say", HUNG, "Đêm thứ ba, tôi chuẩn bị. Tôi đặt điện thoại trên bậu cửa sổ, bật quay, khung hình bắt được cả hiên và bậc thềm trên cùng. Tôi xúc tro bếp, rắc một lớp mỏng phủ kín cả ba bậc thềm. Ai bước lên, dù đi giày hay chân không, cũng phải để lại dấu. Rồi tôi ngồi trong bóng tối, lưng tựa vào cánh cửa."),
  ("pause", 1.4),
  ("say", HUNG, "Hai giờ."), ("pause", 0.9),
  ("say", HUNG, "Hai giờ ba mươi."), ("pause", 0.9),
  ("say", HUNG, "Ngoài làng có tiếng chó sủa xa xa, rồi tắt dần, từng con một, như có ai đi qua đến đâu là chó im đến đó. Hai giờ năm mươi tám, con chó vàng dưới gầm chạn bắt đầu rên."),
  ("pause", 1.6),
  ("say", HUNG, "Ba giờ."),
  ("pause", 1.3),
  ("sfx", "go3"),
  ("pause", 1.0),
  ("say", HUNG, "Tiếng gõ dội thẳng vào lưng tôi qua lớp gỗ. Tôi bật dậy, giật tung cửa."),
  ("pause", 1.2),
  ("say", HUNG, "Không có ai. Lớp tro trên ba bậc thềm vẫn nguyên, không một vết giẫm. Chỉ trừ một chỗ. Ngay sát ngưỡng cửa, trên bậc trên cùng, có đúng một dấu chân trần, ướt, lún xuống tro. Không có dấu nào đi tới. Không có dấu nào đi khỏi. Ngón chân quay vào trong nhà."),
  ("pause", 1.4),
  ("say", HUNG, "Đèn gian trong bật sáng. Mẹ đứng ở cửa buồng, tay bám khung cửa. Bố đi ra, cánh tay bó bột ôm trước ngực. Mẹ nhìn dấu chân, rồi khẽ nói:"),
  ("pause", 0.5),
  ("say", ME, "Chân ông to bè, ngón cái chĩa ra thế này."),
  ("pause", 0.7),
  ("say", HUNG, "Bố quát mẹ im. Nhưng bố không rời mắt khỏi dấu chân."),
 ],
 "doan-2-tap4-duoi-ao": [
  ("say", HUNG, "Tôi tỉnh vì lạnh. Trên đầu là trời đêm, không phải trần nhà. Dưới chân là bùn. Tôi đang đứng trong ao đìa, cách bờ chừng bốn năm bước, nước ngập tới đầu gối."),
  ("pause", 1.2),
  ("say", HUNG, "Từ giữa ao vọng lại một giọng rất khẽ. Không phải giọng ông. Giọng một đứa con gái."),
  ("pause", 1.0),
  ("say", CO_GAI, "Xuống đây... dưới này ấm lắm...", "duoi-nuoc"),
  ("pause", 1.5),
  ("say", HUNG, "Chân tôi bước thêm một bước. Rồi một bước nữa. Nước lên tới bụng."),
 ],
}
BED = {"doan-1-tap2-dem-thu-ba": "gio", "doan-2-tap4-duoi-ao": "nuoc"}

def knock():
    t = np.arange(int(0.22 * SR)) / SR
    env = np.exp(-t * 28)
    body = 0.6 * np.sin(2 * np.pi * 95 * t) + 0.35 * np.sin(2 * np.pi * 170 * t)
    noise = rng.standard_normal(len(t)) * np.exp(-t * 90) * 0.5
    k = (body + noise) * env
    return k / np.abs(k).max() * 0.9

def go3():
    gap = np.zeros(int(0.62 * SR))
    x = np.concatenate([knock(), gap, knock(), gap, knock()])
    # dội nhẹ như trong phòng
    out = x.copy()
    for d, g in ((0.045, 0.35), (0.09, 0.2), (0.16, 0.1)):
        n = int(d * SR); out[n:] += x[:-n] * g
    return np.concatenate([out, np.zeros(int(0.4 * SR))])

def brown(n):
    x = np.cumsum(rng.standard_normal(n)); x -= np.convolve(x, np.ones(4800) / 4800, "same")
    return x / (np.abs(x).max() + 1e-9)

def gio(n):
    t = np.arange(n) / SR
    return brown(n) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t + 1)) * 0.06

def nuoc(n):
    x = brown(n) * 0.02
    i = int(0.5 * SR)
    while i < n - SR:
        t = np.arange(int(0.06 * SR)) / SR
        f = 1700 - 9000 * t
        d = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 70) * 0.12
        x[i:i + len(d)] += d
        i += int(rng.uniform(0.9, 1.8) * SR)
    return x

def _fx_cu(path, kind):
    if kind == "duoi-nuoc":
        tmp = path + ".fx.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af",
            "atempo=0.9,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55", "-ar", str(SR), "-ac", "1", tmp], check=True)
        os.replace(tmp, path)

import re
PAUSE_SCALE = 0.6
TEMPO = 0.87
GAP_CAU = 0.38            # nghỉ lấy hơi giữa hai câu
REF = "am-thanh/giong/mau-ke.wav"   # giải mã lúc chạy, không lưu bản rõ vào repo
GIONG_KE = [("giong-chu-toc-do-goc", 1.0), ("giong-chu-cham-13", 0.87)]

def trim(a, thr=0.01, pad=0.04):
    idx = np.where(np.abs(a) > thr * (np.abs(a).max() + 1e-9))[0]
    if len(idx) == 0: return a
    return a[max(0, idx[0] - int(pad * SR)): min(len(a), idx[-1] + int(pad * SR))]

def slow(a, tempo, kind=None):
    tempo = CUR_TEMPO if tempo == TEMPO else tempo
    i = f"{OUT}/_in.wav"; o = f"{OUT}/_out.wav"; sf.write(i, a, SR)
    af = f"atempo={tempo}"
    if kind == "duoi-nuoc":
        af += ",atempo=0.92,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", i, "-af", af, "-ar", str(SR), "-ac", "1", o], check=True)
    b, _ = sf.read(o, dtype="float32"); return b

def cau(text):
    return [s for s in re.split(r"(?<=[.!?…:])\s+", text.strip()) if s]

def say(voice, text, kind=None):
    out = []
    for s in cau(text):
        a = trim(np.asarray(tts.infer(s, ref_audio=REF) if voice == "CHU" else tts.infer(s, voice=voice), dtype=np.float32))
        out += [slow(a, TEMPO, kind), np.zeros(int(GAP_CAU * SR), dtype=np.float32)]
    return np.concatenate(out[:-1])

tts = Vieneu()
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
name = "doan-1-tap2-dem-thu-ba"
log = {}
for gk, CUR_TEMPO in GIONG_KE:
    parts, words, sec = [], 0, 0.0
    for it in DOAN[name]:
        if it[0] == "pause": parts.append(np.zeros(int(it[1] * PAUSE_SCALE * SR), dtype=np.float32)); continue
        if it[0] == "sfx": parts.append(go3().astype(np.float32)); continue
        _, voice, text, *rest = it
        v = "CHU" if voice == HUNG else voice
        a = say(v, text, rest[0] if rest else None)
        if voice == HUNG: words += len(text.split()); sec += len(a) / SR
        parts.append(a)
        print(gk, f"{len(a)/SR:.1f}s", text[:30], flush=True)
    vt = np.concatenate(parts); n = len(vt)
    mix = f"{OUT}/_mix.wav"; sf.write(mix, vt + gio(n).astype(np.float32), SR)
    slug = gk
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mix, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/thu4-{slug}.mp3"], check=True)
    log[gk] = {"thoi_luong_giay": round(n / SR, 1), "chu_moi_phut_ke": round(words / sec * 60, 1)}
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))
json.dump(log, open(f"{OUT}/ket-qua.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(log, ensure_ascii=False, indent=1))

# Nghe thử giọng nhân vật nhái từ giọng mẫu (kênh của chủ dự án, người nhà đã đồng ý).
import json, os, re, subprocess
import numpy as np
import soundfile as sf
from vieneu import Vieneu

SR = 48000; OUT = "tts-thu/out"; G = "tts-thu/giong"
os.makedirs(OUT, exist_ok=True)
KE = f"{G}/mau-ke.wav"
TEMPO, GAP = 0.87, 0.38
FX = {None: "", "duoi-nuoc": ",atempo=0.92,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55",
      "mo": ",aecho=0.8:0.7:280|560:0.3|0.18,volume=0.85"}
THU = [
 ("Mẫu thanh niên, vai chú Ba", "mau-thanh-nien", "Mày thì biết cái gì! Tao trở mặt với nó là mất nhà. Vợ con tao ra đường.", None),
 ("Mẫu thanh niên, vai chú Ba", "mau-thanh-nien", "Nhà tôi, ông cứ lấy. Cháu tôi thì không.", None),
 ("Mẫu giọng bà, vai bà Lài", "mau-ba", "Mộ ông mày quay mặt đi đằng nào? Thằng Lực à? Nó học cụ Cử bên kia sông, học dở thì bị cụ đuổi.", None),
 ("Mẫu giọng trẻ, vai cô gái dưới ao, giọng thường", "mau-tre", "Xuống đây... dưới này ấm lắm...", None),
 ("Mẫu giọng trẻ, vai cô gái dưới ao, đã xử lý", "mau-tre", "Xuống đây... dưới này ấm lắm...", "duoi-nuoc"),
 ("Mẫu ông già, vai cụ Cử", "mau-ong-gia", "Bùa yểm như hòn đá ném lên trời. Không rơi trúng ai thì rơi vào đầu kẻ ném.", None),
 ("Mẫu ông già, vai ông nội trong giấc mơ", "mau-ong-gia", "Ông đi đây. Cháu về đi. Nhớ thắp hương cho ông.", "mo"),
]
tts = Vieneu()
def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr * (np.abs(a).max() + 1e-9))[0]
    return a if len(i) == 0 else a[max(0, i[0] - int(pad * SR)): i[-1] + int(pad * SR)]
def proc(a, kind):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"; sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", i, "-af", f"atempo={TEMPO}" + FX[kind], "-ar", str(SR), "-ac", "1", o], check=True)
    return sf.read(o, dtype="float32")[0]
def say(ref, text, kind=None):
    out = []
    for s in [x for x in re.split(r"(?<=[.!?…])\s+", text.strip()) if x]:
        out += [proc(trim(np.asarray(tts.infer(s, ref_audio=ref), dtype=np.float32)), kind), np.zeros(int(GAP * SR), np.float32)]
    return np.concatenate(out[:-1])
z = lambda s: np.zeros(int(s * SR), np.float32)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
parts = [say(KE, "Nghe thử giọng nhân vật."), z(1.0)]
for k, (nhan, mau, cau, kind) in enumerate(THU, 1):
    parts += [say(KE, f"Số {k}. {nhan}."), z(0.6), say(f"{G}/{mau}.wav", cau, kind), z(1.3)]
    print(k, nhan, flush=True)
sf.write(f"{OUT}/_mix.wav", np.concatenate(parts), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{OUT}/_mix.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/giong-nhan-vat.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))

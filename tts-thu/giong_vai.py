# Nghe thử giọng nhân vật nhái từ giọng mẫu (kênh của chủ dự án, người nhà đã đồng ý).
import json, os, re, subprocess
import numpy as np
import soundfile as sf
from vieneu import Vieneu

SR = 48000; OUT = "tts-thu/out"; G = "am-thanh/giong"
os.makedirs(OUT, exist_ok=True)
KE = f"{G}/mau-ke.wav"
TEMPO, GAP = 0.87, 0.38
FX = {None: "", "duoi-nuoc": ",atempo=0.92,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55",
      "mo": ",aecho=0.8:0.7:280|560:0.3|0.18,volume=0.85"}
THU = [
 ("Nam bốn mươi, vai thầy Lực", "mau-nam-40", "Mộ mới chưa yên. Kể cả đêm nay, bảy đêm liền tôi sẽ ra trấn. Đêm đến, nhà mình đừng ai ra đây.", None),
 ("Nam bốn mươi lăm, vai chú Ba", "mau-nam-45", "Mày thì biết cái gì! Tao trở mặt với nó là mất nhà. Vợ con tao ra đường.", None),
 ("Nam bốn mươi lăm, vai chú Ba", "mau-nam-45", "Nhà tôi, ông cứ lấy. Cháu tôi thì không.", None),
 ("Nữ bốn mươi lăm, vai thím Ba", "mau-nu-45", "Cháu xem giúp thím tờ giấy này với. Thím đọc mãi không hiểu.", None),
 ("Nữ trẻ mẫu hai, vai cô gái dưới ao", "mau-nu-tre-2", "Xuống đây... dưới này ấm lắm...", "duoi-nuoc"),
 ("Nữ trẻ mẫu hai, giọng thường", "mau-nu-tre-2", "Xuống đây... dưới này ấm lắm...", None),
 ("Nữ trẻ mẫu một, mẫu rất ngắn", "mau-nu-tre", "Xuống đây... dưới này ấm lắm...", None),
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
                "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/giong-nhan-vat-3.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))

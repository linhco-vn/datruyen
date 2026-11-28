# Nghe thử phân vai "Ngôi mộ hướng Bắc": mỗi nhân vật 1 câu thoại, giọng chính rồi giọng dự phòng.
# Người kể (Thiền Tâm Đức) đọc nhãn trước mỗi câu để dễ chọn.
import json, os, re, subprocess
import numpy as np
import soundfile as sf
from vieneu import Vieneu

SR = 48000
OUT = "tts-thu/out"
os.makedirs(OUT, exist_ok=True)
KE = "Thiền Tâm Đức"
TEMPO, GAP = 0.87, 0.38

FX = {
    None: "",
    "tram": ",asetrate=46560,aresample=48000,atempo=1.03",
    "cham": ",atempo=0.88",
    "gia": ",asetrate=45600,aresample=48000,atempo=0.98,vibrato=f=5.5:d=0.12",
    "gia-nhe": ",asetrate=46560,aresample=48000,atempo=0.97,vibrato=f=5:d=0.06",
    "gia-mo": ",asetrate=45600,aresample=48000,atempo=0.95,vibrato=f=5:d=0.08,aecho=0.8:0.7:280|560:0.3|0.18,volume=0.8",
}

VAI = [
 ("Bố", "Đêm nay chú ra mộ. Tha hay không, để sau.", [("Thanh Bình", "tram"), ("Quốc Tuấn", "tram")]),
 ("Chú Ba", "Mày thì biết cái gì! Tao trở mặt với nó là mất nhà. Vợ con tao ra đường.", [("Phạm Tuyên", None), ("Adam bựa", None)]),
 ("Thầy Lực", "Mộ mới chưa yên. Kể cả đêm nay, bảy đêm liền tôi sẽ ra trấn. Đêm đến, nhà mình đừng ai ra đây.", [("Minh Đức", "cham"), ("Thiện Minh", "cham")]),
 ("Cụ Cử", "Bùa yểm như hòn đá ném lên trời. Không rơi trúng ai thì rơi vào đầu kẻ ném.", [("Xuân Vĩnh", "gia"), ("Hải Đăng", "gia")]),
 ("Cụ Tạo", "Hướng Bắc không có tội. Cái tội là nó nhìn ra cái ao.", [("Quốc Tuấn", "gia-nhe"), ("Thanh Bình", "gia-nhe")]),
 ("Ông nội, trong giấc mơ", "Cháu ơi... cái đinh... người ta đóng vào chân ông...", [("Hải Đăng", "gia-mo"), ("Xuân Vĩnh", "gia-mo")]),
 ("Mẹ", "Mẹ không dám kể. Nói ra sợ thành thật.", [("Ngọc Linh", None), ("Đoan Trang", None)]),
 ("Bà Lài", "Thằng Lực à? Nó học cụ Cử bên kia sông, học dở thì bị cụ đuổi.", [("Ngọc Huyền", "gia"), ("Mai Anh", "gia")]),
 ("Ông lái đò", "Cậu đi một mình mà đò nặng như chở hai người.", [("Adam bựa", None), (KE, None)]),
]

tts = Vieneu()

def trim(a, thr=0.01, pad=0.04):
    idx = np.where(np.abs(a) > thr * (np.abs(a).max() + 1e-9))[0]
    return a if len(idx) == 0 else a[max(0, idx[0] - int(pad * SR)): idx[-1] + int(pad * SR)]

def proc(a, kind):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"; sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", i, "-af", f"atempo={TEMPO}" + FX[kind],
                    "-ar", str(SR), "-ac", "1", o], check=True)
    b, _ = sf.read(o, dtype="float32"); return b

def say(voice, text, kind=None):
    out = []
    for s in [x for x in re.split(r"(?<=[.!?…])\s+", text.strip()) if x]:
        out += [proc(trim(np.asarray(tts.infer(s, voice=voice), dtype=np.float32)), kind),
                np.zeros(int(GAP * SR), dtype=np.float32)]
    return np.concatenate(out[:-1])

z = lambda s: np.zeros(int(s * SR), dtype=np.float32)
parts, muc = [say(KE, "Nghe thử phân vai, truyện Ngôi mộ hướng Bắc."), z(1.0)], []
so = 0
for ten, cau, giong in VAI:
    for j, (g, kind) in enumerate(giong, 1):
        so += 1
        parts += [say(KE, f"Số {so}. {ten}, giọng {j}."), z(0.6), say(g, cau, kind), z(1.2)]
        muc.append({"so": so, "nhan_vat": ten, "lua_chon": j, "giong": g, "chinh": kind})
        print(so, ten, g, kind, flush=True)
mix = f"{OUT}/_mix.wav"; sf.write(mix, np.concatenate(parts), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mix, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/phan-vai.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))
json.dump(muc, open(f"{OUT}/phan-vai.json", "w"), ensure_ascii=False, indent=1)

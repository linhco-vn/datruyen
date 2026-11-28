# So sánh cách nhái giọng mẹ (nu-60) – giọng nhái chưa giống mẫu.
import os, re, subprocess
import numpy as np, soundfile as sf
from vieneu import Vieneu
SR = 48000; OUT = "tts-thu/out"; G = "am-thanh/giong"
os.makedirs(OUT, exist_ok=True)
tts = Vieneu()
def ff(a, af):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"; sf.write(i, a, SR)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",i,"-af",af,"-ar",str(SR),"-ac","1",o], check=True)
    return sf.read(o, dtype="float32")[0]
def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr*(np.abs(a).max()+1e-9))[0]
    return a if len(i)==0 else a[max(0,i[0]-int(pad*SR)): i[-1]+int(pad*SR)]
def say(text, ref, tempo, denoise=True, temp=0.8):
    out=[]
    for s in [x for x in re.split(r"(?<=[.!?…:])\s+", text.strip()) if x]:
        a = tts.infer(s, ref_audio=ref, denoise=denoise, temperature=temp)
        out += [ff(trim(np.asarray(a, np.float32)), f"atempo={tempo}"), np.zeros(int(0.38*SR), np.float32)]
    return np.concatenate(out[:-1])
z = lambda s: np.zeros(int(s*SR), np.float32)
CAU = "Mấy đêm nay mẹ cứ mơ thấy ông. Mẹ không dám kể. Nói ra sợ thành thật."
KE = f"{G}/mau-ke.wav"
THU = [("Số 1. Giọng mẹ mới, cách thường.", f"{G}/mau-me.wav", 1.0, True, 0.8),
       ("Số 2. Giọng mẹ mới, đọc ổn định hơn.", f"{G}/mau-me.wav", 1.0, True, 0.5),
       ("Số 3. Giọng mẹ mới, đọc ổn định hơn, không lọc nhiễu.", f"{G}/mau-me.wav", 1.0, False, 0.5),
]
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
parts=[]
for nhan, ref, tp, dn, tm in THU:
    parts += [say(nhan, KE, 0.87), z(0.6), say(CAU, ref, tp, dn, tm), z(1.3)]; print(nhan, flush=True)
sf.write(f"{OUT}/_m.wav", np.concatenate(parts), SR)
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{OUT}/_m.wav","-af","loudnorm=I=-16:TP=-1.5:LRA=11","-b:a","160k",f"{OUT}/thu-giong-me-2.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))

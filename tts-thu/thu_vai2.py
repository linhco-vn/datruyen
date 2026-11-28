# Thay giọng chú Ba và thầy Lực bằng giọng có sẵn VieNeu (giọng mẫu nam-40/45 nghe lạ vùng miền).
import os, re, subprocess
import numpy as np, soundfile as sf
from vieneu import Vieneu
SR = 48000; OUT = "tts-thu/out"; KE = "am-thanh/giong/mau-ke.wav"
os.makedirs(OUT, exist_ok=True)
tts = Vieneu()
def ff(a, af):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"; sf.write(i, a, SR)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",i,"-af",af,"-ar",str(SR),"-ac","1",o], check=True)
    return sf.read(o, dtype="float32")[0]
def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr*(np.abs(a).max()+1e-9))[0]
    return a if len(i)==0 else a[max(0,i[0]-int(pad*SR)): i[-1]+int(pad*SR)]
def say(text, voice=None, ref=None, tempo=0.87):
    out=[]
    for s in [x for x in re.split(r"(?<=[.!?…:])\s+", text.strip()) if x]:
        a = tts.infer(s, ref_audio=ref) if ref else tts.infer(s, voice=voice)
        out += [ff(trim(np.asarray(a, np.float32)), f"atempo={tempo}"), np.zeros(int(0.38*SR), np.float32)]
    return np.concatenate(out[:-1])
z = lambda s: np.zeros(int(s*SR), np.float32)
CB = "Để thầy làm. Cháu soi đèn cho chuẩn vào. Mày thì biết cái gì! Tao trở mặt với nó là mất nhà."
LUC = "Mạch nước nó chạy lên theo chân quan tài. Dời đi là ông ấm. Mộ mới chưa yên. Đêm đến, nhà mình đừng ai ra đây."
THU = [("Số 1. Chú Ba, giọng Phạm Tuyên.", CB, "Phạm Tuyên", 0.92),
       ("Số 2. Chú Ba, giọng Xuân Vĩnh.", CB, "Xuân Vĩnh", 0.92),
       ("Số 3. Chú Ba, giọng Quốc Tuấn.", CB, "Quốc Tuấn", 0.92),
       ("Số 4. Thầy Lực, giọng Minh Đức.", LUC, "Minh Đức", 0.84),
       ("Số 5. Thầy Lực, giọng Thanh Bình.", LUC, "Thanh Bình", 0.84),
       ("Số 6. Thầy Lực, giọng Thiện Minh.", LUC, "Thiện Minh", 0.84)]
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
parts=[]
for nhan, cau, v, tp in THU:
    parts += [say(nhan, ref=KE), z(0.6), say(cau, voice=v, tempo=tp), z(1.3)]; print(nhan, flush=True)
sf.write(f"{OUT}/_m.wav", np.concatenate(parts), SR)
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{OUT}/_m.wav","-af","loudnorm=I=-16:TP=-1.5:LRA=11","-b:a","160k",f"{OUT}/thu-chu-ba-thay-luc.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))

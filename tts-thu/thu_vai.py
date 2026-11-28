# Thử MỘT vai: các câu của vai đó, mỗi câu đọc theo vài cách để chọn.
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from vieneu import Vieneu
SR = 48000; OUT = "tts-thu/out"; G = "am-thanh/giong"; KE = f"{G}/mau-ke.wav"
os.makedirs(OUT, exist_ok=True)
spec = json.load(open("tts-thu/thu-vai.json", encoding="utf-8"))
tts = Vieneu()
FX = {None: "", "gia": ",asetrate=45600,aresample=48000,atempo=1.0,vibrato=f=5.5:d=0.1", "tram": ",asetrate=45600,aresample=48000,atempo=1.05", "ky-uc": ",lowpass=f=6000,aecho=0.7:0.5:90:0.25,volume=0.9",
      "giac-mo": ",aecho=0.8:0.7:280|560:0.3|0.18,volume=0.85", "thi-tham": ",lowpass=f=5000,volume=0.6",
      "duoi-nuoc": ",lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55"}
def ff(a, af):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"; sf.write(i, a, SR)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",i,"-af",af,"-ar",str(SR),"-ac","1",o], check=True)
    return sf.read(o, dtype="float32")[0]
def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr*(np.abs(a).max()+1e-9))[0]
    return a if len(i)==0 else a[max(0,i[0]-int(pad*SR)): i[-1]+int(pad*SR)]
def say(text, c):
    out=[]
    pat = r"(?<=[.!?…:,])\s+" if c.get("tach_phay") else r"(?<=[.!?…:])\s+"
    for s in [x for x in re.split(pat, text.strip()) if x]:
        kw = {"temperature": c.get("temperature", 0.8)}
        a = tts.infer(s, ref_audio=f"{G}/{c['mau']}.wav", denoise=c.get("denoise", True), **kw) if "mau" in c else tts.infer(s, voice=c["vieneu"], **kw)
        out += [ff(trim(np.asarray(a, np.float32)), f"atempo={c.get('tempo',1.0)}" + "".join(FX[x] for x in (c.get("fx") or "").split("+") if x) if c.get("fx") else f"atempo={c.get('tempo',1.0)}"), np.zeros(int(c.get("gap", 0.38)*SR), np.float32)]
    return np.concatenate(out[:-1])
z = lambda s: np.zeros(int(s*SR), np.float32)
KEC = {"mau": "mau-ke", "tempo": 0.87}
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
parts = []
for k, c in enumerate(spec["cach"], 1):
    parts += [say(f"Số {k}. {c['nhan']}.", KEC), z(0.6)]
    for cau in spec["cau"]:
        parts += [say(cau, c), z(0.7)]
    one = say(spec["cau"][1], c); sf.write(f"{OUT}/_rieng_{k}.wav", one, SR)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{OUT}/_rieng_{k}.wav","-b:a","96k",f"{OUT}/rieng-{k}.mp3"], check=True)
    parts.append(z(0.8)); print(k, c["nhan"], flush=True)
sf.write(f"{OUT}/_m.wav", np.concatenate(parts), SR)
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{OUT}/_m.wav","-af","loudnorm=I=-16:TP=-1.5:LRA=11","-b:a","160k",f"{OUT}/thu-vai-{spec['vai']}.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))

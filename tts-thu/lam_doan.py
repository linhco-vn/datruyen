# Dựng thử đoạn đủ giọng + tiếng động cho "Ngôi mộ hướng Bắc" (người kể: giọng chú – mau-ke).
import os, re, subprocess, sys
import numpy as np
import soundfile as sf
from vieneu import Vieneu

sys.path.insert(0, "am-thanh")
import hieu_ung as HU

SR = 48000
OUT = "tts-thu/out"
G = "am-thanh/giong"
NG = "am-thanh/hieu-ung-ngoai"
os.makedirs(OUT, exist_ok=True)

VAI = {  # vai -> (nguồn, tempo)
    "ke": (f"{G}/mau-ke.wav", 0.87),
    "tho": (f"{G}/mau-thanh-nien.wav", 0.92),
    "tho-gia": (f"{G}/mau-ong-gia.wav", 0.9),
    "chu-ba": (f"{G}/mau-nam-45.wav", 0.9),
    "luc": (f"{G}/mau-nam-40.wav", 0.84),
    "me": (f"{G}/mau-nu-60.wav", 0.9),
    "co-gai": (f"{G}/mau-nu-tre-2.wav", 0.9),
    "ong": (f"{G}/mau-ong-gia.wav", 0.88),
}
FX = {
    None: "",
    "thi-tham": ",atempo=0.95,lowpass=f=5000,volume=0.6",
    "duoi-nuoc": ",atempo=0.92,lowpass=f=1500,aecho=0.8:0.6:140|300:0.35|0.2,volume=0.55",
    "giac-mo": ",aecho=0.8:0.7:280|560:0.3|0.18,volume=0.85",
}
GAP = 0.38

tts = Vieneu()


def ff(a, af):
    i, o = f"{OUT}/_i.wav", f"{OUT}/_o.wav"
    sf.write(i, a, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", i, "-af", af, "-ar", str(SR), "-ac", "1", o], check=True)
    return sf.read(o, dtype="float32")[0]


def trim(a, thr=0.01, pad=0.04):
    i = np.where(np.abs(a) > thr * (np.abs(a).max() + 1e-9))[0]
    return a if len(i) == 0 else a[max(0, i[0] - int(pad * SR)): i[-1] + int(pad * SR)]


def say(vai, text, fx=None):
    ref, tempo = VAI[vai]
    out = []
    for s in [x for x in re.split(r"(?<=[.!?…:])\s+", text.strip()) if x]:
        a = trim(np.asarray(tts.infer(s, ref_audio=ref), dtype=np.float32))
        out += [ff(a, f"atempo={tempo}" + FX[fx]), np.zeros(int(GAP * SR), np.float32)]
    return np.concatenate(out[:-1])


def ngoai(ten, tu=0.0, den=None, gain=1.0, fade=0.3, af=None):
    a = sf.read(f"{NG}/{ten}.wav", dtype="float32")[0]
    a = a[int(tu * SR): int(den * SR) if den else None].copy()
    n = min(int(fade * SR), len(a) // 3)
    if n:
        a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    if af:
        a = ff(a, af)
    return a * gain


def lap(a, n):
    return np.tile(a, n // len(a) + 1)[:n]


z = lambda s: np.zeros(int(s * SR), np.float32)

# ---------- ĐOẠN 1: tập 1, bốc mộ ----------
D1 = [
    ("sfx", ngoai("dao-dau-kinh-di", 0, 6, 0.6, 1.5)),
    ("say", "ke", "Ngôi mộ hướng Bắc. Tập một: Ngày bốc mộ."), ("z", 1.2),
    ("say", "ke", "Tiếng cuốc bổ xuống lớp đất cuối nghe rất rõ."), ("z", 0.4),
    ("sfx", HU.cuoc_dat(3, 0.9) * 0.7), ("z", 0.3),
    ("say", "ke", "Xung quanh là hàng trăm ngôi mộ, im lìm, như đang nghiêng tai nghe."), ("z", 0.8),
    ("say", "ke", "Rồi lưỡi cuốc chạm nắp ván. Một người thợ kêu lên:"), ("z", 0.3),
    ("say", "tho", "Ơ, đất khô thế này mà ván lại ướt?"), ("z", 0.6),
    ("say", "ke", "Nghĩa địa nằm trên gò cao, xưa nay chưa từng ngập. Thế mà cạy nắp ra, lòng quan tài đọng một lớp nước đen. Bố tôi thò tay xuống rồi rụt lại ngay, như chạm phải nước giếng tháng chạp. Một người thợ già lẩm bẩm:"), ("z", 0.3),
    ("say", "tho-gia", "Làm nghề ba mươi năm, chưa thấy mộ trên gò nào đọng nước thế này."), ("z", 0.4),
    ("say", "ke", "Thầy Lực liếc ông ta một cái. Ông ta im."), ("z", 0.6),
    ("say", "ke", "Một ngọn đèn dầu đặt trên miệng huyệt bỗng tắt phụt, dù lúc ấy chẳng có cơn gió nào."),
    ("sfx", HU.vut(2.4, True) * 0.35), ("z", 0.5),
    ("say", "ke", "Tôi soi đèn dọc vách huyệt. Đất hai bên khô cong, không có lấy một vệt thấm. Nước chỉ nằm trong quan tài. Tôi vừa mở miệng định hỏi thì chú Ba gạt đi:"), ("z", 0.3),
    ("say", "chu-ba", "Để thầy làm. Cháu soi đèn cho chuẩn vào."), ("z", 0.6),
    ("say", "ke", "Thầy Lực nhìn xuống rất lâu, rồi bảo:"), ("z", 0.3),
    ("say", "luc", "Mạch nước nó chạy lên theo chân quan tài. Dời đi là ông ấm."), ("z", 0.8),
    ("say", "ke", "Mẹ bám chặt tay tôi. Tôi nghe bà thì thầm, giọng như của người khác:"), ("z", 0.4),
    ("say", "me", "Ông bảo... lạnh lắm...", "thi-tham"), ("z", 1.0),
    ("say", "ke", "Lúc đậy nắp tiểu, tôi nghe có tiếng gõ. Rất khẽ."), ("z", 0.5),
    ("sfx", ngoai("go-cua-that", 0, None, 0.35, 0.05, "lowpass=f=900,aecho=0.6:0.5:60:0.3")), ("z", 0.5),
    ("say", "ke", "Như từ bên trong cái tiểu sành."), ("z", 1.5),
]
NEN1 = [(HU.gio_dem, 0.10), ("de-keu-that", 0.06)]

# ---------- ĐOẠN 2: tập 4, dưới ao ----------
D2 = [
    ("say", "ke", "Tôi tỉnh vì lạnh. Trên đầu là trời đêm, không phải trần nhà. Dưới chân là bùn. Tôi đang đứng trong ao đìa, cách bờ chừng bốn năm bước, nước ngập tới đầu gối."), ("z", 1.0),
    ("say", "ke", "Từ giữa ao vọng lại một giọng rất khẽ. Không phải giọng ông. Giọng một đứa con gái."), ("z", 0.8),
    ("say", "co-gai", "Xuống đây... dưới này ấm lắm...", "duoi-nuoc"), ("z", 1.0),
    ("say", "ke", "Chân tôi bước thêm một bước. Rồi một bước nữa. Nước lên tới bụng."), ("z", 0.6),
    ("say", "ke", "Rồi cổ áo tôi bị túm chặt. Nó giật tôi ngược lại. Tôi ngã ngửa xuống nước, bị lôi giật lùi từng đoạn, cho đến khi lưng tôi đập vào bờ đất."),
    ("sfx", HU.nuoc_lop_bop(2.5) * 0.6), ("z", 0.6),
    ("say", "ke", "Xa xa có tiếng chó sủa dữ dội, rồi ánh đèn pin lắc lư."),
    ("sfx", ngoai("cho-sua-that", 2, 6, 0.35, 0.5, "lowpass=f=2500")), ("z", 1.5),
]
NEN2 = [(lambda s: HU.nuoc_nho_giot(s), 0.25), ("tim-dap-that", 0.25)]

# ---------- ĐOẠN 3: tập 5, giấc mơ cuối ----------
D3 = [
    ("say", "ke", "Tròn bốn mươi chín ngày sau đêm ấy, tôi mơ thấy ông lần cuối."), ("z", 0.8),
    ("say", "ke", "Trời nắng. Ông đi trên bờ đê, quần áo khô ráo, vác cái cuốc trên vai như những ngày còn đi làm đồng. Ông quay lại, cười, vẫy tay."), ("z", 0.6),
    ("say", "ong", "Ông đi đây. Cháu về đi. Nhớ thắp hương cho ông.", "giac-mo"), ("z", 1.2),
    ("say", "ke", "Tôi tỉnh dậy, nước mắt ướt gối. Lúc ấy là ba giờ sáng. Không có tiếng gõ nào."), ("z", 2.0),
]
NEN3 = [("chuong", 0.25)]


def dung(items, nen):
    parts = []
    for it in items:
        if it[0] == "z": parts.append(z(it[1]))
        elif it[0] == "sfx": parts.append(np.asarray(it[1], np.float32))
        else: parts.append(say(*it[1:]))
        print(" ", it[0], it[1] if isinstance(it[1], str) else "", flush=True)
    main = np.concatenate(parts); n = len(main)
    bed = np.zeros(n, np.float32)
    for src, g in nen:
        if src == "chuong":
            c = HU.chuong_chua(); bed[:len(c)] += c[:n] * g
        elif callable(src):
            bed += lap(src(min(30, n / SR)), n) * g
        else:
            bed += lap(ngoai(src, fade=1.0), n) * g
    fade = int(1.5 * SR)
    bed[:fade] *= np.linspace(0, 1, fade); bed[-fade:] *= np.linspace(1, 0, fade)
    return main + bed


for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
tong = np.concatenate([dung(D1, NEN1), z(1.5), dung(D2, NEN2), z(1.5), dung(D3, NEN3)])
sf.write(f"{OUT}/_mix.wav", tong, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{OUT}/_mix.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", "-ac", "1", "-b:a", "160k", f"{OUT}/doan-thu-du-tieng.mp3"], check=True)
for f in os.listdir(OUT):
    if f.endswith(".wav"): os.remove(os.path.join(OUT, f))
print("xong", round(len(tong) / SR, 1), "giây")

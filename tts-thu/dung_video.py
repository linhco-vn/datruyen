# Dựng video một tập truyện dài từ: âm thanh (mp3) + phụ đề (srt) + danh sách cảnh/ảnh.
# Ra 2 bản: ngang 1920x1080 (YouTube) và dọc 1080x1920 (TikTok).
# Mỗi cảnh bắt đầu đúng lúc lời đọc tới câu "doan" của cảnh đó (dò trong srt). Ảnh zoom chậm.
# Có: tiêu đề đầu tập, phụ đề, watermark nhỏ datruyen.linhco.vn, thẻ kết 8 giây.
# Dùng: python dung_video.py cau-hinh.json
import difflib, json, os, re, subprocess, sys, tempfile, unicodedata

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = cfg["thu_muc_ra"]; os.makedirs(OUT, exist_ok=True)
FPS = 25
KET = 8.0  # giây thẻ kết
FONT = "/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf" if os.path.exists("/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf") else "DejaVuSerif.ttf"


def run(cmd):
    print("+", " ".join(cmd[:6]), "...", flush=True)
    subprocess.run(cmd, check=True)


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())


def chuan(s):
    s = unicodedata.normalize("NFC", s.lower())
    return re.sub(r"[^\w ]", "", s)


def doc_srt(p):
    out = []
    for blk in re.split(r"\n\s*\n", open(p, encoding="utf-8").read().strip()):
        ln = blk.strip().split("\n")
        if len(ln) < 3:
            continue
        a, b = ln[1].split(" --> ")
        t = lambda x: sum(float(v) * m for v, m in zip(x.replace(",", ".").split(":"), (3600, 60, 1)))
        out.append((t(a), t(b), " ".join(ln[2:])))
    return out


def tim_moc(srt, doan, sau):
    """Thời điểm bắt đầu câu srt giống 'doan' nhất, sau mốc 'sau'."""
    d = chuan(doan)
    tot, moc = 0, None
    for a, _, txt in srt:
        if a < sau:
            continue
        r = difflib.SequenceMatcher(None, d, chuan(txt)[: len(d) + 10]).ratio()
        if r > tot:
            tot, moc = r, a
    return moc if tot > 0.45 else None


audio = cfg["am_thanh"]
srt = doc_srt(cfg["phu_de"])
T = dur(audio)
canh = cfg["canh"]
if all("luc" in c for c in canh):  # mốc giây ghi tay trong cấu hình
    canh = sorted(canh, key=lambda c: c["luc"])
    moc = [c["luc"] for c in canh]
    canh_tay = True
else:
    canh_tay = False
    moc = [0.0]
for c in ([] if canh_tay else canh[1:]):
    truoc = max([x for x in moc if x is not None])
    m = tim_moc(srt, c["doan"], truoc + 1)
    moc.append(m if m is not None else None)
# cảnh không dò được thì chia đều giữa hai mốc kề
for i in range(len(moc)):
    if moc[i] is None:
        j = next(k for k in range(i + 1, len(moc) + 1) if k == len(moc) or moc[k] is not None)
        nxt = T if j == len(moc) else moc[j]
        moc[i] = moc[i - 1] + (nxt - moc[i - 1]) / (j - i + 1)
for c, m in zip(canh, moc):
    print(f"{m:7.1f}s  {c['anh']}  {c['doan'][:50]}")
TONG = T + KET


def phu_de_ass(path, W, H, doc):
    fs = 66 if doc else 58
    mv = 520 if doc else 60
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Roboto,{fs},&H00F2F2F2,&H000000FF,&H90000000,&H90000000,0,0,0,0,100,100,0,0,3,10,0,2,{90 if doc else 200},{90 if doc else 200},{mv},1
Style: Tieu,Lora,{84 if doc else 104},&H00F0F0F0,&H000000FF,&H00000000,&H00000000,1,0,0,0,100,100,2,0,1,5,2,5,60,60,0,1
Style: Phu,Lora,{64 if doc else 66},&H00D8E2EA,&H000000FF,&H00000000,&H00000000,1,0,0,0,100,100,1,0,1,4,2,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    f = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
    ev = []
    dau = srt[0][0] if srt else 5
    tt, pt = cfg["tieu_de"], cfg["phu_tieu_de"]
    cy = H // 2
    ev.append(f"Dialogue: 1,{f(0.3)},{f(max(dau - 0.2, 3))},Tieu,,0,0,0,,{{\\fad(600,500)\\pos({W // 2},{cy - 50})}}{tt}")
    ev.append(f"Dialogue: 1,{f(0.8)},{f(max(dau - 0.2, 3))},Phu,,0,0,0,,{{\\fad(600,500)\\pos({W // 2},{cy + 80})}}{pt}")
    for a, b, txt in srt:
        if a < dau + 3.5 and txt.strip().rstrip(".:") in (tt.rstrip("."), ) :
            continue
        ev.append(f"Dialogue: 0,{f(a)},{f(b + 0.25)},Sub,,0,0,0,,{txt}")
    k0 = T + 0.3
    for i, (s, st) in enumerate(cfg["the_ket"]):
        y = cy - 210 + i * 130
        ev.append(f"Dialogue: 1,{f(k0 + i * 0.4)},{f(TONG)},{st},,0,0,0,,{{\\fad(500,0)\\pos({W // 2},{y})}}{s}")
    open(path, "w", encoding="utf-8").write(head + "\n".join(ev) + "\n")


def dung(ten, W, H, doc):
    tmp = tempfile.mkdtemp()
    parts = []
    bien = moc[1:] + [T]
    for i, (c, a, b) in enumerate(zip(canh, moc, bien)):
        d = b - a + (0.0 if i < len(canh) - 1 else 0.0)
        n = max(int(round(d * FPS)), 1)
        img = c["anh_doc"] if doc else c["anh_ngang"]
        z = 0.10 / n  # zoom thêm 10% trong suốt cảnh
        huong = i % 2  # xen kẽ zoom vào / zoom ra
        zexp = f"1+{z}*on" if huong == 0 else f"1.10-{z}*on"
        p = os.path.join(tmp, f"{i:02d}.mp4")
        vf = (f"scale={int(W * 1.5)}:{int(H * 1.5)},"
              f"zoompan=z='{zexp}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS},"
              f"eq=brightness=-0.04:saturation=0.85,format=yuv420p")
        run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", img, "-vf", vf, "-frames:v", str(n),
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", p])
        parts.append(p)
    # thẻ kết: nền tối
    p = os.path.join(tmp, "ket.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=c=0x0b0d12:s={W}x{H}:r={FPS}:d={KET}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p", p])
    parts.append(p)
    lst = os.path.join(tmp, "ds.txt")
    open(lst, "w").write("".join(f"file '{x}'\n" for x in parts))
    ass = os.path.join(tmp, "pd.ass")
    phu_de_ass(ass, W, H, doc)
    # Watermark to hơn, đổi vị trí mỗi 20 giây và trôi nhẹ liên tục để khó cắt/xoá khi tải lại.
    wm_fs = 44 if doc else 36
    if doc:  # tránh cột nút bên phải và vùng chữ dưới đáy của TikTok
        xs = ["60", "w-tw-60", "60", "(w-tw)/2"]
        ys = ["250", "250", "1180", "430"]
    else:
        xs = ["40", "w-tw-40", "40", "w-tw-40"]
        ys = ["34", "34", "h-th-34", "h-th-34"]
    k = "mod(floor(t/20),4)"
    chon = lambda v: f"if(eq({k},0),{v[0]},if(eq({k},1),{v[1]},if(eq({k},2),{v[2]},{v[3]})))"
    vf = (f"ass={ass},"
          f"drawtext=fontfile={FONT}:text='datruyen.linhco.vn':fontcolor=white@0.6:fontsize={wm_fs}:"
          f"borderw=2:bordercolor=black@0.35:"
          f"x='{chon(xs)}+12*sin(t/2.7)':y='{chon(ys)}+8*cos(t/3.3)':enable='lt(t,{T:.2f})'")
    out = os.path.join(OUT, ten)
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", audio,
         "-filter_complex", f"[0:v]{vf}[v];[1:a]apad=whole_dur={TONG:.2f}[a]",
         "-map", "[v]", "-map", "[a]", "-t", f"{TONG:.2f}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out])
    print(out, f"{os.path.getsize(out) / 1e6:.1f} MB", flush=True)


for k in cfg.get("ban", ["ngang", "doc"]):
    if k == "ngang":
        dung(cfg["ten"] + "-ngang.mp4", 1920, 1080, False)
    else:
        dung(cfg["ten"] + "-doc.mp4", 1080, 1920, True)

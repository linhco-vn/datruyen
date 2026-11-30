# Tính lại mốc giây từng cảnh ("luc") theo phụ đề mới: mỗi cảnh có "tim" = đoạn chữ (regex) trong câu bắt đầu cảnh.
# Dùng: python moc_canh.py video-tap-01.json   (ghi đè "luc" trong file)
import json, re, sys
p = sys.argv[1]
cfg = json.load(open(p, encoding="utf-8"))
srt = []
for blk in re.split(r"\n\s*\n", open(cfg["phu_de"], encoding="utf-8").read().strip()):
    ln = blk.strip().split("\n")
    if len(ln) < 3: continue
    a = ln[1].split(" --> ")[0].replace(",", ".").split(":")
    srt.append((int(a[0]) * 3600 + int(a[1]) * 60 + float(a[2]), " ".join(ln[2:])))
sau = -1
for c in cfg["canh"]:
    if not c.get("tim"):
        c["luc"] = 0.0; sau = 0; continue
    m = next((t for t, s in srt if t > sau and re.search(c["tim"], s)), None)
    if m is None: raise SystemExit(f"Không thấy câu cho cảnh {c['anh']}: {c['tim']}")
    c["luc"] = round(m, 2); sau = m
    print(f"{m:7.1f}s  {c['anh']:22s} {c['tim']}")
json.dump(cfg, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

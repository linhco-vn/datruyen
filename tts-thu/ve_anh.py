# Vẽ thử ảnh bằng Cloudflare Workers AI (FLUX.1 schnell). Khóa lấy từ Secrets, không in ra log.
import base64, io, json, os, sys, urllib.request, urllib.error
from PIL import Image
ACC, TOK = os.environ["CF_ACCOUNT_ID"], os.environ["CF_AI_TOKEN"]
URL = f"https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/run/@cf/black-forest-labs/flux-1-schnell"
spec = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = "tts-thu/out-anh"; os.makedirs(OUT, exist_ok=True)
log = []

def ve(prompt, seed, **extra):
    body = json.dumps({"prompt": prompt[:2000], "steps": 4, **extra}).encode()
    req = urllib.request.Request(URL, data=body, headers={"Authorization": f"Bearer {TOK}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8','replace')[:400]}")
    if not d.get("success"):
        raise RuntimeError(str(d.get("errors"))[:300])
    return Image.open(io.BytesIO(base64.b64decode(d["result"]["image"]))).convert("RGB")

def cat(img, w, h):  # cắt giữa theo tỉ lệ rồi phóng lên khung đích
    W, H = img.size; r = w / h
    if W / H > r: nw = int(H * r); box = ((W - nw) // 2, 0, (W - nw) // 2 + nw, H)
    else: nh = int(W / r); box = (0, (H - nh) // 2, W, (H - nh) // 2 + nh)
    return img.crop(box).resize((w, h), Image.LANCZOS)

for i, c in enumerate(spec["canh"], 1):
    p = f'{c["prompt"]}. {spec["phong_cach"]}'
    item = {"ma": c["ma"]}
    try:
        img = ve(p, 1000 + i)
        item["kich_thuoc_goc"] = img.size
        img.save(f'{OUT}/{c["ma"]}-goc.jpg', quality=90)
        cat(img, 1920, 1080).save(f'{OUT}/{c["ma"]}-ngang.jpg', quality=88)
        cat(img, 1080, 1920).save(f'{OUT}/{c["ma"]}-doc.jpg', quality=88)
    except Exception as e:
        item["loi"] = str(e)
    if i == 1:  # thử xem có vẽ thẳng khung ngang/dọc được không
        for nm, w, h in (("ngang-that", 1344, 768), ("doc-that", 768, 1344)):
            try:
                im = ve(p, 1001, width=w, height=h)
                item[nm] = im.size; im.save(f'{OUT}/{c["ma"]}-{nm}.jpg', quality=90)
            except Exception as e:
                item[nm] = f"loi: {e}"
    log.append(item); print(item, flush=True)
json.dump(log, open(f"{OUT}/ket-qua.json", "w"), ensure_ascii=False, indent=1)

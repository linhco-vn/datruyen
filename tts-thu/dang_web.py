#!/usr/bin/env python3
"""Đưa một tập đã dựng xong lên web Dạ Truyện trong một lệnh.

Làm 4 việc:
  1. Nén bản web (1280x720, ≤ ~23,5 MiB cho Cloudflare Pages) từ video ngang.
  2. Cắt ảnh bìa 960x540 (khung giây thứ 3, có tên truyện).
  3. Thêm tập vào datruyen/tap.json (số tập kế tiếp, ngày hôm nay giờ VN, ngang=true).
  4. Viết file txt tiêu đề + mô tả cho YouTube, TikTok.

Cách dùng (chạy ở máy dựng, trong thư mục tts-thu/):
  python3 dang_web.py --video /tmp/video-tap-04/ngoi-mo-huong-bac-tap-04-ngang.mp4 \\
      --web /đường/dẫn/repo-main \\
      --ten "Ngôi mộ hướng Bắc - Phần 4" --bo "Ngôi mộ hướng Bắc" --phan 4 \\
      --tomtat "Tóm tắt 1–2 câu cho web." --mota "Mô tả dài cho YouTube." \\
      --ten-phan "Đêm thứ bảy" --hashtag ngoimohuongbac
Truyện lẻ: bỏ --bo/--phan/--ten-phan.
Sau đó: kiểm tra, commit, push nhánh main của repo web (workflow tự dựng và đăng).
"""
import argparse
import datetime as dt
import json
import os
import subprocess
import sys

GIO_VN = dt.timezone(dt.timedelta(hours=7))
TRAN_MIB = 23.5  # Cloudflare Pages giới hạn 25 MiB mỗi file


def chay(*lenh):
    subprocess.run(lenh, check=True)


def thoi_luong(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", f], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def nen_web(vao, ra, log):
    giay = thoi_luong(vao)
    tong_kbps = TRAN_MIB * 8 * 1024 * 1024 / 1000 / giay
    v_kbps = max(150, int(tong_kbps - 80 - 8))  # chừa 80k âm thanh + phần đầu file
    chung = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", vao, "-vf", "scale=1280:720",
             "-c:v", "libx264", "-preset", "medium", "-b:v", f"{v_kbps}k", "-passlogfile", log]
    chay(*chung, "-pass", "1", "-an", "-f", "mp4", os.devnull)
    chay(*chung, "-pass", "2", "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", ra)
    mib = os.path.getsize(ra) / 1024 / 1024
    if mib > 24.5:
        sys.exit(f"Bản web {mib:.1f} MiB vượt giới hạn, hạ TRAN_MIB rồi chạy lại.")
    return mib, v_kbps


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--video", required=True, help="video ngang 1920x1080 đã dựng")
    p.add_argument("--web", required=True, help="thư mục repo web (nhánh main, có datruyen/tap.json)")
    p.add_argument("--ten", required=True)
    p.add_argument("--tomtat", required=True)
    p.add_argument("--mota", default="", help="mô tả dài cho YouTube (mặc định = tóm tắt)")
    p.add_argument("--bo")
    p.add_argument("--phan", type=int)
    p.add_argument("--ten-phan", default="")
    p.add_argument("--hashtag", default="")
    p.add_argument("--ngay", help="YYYY-MM-DD, mặc định hôm nay giờ VN")
    p.add_argument("--txt-ra", default=".", help="thư mục ghi file txt đăng bài")
    a = p.parse_args()

    if bool(a.bo) != bool(a.phan):
        sys.exit("Truyện bộ cần cả --bo và --phan.")
    duong_tap = os.path.join(a.web, "datruyen", "tap.json")
    goc = open(duong_tap, encoding="utf-8").read()
    data = json.loads(goc)
    if any(t.get("ten") == a.ten for t in data["tap"]):
        sys.exit(f"Đã có tập tên '{a.ten}' trong tap.json.")
    so = max(t["so"] for t in data["tap"]) + 1
    ngay = a.ngay or dt.datetime.now(GIO_VN).strftime("%Y-%m-%d")
    ten_file = (f"{a.bo}-{a.phan:02d}" if a.bo else f"dt{so:04d}")
    ten_file = subprocess.run(["python3", "-c", "import sys,unicodedata,re;s=unicodedata.normalize('NFD',sys.argv[1]).replace('đ','d').replace('Đ','D');s=''.join(c for c in s if unicodedata.category(c)!='Mn').lower();print(re.sub(r'[^a-z0-9]+','-',s).strip('-'))", ten_file],
                              capture_output=True, text=True, check=True).stdout.strip()

    video_ra = os.path.join(a.web, "datruyen", "public", "video", ten_file + ".mp4")
    bia_ra = os.path.join(a.web, "datruyen", "public", "anh", f"{so}.jpg")
    os.makedirs(os.path.dirname(video_ra), exist_ok=True)
    os.makedirs(os.path.dirname(bia_ra), exist_ok=True)
    mib, kbps = nen_web(a.video, video_ra, f"/tmp/dang-web-{so}")
    chay("ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", "3", "-i", a.video, "-frames:v", "1",
         "-vf", "scale=960:540", "-q:v", "3", bia_ra)

    row = {"so": so, "ten": a.ten, "ngay": ngay, "tomtat": a.tomtat}
    if a.bo:
        row.update({"bo": a.bo, "phan": a.phan})
    row.update({"video": f"/video/{ten_file}.mp4", "ngang": True})
    data["tap"].append(row)
    s = json.dumps(data, ensure_ascii=False, indent=2) + ("\n" if goc.endswith("\n") else "")
    open(duong_tap, "w", encoding="utf-8").write(s)

    tieu_de = a.ten + (f" | {a.ten_phan}" if a.ten_phan else "")
    tags = "#datruyen #truyenma #truyenmaviet #kechuyendem" + (" #truyenbo" if a.bo else "") + (f" #{a.hashtag}" if a.hashtag else "")
    txt = f"""{a.ten.upper()} | NỘI DUNG ĐĂNG YOUTUBE & TIKTOK
====================================================================
(Web datruyen.linhco.vn đã đăng ngày {ngay}. YouTube/TikTok đăng SAU web.)

=== YOUTUBE ===

[TIÊU ĐỀ] (giữ nguyên phần đầu "{a.ten}" để web tự nhận đúng tập)
{tieu_de}

[MÔ TẢ]
{a.mota or a.tomtat}

🌙 Nghe trước và trọn bộ tại: https://datruyen.linhco.vn
📅 Lịch âm, ngày rằm, văn khấn: https://linhco.vn/?tu=datruyen

Truyện hư cấu, mọi nhân vật và sự việc đều do tác giả sáng tác. Hình ảnh minh họa và giọng đọc được tạo với sự hỗ trợ của AI.

{tags}

[CÀI ĐẶT KHI ĐĂNG]
- Nội dung dành cho trẻ em: "Không"
- Nội dung bị thay đổi/tổng hợp: "Có"
- Cho phép nhúng: BẬT
{"- Danh sách phát: \"Truyện bộ\"" if a.bo else "- Danh sách phát: \"Truyện lẻ\""}

=== TIKTOK ===

[CHÚ THÍCH]
{tieu_de} 🕯️ {a.tomtat} Nghe trọn bộ: datruyen.linhco.vn (link ở trang cá nhân)
Truyện hư cấu, hình ảnh và giọng đọc có hỗ trợ AI.
{tags} #kinhdi

[CÀI ĐẶT KHI ĐĂNG]
- Bật nhãn "Nội dung do AI tạo"
- Kiểm tra "Âm thanh gốc", không để TikTok tự chèn nhạc
"""
    txt_ra = os.path.join(a.txt_ra, f"dang-bai-{ten_file}.txt")
    open(txt_ra, "w", encoding="utf-8").write(txt)
    print(f"Tập {so}: {a.ten}\n  video web {video_ra} ({mib:.1f} MiB, {kbps} kbps)\n  bìa {bia_ra}\n  tap.json đã thêm\n  txt {txt_ra}")


if __name__ == "__main__":
    main()

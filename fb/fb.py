#!/usr/bin/env python3
"""Đăng bài lên trang Facebook "Dạ Truyện - Kể Chuyện Đêm" qua Graph API.

Đọc lệnh từ fb/lenh.txt (mỗi dòng một lệnh, dòng trống hoặc bắt đầu bằng # bỏ qua):

  kiemtra
      Kiểm tra mã trang còn dùng được: in tên trang, số người theo dõi. Không đăng gì.

  video  <đường dẫn file mp4 trong repo>  |  <tiêu đề>  |  <mô tả>  [|  <giờ đăng>]
      Đăng video thường (video ngang). Giờ đăng dạng 2026-12-06 20:00 (giờ VN);
      bỏ trống thì đăng ngay. Facebook chỉ nhận hẹn giờ từ 10 phút đến 30 ngày tới.

  reels  <đường dẫn file mp4 trong repo>  |  <mô tả>
      Đăng thước phim (video dọc).

  xoa  <id video>
      Xóa một video đã đăng hoặc đã hẹn giờ.

  lich  <file json>
      Đăng/hẹn giờ nhiều video theo danh sách [{"file","tieu_de","mo_ta","gio"}].

Đường dẫn file dạng git:<commit>:<đường dẫn> lấy file từ lịch sử git
(video tạm đã bị xóa khỏi web sau khi có YouTube).

Kết quả ghi vào fb/ket-qua.txt (không bao giờ ghi mã truy cập).
Mã lấy từ biến môi trường FB_PAGE_ID, FB_PAGE_TOKEN (GitHub Secrets).
"""
import datetime as dt
import json
import os
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

PHIEN_BAN = "v23.0"
GRAPH = f"https://graph.facebook.com/{PHIEN_BAN}"
GRAPH_VIDEO = f"https://graph-video.facebook.com/{PHIEN_BAN}"
RUPLOAD = f"https://rupload.facebook.com/video-upload/{PHIEN_BAN}"
GIO_VN = dt.timezone(dt.timedelta(hours=7))
DUOI_BAI = "\n\n🎧 Nghe trọn bộ, tập mới sớm nhất tại: https://datruyen.linhco.vn"

PAGE_ID = os.environ.get("FB_PAGE_ID", "").strip()
TOKEN = os.environ.get("FB_PAGE_TOKEN", "").strip()


def goi(url, du_lieu=None, tieu_de=None, phuong_thuc=None, than=None):
    """Gọi API, trả về dict. Lỗi thì ném RuntimeError với thông báo của Facebook."""
    if du_lieu is not None:
        than = urllib.parse.urlencode(du_lieu).encode()
    req = urllib.request.Request(url, data=than, headers=tieu_de or {}, method=phuong_thuc)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        noi_dung = e.read().decode(errors="replace")
        try:
            loi = json.loads(noi_dung).get("error", {})
            thong_bao = f"{loi.get('message')} (mã {loi.get('code')}/{loi.get('error_subcode')})"
        except Exception:
            thong_bao = noi_dung[:300]
        raise RuntimeError(f"HTTP {e.code}: {thong_bao}") from None


def an_ma(s):
    return s.replace(TOKEN, "***") if TOKEN else s


def kiem_tra():
    t = goi(f"{GRAPH}/{PAGE_ID}?" + urllib.parse.urlencode(
        {"fields": "id,name,followers_count,fan_count,link", "access_token": TOKEN}))
    return (f"Mã trang dùng được. Trang: {t.get('name')} (id {t.get('id')}), "
            f"người theo dõi: {t.get('followers_count')}, lượt thích: {t.get('fan_count')}, "
            f"link: {t.get('link')}")


def gio_dang(chuoi):
    if not chuoi:
        return None
    t = dt.datetime.strptime(chuoi.strip(), "%Y-%m-%d %H:%M").replace(tzinfo=GIO_VN)
    return int(t.timestamp())


def multipart(truong, ten_file, du_lieu_file):
    ranh = "----datruyen" + os.urandom(8).hex()
    phan = []
    for k, v in truong.items():
        phan.append(f'--{ranh}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    phan.append((f'--{ranh}\r\nContent-Disposition: form-data; name="source"; filename="{ten_file}"\r\n'
                 'Content-Type: video/mp4\r\n\r\n').encode())
    phan.append(du_lieu_file)
    phan.append(f"\r\n--{ranh}--\r\n".encode())
    return b"".join(phan), f"multipart/form-data; boundary={ranh}"


def doc_file(duong_dan):
    if duong_dan.startswith("git:"):
        _, rev, p = duong_dan.split(":", 2)
        return subprocess.run(["git", "show", f"{rev}:{p}"], check=True, capture_output=True).stdout
    with open(duong_dan, "rb") as f:
        return f.read()


def dang_video(duong_dan, tieu_de, mo_ta, hen_gio=""):
    du_lieu = doc_file(duong_dan)
    truong = {"access_token": TOKEN, "title": tieu_de, "description": mo_ta + DUOI_BAI}
    ts = gio_dang(hen_gio)
    if ts:
        truong.update({"published": "false", "scheduled_publish_time": str(ts)})
    than, loai = multipart(truong, os.path.basename(duong_dan.split(":")[-1]), du_lieu)
    kq = goi(f"{GRAPH_VIDEO}/{PAGE_ID}/videos", tieu_de={"Content-Type": loai}, than=than)
    hen = f", hẹn giờ {hen_gio} (giờ VN)" if ts else ", đăng ngay"
    if not ts:
        try:
            pl = goi(f"{GRAPH}/{kq.get('id')}?" + urllib.parse.urlencode(
                {"fields": "permalink_url", "access_token": TOKEN})).get("permalink_url", "")
            hen += f": https://www.facebook.com{pl}" if pl.startswith("/") else f": {pl}"
        except Exception:
            pass
    return f"Đã gửi video '{tieu_de}' (id {kq.get('id')}){hen}."


def dang_reels(duong_dan, mo_ta):
    bat_dau = goi(f"{GRAPH}/{PAGE_ID}/video_reels",
                  du_lieu={"upload_phase": "start", "access_token": TOKEN})
    vid = bat_dau["video_id"]
    du_lieu = doc_file(duong_dan)
    goi(f"{RUPLOAD}/{vid}", than=du_lieu, phuong_thuc="POST", tieu_de={
        "Authorization": f"OAuth {TOKEN}", "offset": "0", "file_size": str(len(du_lieu))})
    goi(f"{GRAPH}/{PAGE_ID}/video_reels", du_lieu={
        "upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
        "description": mo_ta + DUOI_BAI, "access_token": TOKEN})
    return f"Đã gửi thước phim (id {vid})."


def chay_dong(dong):
    lenh, _, phan_con = dong.partition(" ")
    cac_phan = [p.strip() for p in phan_con.split("|")]
    if lenh == "kiemtra":
        return kiem_tra()
    if lenh == "video":
        duong_dan, tieu_de, mo_ta, *hen = cac_phan + [""] * 3
        return dang_video(duong_dan, tieu_de, mo_ta, hen[0] if hen else "")
    if lenh == "reels":
        duong_dan, mo_ta, *_ = cac_phan + [""]
        return dang_reels(duong_dan, mo_ta)
    if lenh == "xoa":
        vid = phan_con.strip()
        goi(f"{GRAPH}/{vid}?" + urllib.parse.urlencode({"access_token": TOKEN}), phuong_thuc="DELETE")
        return f"Đã xóa bài/video id {vid}."
    if lenh == "lich":
        ds = json.load(open(phan_con.strip(), encoding="utf-8"))
        kq = []
        for m in ds:
            try:
                kq.append(dang_video(m["file"], m["tieu_de"], m["mo_ta"], m.get("gio", "")))
            except Exception as e:
                kq.append(f"LỖI '{m['tieu_de']}': {an_ma(str(e))}")
        if any(k.startswith("LỖI") for k in kq):
            raise RuntimeError("\n    ".join(kq))
        return "\n    ".join(kq)
    return f"Không hiểu lệnh: {lenh}"


def main():
    if not PAGE_ID or not TOKEN:
        print("Thiếu FB_PAGE_ID hoặc FB_PAGE_TOKEN trong GitHub Secrets.")
        sys.exit(1)
    dong_lenh = [d.strip() for d in open("fb/lenh.txt", encoding="utf-8")
                 if d.strip() and not d.strip().startswith("#")]
    gio = dt.datetime.now(GIO_VN).strftime("%Y-%m-%d %H:%M")
    ket_qua = [f"# Lần chạy {gio} (giờ VN)"]
    loi = False
    for d in dong_lenh:
        try:
            ket_qua.append(f"OK  | {d[:80]}\n    {chay_dong(d)}")
        except Exception as e:
            loi = True
            ket_qua.append(f"LỖI | {d[:80]}\n    {an_ma(str(e))}")
    van_ban = an_ma("\n".join(ket_qua)) + "\n"
    print(van_ban)
    with open("fb/ket-qua.txt", "w", encoding="utf-8") as f:
        f.write(van_ban)
    sys.exit(1 if loi else 0)


if __name__ == "__main__":
    main()

# Dạ Truyện – việc đang chờ (cập nhật 01/12/2026)

> Xem BAN-GIAO.md để biết toàn bộ dự án và việc tiếp theo.

## 1. AdSense (CHƯA BẬT – chờ đủ điều kiện)
- Dùng CHUNG tài khoản AdSense với Linh Cơ và mebe (cả 3 trang của chủ dự án).
- Mã nhà xuất bản: `ca-pub-3432952976534023`.
- ads.txt: dùng chung https://linhco.vn/ads.txt (`google.com, pub-3432952976534023, DIRECT, f08c47fec0942fa0`).
  datruyen.linhco.vn KHÔNG cần ads.txt riêng, không cần dòng `subdomain=`.
- Chỉ bật khi đủ cả 3:
  1. linhco.vn trong AdSense chuyển sang **"Sẵn sàng"** (30/11 đang "Sắp sẵn sàng").
  2. Gói **linhco-cho-datruyen** đã cài lên linhco.vn, gồm phần **tắt quảng cáo khi `?nhung=1`**
     (src/adsense.html) – tránh 2 lớp quảng cáo cùng tài khoản trong một màn hình.
  3. Chủ dự án chọn kiểu quảng cáo:
     - Đề xuất: **tự đặt ô** – tạo 2–3 "đơn vị quảng cáo hiển thị" trong AdSense, gửi mã slot.
       Vị trí: cột phải (dưới "Đêm mai có gì"), dải giữa trang (giữa hàng Truyện lẻ và danh sách đầy đủ),
       điện thoại: sau hàng Truyện bộ.
     - Hoặc Auto ads (bật trong AdSense, Google tự đặt).
- Không đặt quảng cáo đè lên video / trong khung phát video.
- Truyện ma được phép chạy AdSense, nhưng ảnh/tiêu đề không máu me, gây sốc.

## 2. Tiện ích Linh Cơ trong cột trái / cột giữa
- Trang đã làm xong phía Dạ Truyện (3 cột, `#lc/<id>`, ô "Lịch âm hôm nay").
- Chờ Linh Cơ cài gói: `frame-ancestors` cho datruyen.linhco.vn, chế độ `?nhung=1`,
  https://linhco.vn/data/tien-ich.json và https://linhco.vn/data/hom-nay.json (CORS cho datruyen.linhco.vn).
- Cài xong: trang tự mở tiện ích trong cột giữa, không cần sửa gì. Sau đó kiểm tra bấm thử 1 tiện ích.

## 3. Truyện bộ "Ngôi mộ hướng Bắc"
- Web đăng trước 1 ngày, CHỈ bản ngang (theo YouTube); YouTube/TikTok chủ dự án tự đăng hôm sau.
- Tiêu đề YouTube phải bắt đầu đúng tên tập trên web (`Ngôi mộ hướng Bắc - Phần N`) để tự gắn vào đúng tập;
  có YouTube thì máy tự bỏ video tạm (`"video"`) và xóa file mp4.
- Nhánh `tts-thu`: kịch bản audio, phân vai, công cụ dựng (dung_tap.py, ve_anh.py, dung_video.py), PHAT-HANH.md.

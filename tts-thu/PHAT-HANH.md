# Quy trình phát hành truyện dài (đã chốt 29/11/2026)

1. Ngày N: máy tự dựng video tập (bản ngang cho YouTube + bản dọc cho TikTok, watermark nhỏ datruyen.linhco.vn, thẻ kết), 
   đẩy lên Cloudflare R2 và cập nhật web datruyen để tập mới hiện trên web trước. Gửi anh Đức link tải video.
2. Ngày N+1: anh Đức tự đăng lên YouTube và TikTok bằng app (không dùng API: dự án API chưa kiểm duyệt
   thì video bị khóa riêng tư; TikTok cũng vậy).
3. Máy dò RSS kênh YouTube (không cần API/khóa). Thấy video tập đó thì thay khung video trên web sang YouTube
   và xóa bản trên R2.
4. Sau này nếu Google duyệt đơn kiểm duyệt API thì gắn thêm bước tự đăng YouTube.

Giai đoạn thử (trước khi bật R2): video dựng xong để ở trang kết quả lượt chạy GitHub Actions (giữ 7 ngày), gửi link tải.
Lưu ý: tài khoản Cloudflare đang dùng chung với Linh Cơ (10.000 neuron/ngày, reset 7h sáng giờ VN).

## Giờ dùng chung tài nguyên với Linh Cơ (chốt 29/11/2026)
- 0:00–14:00 giờ VN: chỉ Linh Cơ (vẽ ảnh 7:02, video 11:20, dự phòng 12:15, 13:15).
- Sau 14:00 giờ VN: Dạ Truyện. Dạ Truyện KHÔNG gọi Cloudflare (vẽ ảnh, LLM) và không chạy tác vụ nặng trước 14:00.
- Mọi tác vụ hẹn giờ của Dạ Truyện đặt sau 14:00.
- Hạn mức Cloudflare dùng chung (10.000 neuron/ngày, làm mới 7:00 VN; Linh Cơ dùng ~1.000). Cần nhiều hơn → tài khoản Cloudflare riêng hoặc gói trả phí.

## Khung video (chốt 30/11/2026)
- Truyện bộ: dựng 2 bản – ngang (YouTube) và dọc (TikTok) gửi anh Đức; lên web datruyen CHỈ đăng bản NGANG (theo YouTube),
  nén 1280x720 ≤ 24 MB, ảnh bìa lấy khung ngang 960x540 (không cắt), tập ghi "ngang": true trong tap.json.

## Web luôn đi trước (chốt 30/11/2026)
- Tập xong lúc nào thì lên web ngay lúc đó (ngày "ngay" = ngày dựng xong), không chờ 0h.
- YouTube/TikTok đăng SAU web (thường hôm sau). Lý do: web phải nhanh hơn YouTube thì người xem mới có nhu cầu vào web.

## Đăng web một lệnh (05/12/2026)
Dựng xong video ngang thì chạy `tts-thu/dang_web.py` (xem đầu file): tự nén bản web ≤ 23,5 MiB, cắt bìa, thêm tập vào `datruyen/tap.json` của repo main, viết txt đăng YouTube/TikTok. Sau đó chỉ cần commit + push main.
Video gộp trọn bộ đặt tiêu đề có chữ "Trọn bộ" hoặc "Tổng hợp" thì web tự bỏ qua, không tạo tập mới.

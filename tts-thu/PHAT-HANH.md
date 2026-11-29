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

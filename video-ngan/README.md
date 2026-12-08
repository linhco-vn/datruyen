# Video ngắn Dạ Truyện (dài hạn – chưa sản xuất)

Cập nhật 08/12/2026. Hiện ưu tiên truyện dài "Người xông đất"; video ngắn làm khi có hạn mức ảnh rảnh.

## Mục tiêu
"Đêm lỡ xem thì không dám đi vệ sinh." Ngắn (20–25 giây), quan trọng là đáng sợ.

## Nguyên tắc
1. Chuyện xảy ra ở nơi người xem sẽ có mặt tối nay: nhà vệ sinh, gương, giường, gầm giường, khe cửa, hành lang, bếp khuya.
2. Gắn với một việc người xem chắc chắn sẽ làm (rửa mặt rồi ngẩng lên, thò chân khỏi giường, nghe gọi tên...).
3. Kết bằng HÌNH ĐỨNG YÊN có chi tiết sai, đứng 3–4 giây rồi cắt. Không kết kiểu "bàn tay chạm vai → quay đầu".
4. Dựng bằng 3–4 ảnh tĩnh + giọng kể nhỏ, chậm + tiếng động. Mỗi ảnh tự đứng được (góc khác nhau) để không cần AI giữ nguyên phòng.
5. Không chữ trong ảnh, không máu me, không lộ rõ mặt ma.
6. Kiêng kỵ không chắc là phổ biến thì kể "người ta bảo / người xưa dặn", không khẳng định.

## Quy trình viết
Trước đây: ChatGPT gom ý thô → Claude lọc, viết → ChatGPT phản biện → Claude chốt.
Từ 08/12 ChatGPT đã hết gói: Claude viết ở một cuộc trò chuyện, phản biện ở cuộc trò chuyện mới không biết bản gốc.
Viết theo đợt 10 tập, không viết một lèo 100 tập (bộ V1 KD0001–KD0100 bị lặp kết vì vậy; V1 coi là kho ý, không sản xuất).

## Vẽ ảnh
Dùng chung công cụ truyện dài: `ve_anh.py` + workflow `anh-thu.yml` (nhánh `tts-thu`), tài khoản Cloudflare riêng của Dạ Truyện
(~34 ảnh/ngày, làm mới ~9h30). Chia lịch: hôm vẽ truyện dài thì video ngắn chờ. Không lập thêm tài khoản Cloudflare.
Ảnh cuối mỗi tập vẽ 3–5 bản để chọn. Muốn chạy: chép `prompt-anh-thu.json` sang nhánh `tts-thu`, ghi đường dẫn vào `tts-thu/chay-anh.txt`.

## File
- `kich-ban-dot-1.md` – 8 tập đã chốt + 2 dự phòng.
- `prompt-anh-thu.json` – prompt ảnh 3 tập làm thử đầu tiên (N09, N10, N06), đúng định dạng `ve_anh.py`.
- `kho-y-tuong.md` – các ý thô chưa dùng.

## Việc tiếp theo
1. Vẽ ảnh 3 tập thử (N09, N10, N06) → chấm ảnh cuối.
2. Dựng 1 tập thử, đăng, xem phản ứng.
3. Viết prompt ảnh cho 5 tập còn lại.

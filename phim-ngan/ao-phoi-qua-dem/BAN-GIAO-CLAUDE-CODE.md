# Áo phơi qua đêm – bàn giao cho Claude Code (12/12/2026)

## Vai trò
- **Claude Code (máy anh Đức)**: đạo diễn phim + quản lý và KIỂM TRA hệ thống âm thanh. Ra chỉ đạo từng cảnh, kiểm tra kết quả của Codex trước khi anh Đức duyệt.
- **Codex/ChatGPT (cùng máy)**: thực hiện – âm thanh và dựng phim bằng ảnh tĩnh, làm từng cảnh theo chỉ đạo.
- **Anh Đức**: duyệt từng cảnh. Làm xong một cảnh thì DỪNG chờ duyệt mới sang cảnh sau.
- Lưu ý của anh Đức: ChatGPT hay tự chế. Không tin báo cáo, luôn đối chiếu tệp thật (xem mục Kiểm tra).

## Căn cứ
- Kịch bản: `KICH_BAN_CHOT_GOC.md` (trong gói `AO_PHOI_QUA_DEM_BAN_GIAO_CODEX_V3.zip` trên máy). Đã chốt, không viết lại, không thêm ma/khuôn mặt/bàn tay.
- Kịch bản viết cho clip Flow; nay dựng toàn bộ bằng **ảnh tĩnh**, dùng phương án dự phòng của kịch bản cho các cảnh V.

## Đã chốt
- Giọng: **Bà = mau-ba** (tempo 0.95, temperature 0.5, gap 0.45, denoise false); **Vy = VieNeu "Mỹ Duyên"** (tempo 0.92, temperature 0.5, gap 0.35). Cấu hình: nhánh `tts-thu`, `tts-thu/kich-ban/ao-phoi-qua-dem/phan-vai-02.json` (vai ba-b, vy-b chỉ để so sánh).
- **Cảnh 02 = 8,1 giây** (giữ nguyên lời, nới cảnh): T1 Bà 0,000–4,917 s; nghỉ 0,6 s; T2 Vy 5,517–8,097 s. Tệp: `tts-thu/out/wav/02-T1.wav`, `02-T2.wav`.
- Trục phim: 01 = 7 s, 02 = 8,1 s → 03A bắt đầu 15,10 s, 03B bắt đầu 20,10 s.

## Hệ thống âm thanh (nhánh tts-thu) – không phá truyện dài
- `tts-thu/dung_tap.py` + workflow "Thử giọng truyện dài" (chạy khi sửa `tts-thu/chay-tts.txt`). Thẻ: `am-thanh/README.md`.
- `"_xuat_wav": true` trong phân vai → thêm `tts-thu/out/wav/<tên>.wav` (48 kHz mono 16-bit, loudnorm -16 LUFS). Mặc định tắt.
- KHÔNG sửa hành vi mặc định `dung_tap.py`, không đụng kịch bản/phân vai "Ngôi mộ hướng Bắc", "Người xông đất", không đụng secrets, không đưa .wav bản rõ của giọng mẫu/tiếng động lên repo (repo công khai).
- Đã kiểm tra 12/12:
  - `[z:0.6]` phải dùng dấu chấm; `[z:0,6]` hoặc `[z]` → lỗi ValueError, dừng cả lượt.
  - `gap` của vai chỉ chèn giữa các câu trong một dòng; không cộng với `[z]`. Hai dòng liền nhau không có `[z]`/dòng trống thì dính sát. Dòng trống = +0,5 s (có cộng với `[z]`).
  - "…" + khoảng trắng tách câu → tạo ngừng bằng gap của vai.
  - Câu ngắn < 3 s bị loudnorm nhỏ hơn (T2 nhỏ hơn T1 ~2,5 dB).
  - VieNeu đọc số thập phân trong lời: CHƯA xác minh.
- Nguồn giọng: mau-ba thiếu ghi nhận người cho giọng/ngày/đồng ý, mẫu chỉ 3,4 s → chờ anh Đức bổ sung. Mỹ Duyên: gói vieneu 3.8.7 Apache 2.0; giấy phép model/giọng có sẵn chưa ghi.

## Tiếng động – quy định của kịch bản: phải có giấy phép thương mại rõ ràng
- KHÔNG dùng `de-keu-that`, `gio-dem-that` và mọi tiếng "YouTube no copyright"/chưa rõ nguồn.
- Dùng được: tiếng tự tạo `am-thanh/hieu_ung.py`; tiếng Pixabay đã ghi giấy phép (vd `giuong-kep-that`).
- **Kho chưa có tiếng kẹp phơi** (mô-típ cảnh 01, 03A, 03B, 10): Codex tạo MỘT tiếng `kep-phoi` dùng chung cả phim (ưu tiên tự tạo trong hieu_ung.py, thêm mục mới).

## Việc đang mở
- Đã gửi Codex chỉ đạo 03A và 03B: `chi-dao-03A-03B.md`. Codex làm **03A trước**, gửi duyệt, dừng.
- Claude Code: khi Codex nộp 03A → kiểm tra theo mục dưới → báo anh Đức.

## Kiểm tra mỗi lần Codex nộp
1. Lời thoại đúng từng chữ bản đã duyệt.
2. Giọng và cấu hình đúng như đã chốt.
3. Tệp có thật; đo thời lượng/mốc giây bằng ffprobe, khớp bảng và srt.
4. Workflow đã chạy thật (đối chiếu lần chạy trên GitHub/commit).
5. Truyện dài và `dung_tap.py` mặc định không bị đổi; không lộ .wav bản rõ; secrets không đụng.
6. Ảnh đúng đạo cụ (mục 4 kịch bản): áo trắng túi trái + vết mực xanh góc trên trái túi; kẹp xanh dương; áo thun xám đêm 1; cửa sổ bên trái ở G3; không thấy áo trắng ở 03A/03B.
7. Nguồn và giấy phép mọi tiếng động được ghi.
8. Chạy ba bài kiểm tra của kịch bản: tắt tiếng / loa điện thoại / tai nghe.

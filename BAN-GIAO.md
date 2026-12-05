# BÀN GIAO DỰ ÁN DẠ TRUYỆN (cập nhật 01/12/2026)

Chủ dự án: anh Trần Minh Đức (nói tiếng Việt, hay dùng điện thoại). Quy tắc làm việc:
- Đang bàn ý tưởng thì CHỈ BÀN, khi anh nói "làm" mới làm. Lời gửi cho ChatGPT/Claude khác luôn đặt trong khung code.
- Chỉ gửi file khi được yêu cầu. Muốn xem trước thì gửi ảnh chụp/preview.
- Hội thoại này CHỈ làm Dạ Truyện. Linh Cơ (linhco.vn, repo linhco-vn/claude, linhco-vn/linhco-tiktok) do hội thoại khác làm – KHÔNG sửa.

## 1. Kho mã và nhánh
- Repo: `linhco-vn/datruyen` (public).
  - `main`: web datruyen.linhco.vn (thư mục `datruyen/`, Cloudflare Pages project "datruyen", workflow `.github/workflows/datruyen.yml`:
    đẩy main là dựng + đăng; mỗi giờ đồng bộ YouTube; 00:07 dựng lại).
  - `tts-thu`: công cụ âm thanh/ảnh/video truyện dài (xem mục 3), `PHAT-HANH.md` (quy trình đã chốt).
  - `truyen-dai/ngoi-mo-huong-bac`: chữ truyện dài, bản dùng: `truyen-dai/ngoi-mo-huong-bac/ban-3-1/tap-01..05.txt`, `bo-truyen.md`.
- `VIEC-CAN-LAM.md` (gốc main): việc đang chờ (AdSense, tiện ích Linh Cơ, quy tắc truyện bộ).

## 2. Web datruyen.linhco.vn (main, thư mục datruyen/)
- Dữ liệu: `datruyen/tap.json`. Trường: so, ten, ngay, tomtat, bo, phan, youtube, video ("/video/x.mp4" = video tạm tự lưu), ngang (true = khung 16:9).
- Giao diện 3 cột: trái = tiện ích Linh Cơ (đọc linhco.vn/data/tien-ich.json, dự phòng `tien-ich-du-phong.json`; mở trong cột giữa khi Linh Cơ bật chế độ ?nhung=1 – CHƯA cài: PR #137 bên linhco-vn/claude),
  giữa = Truyện đêm nay + hàng ngang Truyện bộ / Truyện lẻ + danh sách đầy đủ, phải = Đêm mai có gì, truyện bộ đang ra, theo dõi, Lịch âm hôm nay.
- Font Lora tự lưu `public/font/lora.woff2` (sửa lỗi tách dấu tiếng Việt).
- Video tạm trong `datruyen/public/video/` (Cloudflare Pages ≤ 25 MB/file). Khi kênh YouTube đăng video có tiêu đề BẮT ĐẦU bằng đúng `ten`
  → đồng bộ tự gắn mã YouTube vào đúng tập, bỏ "video" và XÓA file mp4 (lib.mjs `donVideoTam`, sync.mjs, youtube.mjs).
- Kiểm tra trước khi đẩy: `cd datruyen && node --test test.mjs && node build.mjs`.
- QUY TẮC: web đăng NGAY khi xong (đi trước YouTube/TikTok). Truyện bộ: web CHỈ bản NGANG (1280x720, 2-pass ~270k + aac 80k, ≤ 24 MB), bìa ngang 960x540.

## 3. Công cụ truyện dài (nhánh tts-thu, thư mục tts-thu/)
- `dung_tap.py`: dựng audio từ kịch bản đánh dấu (`kich-ban/*.txt`, cú pháp trong `am-thanh/README.md`) + phân vai `kich-ban/phan-vai-ngoi-mo-huong-bac.json` (giọng đã CHỐT, không đổi).
  Có bước rút khoảng lặng > 0,9 giây. Chạy trên GitHub Actions `tts-thu.yml` – CHỈ khi sửa `tts-thu/chay-tts.txt` (mỗi dòng: `<kịch bản> <phân vai>`). Ra `tts-thu/out/*.mp3|srt|json`.
- `ve_anh.py`: vẽ ảnh Cloudflare (flux-1-schnell, 8 bước) theo `anh/canh-tap-0N.json`. Chạy bằng `anh-thu.yml` – CHỈ khi sửa `tts-thu/chay-anh.txt`
  (dòng 1 file cảnh, dòng 2 thư mục ra). Ra `out-anh-tap-0N/` + `bang-xem-nhanh.jpg`. Ảnh hay lỗi chữ Hán/chữ lạ → bỏ hoặc dùng lại ảnh khác.
  Tài khoản Cloudflare RIÊNG của Dạ Truyện (secrets CF_ACCOUNT_ID, CF_AI_TOKEN của repo datruyen): ~34 ảnh/ngày; hạn mức làm mới KHOẢNG 9h30 sáng giờ VN (7h vẫn báo 429).
  Không đụng secrets CLOUDFLARE_ACCOUNT_ID/CLOUDFLARE_API_TOKEN (khóa đăng web) và GIONG_KEY.
- `moc_canh.py video-tap-0N.json`: tính mốc giây từng cảnh theo phụ đề (trường "tim" = đoạn chữ trong câu bắt đầu cảnh).
- `dung_video.py video-tap-0N.json`: dựng 2 bản ngang 1920x1080 + dọc 1080x1920 (zoom chậm, phụ đề có nền, tiêu đề đầu, watermark datruyen.linhco.vn đổi chỗ mỗi 20 giây + trôi nhẹ, thẻ kết 8 giây). Dựng trên máy làm việc của Claude (ffmpeg), không cần Actions.
- Thư viện âm thanh `am-thanh/`: giọng mẫu `giong/*.enc`, tiếng động thật `hieu-ung-ngoai/*.enc` + `hieu-ung-ngoai.json`, tiếng tự tạo `hieu_ung.py`.
  Mã hóa AES-256-CBC pbkdf2, khóa = secret GIONG_KEY (Actions tự giải mã). Thêm tiếng mới cần khóa này (hỏi anh Đức).
  Tiếng thật đã có: gió đêm (gio-dem-that, nền chính), cú mèo, cuốc đất, mở cửa kêu, gõ cửa, nước nhỏ giọt, mưa, ếch nhái, lội nước, lửa, cháy nhà, kính/chén vỡ, bước chân, cửa sổ gió, vút bay, vung dao, nhạc dạo kinh dị 6 giây (Pixabay).

## 4. Truyện bộ "Ngôi mộ hướng Bắc" (5 phần)
- Phần 1 (web 30/11, YouTube đã đăng), Phần 2 (web 30/11), Phần 3 (web 01/12). Audio 1–3 đã làm lại bằng tiếng động thật (30/11).
- Video + file txt tiêu đề/mô tả YouTube/TikTok đã gửi anh Đức cho cả 3 phần (mẫu: tiêu đề YouTube `Ngôi mộ hướng Bắc - Phần N | <tên phần>`).
- Phần 4 "Đêm thứ bảy", Phần 5 "Quay mặt về phương Nam" XONG (05/12): kịch bản audio tap-04/05, ảnh out-anh-tap-04/05, video-tap-04/05.json (nhánh tts-thu),
  web 05/12 (tap.json so 29, 30). Truyện bộ đã ĐỦ 5 phần. Còn: anh Đức tự đăng YouTube/TikTok (txt đã gửi).
- Facebook: trang "Dạ Truyện - Kể Chuyện Đêm" (id 1513486705173121). Công cụ `fb/fb.py` + `.github/workflows/fb-dang.yml` (main): sửa `fb/lenh.txt` là chạy;
  mã ở Secrets FB_PAGE_ID/FB_PAGE_TOKEN; kết quả `fb/ket-qua.txt`. Đợt 1 đã hẹn giờ 20h mỗi tối 06–18/12 (`fb/lich-dot-1.json`).

## 5. Truyện lẻ (truyện ngắn)
- Web có truyện lẻ 1–13 (từ YouTube) + DT0015–DT0025 (đưa lên web 30/11, video tạm `/video/dt00NN.mp4`) + "Suất chiếu cuối cùng" (từ YouTube).
- Anh Đức tải video gốc vào GitHub Release `nhap-truyen-ngan` (repo datruyen) kèm 2 file txt (tiêu đề YouTube/TikTok + mô tả DT0003–DT0040).
  Quy trình: tải asset → nén 720x1280 crf 27 (~13 MB) → bìa khung 1 giây → thêm tap.json (ten = tiêu đề YouTube bỏ đuôi "| Dạ Truyện", tomtat = đoạn đầu mô tả YouTube).
- CÒN LẠI: DT0014 và DT0026–DT0040 (chờ anh tải lên). Video gốc DT0015–25 còn trong Release – anh Đức tự xóa.

## 6. Đang chờ / ý tưởng đã bàn
- AdSense: CHƯA bật – điều kiện trong `VIEC-CAN-LAM.md` (ca-pub-3432952976534023, chờ linhco.vn "Sẵn sàng" + gói nhúng Linh Cơ).
- Kênh YouTube ít lượt xem (Phần 1: 4 lượt/1 ngày). Đã đề xuất, CHỜ anh nói "làm": cắt Shorts 45–60 giây đoạn rợn nhất mỗi phần (gắn "Video liên quan" sang video dài),
  ảnh bìa riêng chữ to, danh sách phát "Ngôi mộ hướng Bắc", đăng giờ cố định 20–21h.
- Lâu dài: chuyển video tạm sang Cloudflare R2 (repo đang phình vì mp4).
- TikTok: tên hiển thị nên "Dạ Truyện · datruyen.linhco.vn"; khi đăng bỏ nhạc TikTok tự chèn (giữ "Âm thanh gốc").

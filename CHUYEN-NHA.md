# Dạ Truyện – chuyển sang repo riêng `linhco-vn/datruyen` (public)

Bộ này chứa trang **datruyen.linhco.vn**, tách ra từ repo Linh Cơ (`linhco-vn/claude`).
Mục đích: repo **public** → GitHub Actions miễn phí, việc xem kênh YouTube mỗi giờ không còn ăn phút của repo Linh Cơ.
Đưa file này cho Claude cùng câu: **"Đọc CHUYEN-NHA.md và làm theo."**

## Trong bộ có gì
- `datruyen/` – mã dựng trang, dữ liệu tập (`tap.json`), hàm Cloudflare, điều khoản/chính sách.
- `.github/workflows/datruyen.yml` – máy tự xem kênh mỗi giờ, dựng và đăng trang.

## Đã chỉnh sẵn so với bản trong repo Linh Cơ
1. Nhánh chính: **`main`** (thay `claude/keen-dijkstra-3r9mdh`).
2. Bỏ lệnh gọi dựng lại linhco.vn (repo này không có quyền vào repo Linh Cơ); quyền `actions` hạ xuống `read`.
3. Trang dựng thêm tệp công khai **`https://datruyen.linhco.vn/tap.json`** – luồng dữ liệu cho mục "Chuyện đêm" của linhco.vn.
4. Đã gộp PR #123 của repo Linh Cơ (đồng bộ YouTube Playlist, phân loại tự động; tùy chọn secret `YOUTUBE_DATA_API_KEY`, thiếu khóa thì dùng RSS như cũ).
Đã thử: 16/16 bài kiểm tra đạt, dựng trang được.

## An toàn khi để public
- Không có khóa nào trong mã. Khóa Cloudflare nằm trong **Secrets**: người ngoài không đọc được; Pull Request từ người ngoài chạy **không có** khóa và không đăng trang (workflow chỉ đăng từ nhánh `main`).
- Chỉ chủ repo đẩy được lên `main`. Không thêm cộng tác viên.
- Settings → Actions → General → "Approval for running fork pull request workflows" → **Require approval for all external contributors**.
- Dùng **khóa Cloudflare riêng** cho repo này (tên `datruyen-github`, quyền Account · Cloudflare Pages · Edit) để có thể thu hồi riêng mà không ảnh hưởng khóa của repo Linh Cơ.
- Nội dung trở thành công khai: mã trang, `tap.json` (vốn đã hiện trên trang), trang điều khoản. Email công khai duy nhất: applinhco@gmail.com.

## Các bước (giữ trang chạy liên tục, không gián đoạn)
1. Chủ dự án tạo repo **public** trống `linhco-vn/datruyen`, cho Claude quyền vào repo.
2. Claude đẩy toàn bộ bộ này (giữ nguyên đường dẫn) lên nhánh `main`.
3. Chủ dự án thêm 2 secrets cho repo: `CLOUDFLARE_API_TOKEN` (khóa riêng ở trên – tạo trong **tài khoản Cloudflare của Linh Cơ**, nơi đã có project `datruyen`), `CLOUDFLARE_ACCOUNT_ID`. Không tạo project mới, không đụng tên miền.
4. Chạy workflow "Dạ Truyện" (Run workflow). Kiểm tra log có "Đã đăng: https://datruyen.linhco.vn" và mở được `https://datruyen.linhco.vn/tap.json`.
5. **Tắt** workflow "Dạ Truyện" trong repo `linhco-vn/claude` (Actions → Dạ Truyện → ⋯ → Disable workflow) để hai nơi không cùng đăng một trang.
6. Báo chủ dự án: **"Dạ Truyện đã chạy ở repo mới"**.

## Phần bên Linh Cơ (repo `linhco-vn/claude`, làm khi Actions chạy lại – từ 1/12)
- Mục "Chuyện đêm" (`web/src/components/ChuyenDem.astro`) đọc `https://datruyen.linhco.vn/tap.json` lúc dựng trang thay vì `datruyen/tap.json`; lỗi mạng thì ẩn mục, không làm hỏng bản dựng. Trang linhco.vn tự dựng lại mỗi đêm 00:07 nên mục này cập nhật hằng ngày.
- Bỏ `datruyen/tap.json`, `datruyen/lib.mjs` khỏi điều kiện chạy của `site.yml`, `web.yml` (và bộ lọc tệp thay đổi trong `site.yml`).
- Xóa thư mục `datruyen/` và `.github/workflows/datruyen.yml`; cập nhật DUAN.md.

## Sau này (tùy chọn)
- Khi bước làm video ở tài khoản GitHub khác đăng xong một tập, có thể gọi workflow "Dạ Truyện" ngay thay vì chờ kiểm tra mỗi giờ.
- Quảng cáo chéo: ô/câu "Xem lịch âm, giờ tốt mỗi ngày tại linhco.vn".

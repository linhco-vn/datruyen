# Dạ Truyện – datruyen.linhco.vn

Trang xem truyện ma của kênh YouTube **Dạ Truyện | Kể chuyện đêm** (https://www.youtube.com/@datruyenkechuyendem). Video là **Shorts trên YouTube**: trang chỉ hiện ảnh bìa, bấm vào mới tải trình phát YouTube. Lượt xem vẫn tính cho kênh.

## Tập mới tự lên trang

Không cần sửa gì: **mỗi giờ** GitHub xem kênh, thấy video mới thì tự thêm vào `datruyen/tap.json` và đăng lại trang Dạ Truyện cùng mục "Chuyện đêm" trên linhco.vn.

- **Tên tập** = tiêu đề video (bỏ hashtag và đuôi "| Dạ Truyện").
- **Tóm tắt** = dòng đầu của mô tả video (bỏ hashtag, link).
- **Ngày** = ngày đăng video (giờ Việt Nam). Số tập nối tiếp theo thứ tự đăng.
- **Truyện bộ:** đặt tiêu đề dạng `Tên bộ - Phần 1`, `Tên bộ - Phần 2`… là tự gom vào một bộ.
- Video để **Riêng tư** hoặc **Không công khai** thì không lên trang.
- Khi đăng: để **cho phép nhúng**, **không** chọn "Nội dung dành cho trẻ em", dùng nhạc trong Thư viện âm thanh YouTube (nhạc bản quyền có thể bị chặn phát trên web).

## Tự động phân loại theo Playlist YouTube

Website có thể đọc Playlist bằng **YouTube Data API v3**. Cơ chế này là tùy chọn: nếu chưa có khóa hoặc API gặp lỗi/quota, workflow vẫn đọc RSS như trước và không ẩn dữ liệu cũ.

Các chuyên mục được hỗ trợ: **Ma ngắn**, **Kinh dị ngắn**, **Ma dài**, **Kinh dị dài**, **Kinh dị tâm lý**, **Ma dân gian**, **Trinh thám**, **Truyền thuyết đô thị**, **Hồ sơ bí ẩn**, **Truyện bộ**, **Tuyển tập**, **Radio đêm**. Một video có thể nằm trong nhiều Playlist nhưng chỉ có **một record** trong `tap.json`; trang sẽ hiển thị video đó ở các chuyên mục tương ứng. Video có API xác nhận công khai nhưng chưa nằm trong Playlist nào sẽ vào **Chưa phân loại**. Không suy đoán thể loại từ tên hoặc thời lượng.

### Việc chủ dự án cần làm một lần

1. Trên YouTube, tự tạo Playlist theo các tên trên (không cần tạo đủ ngay).
2. Mở từng Playlist → sao chép **mã Playlist** trong URL, thường bắt đầu bằng `PL`.
3. Mở `datruyen/youtube-playlists.json` trên GitHub, điền đúng mã vào `playlistId` của mục tương ứng. Không điền tên Playlist thay cho mã và không tự tạo mã.
4. Trong Google Cloud, bật **YouTube Data API v3**, tạo API key và giới hạn key cho YouTube Data API nếu có thể.
5. Vào GitHub → **Settings → Secrets and variables → Actions → New repository secret**, đặt tên `YOUTUBE_DATA_API_KEY` và dán key vào ô giá trị. Key chỉ được workflow dùng trên máy chủ, không xuất hiện trong trình duyệt, mã nguồn hay log.
6. Chạy workflow **Dạ Truyện** thủ công một lần để kiểm tra. Sau đó lịch mỗi giờ sẽ tự đồng bộ; lịch đêm 00:07 (giờ Việt Nam) vẫn dựng lại trang để các ngày phát hành được cập nhật.

ID Playlist là cấu hình ổn định: Playlist đổi tên vẫn được dùng theo ID và workflow sẽ cảnh báo, không tự đổi sang Playlist khác. Nếu Playlist, video hoặc API chưa xác minh đầy đủ, workflow giữ nguyên dữ liệu cũ; chỉ sau một lần kiểm tra đầy đủ mới đánh dấu video đã xóa/riêng tư là không hiển thị. Tên, tóm tắt, ngày phát hành và các trường sửa tay trong `tap.json` không bị API ghi đè. Nếu muốn khóa thể loại thủ công, thêm `theloaiThuCong` là mảng ID chuyên mục; API vẫn cập nhật metadata nhưng không thay đổi lựa chọn này.

Metadata như thời lượng, ngày phát hành gốc, lượt xem, lượt thích và bình luận được lấy theo batch từ API trong trường `youtubeMeta`. Ngày hiển thị của tập mới vẫn quy đổi sang giờ Việt Nam; tập đã có `ngay` giữ nguyên.

Muốn sửa tên hay tóm tắt một tập: sửa thẳng trong `tap.json` (trên GitHub: mở file → bút chì ✎ → sửa → **Commit changes**). Lần lấy sau **không ghi đè** phần đã sửa. Một tập trong file:

```json
    {
      "so": 3,
      "ten": "Tên truyện",
      "ngay": "2026-11-23",
      "tomtat": "Một hai câu giới thiệu.",
      "youtube": "https://youtube.com/shorts/abcDEF12345"
    }
```

- `youtube`: mã video hoặc link (shorts, watch, youtu.be đều được). Để trống thì trang ghi "Video đang cập nhật".
- `ngay`: trước ngày này tập chưa hiện; tập kế tiếp hiện ô khóa "Đêm mai".
- Đầu file: `kenh` (link kênh YouTube, nút **YouTube**), `kenhId` (mã kênh `UC…`, để tự lấy video), `tiktok` (link kênh TikTok, nút **TikTok**).

## Truyện lẻ và truyện bộ

Trang chia 2 khu: **Truyện lẻ** (mỗi video một truyện trọn vẹn) và **Truyện bộ** (một truyện dài nhiều phần).

- **Truyện lẻ:** không cần ghi gì thêm — cứ để như mẫu trên là vào khu Truyện lẻ.
- **Truyện bộ:** mỗi phần thêm 2 dòng `"bo"` (tên bộ, giống nhau cho các phần cùng bộ) và `"phan"` (số thứ tự phần):

```json
    {
      "so": 5,
      "ten": "Nhà hoang bên sông - Phần 1",
      "ngay": "2026-11-24",
      "tomtat": "Căn nhà không ai dám ở.",
      "youtube": "https://youtube.com/shorts/...",
      "bo": "Nhà hoang bên sông",
      "phan": 1
    }
```

Các phần có cùng `"bo"` sẽ tự gom thành một bộ, xếp theo `"phan"`. Phần chưa tới ngày hiện ô khóa "Phần sau". Thanh "x / 100 đêm" đếm theo số video đã đăng (mỗi phần tính một đêm).

Commit xong, GitHub tự kiểm tra và đăng lại cả trang Dạ Truyện lẫn mục "Chuyện đêm" trên linhco.vn (khoảng 2–5 phút). Nếu sai định dạng, lần chạy báo đỏ kèm dòng lỗi bằng tiếng Việt và trang cũ vẫn giữ nguyên.

## Video đăng web trước (truyện dài)

Tập truyện dài được đăng lên web trước YouTube/TikTok 1 ngày: video đặt ở `datruyen/public/video/<tên>.mp4`
(bản nén ≤ 24 MB vì Cloudflare Pages giới hạn 25 MB mỗi file) và ghi vào tập bằng trường `"video": "/video/<tên>.mp4"`.
Trang phát thẳng video này. Khi kênh đăng bản YouTube **cùng tên tập** (vd `Ngôi mộ hướng Bắc - Phần 1 | …`), lần đồng bộ
mỗi giờ tự gắn mã YouTube vào đúng tập đó, trang chuyển sang phát YouTube; sau đó xóa file mp4 và dòng `"video"`.

## Ảnh bìa và logo (không bắt buộc)

- Ảnh bìa tự lấy từ video YouTube. Muốn ảnh riêng: đặt file `datruyen/public/anh/<số tập>.jpg` (hoặc `.png`, `.webp`), ảnh dọc 9:16.
- Logo kênh: đặt `datruyen/public/logo.png` (vuông). Không có thì dùng biểu tượng ngọn nến.

## Kỹ thuật

- `sync.mjs` đọc nguồn RSS của kênh (chỉ có ~15 video gần nhất, nên tập đã lấy được lưu lại trong tap.json).
- `build.mjs` dựng HTML tĩnh vào `datruyen/dist` (không cần cài thư viện): `node datruyen/build.mjs`
- `test.mjs` kiểm thử: `node --test datruyen/test.mjs`
- `lib.mjs`, `render.mjs`: logic và HTML dùng chung với mục "Chuyện đêm" của web Linh Cơ (`web/`).
- Đăng lên Cloudflare Pages, project **datruyen**, bằng workflow `.github/workflows/datruyen.yml` (tự chạy khi sửa `datruyen/`, mỗi giờ xem kênh, và mỗi đêm 00:07 giờ Việt Nam dựng lại). Workflow **không tạo project**: project và tên miền `datruyen.linhco.vn` tạo một lần bằng tay trong Cloudflare.



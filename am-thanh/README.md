# Thư viện âm thanh Dạ Truyện (dùng chung cho mọi truyện)

- `giong.json` – danh sách giọng: giọng mẫu người nhà (nhái giọng) + 25 giọng có sẵn của VieNeu + các kiểu xử lý giọng.
- `giong/*.enc` – file giọng mẫu **đã mã hóa** (repo công khai). Khóa: secret `GIONG_KEY` của repo. Không bao giờ đưa file `.wav` bản rõ lên repo.
- `hieu_ung.py` – 19 tiếng động tự tạo bằng code (không bản quyền). Chạy `python am-thanh/hieu_ung.py` để nghe thử: `nghe-thu/hieu-ung.mp3`, mốc giây ở `nghe-thu/hieu-ung-moc-giay.txt`.

## Thêm giọng mẫu mới
1. Có sự đồng ý của người được thu giọng; chỉ dùng cho nhân vật hư cấu.
2. Đoạn 5–10 giây, một người nói, ít tiếng ồn.
3. Mã hóa: `openssl enc -aes-256-cbc -pbkdf2 -salt -in mau.wav -out am-thanh/giong/mau-ten.enc -pass pass:<GIONG_KEY>`.
4. Thêm một mục vào `giong.json`.

## Đánh dấu kịch bản audio (bản đọc, tách khỏi bản đăng web)
```
[ke] Lời người kể.
[vai:me] Lời mẹ.                  → giọng gán cho "me" trong phân vai của truyện
[vai:co-gai|duoi-nuoc] Xuống đây…  → kèm xử lý giọng
[sfx:go-cua-3]                     → chèn tiếng động
[nen:gio-dem]                      → tiếng nền chạy nhỏ dưới giọng cho tới [nen:het]
(ngừng)                            → nghỉ ~1 giây
```
Mỗi truyện có bảng phân vai riêng (nhân vật → giọng trong `giong.json`), ghi trong `bo-truyen.md` của truyện.

## Tiếng động có sẵn
| Mã | Mô tả |
|---|---|
| go-cua-3 | ba tiếng gõ cửa gỗ, dội trong phòng |
| go-cua-xa | gõ cửa xa, nhỏ, đục |
| go-mo | tiếng mõ gỗ |
| nuoc-nho-giot | nước nhỏ giọt (nền) |
| nuoc-lop-bop | lội nước lõm bõm |
| gio-dem | gió đêm nhẹ (nền) |
| gio-manh | gió mạnh, giật |
| mua-nho / mua-to | mưa (nền) |
| sam-xa / sam-gan | sấm xa ì ầm / sấm gần có tiếng nổ |
| de-keu | dế kêu đêm đồng quê (nền) |
| ech-nhai | ếch nhái (nền) |
| cu-meo | cú kêu xa |
| tim-dap | tim đập |
| buoc-chan-dat | bước chân trên đất |
| cuoc-dat | cuốc / xẻng bổ đất |
| chuong-chua | chuông chùa ngân |
| cua-ken-ket | cửa gỗ cót két |
| vut | tiếng "vút" lướt qua (chuyển cảnh) |
| vut-ma | "vút" chậm có tiếng vọng – bóng ma lướt qua |

## Tiếng động thật (nguồn ngoài, đã mã hóa)
Danh sách và nguồn ở `hieu-ung-ngoai.json`, file ở `hieu-ung-ngoai/*.enc` (cùng khóa `GIONG_KEY`):
tim-dap-that, buoc-chan-that, go-cua-that, de-keu-that, meo-keu-that, cho-sua-that, no-lon, xi-hoi (hài – không dùng cho truyện ma);
hét: het-nu-tre-1/2, het-nu-giat-minh-1/2, het-nu-tre-vong, het-nu-vong, het-nu-dai, het-nam-30, het-nam-25-dau-don, het-nam-dai, het-con-trai, het-ma-mi;
nền/nhạc: ma-mi, dao-dau-kinh-di;
quạ: qua-keu, qua-keu-ron-ron, qua-keu-vong;
em bé: be-khoc-1/2/3, be-khoc-thuong-tam, be-khoc-gat, be-khoc-ron-ron, be-ma-khoc-1/2, be-cuoi-1/2, be-cuoi-bap-be.
Lưu ý: tiêu đề "no copyright" không phải giấy phép. Video đầu tiên dùng các tiếng này nên đăng riêng tư trước để kiểm tra YouTube có báo bản quyền không.

Chưa có: tiếng người lớn cười.

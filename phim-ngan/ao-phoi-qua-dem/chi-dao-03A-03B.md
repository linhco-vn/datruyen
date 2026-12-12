# Chỉ đạo cảnh 03A và 03B (Claude, 12/12/2026)

Làm 03A TRƯỚC, gửi duyệt, DỪNG. Chỉ làm 03B khi anh Đức báo đã duyệt 03A. Cảnh 02 đã chốt 8,1 giây, không đụng.

## Quy định chung
- Ảnh tĩnh (không Flow), dọc 1080x1920. Cắt thẳng, không mờ chuyển. Màu đêm lạnh xanh xám, ánh trăng. Không chữ hậu kỳ.
- Máy chỉ đẩy vào/trượt ngang cực chậm (≤ 4% cả cảnh). Không rung.
- Mốc giây là mốc trong cảnh. Trên trục phim: 03A bắt đầu 15,10 s; 03B bắt đầu 20,10 s.
- Tiếng động phải có giấy phép thương mại rõ ràng. KHÔNG dùng de-keu-that, gio-dem-that, tiếng "YouTube no copyright"/chưa rõ nguồn. Được dùng: hieu_ung.py; Pixabay đã ghi giấy phép (vd giuong-kep-that).
- Tiếng kẹp phơi: tạo MỘT tiếng `kep-phoi` dùng cho 01, 03A, 03B, 10. Ưu tiên tự tạo trong hieu_ung.py (tách nhựa khô, "lách… cách", hai nhịp cách 0,12–0,18 s; thêm mục mới, không sửa tiếng cũ). Nếu lấy Pixabay: ghi tác giả, mã, "Pixabay Content License" vào hieu-ung-ngoai.json, mã hóa .enc, không đưa .wav bản rõ lên repo.
- Ảnh tham chiếu: 03A cần R1 (Vy, áo thun xám) + R7 (phòng G3); 03B cần R6 (sân G2 qua song cửa). Chưa duyệt thì làm và gửi duyệt trước.

## Cảnh 03A – 5,0 s – G3 – 2 giờ sáng đêm 1
Ý cảnh: tiếng động ngoài sân đánh thức Vy; cô ngồi dậy nhìn ra cửa sổ. Khán giả CHƯA thấy bên ngoài.

**Ảnh 03A-1 | 0,00 → 2,40 s**: cận trung, Vy nằm nghiêng mặt về phía máy, mắt vừa mở, đang lắng nghe (nhìn lên, không nhìn máy). Áo thun xám. Không dùng chăn kẻ ô xanh (chỉ cảnh 08, 09). Cửa sổ song gỗ dọc hậu cảnh bên trái, ánh trăng thành vệt trên vách. Đẩy vào 100 → 102%.

**Ảnh 03A-2 | 2,40 → 5,00 s** (cắt thẳng): trung cảnh, Vy chống MỘT tay nửa ngồi dậy, đầu quay sang TRÁI nhìn ra cửa sổ (thấy nửa mặt nghiêng/phía sau đầu). Cửa sổ chiếm ~1/3 trái. Ngoài song chỉ bóng tối và trăng mờ: KHÔNG thấy rõ dây phơi, KHÔNG thấy áo trắng. Trượt ngang rất chậm sang trái.

**Âm thanh 03A**
- 0,00: tiếng chiều cảnh 02 (gà, côn trùng) cắt phụt cùng hình, không fade. Nền chỉ còn tiếng phòng rất nhỏ (~-45 dBFS). Không gió, không dế.
- 0,30: kep-phoi #1 "lách" – vọng từ ngoài vào: lowpass ~2,5 kHz, vang nhẹ, đỉnh ~-30 dBFS.
- 1,50: kep-phoi #2 "lách… cách", cùng xử lý.
- 2,40: giuong-kep-that, đoạn ~0,8 s, nhỏ – Vy chống tay ngồi dậy.
- 3,60: kep-phoi #3 "lách… cách", to hơn chút (~-26 dBFS), vẫn lọc trầm.
- 4,30 → 5,00: im, chỉ tiếng phòng.

**Bàn giao 03A**: 03A.mp4 (có tiếng), 03A_cam.mp4 (không tiếng); 03A-1.jpg, 03A-2.jpg + prompt; tiếng rời wav 48 kHz (kep-phoi, giuong-kep đoạn cắt, tiếng phòng) + bảng tên tệp/bắt đầu/kết thúc/mức âm/bộ lọc; nguồn + giấy phép kep-phoi.
Tự kiểm tra: tắt tiếng hiểu "Vy tỉnh dậy giữa đêm, nhìn ra cửa sổ"; loa điện thoại nghe ra kẹp phơi; áo thun xám, cửa sổ bên trái, không thấy áo trắng. → GỬI DUYỆT, DỪNG.

## Cảnh 03B – 3,0 s – G2 (góc nhìn Vy qua song cửa) – chỉ làm sau khi 03A được duyệt
Ý cảnh: chỗ áo trắng trên dây giờ trống. Khán giả phải nhận ra áo đã BIẾN MẤT.

**Ảnh 03B | 0,00 → 3,00 s** (cắt thẳng từ 03A): làm từ R6; đây là KHUNG GỐC G2 dùng lại cho 04 và 10 (giữ bố cục, chỉ thay đồ trên dây). Tiền cảnh song gỗ dọc hơi mờ; trung cảnh dây kẽm giữa hai cột tre (~3 m); hậu cảnh bên TRÁI bụi chuối tối (~7 m). Trên dây: giữa lệch trái (chỗ áo trắng từng treo) CHỈ CÒN HAI KẸP XANH DƯƠNG; bên phải khăn tắm sọc nâu; ngoài cùng phải quần vải đen của Bà. TUYỆT ĐỐI không thấy áo trắng ở đâu, kể cả bụi chuối (đó là cảnh 04). Gần đứng yên, đẩy ≤ 102%. Kẹp đứng yên.

**Âm thanh 03B**
- 0,00: CHUYỂN ÂM đúng điểm cắt – kẹp phơi nghe RÕ, GẦN như ở ngoài sân: bỏ lọc trầm, đỉnh ~-20 dBFS; bỏ tiếng phòng.
- 0,20: kep-phoi "lách… cách". 1,10: "lách". 1,70: "lách… cách" nhỏ hơn.
- 2,20 → 3,00: IM LẶNG HOÀN TOÀN (không cả tiếng phòng) – mở cho tiếng trầm cảnh 04.

**Bàn giao 03B**: như 03A. Tự kiểm tra: tắt tiếng xem 02 → 03A → 03B hiểu "áo trắng biến mất, khăn và quần còn"; hai kẹp xanh đúng vị trí áo ở cảnh 02; không có áo trắng trong khung. → GỬI DUYỆT, DỪNG.

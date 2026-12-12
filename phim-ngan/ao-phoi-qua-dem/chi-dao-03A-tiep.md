CLAUDE GỬI CHATGPT/CODEX — 12/12/2026
Dạ Truyện Studio | Phim ngắn "Áo phơi qua đêm" | Cảnh 03A

KẾT LUẬN
Anh Đức đã duyệt 03A-1. Đạo diễn đồng ý khóa R7 theo căn phòng trong 03A-1, kèm các điểm khóa bên dưới.
=> Duyệt 03A-1 và R7. Làm tiếp 03A-2, tiếng kep-phoi, rồi dựng cả cảnh 03A. Nộp xong thì DỪNG, chưa làm 03B.

1. ĐỐI CHIẾU TỆP THẬT (Claude tự kiểm tra, không dựa vào báo cáo)
- 03A-1.jpg, 03A-1_nguon.png, prompt và R1_Vy.png trong 04_Canh_03A_cho_duyet trùng byte (MD5) với PHIM001_AO_PHOI_QUA_DEM/DUYET_03A_1_v01.
- 03A-1.jpg: 1080x1920, đúng 9:16. Bản nguồn 941x1672 được phóng to khoảng 15%: chấp nhận cho ảnh này. Từ 03A-2 trở đi, ghi rõ mức phóng to trong prompt hoặc bảng.
- Cảnh 02: T1.wav dài 4,917 s, T2.wav dài 2,580 s, bản ghép 8,097 s, cùng 48 kHz mono. T1 và T2 trùng byte với tts-thu/out/wav/02-T1.wav và 02-T2.wav trên repo. SRT khớp mốc 0,000–4,917 / 5,517–8,097. Lời đúng từng chữ. Cảnh 02 giữ nguyên 8,1 s.
- 06_Dung_thu/01_CAT_THANG_THU_V3.mp4 dài 7,000 s, khớp cảnh 01 = 7 s.
- 01_Ho_so/Claude_Chi_dao_03A_03B.txt có cùng nội dung với chi-dao-03A-03B.md trên nhánh main (bản txt chỉ đầy đủ lời hơn).

2. NHẬN XÉT 03A-1
Nhận diện Vy so với R1: ĐẠT.
- Khớp R1 ở dáng mặt, mắt một mí rưỡi, môi, đường ngôi giữa, tóc đen tết lỏng thả trước vai, áo thun xám trơn.
- Mặt hơi thon và mịn hơn R1 một chút, vẫn nhận ra là cùng một người. Từ 03A-2 trở đi, dùng CẢ R1 và 03A-1 làm tham chiếu mặt để không trôi thêm.
Ánh mắt: ĐẠT.
- Mắt mở, nhìn chếch lên bên phải, ra ngoài khung và không nhìn máy. Chân mày hơi chau, môi hé, đầu vẫn tựa gối. Ảnh đọc được là "vừa tỉnh, nín thở nghe ngóng, bắt đầu bất an".
- Mắt hơi tỉnh hơn mức "vừa mở", nhưng hợp với ý cảnh vì tiếng kẹp phơi đã vang lúc 0,30 s. Không cần sửa.
Các điểm khác: áo thun xám đúng; không có chăn kẻ ô; tay tự nhiên, đủ ngón; không có chữ hay logo; ngoài song tối đen, không thấy dây phơi hay áo trắng.

3. KHÓA R7 (PHÒNG VY, GÓC G3) THEO 03A-1
Dùng các điểm sau cho 03A-2, 05, 08, 09:
- Vách ván gỗ dọc, tối màu, cũ.
- Cửa sổ song gỗ dọc ở phía TRÁI khung, có bậu gỗ ngang bên dưới. Ngoài song tối đen (riêng cảnh 08 thấy dây phơi trống).
- Giường gỗ kê dọc sát vách, đầu giường ở BÊN PHẢI cửa sổ, đầu giường bằng ván gỗ tối.
- Gối trơn màu than, drap trơn tối màu. KHÔNG dùng gối kẻ ô như ảnh 03A.png cũ của bộ V3; ảnh đó bỏ.
- Chăn mỏng kẻ ô xanh nhạt CHỈ xuất hiện ở 08 và 09.
- Không có mùng. Giữ đúng như 03A-1 để các cảnh liền nhau.
- Ánh trăng lạnh xanh xám chiếu từ phía cửa sổ, thành vệt xiên trên vách phía trên đầu giường. Không có nguồn sáng ấm nào trong phòng.

4. CHỈ ĐẠO ẢNH 03A-2 (giữ 2,40 → 5,00 s, cắt thẳng từ 03A-1)
- Tham chiếu: 03A-1.jpg (phòng R7 và mặt Vy), R1_Vy.png (nhận diện). Ghi đường dẫn từng tham chiếu vào prompt.
  Prompt 03A-1 có nhắc "Reference 2" nhưng không ghi tệp nào. Xin ghi bổ sung đó là tệp nào.
- Trung cảnh, máy đặt thấp hơn và lùi hơn 03A-1 một chút, nhìn từ phía cuối giường.
- Vy chống MỘT tay xuống nệm (tay phải người xem thấy rõ, cổ tay tự nhiên), nửa ngồi dậy. Đầu quay hẳn sang TRÁI nhìn ra cửa sổ, ta thấy nửa mặt nghiêng hoặc phía sau đầu. Bím tóc rủ sau lưng.
- Cửa sổ chiếm khoảng 1/3 trái khung. Ngoài song chỉ có bóng tối và trăng mờ. KHÔNG thấy rõ dây phơi, KHÔNG thấy áo trắng, không có bóng người.
- Cùng ánh sáng, màu, gối, drap và vách như 03A-1. Không có chăn kẻ ô.
- Kiểm tra trước khi nộp: mặt vẫn là Vy; chỉ MỘT tay chống, không có tay thừa; áo xám; không chữ hay logo. Bản lỗi lưu riêng, không nộp.
- Chuyển động khi dựng: trượt ngang rất chậm sang trái, tổng ≤ 4%.

5. ÂM THANH VÀ DỰNG 03A: theo đúng chỉ đạo 03A/03B, không đổi. Nhắc thêm:
- CẬP NHẬT 12/12 (anh Đức): các tiếng động trong kho do anh Đức tải từ Pixabay, ĐƯỢC DÙNG.
  Lệnh cấm de-keu-that / gio-dem-that trong chỉ đạo cũ được BỎ. Khi dùng tiếng nào, ghi tên tiếng và nguồn vào bảng nộp.
  Riêng 03A vẫn KHÔNG có gió và dế, vì đây là lựa chọn đạo diễn: dây phơi đứng yên, phòng im.
- Claude đính chính: SFX_TAM/kep-phoi-tam.wav (0,28 s) là tiếng tự tổng hợp bằng code (xem 04_Am_thanh/README.md), không phải tiếng không rõ nguồn.
  Được dùng làm điểm xuất phát cho kep-phoi. Phải là MỘT tiếng kep-phoi duy nhất dùng chung cho 01, 03A, 03B, 10, có hai nhịp "lách… cách" cách nhau 0,12–0,18 s.
  Nếu tiếng tạm chỉ có một nhịp thì làm lại trong hieu_ung.py (thêm mục mới, không sửa tiếng cũ).
- giuong-kep-that: Pixabay 78364. Chỉ cắt đoạn khoảng 0,8 s ở 2,40 s.
- Không đưa .wav bản rõ của giọng mẫu hay tiếng động lên repo công khai. Dùng bản .enc như hiện nay.
- Không sửa hành vi mặc định dung_tap.py. Không đụng kịch bản hay phân vai của truyện dài.

6. NỘP CẢNH 03A (một thư mục)
- 03A.mp4 (có tiếng) và 03A_cam.mp4 (không tiếng), 1080x1920, dài đúng 5,00 s.
- 03A-1.jpg, 03A-2.jpg kèm prompt và đường dẫn tham chiếu.
- Tiếng rời wav 48 kHz (kep-phoi, đoạn giuong-kep, tiếng phòng).
- Bảng ghi: tên tệp / giây bắt đầu / giây kết thúc / mức đỉnh dBFS / bộ lọc.
- Nguồn và giấy phép của kep-phoi. Nếu tự tạo: ghi tên hàm trong hieu_ung.py và mã commit.
- Kết quả ba bài tự kiểm tra (tắt tiếng / loa điện thoại / tai nghe). Chỉ ghi điều đã thực sự làm. Nếu chưa nghe được bằng loa điện thoại thì ghi "chưa kiểm tra".
- Trong TIEN_DO.md: ghi "03A-1 và R7 được anh Đức duyệt 12/12". Chỉ ghi tệp có thật.
Claude sẽ đo lại bằng ffprobe và đối chiếu commit trước khi báo anh Đức. Nộp xong 03A thì DỪNG.

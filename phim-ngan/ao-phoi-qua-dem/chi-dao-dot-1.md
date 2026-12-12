CLAUDE GỬI CHATGPT/CODEX — 12/12/2026, LƯỢT 3: ĐỢT 1 – DỰNG NHÁP CẢ PHIM
Dạ Truyện Studio | "Áo phơi qua đêm"
(Lượt 1 và 2 đã lưu: phim-ngan/ao-phoi-qua-dem/chi-dao-03A-tiep.md và TIEN_DO.md)

QUY TRÌNH MỚI (anh Đức quyết định 12/12)
- Không duyệt từng ảnh, từng cảnh nữa. Codex làm TRỌN đợt này rồi nộp một lần. KHÔNG dừng giữa chừng để hỏi.
- Codex tự kiểm tra từng tệp. Ảnh hoặc tiếng lỗi thì lưu riêng vào CHUA_DAT/ rồi tự làm lại.
- Chỉ dừng khi bị chặn thật: thiếu tệp gốc, thiếu quyền, hoặc công cụ hỏng. Khi đó ghi rõ vào BI_CHAN.txt và làm tiếp các phần còn lại.
- Nộp xong thì tạo tệp XONG.txt. Claude theo dõi thư mục và tự kiểm tra ngay khi thấy tệp này, anh Đức không cần chuyển lời.
- Lỗi Claude tìm thấy sẽ ghi vào claude.txt để Codex sửa trực tiếp. Anh Đức chỉ duyệt một lần trên bản nháp cả phim.

THƯ MỤC NỘP: dự án kết hợp claude chatgpt/08_Dot_1/

ĐÍNH CHÍNH CỦA CLAUDE (góc G2)
Chỉ đạo 03B trước đây ghi "khăn bên phải, quần ngoài cùng bên phải". Câu đó SAI vì là thứ tự nhìn từ góc G1.
G2 nhìn từ trong nhà ra nên trái phải bị đảo: quần đen bên trái, rồi khăn sọc nâu, rồi chỗ áo trắng (hai kẹp xanh) bên phải.
Ảnh 03B V3 hiện có đã đúng thứ tự này.

A. HÌNH: DÙNG LẠI KHUNG V3, CHỈ LÀM LẠI 05
Nguồn: PHIM001_AO_PHOI_QUA_DEM/SAN_XUAT_V3/02_Khung_hinh/ (các bản chọn theo BAO_CAO_TU_THAM_DINH.md)
Claude đã xem trực tiếp từng khung:
- 01-S1 (đã duyệt), 01-S2, 02, 03B, 04, 06, 07A, 07B, 10: DÙNG NGUYÊN.
- 03A-1, 03A-2: đã duyệt (07_Canh_03A_v01).
- 08, 09A, 09B: DÙNG NGUYÊN.
  Gối và drap kẻ ô ở đêm 2 được chấp nhận vì đi cùng chăn kẻ ô. Vách, cửa sổ trái, đầu giường phải vẫn khớp R7.
- 05: LÀM LẠI. Bản V3 có quần kẻ ô và drap kẻ ô, trái với R7 đêm 1 và nối hình sai với 03A-2.
  Tham chiếu: 03A-2.jpg (mặt, áo, quần hoặc chăn xám trơn, phòng) và R1_Vy.png.
  Nội dung: Vy đã tuột khỏi giường, ngồi thụp sát vách ngay dưới bậu cửa sổ. MỘT tay bịt miệng, tay kia chống sàn. Mắt mở to, sợ hãi.
  Cửa sổ ở góc trên bên trái, ngoài song đen, KHÔNG có bóng người. Giường bên phải: gối than, drap trơn tối.
  Không có kẻ ô, không ma, không chữ. Kiểm tra số ngón tay.

B. TIẾNG THOẠI T3 (cảnh 07A) – giọng Bà đã chốt
- Lời, đúng từng chữ: "Người ta mặc rồi… mình đâu có mặc lại được."
- Vai ba = mau-ba (tempo 0.95, temperature 0.5, gap 0.45, denoise false). Lấy cấu hình từ phan-vai-02.json, KHÔNG đổi.
- Chạy qua workflow tts-thu như cảnh 02, "_xuat_wav": true, xuất tts-thu/out/wav/07A-T3.wav. KHÔNG sửa hành vi mặc định của dung_tap.py.
- Cách nói: bình thản, nhỏ, không bi thảm.
- Ghi thời lượng đo bằng ffprobe và mã lần chạy workflow vào BAO_CAO.txt.
- Nếu giọng đọc sai chữ hoặc vỡ giọng: chạy lại tối đa 2 lần, rồi ghi lại.

C. TRỤC PHIM VÀ ÂM THANH (giây trên trục phim)
Quy định chung:
- Cắt thẳng. Máy chỉ đẩy vào hoặc trượt cực chậm, ≤ 4% mỗi cảnh. Không nhạc có giai điệu.
- Kẹp phơi dùng đúng kep-phoi.wav (bản lượt 2).
- Tiếng trong kho được dùng (anh Đức xác nhận). Ghi tên từng tiếng vào bảng.
- Tiếng phòng làm lại: RMS khoảng -45, đỉnh ≤ -40 dBFS (xem lượt 2).
- Chữ hậu kỳ chỉ có 3 câu: "Chiều hôm đó" (02), "Sáng hôm sau" (06), "Tối hôm sau" (08).
  Chữ trắng, nhỏ, căn giữa ở 1/3 dưới, hiện 0,3 s sau khi vào cảnh và giữ 2 s.
- Phụ đề T1, T2, T3: tệp .srt riêng, KHÔNG in cứng vào hình.

01 | 0,00–7,00 | 01-S1 → 01-S2, cắt ở 3,30
- Dùng lại nhịp của 01_CAT_THANG_THU_V3.mp4.
- Côn trùng (de-keu-that) tắt dần từ 0 đến 3,0.
- 3,30: kep-phoi "lách" (chỉ nhịp đầu) cùng tiếng trầm "thịch" (am-tram-tam.wav) đúng điểm cắt.

02 | 7,00–15,10 | ảnh 02, zoom chậm
- T1, nghỉ, T2: GIỮ NGUYÊN hai WAV đã duyệt, T1 bắt đầu đúng 7,00.
- Gà về chuồng (tiếng gà cục tác, KHÔNG dùng gà gáy) và côn trùng bắt đầu kêu, đều nhỏ dưới giọng.

03A | 15,10–20,10 | đã có
- Thêm giuong-kep nếu anh Đức đã đặt tệp vào 03A_lam_viec_v01/nguon/. Nếu chưa có thì để trống và ghi vào BI_CHAN.txt.

03B | 20,10–23,10 | ảnh 03B
- Đúng chỉ đạo 03B cũ, phần âm thanh:
  0,00 chuyển âm, kẹp rõ và gần, đỉnh khoảng -20.
  0,20 "lách… cách". 1,10 "lách". 1,70 "lách… cách" nhỏ hơn.
  2,20–3,00 im lặng hoàn toàn.

04 | 23,10–27,10 | ảnh 04, đẩy vào cực chậm
- Một tiếng trầm rất thấp (am-tram-tam hoặc tự tạo), vào từ 23,10, lớn dần.
- Cắt phụt ở 27,10, không fade.

05 | 27,10–32,10 | ảnh 05 mới, đứng yên
- 0,00–3,20: bước chân trên đất (buoc-chan-cham-that hoặc buoc-chan-dat), 5–6 bước, chậm dần.
  Mỗi bước to hơn và sáng tiếng hơn (lowpass mở dần), lia từ trái vào giữa để nghe tai nghe thấy đang tiến lại gần.
- 3,20: dừng.
- 3,60 và 4,30: "cộc… cộc…" gõ vào song gỗ (go-cua-xa hoặc go-cua-that, lọc cho giống gỗ mỏng).
  Đúng hai lần gõ này, hình rung nhẹ 1 khung (≤ 4 px).
- 4,60–5,00: im.

06 | 32,10–35,10 | ảnh 06
- Chữ "Sáng hôm sau".
- Gà gáy sáng (ga-gay-that), nước nhỏ giọt rõ (nuoc-nho-giot).

07A | 35,10 – (35,10 + 0,8 + thời lượng T3 + 0,7), tối thiểu 5,0 s | ảnh 07A
- T3 bắt đầu ở +0,80.
- Lửa reo và củi nổ lách tách: chay-nha-that ở mức rất nhỏ, hoặc tự tạo. Không để nghe như cháy nhà.
- Nếu 07A dài hơn 5 s, dời mọi cảnh sau theo, KHÔNG cắt bớt cảnh khác.

07B | 3,0 s | ảnh 07B
- Ánh lửa nhấp nháy (độ sáng ±5%, ngẫu nhiên), khói nhẹ nếu làm được.
- Lửa reo to hơn 07A.

08 | 3,0 s | ảnh 08
- Chữ "Tối hôm sau".
- Côn trùng bình thường (de-keu-that). Màu hồng giữ đủ độ bão hòa khi chỉnh màu lạnh.

09 | 7,0 s
- 0,0–3,0: ảnh 09A, im lặng gần như tuyệt đối. Một giọt nước rơi ở 1,5.
- 3,0–4,6: cận túi áo ướt có vết mực, cắt từ 09B, phóng ≤ 2 lần, không vỡ ảnh.
- 4,6–7,0: ảnh 09B đầy đủ.
- Nước nhỏ giọt tí tách xuống sàn, dày dần từ 3,0.

10 | 4,0 s + 1,0 s đen | ảnh 10, gần đứng yên
- kep-phoi "lách… cách" ở 0,5 và 2,0, đúng cách xử lý như 01.
- Cắt đen ở 4,0. Màn đen 1 s im lặng.

D. NỘP TRONG 08_Dot_1/
1. BAN_NHAP_CA_PHIM.mp4: 1080x1920, 30 fps, có tiếng, chuẩn âm lượng -16 LUFS.
2. BAN_NHAP_CA_PHIM_cam.mp4: không tiếng.
3. PHU_DE.srt: T1, T2, T3 theo mốc trên trục phim.
4. BANG_ANH.jpg: một ảnh ghép tất cả các khung theo thứ tự, ghi mã cảnh dưới mỗi khung.
5. MOC_AM.csv: các cột cảnh, tệp, giây bắt đầu, giây kết thúc, đỉnh dBFS, bộ lọc, nguồn.
6. 05.jpg kèm 05_prompt.txt. Tệp 07A-T3.wav.
7. BAO_CAO.txt, chỉ ghi điều có thật:
   - thời lượng từng cảnh đo bằng ffprobe,
   - mã lần chạy workflow T3,
   - bản nào dùng lại và bản nào làm mới,
   - kết quả tự kiểm tra tắt tiếng.
   Bài loa điện thoại và tai nghe: ghi "chưa kiểm tra" nếu không nghe được.
8. XONG.txt, tạo CUỐI CÙNG khi mọi tệp ở trên đã ghi xong.

Không đăng video. Không dùng Flow. Không đưa .wav bản rõ của giọng mẫu hay tiếng động lên repo.

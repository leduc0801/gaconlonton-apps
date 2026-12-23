window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k07", so: 7, ten: "SQL cơ bản",
  gioi_thieu: "Học xong khoá này bạn tự viết được câu SQL lấy, lọc, tổng hợp, nối bảng và phân nhóm dữ liệu khách hàng.",
  bai: [
    { id: "b31", so: 31, ten: "SQL #1: SELECT, WHERE",
      muc_tieu: "Lấy đúng cột, đúng dòng theo điều kiện và biết giới hạn kết quả khi khám phá dữ liệu.",
      the: [
        ["SELECT – FROM – WHERE", "SQL (Structured Query Language) là ngôn ngữ để hỏi cơ sở dữ liệu. SELECT chọn cột, FROM chọn bảng, WHERE chọn dòng. Không có WHERE là lấy cả bảng, có khi hàng trăm triệu dòng."],
        ["Chỉ lấy cột cần dùng", "Tránh SELECT * trên bảng lớn: chạy nhẹ hơn và đúng nguyên tắc tối thiểu dữ liệu. Đặt tên dễ đọc bằng AS, ví dụ so_du / 1e9 AS so_du_ty."],
        ["=, <>, IN, BETWEEN, LIKE", "IN kiểm tra thuộc danh sách; BETWEEN a AND b tính cả hai đầu; LIKE khớp mẫu chuỗi, trong đó % là chuỗi bất kỳ, _ là đúng một ký tự."],
        ["Trộn AND với OR: luôn có ngoặc", "AND được xét trước OR. Viết ngày = '2026-09-30' AND sản phẩm = CASA OR sản phẩm = tiết kiệm sẽ kéo cả tiết kiệm của mọi ngày. Dùng ngoặc hoặc IN."],
        ["Bảng snapshot: luôn lọc ngày dữ liệu", "Bảng số dư lưu mỗi ngày một bản (snapshot). Quên lọc ngay_dl thì mỗi khách hàng xuất hiện hàng trăm lần và mọi phép cộng sau đó đều sai."],
        ["LIMIT để xem thử", "LIMIT 100 chỉ trả 100 dòng đầu, giúp xem dữ liệu trông thế nào trước khi chạy toàn bộ. Tùy hệ thống: LIMIT, TOP 100 hoặc FETCH FIRST 100 ROWS ONLY."],
        ["Ghi nhớ", "Chọn bảng và ngày dữ liệu trước, chạy thử với LIMIT, chỉ lấy cột cần. Trộn AND/OR luôn dùng ngoặc. Nhớ đơn vị: số dư lưu bằng đồng nên 1 tỷ là 1e9."]
      ],
      vi_du: "Chi nhánh X cần danh sách khách hàng có sổ tiết kiệm đáo hạn tháng 01/2027, số dư từ 500 triệu, để chủ động mời gia hạn. Câu SQL chỉ lấy 4 cột, lọc ngày dữ liệu mới nhất, đúng sản phẩm, khoảng ngày đáo hạn và ngưỡng số dư.",
      sql: "SELECT ma_kh, so_tk, so_du, ngay_dao_han\nFROM tai_khoan\nWHERE ngay_dl = '2026-12-13'\n  AND loai_sp = 'TIET_KIEM'\n  AND ngay_dao_han BETWEEN '2027-01-01' AND '2027-01-31'\n  AND so_du >= 500000000;",
      cau: [
        { q: "Cần tài khoản CASA hoặc tiết kiệm tại ngày 30/09. Điều kiện nào đúng?",
          a: ["Ngày AND (CASA OR Tiết kiệm)", "Ngày AND CASA OR Tiết kiệm", "Ngày OR CASA OR Tiết kiệm", "Ngày OR (CASA AND Tiết kiệm)"],
          giai: "AND được xét trước OR. Không có ngoặc, vế Tiết kiệm đứng riêng và kéo theo tiết kiệm của mọi ngày dữ liệu." },
        { q: "Cột so_du lưu bằng đồng. Điều kiện nào lấy tài khoản trên 1 tỷ?",
          a: ["so_du > 1000000000", "so_du > 1", "so_du > 1000", "so_du > '1 tỷ'"],
          giai: "Điều kiện phải cùng đơn vị với dữ liệu: 1 tỷ đồng = 1.000.000.000 (1e9). Số không đặt trong nháy đơn." },
        { q: "Chạy SUM(so_du) trên bảng số dư hằng ngày mà không lọc ngay_dl. Kết quả thế nào?",
          a: ["Bị thổi phồng vì cộng số dư nhiều ngày", "Đúng, vì SUM tự lấy ngày mới nhất", "Bị thiếu vì chỉ lấy ngày đầu tiên", "Báo lỗi cú pháp"],
          giai: "Bảng snapshot lưu mỗi ngày một bản. Không lọc ngày thì mỗi tài khoản bị cộng nhiều lần, ra số gấp hàng trăm lần thực tế." },
        { q: "ngay_mo BETWEEN '2026-01-01' AND '2026-06-30' có lấy tài khoản mở ngày 30/06/2026 không?",
          a: ["Có, BETWEEN tính cả hai đầu", "Không, BETWEEN bỏ ngày cuối", "Không, BETWEEN bỏ cả hai đầu", "Chỉ lấy khi thêm LIMIT"],
          giai: "BETWEEN a AND b nghĩa là >= a và <= b, nên cột kiểu ngày có giá trị 30/06 vẫn được lấy." }
      ]
    },
    { id: "b32", so: 32, ten: "SQL #2: GROUP BY & hàm tổng hợp",
      muc_tieu: "Tổng hợp dữ liệu theo nhóm, đếm đúng số khách hàng và phân biệt WHERE với HAVING.",
      the: [
        ["GROUP BY: mỗi nhóm một dòng", "GROUP BY gom các dòng cùng giá trị (chi nhánh, sản phẩm) thành nhóm rồi tính một con số cho mỗi nhóm. Từ hàng triệu dòng tài khoản còn vài chục dòng."],
        ["Cột không tổng hợp phải vào GROUP BY", "SELECT chi_nhanh, loai_sp, SUM(so_du) thì phải GROUP BY chi_nhanh, loai_sp. Thiếu là báo lỗi, hoặc tệ hơn, có hệ thống trả kết quả tùy ý."],
        ["SUM, COUNT, AVG, MIN, MAX", "COUNT(*) đếm mọi dòng; COUNT(cột) bỏ dòng NULL; COUNT(DISTINCT cột) đếm số giá trị khác nhau. AVG chia cho số dòng có giá trị."],
        ["COUNT(DISTINCT ma_kh) mới là số khách hàng", "Một khách hàng có nhiều tài khoản. COUNT(*) trên bảng tài khoản đếm tài khoản, nên phóng đại số khách hàng."],
        ["Bình quân/khách hàng = SUM / COUNT(DISTINCT)", "AVG(so_du) là bình quân mỗi tài khoản. Muốn bình quân mỗi khách hàng phải lấy tổng số dư chia số khách hàng duy nhất."],
        ["WHERE lọc dòng, HAVING lọc nhóm", "Thứ tự xử lý: FROM, WHERE, GROUP BY, tổng hợp, HAVING, SELECT, ORDER BY. Điều kiện trên từng dòng để ở WHERE (nhanh hơn); điều kiện trên con số đã tổng hợp để ở HAVING."],
        ["Ghi nhớ", "Đếm khách hàng dùng COUNT(DISTINCT). Bình quân mỗi khách hàng không dùng AVG. Sau GROUP BY, đối chiếu tổng các nhóm với tổng cả bảng để chắc không mất hay nhân dòng."]
      ],
      vi_du: "5 tài khoản của 3 khách hàng: A có 800 và 400 triệu, B có 300, C có 50 và 50. Tổng 1.600 triệu. AVG = 1.600 / 5 = 320 triệu mỗi tài khoản; bình quân mỗi khách hàng = 1.600 / 3 ≈ 533 triệu, cao hơn khoảng 67%.",
      sql: "SELECT ma_kh,\n       COUNT(*) AS so_tk,\n       SUM(so_du) AS tong_so_du\nFROM tai_khoan\nWHERE ngay_dl = '2026-11-30'\nGROUP BY ma_kh\nHAVING SUM(so_du) > 1000000000\nORDER BY tong_so_du DESC;",
      cau: [
        { q: "Bảng tài khoản có 5 dòng của 3 khách hàng. COUNT(*) và COUNT(DISTINCT ma_kh) lần lượt là?",
          a: ["5 và 3", "3 và 5", "5 và 5", "3 và 3"],
          giai: "COUNT(*) đếm dòng, tức tài khoản = 5; COUNT(DISTINCT ma_kh) đếm mã khách hàng khác nhau = 3." },
        { q: "Yêu cầu: chi nhánh có trên 5.000 khách hàng CASA. Điều kiện 'trên 5.000' đặt ở đâu?",
          a: ["HAVING COUNT(DISTINCT ma_kh) > 5000", "WHERE COUNT(DISTINCT ma_kh) > 5000", "WHERE loai_sp > 5000", "ORDER BY COUNT(*) > 5000"],
          giai: "Điều kiện áp lên con số đã đếm của cả nhóm nên đặt ở HAVING. WHERE không dùng được hàm tổng hợp; điều kiện sản phẩm CASA mới đặt ở WHERE." },
        { q: "Tổng số dư 1.200 triệu của 4 tài khoản thuộc 2 khách hàng. Bình quân mỗi khách hàng?",
          a: ["600 triệu", "300 triệu", "1.200 triệu", "400 triệu"],
          giai: "Bình quân mỗi khách hàng = 1.200 / 2 = 600 triệu. 300 triệu là AVG theo tài khoản (1.200 / 4)." },
        { q: "Cộng số khách hàng các chi nhánh (GROUP BY chi_nhanh) lớn hơn số khách hàng toàn hàng. Vì sao?",
          a: ["Khách hàng có tài khoản ở nhiều chi nhánh bị đếm lặp", "COUNT(DISTINCT) bị lỗi khi có GROUP BY", "Thiếu ORDER BY nên kết quả sai", "HAVING đã loại bớt khách hàng"],
          giai: "DISTINCT chỉ loại trùng trong từng nhóm. Khách hàng có tài khoản ở 2 chi nhánh được đếm ở cả 2; cần ghi chú khi trình bày." }
      ]
    },
    { id: "b33", so: 33, ten: "SQL #3: JOIN",
      muc_tieu: "Nối bảng qua mã khách hàng, chọn đúng INNER hay LEFT JOIN và phòng lỗi nhân dòng.",
      the: [
        ["JOIN ghép bảng qua khóa", "Số dư nằm ở bảng tài khoản, phân khúc nằm ở bảng khách hàng. JOIN ghép dòng hai bảng khi cột khóa (thường là mã khách hàng) khớp nhau; điều kiện nối đặt sau ON."],
        ["INNER JOIN: chỉ giữ phần giao", "Chỉ giữ dòng có khóa ở cả hai bảng. Dùng khi chủ ý lấy phần giao, ví dụ khách hàng vừa có tiết kiệm vừa có thẻ tín dụng."],
        ["LEFT JOIN: giữ đủ bảng trái", "Giữ mọi dòng bảng trái; dòng không khớp thì cột bảng phải là NULL. Đặt bảng chứa con số phải giữ đủ bên trái khi chỉ muốn gắn thêm thuộc tính."],
        ["Lọc bảng phải trong ON, không ở WHERE", "Với LEFT JOIN, đặt điều kiện của bảng phải (ví dụ k.ngay_dl) ở WHERE sẽ loại các dòng NULL, vô tình biến thành INNER JOIN."],
        ["Nhân dòng: trái × phải theo từng khóa", "Một mã khách hàng có 2 dòng ở mỗi bảng thì ra 2 × 2 = 4 dòng. SUM bị thổi phồng mà không báo lỗi. Kiểm tra khóa bảng phải là duy nhất trước khi nối."],
        ["Khóa lệch định dạng", "Mã khách hàng là số ở bảng này, là chuỗi có số 0 đầu ở bảng kia thì không khớp dù cùng một người. Chuẩn hóa kiểu dữ liệu trước khi nối."],
        ["Ghi nhớ", "Bảng chứa con số đặt bên trái, LEFT JOIN để gắn thuộc tính. Kiểm tra khóa duy nhất. Luôn so số dòng và tổng số dư trước và sau JOIN; lệch thì phải giải thích được."]
      ],
      vi_du: "Bảng khách hàng quên lọc ngày nên khách hàng A có 2 dòng phân khúc. Hai tài khoản 800 và 400 triệu của A thành 4 dòng, số dư thành 2.400 thay vì 1.200. Cộng B (300) và C (100): tổng 2.800 triệu so với thật 1.600, thổi phồng 75%.",
      sql: "SELECT COALESCE(k.phan_khuc, 'Chưa phân khúc') AS phan_khuc,\n       COUNT(DISTINCT t.ma_kh) AS so_kh,\n       SUM(t.so_du) AS tong_so_du\nFROM tai_khoan t\nLEFT JOIN khach_hang k\n       ON t.ma_kh = k.ma_kh\n      AND k.ngay_dl = '2026-11-30'\nWHERE t.ngay_dl = '2026-11-30'\n  AND t.loai_sp = 'CASA'\nGROUP BY COALESCE(k.phan_khuc, 'Chưa phân khúc');",
      cau: [
        { q: "Cần tổng số dư tiết kiệm theo phân khúc, không được mất khách hàng chưa có phân khúc. Chọn cách nào?",
          a: ["tai_khoan LEFT JOIN khach_hang", "tai_khoan INNER JOIN khach_hang", "khach_hang LEFT JOIN tai_khoan", "khach_hang INNER JOIN tai_khoan"],
          giai: "Bảng chứa con số phải giữ đủ là bảng tài khoản, đặt bên trái. LEFT JOIN giữ cả khách hàng không tìm thấy phân khúc (cột NULL)." },
        { q: "Khách hàng A có 3 tài khoản; bảng khách hàng chưa lọc ngày có 2 dòng của A. INNER JOIN ra mấy dòng của A?",
          a: ["6", "3", "5", "2"],
          giai: "Số dòng sau JOIN theo từng khóa = trái × phải = 3 × 2 = 6. Mỗi tài khoản bị lặp 2 lần nên số dư của A gấp đôi." },
        { q: "Viết LEFT JOIN khach_hang k nhưng thêm WHERE k.ngay_dl = '2026-11-30'. Điều gì xảy ra?",
          a: ["Dòng không khớp bị loại, thành như INNER JOIN", "Không đổi gì, vẫn như LEFT JOIN", "Số dòng tăng gấp đôi", "Báo lỗi vì WHERE không đi với JOIN"],
          giai: "Dòng không khớp có k.ngay_dl là NULL; so sánh với NULL không đúng nên WHERE loại bỏ. Điều kiện bảng phải nên đặt trong ON." },
        { q: "Sau JOIN, tổng số dư tăng từ 1.600 lên 2.800 triệu. Nguyên nhân hay gặp nhất?",
          a: ["Khóa bảng phải không duy nhất, gây nhân dòng", "Khách hàng vừa gửi thêm tiền", "Dùng LEFT JOIN thay INNER JOIN", "Thiếu ORDER BY"],
          giai: "JOIN không làm tiền tăng thật. Tổng tăng nghĩa là dòng bị lặp do một khóa có nhiều dòng ở bảng phải; LEFT JOIN tự nó không làm tăng tổng." }
      ]
    },
    { id: "b34", so: 34, ten: "SQL #4: CASE WHEN",
      muc_tieu: "Dùng CASE WHEN để phân nhóm khách hàng và đếm, cộng có điều kiện ngay trong một câu truy vấn.",
      the: [
        ["CASE WHEN = 'nếu – thì' của SQL", "Tạo cột mới có giá trị theo điều kiện, giống IF lồng nhau trong Excel nhưng dễ đọc hơn: CASE WHEN điều kiện THEN giá trị ... ELSE mặc định END."],
        ["Dừng ở điều kiện đúng đầu tiên", "Điều kiện xét từ trên xuống. Với ngưỡng 'lớn hơn hoặc bằng', xếp từ cao xuống thấp; đặt 100 triệu trước 1 tỷ thì nhóm 'từ 1 tỷ' luôn rỗng."],
        ["Không có ELSE thì ra NULL", "Dòng không khớp điều kiện nào nhận NULL. Giá trị sau THEN và ELSE phải cùng kiểu dữ liệu, cùng là chữ hoặc cùng là số."],
        ["Gộp theo khách hàng rồi mới phân band", "Band (khoảng) số dư đo theo khách hàng, nên SUM(so_du) theo mã khách hàng trước rồi mới so ngưỡng. Phân theo từng tài khoản sẽ xếp sai nhóm."],
        ["Đếm có điều kiện trong một lần quét", "SUM(CASE WHEN loai_sp = 'CASA' THEN so_du ELSE 0 END) cộng số dư CASA. COUNT(DISTINCT CASE WHEN ... THEN ma_kh END) đếm khách hàng, cố ý không viết ELSE để COUNT bỏ qua NULL."],
        ["NULL đặt một WHEN riêng ở đầu", "Khách hàng chưa có tuổi không thỏa điều kiện nào và lặng lẽ rơi vào ELSE, làm phình nhóm cuối. Viết WHEN tuoi IS NULL THEN 'Chưa có thông tin' đầu tiên."],
        ["Ghi nhớ", "CASE là nơi định nghĩa nghiệp vụ thành mã. Ngưỡng lấy từ định nghĩa chính thức, ranh giới viết rõ, dùng thống nhất giữa các báo cáo để số liệu khớp nhau."]
      ],
      vi_du: "Chi nhánh X có 4 khách hàng tiền gửi: A có 2 tài khoản CASA, C có 1, B và D chỉ có tiết kiệm. COUNT(DISTINCT CASE ...) = 2 nên tỷ lệ dùng CASA = 2 / 4 = 50%. Quên DISTINCT thì tử số thành 3, tỷ lệ sai thành 75%.",
      sql: "SELECT chi_nhanh,\n       COUNT(DISTINCT ma_kh) AS tong_kh,\n       COUNT(DISTINCT CASE WHEN loai_sp = 'CASA' THEN ma_kh END) AS kh_co_casa,\n       SUM(CASE WHEN loai_sp = 'CASA' THEN so_du ELSE 0 END) AS so_du_casa\nFROM tai_khoan\nWHERE ngay_dl = '2026-11-30'\nGROUP BY chi_nhanh;",
      cau: [
        { q: "CASE WHEN so_du >= 100000000 THEN 'Khá giả' WHEN so_du >= 1000000000 THEN 'Ưu tiên' ELSE 'Phổ thông' END. Khách hàng 2 tỷ vào nhóm nào?",
          a: ["Khá giả", "Ưu tiên", "Phổ thông", "NULL"],
          giai: "CASE dừng ở điều kiện đúng đầu tiên: 2 tỷ >= 100 triệu nên ra 'Khá giả'. Phải xếp ngưỡng 1 tỷ lên trước." },
        { q: "CASE WHEN tuoi < 30 THEN ... WHEN tuoi <= 55 THEN ... ELSE 'Trên 55' END. Khách hàng thiếu tuổi (NULL) vào đâu?",
          a: ["Trên 55", "Dưới 30", "Từ 30 đến 55", "Bị loại khỏi kết quả"],
          giai: "So sánh với NULL không đúng nên bỏ qua mọi WHEN và rơi vào ELSE. Thêm WHEN tuoi IS NULL ở đầu để tách riêng." },
        { q: "Đếm số khách hàng có CASA, biểu thức nào đúng?",
          a: ["COUNT(DISTINCT CASE WHEN loai_sp='CASA' THEN ma_kh END)", "COUNT(CASE WHEN loai_sp='CASA' THEN ma_kh END)", "COUNT(DISTINCT CASE WHEN loai_sp='CASA' THEN ma_kh ELSE 0 END)", "SUM(CASE WHEN loai_sp='CASA' THEN ma_kh END)"],
          giai: "Cần DISTINCT vì một khách hàng có thể có nhiều tài khoản CASA. Không viết ELSE để dòng khác là NULL; ELSE 0 thêm giá trị 0 bị đếm." },
        { q: "Chi nhánh có 400 khách hàng tiền gửi, 300 khách hàng có CASA. Bao nhiêu khách hàng là đối tượng bán chéo CASA?",
          a: ["100 khách hàng (25%)", "300 khách hàng (75%)", "400 khách hàng (100%)", "700 khách hàng"],
          giai: "Tỷ lệ dùng CASA = 300 / 400 = 75%. Phần chưa có CASA là 400 − 300 = 100 khách hàng, tức 25%, là tập ưu tiên bán chéo." }
      ]
    },
    { id: "b35", so: 35, ten: "SQL #5: Ngày tháng & NULL",
      muc_tieu: "Xử lý đúng cột ngày và giá trị thiếu NULL, hai nguồn sai số phổ biến nhất trong truy vấn.",
      the: [
        ["Cột ngày nên có kiểu DATE", "Ngày lưu dạng chữ ('20261130') hay dạng số phải chuyển kiểu trước khi so sánh, trừ ngày; nếu không sẽ sai hoặc chạy chậm."],
        ["EXTRACT, DATE_TRUNC, cộng trừ ngày", "EXTRACT(MONTH FROM ngay) lấy tháng; DATE_TRUNC('month', ngay) về ngày đầu tháng; ngay_dl - ngay_gd_cuoi ra số ngày. Tên hàm khác nhau tùy hệ quản trị, ý nghĩa tương đương."],
        ["Lọc kỳ: >= đầu kỳ, < kỳ sau", "Viết ngay_gd >= '2026-11-01' AND ngay_gd < '2026-12-01' thay vì EXTRACT(MONTH ...) = 11: không lẫn tháng 11 năm khác, lại nhanh hơn trên bảng lớn."],
        ["Tính số ngày từ ngày dữ liệu", "Số ngày không giao dịch nên tính bằng ngay_dl - ngay_gd_cuoi thay vì CURRENT_DATE, để chạy lại báo cáo kỳ cũ vẫn ra đúng số."],
        ["NULL là 'không biết', không phải 0", "Mọi so sánh với NULL cho kết quả không xác định nên WHERE loại dòng đó. '= NULL' không bao giờ khớp: dùng IS NULL, IS NOT NULL. '<> giá trị' cũng bỏ mất dòng NULL."],
        ["SUM, AVG, COUNT(cột) bỏ qua NULL", "Chỉ COUNT(*) đếm mọi dòng. COALESCE(a, b) trả giá trị khác NULL đầu tiên; chỉ thay NULL bằng 0 khi 0 đúng nghĩa nghiệp vụ, như không có số dư."],
        ["Ghi nhớ", "Trước khi phân tích, đếm số NULL của cột chính bằng COUNT(*) - COUNT(cột). Kiểm tra NULL bằng IS NULL. Cả báo cáo dùng chung một ngày dữ liệu để tái lập được."]
      ],
      vi_du: "Tại 30/11, A giao dịch cuối 20/11 (10 ngày), B ngày 01/11 (29 ngày), C ngày 01/08 (121 ngày), D chưa từng giao dịch (NULL). AVG = 160 / 3 ≈ 53,3 ngày. Nếu COALESCE về 0 thì thành 160 / 4 = 40 ngày: sai, vì D bị coi như vừa giao dịch.",
      sql: "SELECT ma_kh,\n       COALESCE(phan_khuc, 'Chưa phân khúc') AS phan_khuc,\n       ngay_dl - ngay_gd_cuoi AS so_ngay_khong_gd\nFROM khach_hang\nWHERE ngay_dl = '2026-11-30'\n  AND (ngay_gd_cuoi IS NULL OR ngay_dl - ngay_gd_cuoi > 90);",
      cau: [
        { q: "Vì sao WHERE ngay_gd_cuoi = NULL không trả về dòng nào?",
          a: ["So sánh với NULL không xác định, WHERE loại hết", "Bảng không có giá trị NULL", "Phải viết NULL trong nháy đơn", "Cột ngày không so sánh được"],
          giai: "NULL là 'không biết' nên '= NULL' không đúng cũng không sai, mà WHERE chỉ giữ dòng đúng. Viết ngay_gd_cuoi IS NULL." },
        { q: "Số ngày không giao dịch của 3 khách hàng là 10, 20 và NULL. AVG trả về bao nhiêu?",
          a: ["15", "10", "30", "NULL"],
          giai: "AVG bỏ qua NULL: (10 + 20) / 2 = 15. Kết quả 10 là khi coi NULL là 0 (30 / 3), sai nghĩa." },
        { q: "Lọc giao dịch tháng 11/2026, điều kiện nào tốt nhất?",
          a: ["ngay_gd >= '2026-11-01' AND ngay_gd < '2026-12-01'", "EXTRACT(MONTH FROM ngay_gd) = 11", "ngay_gd BETWEEN '2026-11-01' AND '2026-11-31'", "ngay_gd LIKE '%11%'"],
          giai: "Lọc trực tiếp trên cột vừa đúng năm vừa nhanh. EXTRACT tháng gộp cả tháng 11 năm khác; tháng 11 không có ngày 31." },
        { q: "10.000 khách hàng, 500 là 'Ưu tiên'. WHERE phan_khuc <> 'Ưu tiên' chỉ trả 9.000 dòng. Vì sao?",
          a: ["500 khách hàng có phan_khuc NULL bị loại", "Câu lệnh đúng, không mất ai", "Có 1.000 khách hàng Ưu tiên", "Do thiếu GROUP BY"],
          giai: "Lẽ ra có 10.000 − 500 = 9.500 dòng. 500 dòng thiếu là phan_khuc NULL, vì '<>' với NULL không đúng. Thêm OR phan_khuc IS NULL." }
      ]
    }
  ]
});

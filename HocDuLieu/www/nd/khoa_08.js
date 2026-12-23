window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k08", so: 8, ten: "SQL nâng cao & Excel",
  gioi_thieu: "Học xong khoá này bạn viết được truy vấn nhiều bước, xếp hạng và so kỳ, chạy nhanh trên kho lớn, dùng Excel hiệu quả và biết khi nào nên tự động hóa.",
  bai: [
    { id: "b36", so: 36, ten: "SQL #6: Subquery & CTE",
      muc_tieu: "Chia truy vấn phức tạp thành từng bước dễ đọc, dễ kiểm tra bằng truy vấn con và CTE.",
      the: [
        ["Truy vấn con: truy vấn trong truy vấn", "Kết quả của một SELECT có thể làm bảng nguồn (FROM (...) x) hoặc danh sách để lọc (WHERE ma_kh IN (SELECT ...)). Dùng khi cần gộp trước rồi tính tiếp."],
        ["CTE: WITH ten AS (...)", "CTE (Common Table Expression) đặt tên cho từng bước ở đầu câu lệnh, rồi SELECT cuối dùng lại như một bảng. Đọc từ trên xuống như các bước làm bằng tay."],
        ["Mỗi bước một việc", "Ví dụ: bước 1 lấy khách hàng active tháng 9, bước 2 lấy khách hàng active tháng 10, bước cuối nối hai bước. Tách nhỏ giúp tìm lỗi nhanh."],
        ["Kiểm tra từng bước", "Chạy riêng từng CTE, đếm số dòng và số khách hàng duy nhất trước khi đi tiếp. Lỗi nhân dòng phát hiện ở bước 1 rẻ hơn nhiều so với ở báo cáo cuối."],
        ["Tìm phần chênh: LEFT JOIN + IS NULL", "Lấy tập kỳ trước LEFT JOIN tập kỳ này, giữ dòng có khóa bên phải là NULL: đó là khách hàng có ở kỳ trước nhưng không còn ở kỳ này. Đổi chiều để tìm khách hàng mới."],
        ["Ghi nhớ", "Bài toán nhiều bước thì viết CTE, đặt tên bước rõ nghĩa, chạy và đối chiếu từng bước. Dùng LEFT JOIN kèm IS NULL hoặc NOT EXISTS để tìm phần chênh giữa hai tập."]
      ],
      vi_du: "Tháng 9 có 50.000 khách hàng active, tháng 10 có 48.000; 45.000 khách hàng active cả hai tháng. Vậy 50.000 − 45.000 = 5.000 khách hàng mất active, và 48.000 − 45.000 = 3.000 khách hàng mới active trong tháng 10.",
      sql: "WITH t9 AS (\n  SELECT DISTINCT ma_kh FROM giao_dich\n  WHERE ngay_gd >= '2026-09-01' AND ngay_gd < '2026-10-01'\n),\nt10 AS (\n  SELECT DISTINCT ma_kh FROM giao_dich\n  WHERE ngay_gd >= '2026-10-01' AND ngay_gd < '2026-11-01'\n)\nSELECT COUNT(*) AS kh_mat_active\nFROM t9\nLEFT JOIN t10 ON t9.ma_kh = t10.ma_kh\nWHERE t10.ma_kh IS NULL;",
      cau: [
        { q: "Có hai CTE t9, t10 (khách hàng active từng tháng). Tìm khách hàng mới tháng 10 thế nào?",
          a: ["t10 LEFT JOIN t9, giữ dòng t9.ma_kh IS NULL", "t9 LEFT JOIN t10, giữ dòng t10.ma_kh IS NULL", "t9 INNER JOIN t10", "t10 INNER JOIN t9, giữ dòng t9.ma_kh IS NULL"],
          giai: "Tập gốc là tháng 10, đặt bên trái. Dòng không tìm thấy ở tháng 9 có t9.ma_kh là NULL: đó là khách hàng mới. Chiều ngược lại ra khách hàng mất." },
        { q: "Ưu điểm chính của CTE so với lồng nhiều truy vấn con?",
          a: ["Dễ đọc, chạy và kiểm tra từng bước", "Luôn chạy nhanh hơn gấp nhiều lần", "Không cần lọc ngày dữ liệu", "Tự loại bỏ dòng trùng"],
          giai: "CTE chủ yếu giúp tổ chức logic rõ ràng. Tốc độ phụ thuộc hệ quản trị; CTE không tự lọc hay loại trùng." },
        { q: "Active tháng 9: 20.000; tháng 10: 22.000; cả hai tháng: 18.000. Số khách hàng mới active tháng 10?",
          a: ["4.000", "2.000", "22.000", "40.000"],
          giai: "Mới = có tháng 10 nhưng không có tháng 9 = 22.000 − 18.000 = 4.000. Con số 2.000 chỉ là chênh lệch ròng, đã trừ 2.000 khách hàng mất." },
        { q: "Bước 1 của CTE ra 1,2 triệu dòng nhưng chỉ 1 triệu mã khách hàng. Nên làm gì?",
          a: ["Dừng lại kiểm tra trùng trước khi nối tiếp", "Bỏ qua, bước cuối sẽ tự đúng", "Thêm ORDER BY để hết trùng", "Đổi sang INNER JOIN ở bước cuối"],
          giai: "Số dòng lớn hơn số khách hàng nghĩa là có trùng. Đi tiếp sẽ nhân dòng ở các phép nối sau; sửa ngay ở bước phát sinh." }
      ]
    },
    { id: "b37", so: 37, ten: "SQL #7: Window functions",
      muc_tieu: "Xếp hạng, tính lũy kế và so kỳ cho từng khách hàng mà không làm mất dòng chi tiết.",
      the: [
        ["OVER (PARTITION BY ... ORDER BY ...)", "Hàm cửa sổ (window function) tính trên một nhóm dòng liên quan nhưng giữ nguyên từng dòng, khác GROUP BY gộp lại còn một dòng. PARTITION BY chia nhóm, ORDER BY sắp thứ tự trong nhóm."],
        ["ROW_NUMBER: đánh số 1, 2, 3", "ROW_NUMBER() OVER (PARTITION BY ma_kh ORDER BY ngay_gd DESC) = 1 là giao dịch gần nhất của mỗi khách hàng. Số thứ tự luôn duy nhất, kể cả khi trùng giá trị."],
        ["RANK, DENSE_RANK khi bằng nhau", "Hai dòng bằng nhau cùng hạng. RANK nhảy hạng (1, 1, 3), DENSE_RANK không nhảy (1, 1, 2). Dùng để xếp hạng chi nhánh theo số dư."],
        ["LAG/LEAD: lấy kỳ trước, kỳ sau", "LAG(so_du) OVER (PARTITION BY ma_kh ORDER BY thang) trả số dư tháng trước của chính khách hàng đó, giúp tính tăng trưởng ngay trên một dòng."],
        ["SUM() OVER: lũy kế và tỷ trọng", "SUM(doanh_so) OVER (PARTITION BY chi_nhanh ORDER BY thang) cho doanh số lũy kế qua các tháng; bỏ ORDER BY thì ra tổng cả nhóm, dùng để tính tỷ trọng từng dòng."],
        ["Lọc hàm cửa sổ ở bước ngoài", "Không viết WHERE ROW_NUMBER() ... = 1 trực tiếp được, vì WHERE chạy trước hàm cửa sổ. Tính trong CTE hoặc truy vấn con, rồi lọc ở bước ngoài."],
        ["Ghi nhớ", "Cần giữ dòng chi tiết mà vẫn so sánh trong nhóm thì dùng hàm cửa sổ. Kiểm tra PARTITION BY đúng cấp (khách hàng, chi nhánh) và ORDER BY đúng chiều thời gian."]
      ],
      vi_du: "Khách hàng A có số dư tháng 9 là 200 triệu, tháng 10 là 250 triệu. LAG trả 200 ở dòng tháng 10, tăng trưởng = (250 − 200) / 200 = 25%. Dòng tháng 9 không có kỳ trước nên LAG ra NULL.",
      sql: "SELECT ma_kh, thang, so_du,\n       LAG(so_du) OVER (PARTITION BY ma_kh ORDER BY thang) AS so_du_thang_truoc,\n       so_du - LAG(so_du) OVER (PARTITION BY ma_kh ORDER BY thang) AS tang_giam\nFROM so_du_thang;",
      cau: [
        { q: "Lấy giao dịch gần nhất của mỗi khách hàng, dùng cách nào?",
          a: ["ROW_NUMBER theo ma_kh, ngày giảm dần, lấy số 1", "MAX(so_tien) GROUP BY ma_kh", "LAG(ngay_gd) theo ma_kh", "ROW_NUMBER theo ma_kh, ngày tăng dần, lấy số 1"],
          giai: "Đánh số trong từng khách hàng theo ngày giảm dần thì số 1 là giao dịch mới nhất. Ngày tăng dần ra giao dịch đầu tiên; MAX số tiền là giao dịch lớn nhất." },
        { q: "Số dư 3 chi nhánh: 500, 500, 300. RANK theo số dư giảm dần cho chi nhánh 300 hạng mấy?",
          a: ["3", "2", "1", "4"],
          giai: "Hai chi nhánh 500 cùng hạng 1, RANK nhảy qua hạng 2 nên chi nhánh 300 hạng 3. DENSE_RANK mới cho hạng 2." },
        { q: "Khác biệt chính giữa SUM() OVER (PARTITION BY chi_nhanh) và SUM() với GROUP BY chi_nhanh?",
          a: ["OVER giữ mọi dòng, GROUP BY gộp mỗi nhóm một dòng", "OVER luôn chạy nhanh hơn", "GROUP BY không tính được tổng", "Hai cách cho số dòng như nhau"],
          giai: "Hàm cửa sổ gắn tổng nhóm vào từng dòng chi tiết, tiện tính tỷ trọng từng khách hàng; GROUP BY trả mỗi chi nhánh một dòng." },
        { q: "Từ LAG: số dư tháng trước 400 triệu, tháng này 300 triệu. Tăng trưởng là bao nhiêu?",
          a: ["−25%", "−33,3%", "+33,3%", "+25%"],
          giai: "(300 − 400) / 400 = −25%. Phải chia cho kỳ trước; chia cho kỳ này (−100 / 300 ≈ −33,3%) là lỗi hay gặp." }
      ]
    },
    { id: "b38", so: 38, ten: "SQL #8: Hiệu năng trên kho lớn",
      muc_tieu: "Viết truy vấn chạy nhanh trên bảng hàng tỷ dòng mà không làm nghẽn hệ thống dùng chung.",
      the: [
        ["Lọc sớm theo ngày, partition", "Bảng lớn thường chia phần (partition) theo ngày. Lọc ngay_dl hay ngay_gd ngay từ đầu giúp hệ thống chỉ đọc phần cần, thay vì quét cả bảng."],
        ["Chỉ chọn cột cần, tránh SELECT *", "Kho dữ liệu phân tích thường lưu theo cột: mỗi cột thừa là thêm dữ liệu phải đọc và chuyển qua mạng. Liệt kê đúng cột cần dùng."],
        ["Thu nhỏ trước khi JOIN", "Lọc và gộp bảng giao dịch về cấp khách hàng – tháng trước, rồi mới nối với bảng khách hàng. Nối hàng tỷ dòng chi tiết rồi mới lọc là cách chậm nhất."],
        ["Bảng tạm cho bước trung gian", "Kết quả trung gian dùng nhiều lần thì lưu vào bảng tạm, thay vì tính lại trong mỗi câu. Dễ kiểm tra và giảm tải cho hệ thống."],
        ["Không bọc hàm lên cột lọc", "WHERE EXTRACT(YEAR FROM ngay_gd) = 2026 khiến hệ thống khó bỏ qua phần dữ liệu không cần. Viết ngay_gd >= '2026-01-01' AND ngay_gd < '2027-01-01'."],
        ["Hiểu cách dữ liệu được phân bố", "Kho dữ liệu song song chia dòng ra nhiều máy theo một khóa phân phối. Nối theo đúng khóa đó thì nhanh; nối theo cột khác phải chuyển dữ liệu giữa các máy."],
        ["Ghi nhớ", "Lọc sớm, chọn ít cột, thu nhỏ trước khi nối, lưu bước trung gian. Chạy thử trên một ngày hoặc với LIMIT trước, rồi mới chạy cả kỳ, tránh giờ cao điểm."]
      ],
      vi_du: "Bảng giao dịch có 3 tỷ dòng cho 3 năm, khoảng 2,7 triệu dòng mỗi ngày. Lọc đúng một tháng trước khi JOIN chỉ còn khoảng 82 triệu dòng, tức chưa tới 3% dữ liệu phải đọc.",
      sql: "WITH gd_thang AS (\n  SELECT ma_kh, COUNT(*) AS so_gd, SUM(so_tien) AS tong_tien\n  FROM giao_dich\n  WHERE ngay_gd >= '2026-11-01' AND ngay_gd < '2026-12-01'\n  GROUP BY ma_kh\n)\nSELECT k.phan_khuc, SUM(g.so_gd) AS so_gd, SUM(g.tong_tien) AS tong_tien\nFROM gd_thang g\nLEFT JOIN khach_hang k\n       ON g.ma_kh = k.ma_kh AND k.ngay_dl = '2026-11-30'\nGROUP BY k.phan_khuc;",
      cau: [
        { q: "Trên bảng giao dịch hàng tỷ dòng, cách nào chạy nhanh hơn?",
          a: ["Lọc tháng, gộp theo khách hàng, rồi mới JOIN", "JOIN toàn bộ giao dịch với khách hàng, rồi lọc tháng", "SELECT * rồi lọc trong Excel", "JOIN trước, thêm ORDER BY cho nhanh"],
          giai: "Lọc và gộp trước làm bảng nhỏ đi hàng trăm lần trước phép nối tốn kém. ORDER BY chỉ thêm việc sắp xếp." },
        { q: "Vì sao nên tránh WHERE EXTRACT(YEAR FROM ngay_gd) = 2026 trên bảng lớn?",
          a: ["Hệ thống khó bỏ qua phần dữ liệu không cần", "Cú pháp này sai trên mọi hệ thống", "EXTRACT trả về sai năm", "Nó lấy cả dữ liệu năm 2025"],
          giai: "Bọc hàm lên cột làm mất lợi thế partition hay chỉ mục theo ngày. So sánh trực tiếp khoảng ngày cho cùng kết quả mà nhanh hơn." },
        { q: "Bảng 500 cột, bạn cần 5 cột. SELECT * gây hại gì trên kho lưu theo cột?",
          a: ["Đọc và chuyển dữ liệu nhiều gấp nhiều lần", "Không ảnh hưởng, tốc độ như nhau", "Làm sai kết quả SUM", "Tự động bỏ dòng NULL"],
          giai: "Kho lưu theo cột chỉ đọc cột được gọi. Gọi 500 cột thay vì 5 là đọc nhiều hơn khoảng 100 lần, chưa kể chuyển qua mạng." },
        { q: "Một bước trung gian được dùng trong 4 báo cáo khác nhau mỗi sáng. Cách nào tốt?",
          a: ["Tính một lần, lưu bảng tạm, các báo cáo đọc lại", "Viết lại bước đó trong cả 4 câu", "Chạy cả 4 câu cùng lúc giờ cao điểm", "Bỏ lọc ngày để dùng chung"],
          giai: "Lưu kết quả trung gian giúp tính một lần thay vì bốn, giảm tải hệ thống và các báo cáo dùng cùng một con số." }
      ]
    },
    { id: "b39", so: 39, ten: "Excel cho phân tích",
      muc_tieu: "Dùng PivotTable, hàm tra cứu, SUMIFS và Power Query để phân tích nhanh và làm mới dễ.",
      the: [
        ["Tách dữ liệu, tính toán, trình bày", "Sheet dữ liệu chỉ chứa bảng gốc, sheet tính toán chứa công thức, sheet trình bày chứa bảng và biểu đồ. Thay dữ liệu mới không phá công thức."],
        ["PivotTable: tổng hợp kéo thả", "Kéo chi nhánh vào hàng, sản phẩm vào cột, dư nợ vào giá trị là có bảng chéo trong vài giây. Thêm slicer để lọc nhanh theo tháng."],
        ["XLOOKUP hoặc INDEX-MATCH thay VLOOKUP", "Tra cứu không phụ thuộc số thứ tự cột, không hỏng khi chèn cột, tra được sang trái. Luôn xử lý trường hợp không tìm thấy thay vì để lỗi #N/A."],
        ["SUMIFS, COUNTIFS: cộng có điều kiện", "=SUMIFS(SoDu, ChiNhanh, \"X\", SanPham, \"CASA\") cộng số dư CASA của chi nhánh X. Tương tự SUM(CASE WHEN ...) trong SQL."],
        ["Power Query: làm sạch và làm mới", "Ghi lại các bước nhập, lọc, đổi kiểu, gộp bảng một lần; kỳ sau chỉ cần bấm Refresh. Thay cho copy-paste thủ công dễ sai."],
        ["Biết lúc chuyển sang SQL/Python", "Khi dữ liệu vượt giới hạn khoảng 1 triệu dòng mỗi sheet, file chạy chậm, cần nối nhiều bảng lớn hoặc lặp lại hằng ngày, hãy xử lý bằng SQL hay Python, Excel để trình bày."],
        ["Ghi nhớ", "Tách dữ liệu, tính toán, trình bày. Pivot để khám phá, SUMIFS và XLOOKUP để tính, Power Query để làm mới. Dữ liệu lớn hoặc lặp lại thì đẩy về SQL hay Python."]
      ],
      vi_du: "Pivot dư nợ theo chi nhánh × sản phẩm tháng 11: chi nhánh X có 1.200 tỷ, gồm cho vay nhà 720 tỷ (60%), tiêu dùng 300 tỷ (25%), kinh doanh hộ 180 tỷ (15%). Đổi slicer sang tháng 10 để so sánh ngay.",
      sql: "",
      cau: [
        { q: "Bảng tra cứu bị chèn thêm cột, công thức VLOOKUP(..., 3, FALSE) trả sai. Cách bền hơn?",
          a: ["XLOOKUP hoặc INDEX-MATCH trỏ thẳng cột kết quả", "Sửa số 3 thành 4 mỗi lần chèn", "Đổi FALSE thành TRUE", "Copy-paste giá trị thủ công"],
          giai: "VLOOKUP lấy theo số thứ tự cột nên hỏng khi chèn cột. XLOOKUP, INDEX-MATCH trỏ trực tiếp cột kết quả. TRUE là tra gần đúng, dễ sai hơn." },
        { q: "Báo cáo tuần phải nhập 3 file, lọc và gộp giống hệt nhau mỗi lần. Công cụ Excel phù hợp?",
          a: ["Power Query", "PivotTable", "Định dạng có điều kiện", "Biểu đồ"],
          giai: "Power Query ghi lại các bước nhập, làm sạch, gộp; lần sau chỉ cần Refresh. PivotTable dùng để tổng hợp sau khi dữ liệu đã sạch." },
        { q: "Cộng số dư CASA của chi nhánh X, công thức nào đúng?",
          a: ["=SUMIFS(SoDu, ChiNhanh, \"X\", SanPham, \"CASA\")", "=SUMIF(SoDu, \"X\", \"CASA\")", "=COUNTIFS(ChiNhanh, \"X\", SanPham, \"CASA\")", "=SUM(SoDu, \"X\", \"CASA\")"],
          giai: "SUMIFS nhận vùng cần cộng trước, sau đó từng cặp vùng điều kiện – giá trị. COUNTIFS chỉ đếm số dòng, không cộng số dư." },
        { q: "Trường hợp nào nên chuyển từ Excel sang SQL/Python?",
          a: ["Dữ liệu vài triệu dòng, cần làm lại mỗi ngày", "Bảng 200 dòng cần một biểu đồ", "Cần tô màu ô vượt ngưỡng", "Trình bày một bảng tóm tắt"],
          giai: "Một sheet Excel chứa tối đa khoảng 1,05 triệu dòng và chậm khi lớn. Dữ liệu lớn, lặp lại nên xử lý bằng SQL/Python; Excel giữ vai trò trình bày." }
      ]
    },
    { id: "b40", so: 40, ten: "Python và tự động hóa (tổng quan)",
      muc_tieu: "Nhận ra công việc nên tự động hóa và hiểu vai trò của Python trong phân tích.",
      the: [
        ["Làm tay 3 lần thì tự động hóa", "Việc lặp lại đều đặn, cùng các bước, cùng nguồn dữ liệu là ứng viên số một. Lần thứ ba làm tay là lúc nên viết script."],
        ["pandas: Excel bằng code", "Thư viện pandas của Python đọc CSV, Excel, kết quả SQL vào bảng (DataFrame), rồi lọc, gộp, nối, pivot như Excel nhưng xử lý được hàng triệu dòng và chạy lại bằng một lệnh."],
        ["Lấy – xử lý – xuất – gửi", "Quy trình báo cáo tự động: lấy dữ liệu bằng SQL, xử lý bằng pandas, xuất Excel hoặc biểu đồ, rồi gửi đi. Mỗi bước là một đoạn code, chạy theo lịch."],
        ["Tính lợi ích bằng giờ tiết kiệm", "Báo cáo tuần mất 2 giờ copy-paste, script chạy 2 phút: mỗi năm tiết kiệm khoảng 100 giờ, chưa kể giảm lỗi thao tác tay."],
        ["Tự động hóa cũng cần kiểm soát", "Thêm bước kiểm tra tự động: số dòng, tổng so với kỳ trước, giá trị thiếu. Ghi log và cảnh báo khi lệch, đừng để script lặng lẽ gửi số sai."],
        ["Bắt đầu nhỏ", "Chọn một báo cáo lặp lại đơn giản, tự động phần tốn thời gian nhất trước (thường là gộp file, làm sạch). Lưu code có ghi chú để người khác dùng tiếp."],
        ["Ghi nhớ", "Tự động hóa việc lặp lại, ổn định, tốn thời gian. SQL lấy dữ liệu, pandas xử lý, Excel trình bày. Luôn kèm bước kiểm tra số liệu trước khi gửi."]
      ],
      vi_du: "Mỗi thứ Hai, chuyên viên tải 12 file chi nhánh, gộp, làm sạch rồi dựng bảng tổng hợp mất 2 giờ. Script pandas đọc cả 12 file, gộp, kiểm tra tổng và xuất Excel trong 2 phút; mỗi năm tiết kiệm khoảng 100 giờ.",
      sql: "",
      cau: [
        { q: "Việc nào nên tự động hóa trước?",
          a: ["Báo cáo tuần lặp lại, cùng bước, mất 2 giờ", "Phân tích làm một lần cho đề xuất mới", "Viết nhận xét cho lãnh đạo", "Họp thống nhất định nghĩa chỉ tiêu"],
          giai: "Tự động hóa có lợi nhất cho việc lặp lại đều đặn với các bước cố định. Việc làm một lần hoặc cần phán đoán thì giữ làm tay." },
        { q: "Báo cáo mất 3 giờ mỗi tuần; script chạy 5 phút nhưng viết mất 20 giờ. Sau khoảng bao lâu thì hòa vốn?",
          a: ["Khoảng 7 tuần", "Khoảng 20 tuần", "Khoảng 1 tuần", "Không bao giờ hòa vốn"],
          giai: "Mỗi tuần tiết kiệm 3 giờ − 5 phút ≈ 2,9 giờ. 20 / 2,9 ≈ 7 tuần là thu hồi công viết script." },
        { q: "Script tự động gửi báo cáo mỗi sáng. Bước nào không nên thiếu?",
          a: ["Kiểm tra số dòng, tổng so kỳ trước trước khi gửi", "Tắt mọi thông báo lỗi cho gọn", "Chạy SELECT * để lấy đủ dữ liệu", "Xoá log sau mỗi lần chạy"],
          giai: "Tự động hóa có thể gửi số sai hàng loạt nếu nguồn lỗi. Kiểm tra tự động và cảnh báo khi lệch giữ chất lượng số liệu." },
        { q: "5 triệu dòng giao dịch cần gộp theo khách hàng mỗi ngày rồi xuất bảng tóm tắt. Phân công hợp lý?",
          a: ["SQL hoặc pandas gộp, Excel chỉ chứa bảng tóm tắt", "Mở cả 5 triệu dòng trong Excel rồi Pivot", "Gộp tay bằng copy-paste mỗi sáng", "Gửi cả 5 triệu dòng cho người đọc"],
          giai: "Xử lý khối lớn bằng SQL hoặc pandas nhanh và lặp lại được; Excel giới hạn khoảng 1,05 triệu dòng mỗi sheet và chỉ nên để trình bày." }
      ]
    }
  ]
});

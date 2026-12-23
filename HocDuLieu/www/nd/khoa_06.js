window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k06", so: 6, ten: "Dữ liệu ngân hàng",
  gioi_thieu: "Học xong khoá này bạn biết dữ liệu nằm ở đâu, đọc được bảng fact và dimension, tổng hợp đúng theo thời gian, kiểm tra chất lượng và dùng dữ liệu khách hàng đúng quy định.",
  bai: [
    { id: "b26", so: 26, ten: "Bản đồ dữ liệu ngân hàng",
      muc_tieu: "Biết dữ liệu nằm ở hệ thống nào, đi về kho dữ liệu ra sao và nối giữa các hệ thống bằng khóa nào.",
      the: [
        ["Dữ liệu nằm ở nhiều hệ thống nguồn", "Mỗi nghiệp vụ chạy trên một hệ thống riêng. Bản đồ dữ liệu trả lời: chỉ tiêu phát sinh ở đâu, nằm ở bảng nào trong kho, nối bằng khóa gì."],
        ["5 nguồn chính của bán lẻ", "Core banking: tài khoản, số dư, giao dịch. Hệ thống thẻ: thẻ, chi tiêu. Kênh số: user, đăng nhập. Khởi tạo khoản vay (LOS): hồ sơ, phê duyệt. Quản lý quan hệ khách hàng (CRM): tiếp xúc, chiến dịch."],
        ["Sổ cái là nguồn đối chiếu chính thức", "Sổ cái kế toán (GL) chứa số liệu chính thức. Số tự tổng hợp từ kho dữ liệu phải khớp sổ cái trước khi gửi đi."],
        ["Nguồn → ETL → kho → data mart", "ETL (trích xuất, chuyển đổi, nạp) đưa dữ liệu về kho dữ liệu tích hợp (DWH), chuẩn hóa mã và lưu lịch sử, rồi chia thành data mart theo mục đích."],
        ["Dữ liệu kho thường là T+1", "Số hôm nay sáng mai mới có. Mỗi bảng có cột ngày dữ liệu; luôn lọc đúng ngày trước khi tổng hợp và khi nối các bảng."],
        ["CIF là khóa nối trung tâm", "Số tài khoản nối giao dịch với tài khoản; user app cần bảng ánh xạ sang CIF. Cẩn thận khách hàng có nhiều CIF và user chưa được ánh xạ."],
        ["Ghi nhớ", "Tự xây bản đồ dữ liệu cá nhân: với mỗi chỉ tiêu hay dùng, ghi hệ thống nguồn, tên bảng, khóa nối, tần suất cập nhật và đơn vị sở hữu dữ liệu."]
      ],
      vi_du: "Câu hỏi: khách hàng vay tiêu dùng có dùng app không? Lấy 20.000 khách hàng có dư nợ ngày 30/11, LEFT JOIN với log đăng nhập tháng 11 qua CIF. 11.000 người có đăng nhập: tỷ lệ 55%. 6.000 chưa có app, 3.000 có app nhưng không dùng.",
      sql: "",
      cau: [
        { q: "20.000 khách hàng vay có dư nợ; 14.000 đã đăng ký app; 11.000 có đăng nhập trong tháng. Tỷ lệ khách hàng vay sử dụng app?",
          a: ["55%", "70%", "78,6%", "15%"],
          giai: "11.000 / 20.000 = 55%. 70% mới là tỷ lệ đăng ký; 78,6% là chia nhầm cho số đã đăng ký." },
        { q: "Muốn biết khách hàng vay có dùng app không, nên nối hai danh sách thế nào?",
          a: ["LEFT JOIN từ danh sách khách hàng vay qua CIF", "INNER JOIN qua số điện thoại", "LEFT JOIN từ log app sang khách hàng vay", "Ghép theo họ tên khách hàng"],
          giai: "Giữ đủ khách hàng vay, kể cả người chưa dùng app, để mẫu số đúng. CIF là khóa ổn định, họ tên và số điện thoại thì không." },
        { q: "Vì sao người phân tích thường không truy vấn trực tiếp hệ thống nguồn?",
          a: ["Làm chậm vận hành, dữ liệu chưa chuẩn hóa", "Hệ thống nguồn không có dữ liệu khách hàng", "Hệ thống nguồn chỉ lưu số tổng hợp", "Hệ thống nguồn luôn chậm một ngày"],
          giai: "Hệ thống nguồn phục vụ giao dịch thật; truy vấn nặng làm chậm vận hành. Kho dữ liệu đã chuẩn hóa mã và lưu lịch sử." },
        { q: "Nối số dư ngày 30/11 với log app ngày 29/11 sẽ gây lỗi gì?",
          a: ["Lệch kỳ, kết quả không khớp", "Nhân dòng khách hàng", "Mất toàn bộ khách hàng mới", "Không sao vì chỉ lệch một ngày"],
          giai: "Hai nguồn phải cùng ngày dữ liệu hoặc cùng kỳ quan sát, nếu không kết quả không phản ánh đúng một thời điểm." }
      ]
    },
    { id: "b27", so: 27, ten: "Mô hình dữ liệu: Fact & Dimension",
      muc_tieu: "Phân biệt bảng fact và dimension, hiểu star schema, grain và tránh nhân dòng khi JOIN.",
      the: [
        ["Fact: con số đo lường", "Bảng fact ghi số dư, số tiền giao dịch, số lần đăng nhập. Bảng rất dài, chủ yếu là khóa và cột số, ví dụ bảng so_du_ngay, giao_dich."],
        ["Dimension: ai, cái gì, ở đâu, khi nào", "Bảng dimension mô tả khách hàng, sản phẩm, chi nhánh, thời gian. Ngắn hơn nhiều, nhiều cột chữ, dùng để lọc và nhóm."],
        ["Cộng được là fact, để nhóm là dimension", "Mẹo nhận biết nhanh: cột đem cộng hoặc tính trung bình thuộc fact; cột dùng để lọc hoặc GROUP BY thuộc dimension."],
        ["Star schema: fact giữa, dimension quanh", "Bảng fact nối với các dimension qua khóa: CIF nối khách hàng, mã sản phẩm, mã chi nhánh, ngày dữ liệu nối bảng thời gian."],
        ["Grain: một dòng là gì?", "Bảng số dư ngày: 1 dòng = 1 tài khoản × 1 ngày, không phải 1 khách hàng. Đếm khách hàng dùng COUNT(DISTINCT cif), không dùng COUNT(*)."],
        ["JOIN có thể nhân dòng hoặc mất dòng", "Bảng khách hàng lưu lịch sử thì phải lọc dòng hiện hành, nếu không số dư bị nhân. INNER JOIN làm rơi khách hàng mới chưa có trong dimension."],
        ["Ghi nhớ", "Sau mỗi JOIN, so số dòng và tổng số dư trước và sau. Không đặt cột đo lường như số dư vào dimension, vì nó bị đóng băng tại lần cập nhật cuối."]
      ],
      vi_du: "CIF 101 (ưu tiên) có 2 tài khoản 1.200 và 800 triệu; CIF 102 có 30 và 20 triệu, CIF 103 có 50 triệu (đều phổ thông). Bình quân ưu tiên = 2.000 / 1 = 2 tỷ mỗi khách hàng; phổ thông = 100 / 2 = 50 triệu. Dùng COUNT(*) sẽ ra 1.000 và 33,3 triệu.",
      sql: "",
      cau: [
        { q: "Số dư tài khoản nên nằm ở loại bảng nào?",
          a: ["Fact, vì là số đo lường đổi hằng ngày", "Dimension, vì gắn với khách hàng", "Dimension, vì dùng để phân khúc", "Bảng nào cũng như nhau"],
          giai: "Số dư cộng được theo chi nhánh, phân khúc và thay đổi mỗi ngày. Đặt vào dimension thì bị đóng băng, sai khi phân tích theo thời gian." },
        { q: "Phân khúc phổ thông có 3 tài khoản của 2 khách hàng, tổng 90 triệu. Số dư bình quân mỗi khách hàng?",
          a: ["45 triệu", "30 triệu", "90 triệu", "15 triệu"],
          giai: "90 / 2 khách hàng = 45 triệu. 30 triệu là bình quân mỗi tài khoản, do đếm dòng bằng COUNT(*)." },
        { q: "Sau khi JOIN với bảng khách hàng, tổng số dư tăng từ 2.000 lên 4.000 triệu. Nguyên nhân khả dĩ nhất?",
          a: ["Bảng khách hàng có nhiều dòng cho một CIF", "INNER JOIN làm mất dòng", "Lọc sai ngày dữ liệu", "Dùng COUNT DISTINCT"],
          giai: "Bảng khách hàng lưu lịch sử mà chưa lọc dòng hiện hành, mỗi tài khoản bị nhân đôi. Mất dòng thì tổng phải giảm chứ không tăng." },
        { q: "Tổng số dư sau JOIN thấp hơn sổ cái vì khách hàng mới chưa có trong bảng khách hàng. Nên xử lý thế nào?",
          a: ["Dùng LEFT JOIN, gom nhóm \"Chưa phân khúc\"", "Chuyển sang INNER JOIN", "Bỏ qua vì khách hàng mới ít", "Dùng COUNT(*) thay COUNT DISTINCT"],
          giai: "LEFT JOIN giữ mọi dòng của bảng fact; khách hàng chưa có thông tin hiện ra ở nhóm riêng nên tổng vẫn khớp." }
      ]
    },
    { id: "b28", so: 28, ten: "Snapshot vs giao dịch, dữ liệu theo thời gian",
      muc_tieu: "Phân biệt bảng snapshot và bảng giao dịch, biết khi nào được cộng, khi nào lấy cuối kỳ hoặc bình quân.",
      the: [
        ["Snapshot là mực nước, giao dịch dòng chảy", "Bảng snapshot chụp trạng thái mỗi ngày như số dư, dư nợ. Bảng giao dịch ghi từng sự kiện như nộp, rút, chi tiêu. Cộng dòng chảy có nghĩa, cộng mực nước thì không."],
        ["Giao dịch cộng được theo thời gian", "Doanh số chi tiêu tháng, giải ngân quý, phí thu năm đều là tổng các giao dịch trong kỳ."],
        ["Snapshot: lấy cuối kỳ hoặc bình quân", "Số dư cộng được theo khách hàng, chi nhánh tại cùng một ngày. Theo thời gian thì lấy ngày cuối kỳ hoặc bình quân các ngày."],
        ["Bình quân: chia cho số ngày lịch", "Số dư bình quân = tổng số dư cuối các ngày / số ngày lịch, tính cả thứ Bảy, Chủ nhật. Dùng AVG sẽ thổi phồng tài khoản mở giữa tháng."],
        ["Cuối kỳ = đầu kỳ + vào − ra", "Phép đối chiếu giữa hai loại bảng. Lệch khác 0 là thiếu giao dịch (lãi, phí, đảo giao dịch) hoặc hai bảng khác ngày chốt."],
        ["SCD: thuộc tính đổi theo thời gian", "SCD (chiều thay đổi chậm) loại 2 thêm dòng mới mỗi lần đổi, có ngày hiệu lực từ và đến. Nối theo ngày dữ liệu, đừng dùng phân khúc hiện tại cho quá khứ."],
        ["Ghi nhớ", "Trước mỗi phân tích hỏi: bảng là snapshot hay giao dịch? Chỉ tiêu cần cuối kỳ hay bình quân? Thuộc tính lấy theo thời điểm nào?"]
      ],
      vi_du: "Tài khoản tháng 30 ngày: 200 triệu trong 10 ngày, nộp 300 lên 500 triệu trong 15 ngày, rút 450 còn 50 triệu trong 5 ngày. Bình quân = (2.000 + 7.500 + 250) / 30 = 325 triệu. Cuối kỳ 50 triệu. Cộng 30 ngày ra 9.750 triệu là sai.",
      sql: "",
      cau: [
        { q: "Tháng 30 ngày, tài khoản có 100 triệu trong 20 ngày đầu và 400 triệu trong 10 ngày cuối. Số dư bình quân tháng?",
          a: ["200 triệu", "250 triệu", "400 triệu", "6.000 triệu"],
          giai: "(100 × 20 + 400 × 10) / 30 = 6.000 / 30 = 200 triệu. 250 là trung bình cộng hai mức, bỏ qua số ngày; 6.000 là tổng chưa chia." },
        { q: "Báo cáo ghi \"CASA tháng 11 đạt 15.000 tỷ\" từ pivot cộng 30 ngày, trong khi số dư mỗi ngày khoảng 500 tỷ. Vấn đề là gì?",
          a: ["Cộng số dư snapshot theo thời gian", "Thiếu dữ liệu ngày nghỉ", "Nhầm đơn vị tỷ và triệu", "Không có vấn đề"],
          giai: "15.000 tỷ là tổng 30 ngày, đếm lặp một khoản tiền 30 lần. Phải báo số cuối kỳ hoặc bình quân tháng, khoảng 500 tỷ." },
        { q: "Đầu kỳ 200 triệu, tiền vào 300 triệu, tiền ra 450 triệu; bảng snapshot ghi cuối kỳ 40 triệu. Kết luận?",
          a: ["Lệch 10 triệu, cần tìm giao dịch thiếu", "Khớp, không cần kiểm tra", "Lệch 40 triệu", "Tin bảng snapshot, bỏ qua"],
          giai: "200 + 300 − 450 = 50 triệu, lệch 10 triệu. Có thể do phí trừ tài khoản chưa tính hoặc hai bảng khác ngày chốt." },
        { q: "Khách hàng lên hạng ưu tiên ngày 15/11. Chạy lại báo cáo tháng 10 với phân khúc hiện tại sẽ ra sao?",
          a: ["Số dư tháng 10 bị tính sai vào ưu tiên", "Không ảnh hưởng tháng 10", "Khách hàng bị mất khỏi báo cáo", "Số dư bị nhân đôi"],
          giai: "Dùng giá trị hiện tại là viết lại lịch sử. Nối dimension theo ngày dữ liệu nằm trong khoảng hiệu lực." }
      ]
    },
    { id: "b29", so: 29, ten: "Chất lượng dữ liệu",
      muc_tieu: "Nhận diện và xử lý dữ liệu lỗi trước khi đưa số ra báo cáo, luôn đối chiếu với số chính thức.",
      the: [
        ["6 chiều chất lượng", "Đầy đủ, chính xác, nhất quán, kịp thời, hợp lệ, duy nhất. Dữ liệu đạt chất lượng khi đủ tin cậy để ra quyết định."],
        ["4 phép kiểm tra cơ bản", "Kiểm tra giá trị thiếu (NULL), kiểm tra trùng, kiểm tra ngoại lai, và đối chiếu tổng với báo cáo chính thức."],
        ["COUNT(*) > COUNT(DISTINCT khóa) là có trùng", "Số dòng lớn hơn số tài khoản khác nhau nghĩa là có dòng lặp, thường do JOIN. Tìm nguyên nhân trước khi tổng hợp."],
        ["Tỷ lệ đầy đủ", "Bằng số bản ghi hợp lệ / tổng bản ghi. Ví dụ 1.000.000 khách hàng, 85.000 thiếu hoặc sai số điện thoại: tỷ lệ đầy đủ 91,5%. Chiến dịch tin nhắn sẽ bỏ sót 85.000 người."],
        ["Tỷ lệ lệch so với số chính thức", "Bằng (số của mình − số chính thức) / số chính thức. Lệch vượt ngưỡng đã thống nhất thì chưa gửi số. Lệch nhỏ, ổn định, giải thích được như do làm tròn thì ghi chú rồi gửi."],
        ["Đừng vội xóa ngoại lai", "Số bất thường có thể là khách hàng lớn thật. Khi thấy lỗi ở nguồn, báo đơn vị quản lý dữ liệu thay vì âm thầm sửa trong file của mình."],
        ["Ghi nhớ", "Không gửi số khi chưa đối chiếu với báo cáo chính thức. Ghi rõ ngày dữ liệu, phạm vi, nguồn ngay dưới bảng số."]
      ],
      vi_du: "Dư nợ từ data mart 10.250 tỷ, báo cáo chính thức 10.000 tỷ: lệch 2,5%. Kiểm tra: cùng ngày dữ liệu; COUNT(*) hơn số hợp đồng khác nhau 1.200 dòng do bảng khách hàng lưu lịch sử. Lọc dòng hiệu lực, chạy lại còn lệch 0,03% do làm tròn.",
      sql: "",
      cau: [
        { q: "Bảng có 500.000 khách hàng, 40.000 người thiếu ngày sinh. Tỷ lệ đầy đủ của trường ngày sinh?",
          a: ["92%", "8%", "96%", "92,5%"],
          giai: "(500.000 − 40.000) / 500.000 = 460.000 / 500.000 = 92%. 8% là tỷ lệ thiếu." },
        { q: "Số tự tính từ kho dữ liệu là 50.300 tỷ, báo cáo chính thức 50.000 tỷ. Tỷ lệ lệch?",
          a: ["+0,6%", "−0,6%", "+6%", "+0,596%"],
          giai: "(50.300 − 50.000) / 50.000 = 0,6%, dương vì số của mình cao hơn. 0,596% là chia nhầm cho số của mình." },
        { q: "Truy vấn trả về 1.000.000 dòng nhưng chỉ 998.500 CIF khác nhau, trong khi bảng phải là 1 dòng mỗi khách hàng. Điều này cho thấy?",
          a: ["Có 1.500 dòng trùng cần xử lý", "Thiếu 1.500 khách hàng", "Dữ liệu đạt chuẩn duy nhất", "Có 1.500 giá trị NULL"],
          giai: "Số dòng nhiều hơn số khóa khác nhau là dấu hiệu trùng, vi phạm chiều duy nhất." },
        { q: "Trường ngày sinh có giá trị năm 2090. Đây là vi phạm chiều chất lượng nào?",
          a: ["Hợp lệ", "Kịp thời", "Duy nhất", "Nhất quán"],
          giai: "Giá trị nằm ngoài miền cho phép (ngày sinh ở tương lai) là lỗi hợp lệ." }
      ]
    },
    { id: "b30", so: 30, ten: "Bảo mật & quản trị dữ liệu",
      muc_tieu: "Làm việc với dữ liệu khách hàng đúng quy định: lấy tối thiểu, che khi chia sẻ, chỉ dùng kênh được phép.",
      the: [
        ["Dữ liệu cá nhân phải được bảo vệ", "Cơ bản: họ tên, ngày sinh, số giấy tờ, điện thoại, địa chỉ. Nhạy cảm: tài khoản, số dư, giao dịch, tín dụng, sinh trắc học. Pháp luật bảo vệ cả hai nhóm."],
        ["Dữ liệu khách hàng không phải của mình", "Ngân hàng có nghĩa vụ giữ bí mật thông tin khách hàng. Vi phạm có thể bị xử lý ở cả cấp cá nhân lẫn tổ chức."],
        ["Tối thiểu dữ liệu", "Chỉ lấy, lưu, chia sẻ những trường thật sự cần cho câu hỏi. Phân tích số dư theo phân khúc không cần tên, số giấy tờ, số điện thoại."],
        ["Ưu tiên số tổng hợp, đúng mục đích", "Người nhận chỉ cần số theo chi nhánh thì gửi bảng tổng hợp. Dữ liệu lấy cho mục đích này không tự ý dùng cho mục đích khác."],
        ["Che, giả danh, ẩn danh", "Che: 091****678. Giả danh: thay CIF bằng mã thay thế. Ẩn danh: chỉ còn số nhóm, và gộp nhóm quá nhỏ (dưới 5 người) để không đoán ra ai."],
        ["Chỉ dùng kênh nội bộ được phép", "Không gửi dữ liệu khách hàng qua email hay ứng dụng nhắn tin cá nhân, USB, công cụ AI chưa được duyệt, hoặc thư mục ai có link cũng xem được."],
        ["Ghi nhớ", "Trước khi gửi, tự hỏi: Ai nhận? Họ cần trường nào? Gửi qua kênh nào? Xóa file trung gian khi xong việc."]
      ],
      vi_du: "Cần gửi chi nhánh danh sách 2.000 khách hàng có tiết kiệm sắp đáo hạn. File gốc 25 cột, có số giấy tờ, địa chỉ, giao dịch 12 tháng. Chỉ giữ 6 cột cần cho việc chăm sóc, lọc đúng khách hàng của chi nhánh, gửi qua kênh nội bộ, ghi rõ mục đích và hạn xóa.",
      sql: "",
      cau: [
        { q: "Một bộ phận xin \"toàn bộ dữ liệu khách hàng thẻ tín dụng\" để phân tích tỷ lệ sử dụng hạn mức. Cách làm đúng?",
          a: ["Chỉ gửi hạn mức, dư nợ, dùng mã thay thế", "Gửi nguyên bảng để họ tự chọn", "Gửi kèm tên và số điện thoại", "Từ chối mọi yêu cầu dữ liệu"],
          giai: "Tỷ lệ sử dụng hạn mức chỉ cần hạn mức và dư nợ. Không cần tên, số giấy tờ; nếu đủ thì gửi bảng tổng hợp." },
        { q: "Bảng tổng hợp có ô \"1 khách hàng ưu tiên, 70 tuổi, phòng giao dịch X\". Rủi ro là gì?",
          a: ["Có thể đoán ra người cụ thể", "Sai số học", "Vi phạm chiều duy nhất", "Không rủi ro vì đã tổng hợp"],
          giai: "Nhóm quá nhỏ vẫn lộ danh tính. Gộp nhóm hoặc ẩn các nhóm dưới ngưỡng, ví dụ dưới 5 khách hàng." },
        { q: "Thay CIF thật bằng mã thay thế, chỉ bộ phận được giao giữ bảng đối chiếu. Đây là kỹ thuật gì?",
          a: ["Giả danh", "Che", "Ẩn danh hoàn toàn", "Mã hóa đường truyền"],
          giai: "Người nhận vẫn phân tích theo từng khách hàng nhưng không biết là ai; chỉ bên giữ bảng đối chiếu mới truy ngược được." },
        { q: "Để kịp họp, đồng nghiệp muốn gửi file danh sách khách hàng qua ứng dụng nhắn tin cá nhân. Nên làm gì?",
          a: ["Dùng kênh nội bộ được phép", "Gửi rồi xóa tin nhắn sau", "Đặt mật khẩu file rồi gửi", "Chỉ gửi nếu file nhỏ"],
          giai: "Kênh cá nhân là rủi ro lộ lọt cao nhất, dù file có mật khẩu hay đã xóa tin. Chỉ dùng kênh nội bộ có phân quyền." }
      ]
    }
  ]
});

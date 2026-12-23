window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k09", so: 9, ten: "Thống kê ứng dụng và trực quan hóa",
  gioi_thieu: "Học xong, bạn mô tả dữ liệu bằng đúng con số, tránh kết luận sai và vẽ biểu đồ đọc được trong 5 giây.",
  bai: [
    { id: "b41", so: 41, ten: "Thống kê mô tả",
      muc_tieu: "Mô tả đúng phân phối dữ liệu bằng trung bình, trung vị, phân vị và độ lệch chuẩn.",
      the: [
        ["Trung bình (mean) dễ bị kéo lệch", "Mean cộng tất cả rồi chia cho số quan sát. Chỉ vài khách hàng số dư rất lớn cũng đủ kéo mean lên cao, không còn đại diện cho khách hàng điển hình."],
        ["Trung vị (median) = giá trị ở giữa", "Xếp dữ liệu từ nhỏ đến lớn, median là điểm chia đôi: một nửa thấp hơn, một nửa cao hơn. Median ít bị ảnh hưởng bởi giá trị cực lớn."],
        ["Số dư khách hàng thường lệch phải", "Đa số khách hàng có số dư nhỏ, số ít có số dư rất lớn tạo đuôi dài bên phải. Khi đó mean lớn hơn median, nên dùng median để nói về khách hàng điển hình."],
        ["Phân vị: P25, P75, P90", "P90 là mức mà 90% khách hàng thấp hơn. P25 và P75 cho biết khoảng của nửa ở giữa. Phân vị giúp đặt ngưỡng phân khúc có căn cứ."],
        ["Độ lệch chuẩn đo mức phân tán", "Độ lệch chuẩn lớn nghĩa là dữ liệu trải rộng quanh trung bình. Hai chi nhánh cùng mean nhưng độ lệch chuẩn khác nhau có cơ cấu khách hàng rất khác."],
        ["Ghi nhớ", "Luôn đặt mean cạnh median. Chênh lệch lớn là dấu hiệu dữ liệu lệch hoặc có ngoại lai. Báo cáo kèm phân vị để người đọc thấy cả bức tranh."]
      ],
      vi_du: "Ngân hàng A có 10.000 khách hàng tiết kiệm, tổng số dư 800 tỷ đồng, tức bình quân 80 triệu/khách hàng. Nhưng median chỉ 5 triệu: một nửa khách hàng có dưới 5 triệu. Vài trăm khách hàng số dư hàng chục tỷ đã kéo trung bình lên.",
      sql: "",
      cau: [
        { q: "5 khách hàng có số dư (triệu đồng): 2, 3, 5, 10, 480. Median là bao nhiêu?",
          a: ["5 triệu", "100 triệu", "10 triệu", "3 triệu"],
          giai: "Xếp tăng dần, giá trị đứng giữa (thứ 3) là 5. Còn mean = 500 / 5 = 100 triệu, bị khách hàng 480 triệu kéo lên." },
        { q: "Mean số dư 80 triệu, median 5 triệu. Kết luận nào đúng nhất?",
          a: ["Phân phối lệch phải, vài khách hàng lớn kéo mean lên", "Phần lớn khách hàng có số dư khoảng 80 triệu", "Dữ liệu chắc chắn bị lỗi, cần xóa", "Phân phối đối xứng quanh 80 triệu"],
          giai: "Mean lớn hơn nhiều so với median là dấu hiệu điển hình của lệch phải. Đó là đặc điểm tự nhiên của số dư, chưa chắc là lỗi." },
        { q: "P90 dư nợ thẻ tín dụng là 30 triệu. Nghĩa là gì?",
          a: ["90% khách hàng có dư nợ thẻ dưới 30 triệu", "90% tổng dư nợ thuộc khách hàng trên 30 triệu", "Dư nợ thẻ trung bình là 30 triệu", "10% khách hàng có dư nợ dưới 30 triệu"],
          giai: "Phân vị 90 là mốc mà 90% quan sát nằm dưới. Nó nói về số khách hàng, không nói về tỷ trọng dư nợ hay mức trung bình." },
        { q: "Hai chi nhánh cùng số dư bình quân 50 triệu; X có độ lệch chuẩn 10 triệu, Y có 200 triệu. Nhận định nào hợp lý?",
          a: ["Y có khách hàng chênh lệch lớn, cần xem thêm median", "Hai chi nhánh có cơ cấu khách hàng giống nhau", "X có nhiều khách hàng lớn hơn Y", "Y chắc chắn có tổng số dư cao hơn"],
          giai: "Cùng mean nhưng độ lệch chuẩn khác xa nghĩa là mức phân tán khác nhau. Y có thể có vài khách hàng rất lớn và nhiều khách hàng rất nhỏ." }
      ]
    },
    { id: "b42", so: 42, ten: "Phân phối và ngoại lai",
      muc_tieu: "Phát hiện giá trị bất thường bằng biểu đồ, quy tắc IQR, z-score và quyết định cách xử lý.",
      the: [
        ["Histogram cho thấy hình dạng dữ liệu", "Histogram chia giá trị thành các khoảng và đếm số quan sát mỗi khoảng. Nhìn vào là biết dữ liệu lệch, có mấy đỉnh hay có điểm lạc xa."],
        ["Boxplot: hộp P25–P75 và râu", "Hộp chứa 50% quan sát ở giữa, vạch trong hộp là median. Điểm nằm ngoài râu được vẽ riêng: đó là ứng viên ngoại lai."],
        ["IQR = P75 – P25", "IQR là khoảng tứ phân vị. Quy tắc phổ biến: giá trị trên P75 + 1,5 × IQR hoặc dưới P25 – 1,5 × IQR là ngoại lai. Không cần giả định phân phối chuẩn."],
        ["z-score: cách trung bình bao xa", "z = (giá trị – mean) / độ lệch chuẩn. Thường |z| > 3 bị coi là bất thường, nhưng kém tin cậy khi dữ liệu lệch mạnh vì mean và độ lệch chuẩn bị kéo."],
        ["Ngoại lai: lỗi hay khách hàng đặc biệt?", "Trước khi xử lý, kiểm tra nguồn: sai đơn vị, sai mã loại khách hàng, nhập trùng? Nếu là khách hàng thật có giá trị lớn, đó là thông tin quý, không phải rác."],
        ["Ghi nhớ", "Không xóa ngoại lai theo phản xạ. Sửa nếu là lỗi; giữ và báo cáo riêng nếu là thật; dùng median hoặc đặt trần khi cần chỉ số ổn định."]
      ],
      vi_du: "Kho dữ liệu cho thấy một khách hàng cá nhân có số dư 2.000 tỷ đồng, trong khi P99 chỉ 20 tỷ. Kiểm tra thì đây là tài khoản doanh nghiệp bị gán nhầm loại khách hàng cá nhân. Sửa mã phân loại trước khi tính chỉ số bán lẻ.",
      sql: "",
      cau: [
        { q: "P25 = 10, P75 = 30 (triệu đồng). Theo quy tắc 1,5 × IQR, ngưỡng trên của ngoại lai là?",
          a: ["60 triệu", "45 triệu", "50 triệu", "30 triệu"],
          giai: "IQR = 30 – 10 = 20. Ngưỡng trên = 30 + 1,5 × 20 = 60 triệu. 45 là lỗi lấy 1,5 × 30." },
        { q: "Thu nhập có mean 20 triệu, độ lệch chuẩn 5 triệu. Khách hàng thu nhập 45 triệu có z-score bao nhiêu?",
          a: ["5", "9", "2,25", "25"],
          giai: "z = (45 – 20) / 5 = 5, tức cách trung bình 5 độ lệch chuẩn, vượt ngưỡng thường dùng |z| > 3." },
        { q: "Phát hiện một khoản vay tiêu dùng 50 tỷ đồng. Bước đầu tiên nên làm gì?",
          a: ["Kiểm tra nguồn: đơn vị, mã sản phẩm, loại khách hàng", "Xóa ngay vì chắc chắn là lỗi", "Giữ nguyên, không cần kiểm tra", "Thay bằng dư nợ trung bình"],
          giai: "Ngoại lai có thể là lỗi hoặc thật. Phải truy nguồn trước rồi mới quyết định sửa, giữ hay báo cáo riêng." },
        { q: "Vì sao z-score kém tin cậy để tìm ngoại lai trong số dư tiền gửi?",
          a: ["Dữ liệu lệch mạnh kéo cả mean và độ lệch chuẩn", "z-score chỉ dùng cho số âm", "z-score không tính được với số lớn", "Số dư tiền gửi không có trung bình"],
          giai: "z-score dựa trên mean và độ lệch chuẩn, cả hai đều bị ngoại lai kéo. Với dữ liệu lệch phải, quy tắc IQR dựa trên phân vị ổn định hơn." }
      ]
    },
    { id: "b43", so: 43, ten: "Tương quan không phải nhân quả",
      muc_tieu: "Phân biệt tương quan với nhân quả để không đề xuất sai hành động.",
      the: [
        ["Tương quan: hai biến đi cùng nhau", "Hệ số tương quan từ –1 đến 1 cho biết mức độ hai biến cùng tăng giảm. Nó không nói biến nào gây ra biến nào."],
        ["Biến gây nhiễu tạo tương quan giả", "Một yếu tố thứ ba tác động lên cả hai biến. Ví dụ thu nhập cao khiến khách hàng vừa dùng app nhiều vừa có số dư lớn."],
        ["Coi chừng nhân quả ngược chiều", "Có khi B gây ra A chứ không phải A gây ra B. Khách hàng nhiều sản phẩm ít rời bỏ, nhưng cũng có thể khách hàng gắn bó mới mua nhiều sản phẩm."],
        ["Thiên lệch do tự chọn", "Nếu nhóm được so sánh tự chọn tham gia, họ vốn đã khác. Khách hàng tự đăng ký ưu đãi thường là khách hàng tích cực sẵn."],
        ["Nhân quả cần nhóm đối chứng", "Cách chắc chắn nhất là thử nghiệm ngẫu nhiên: chia ngẫu nhiên nhóm nhận tác động và nhóm không nhận, rồi so sánh kết quả."],
        ["Ghi nhớ", "Thấy tương quan, hỏi ba câu: có biến gây nhiễu không, chiều ngược lại có đúng không, mẫu có tự chọn không. Chỉ nói 'gây ra' khi có đối chứng."]
      ],
      vi_du: "Khách hàng dùng app có số dư bình quân 60 triệu, khách hàng không dùng app chỉ 20 triệu. Kết luận 'app làm số dư tăng gấp 3' là vội. Khách hàng trẻ, thu nhập cao vừa thích dùng app vừa có số dư lớn. Cần so trong cùng nhóm thu nhập hoặc làm thử nghiệm.",
      sql: "",
      cau: [
        { q: "Khách hàng dùng app có số dư cao hơn. Biến nào có thể là biến gây nhiễu?",
          a: ["Thu nhập của khách hàng", "Màu giao diện app", "Số dư tiền gửi", "Số lần đăng nhập app"],
          giai: "Thu nhập ảnh hưởng cả việc dùng app lẫn số dư. Số dư và số lần đăng nhập chính là hai biến đang xét, không phải biến thứ ba." },
        { q: "Hệ số tương quan giữa số sản phẩm và tỷ lệ giữ chân là 0,7. Kết luận nào đúng?",
          a: ["Hai biến cùng chiều khá mạnh, chưa chứng minh nhân quả", "Bán thêm sản phẩm chắc chắn giảm rời bỏ 70%", "70% khách hàng có nhiều sản phẩm", "Hai biến không liên quan"],
          giai: "0,7 là tương quan dương khá mạnh. Nó không phải tỷ lệ phần trăm và không chứng minh bán thêm sản phẩm gây ra giữ chân." },
        { q: "Cách nào kiểm chứng tốt nhất 'gửi tin nhắn nhắc làm tăng giao dịch'?",
          a: ["Chia ngẫu nhiên nhóm nhận tin và nhóm đối chứng", "So giao dịch trước và sau khi gửi", "So khách hàng đọc tin với không đọc", "Hỏi ý kiến các chi nhánh"],
          giai: "Chia ngẫu nhiên loại bỏ khác biệt có sẵn. So trước–sau lẫn yếu tố mùa vụ; so người đọc với người không đọc bị thiên lệch tự chọn." },
        { q: "Chi nhánh nhiều nhân viên có lợi nhuận cao hơn. Giải thích nào là nhân quả ngược?",
          a: ["Chi nhánh lợi nhuận cao được cấp thêm nhân sự", "Nhân viên đông làm lợi nhuận tăng", "Chi nhánh ở thành phố lớn nên cả hai cao", "Số liệu nhân sự bị lỗi"],
          giai: "Nhân quả ngược: lợi nhuận cao dẫn tới được bổ sung nhân sự. Phương án 'ở thành phố lớn' là biến gây nhiễu, không phải nhân quả ngược." }
      ]
    },
    { id: "b44", so: 44, ten: "Chọn biểu đồ đúng",
      muc_tieu: "Chọn loại biểu đồ khớp với câu hỏi: xu hướng, so sánh, cơ cấu hay quan hệ.",
      the: [
        ["Xu hướng theo thời gian → đường", "Biểu đồ đường (line) cho thấy tăng giảm liên tục qua tháng, quý. Hợp với diễn biến tiền gửi, dư nợ, số người dùng hoạt động."],
        ["So sánh giữa các nhóm → cột", "Biểu đồ cột (bar) so độ lớn giữa vùng, chi nhánh, sản phẩm. Nhiều nhóm hoặc tên dài thì dùng thanh ngang và sắp xếp từ lớn đến nhỏ."],
        ["Cơ cấu → cột chồng 100%", "Tỷ trọng các phần trong tổng dùng cột chồng, nhất là khi so nhiều kỳ. Biểu đồ tròn chỉ ổn khi ít phần (3–4) và một thời điểm."],
        ["Quan hệ hai biến → phân tán", "Biểu đồ phân tán (scatter) đặt mỗi điểm theo hai giá trị, ví dụ số sản phẩm và số dư của từng khách hàng, để thấy xu hướng và điểm lạc."],
        ["Phân phối → histogram, boxplot", "Muốn biết dữ liệu dàn trải ra sao, lệch hay có ngoại lai, dùng histogram hoặc boxplot thay vì chỉ một con số trung bình."],
        ["Ghi nhớ", "Bắt đầu từ câu hỏi, không từ biểu đồ đẹp. Một biểu đồ một thông điệp; cần hai thông điệp thì vẽ hai biểu đồ."]
      ],
      vi_du: "Báo cáo CASA (tiền gửi không kỳ hạn): diễn biến 12 tháng dùng biểu đồ đường; CASA theo 6 vùng dùng thanh ngang sắp xếp giảm dần; tỷ trọng CASA trong tổng huy động qua 4 quý dùng cột chồng 100%. Ba câu hỏi, ba biểu đồ.",
      sql: "",
      cau: [
        { q: "Tỷ trọng thu phí theo 5 sản phẩm qua 4 quý nên dùng biểu đồ nào?",
          a: ["Cột chồng 100% theo quý", "4 biểu đồ tròn", "Biểu đồ đường một đường", "Biểu đồ phân tán"],
          giai: "Cơ cấu qua nhiều kỳ: cột chồng 100% đặt các quý cạnh nhau, dễ so. Bốn biểu đồ tròn buộc người xem so góc giữa các hình, rất khó." },
        { q: "Muốn xem số sản phẩm mỗi khách hàng có liên quan đến số dư không, dùng biểu đồ nào?",
          a: ["Biểu đồ phân tán", "Biểu đồ tròn", "Cột chồng 100%", "Biểu đồ đường theo tháng"],
          giai: "Quan hệ giữa hai biến số đo trên cùng khách hàng thể hiện tốt nhất bằng biểu đồ phân tán." },
        { q: "So sánh dư nợ của 25 chi nhánh, tên chi nhánh dài. Cách vẽ nào tốt nhất?",
          a: ["Thanh ngang, sắp xếp từ lớn đến nhỏ", "Cột đứng theo thứ tự mã chi nhánh", "Biểu đồ tròn 25 phần", "Biểu đồ đường nối 25 chi nhánh"],
          giai: "Thanh ngang đủ chỗ cho tên dài; sắp xếp giúp thấy ngay đầu và cuối bảng. Đường chỉ dùng cho trục thời gian liên tục." },
        { q: "Diễn biến số người dùng app hoạt động hằng tháng trong 24 tháng nên vẽ bằng?",
          a: ["Biểu đồ đường", "Biểu đồ tròn", "Biểu đồ phân tán", "Cột chồng 100%"],
          giai: "Xu hướng theo thời gian liên tục là việc của biểu đồ đường." }
      ]
    },
    { id: "b45", so: 45, ten: "Nguyên tắc thiết kế biểu đồ",
      muc_tieu: "Thiết kế biểu đồ mà người xem hiểu thông điệp trong 5 giây.",
      the: [
        ["Tiêu đề là kết luận", "Viết điều người xem cần biết, không chỉ mô tả nội dung. 'Dư nợ tiêu dùng giảm 3 tháng liên tiếp' tốt hơn 'Dư nợ tiêu dùng theo tháng'."],
        ["Bỏ trang trí thừa", "Bỏ hiệu ứng 3D, khung viền, lưới dày, nền màu. Mỗi nét không giúp đọc số là một nét gây nhiễu."],
        ["Màu để nhấn, không để tô", "Dùng màu xám cho phần nền và một màu nổi cho điểm cần chú ý, ví dụ chi nhánh giảm mạnh. Quá nhiều màu thì không gì nổi bật."],
        ["Biểu đồ cột: trục bắt đầu từ 0", "Độ dài cột thể hiện độ lớn, cắt trục sẽ phóng đại chênh lệch. Biểu đồ đường có thể không bắt đầu từ 0 nếu ghi rõ trục."],
        ["Ghi nhãn trực tiếp, đủ đơn vị", "Đặt nhãn số và tên chuỗi ngay trên biểu đồ thay vì bắt mắt dò chú giải. Luôn ghi đơn vị (tỷ đồng, %), kỳ dữ liệu và nguồn."],
        ["Ghi nhớ", "Thử 5 giây: đưa đồng nghiệp xem rồi hỏi họ thấy gì. Nếu câu trả lời khác tiêu đề, hãy sửa biểu đồ."]
      ],
      vi_du: "Biểu đồ cột cắt trục từ 950 tỷ: chi nhánh X 1.000 tỷ, chi nhánh Y 1.050 tỷ, nhìn như Y gấp đôi X. Thực tế Y chỉ hơn X 5%. Vẽ trục từ 0 và đặt tiêu đề 'Chi nhánh Y dẫn đầu dư nợ, hơn X 5%'.",
      sql: "",
      cau: [
        { q: "Tiêu đề nào tốt nhất cho biểu đồ số khách hàng theo phân khúc?",
          a: ["Khách hàng ưu tiên chỉ chiếm 5% nhưng tăng nhanh nhất", "Số khách hàng theo phân khúc", "Biểu đồ phân khúc khách hàng năm nay", "Phân khúc: phổ thông, khá giả, ưu tiên"],
          giai: "Tiêu đề kết luận nói ngay điều cần chú ý. Ba phương án còn lại chỉ mô tả biểu đồ có gì." },
        { q: "Biểu đồ cột tỷ lệ thẻ hoạt động có trục bắt đầu từ 90%. Cột 96% trông gấp 3 cột 92%. Chênh lệch thật là?",
          a: ["4 điểm phần trăm", "Gấp 3 lần", "200%", "6 điểm phần trăm"],
          giai: "Cắt trục ở 90% khiến hai cột chỉ còn phần 6 và 2. Chênh lệch thật là 96 – 92 = 4 điểm %. Biểu đồ cột nên bắt đầu từ 0." },
        { q: "Muốn nhấn mạnh 1 vùng sụt giảm trong 8 vùng, nên tô màu thế nào?",
          a: ["Vùng đó màu nổi, các vùng khác màu xám", "Mỗi vùng một màu khác nhau", "Tô tất cả màu đỏ", "Dùng hiệu ứng 3D cho vùng đó"],
          giai: "Màu dùng để dẫn mắt. Một màu nổi trên nền xám làm điểm cần chú ý hiện ra ngay; 8 màu buộc người xem phải dò." },
        { q: "Việc nào KHÔNG giúp biểu đồ dễ đọc hơn?",
          a: ["Thêm hiệu ứng 3D và nền họa tiết", "Ghi nhãn số trực tiếp trên cột", "Ghi rõ đơn vị và kỳ dữ liệu", "Sắp xếp cột theo độ lớn"],
          giai: "3D làm méo độ dài cột, nền họa tiết gây nhiễu. Ba việc còn lại đều giảm công sức đọc." }
      ]
    }
  ]
});

window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k11", so: 11, ten: "Rủi ro và mô hình",
  gioi_thieu: "Học xong, bạn đọc được chất lượng tín dụng bán lẻ, hiểu mô hình chấm điểm và biết cách giám sát mô hình.",
  bai: [
    { id: "b51", so: 51, ten: "Nợ xấu và phân loại nợ",
      muc_tieu: "Hiểu 5 nhóm nợ, cách tính tỷ lệ nợ xấu và vai trò cảnh báo của nợ nhóm 2.",
      the: [
        ["5 nhóm nợ theo số ngày quá hạn", "Cách phân loại phổ biến tại Việt Nam: nhóm 1 đủ tiêu chuẩn, nhóm 2 cần chú ý, nhóm 3 dưới tiêu chuẩn, nhóm 4 nghi ngờ, nhóm 5 có khả năng mất vốn."],
        ["Mốc ngày: 10 – 90 – 180 – 360", "Quá hạn dưới 10 ngày: nhóm 1; 10 đến dưới 90 ngày: nhóm 2; 90 đến dưới 180: nhóm 3; 180 đến dưới 360: nhóm 4; từ 360 ngày: nhóm 5."],
        ["Nợ xấu = nhóm 3 + 4 + 5", "Tỷ lệ nợ xấu = dư nợ nhóm 3 đến 5 / tổng dư nợ. Tính trên dư nợ, không tính trên số khoản vay."],
        ["Nợ nhóm 2 là đèn vàng", "Khoản vay quá hạn 10–89 ngày chưa là nợ xấu nhưng có thể trượt xuống. Nhóm 2 tăng hôm nay thường báo nợ xấu tăng 1–2 quý sau."],
        ["Mẫu số tăng nhanh che nợ xấu", "Dư nợ tăng mạnh làm tỷ lệ nợ xấu giảm tạm thời vì khoản vay mới chưa kịp quá hạn. Hãy xem cả số tuyệt đối và phân tích theo đợt giải ngân."],
        ["Ghi nhớ", "Theo dõi cùng lúc tỷ lệ nợ xấu, nợ nhóm 2 và số tuyệt đối. Nợ xấu là kết quả; nợ nhóm 2 và quá hạn sớm là tín hiệu."]
      ],
      vi_du: "Danh mục vay tiêu dùng 2.000 tỷ đồng: nhóm 2 là 80 tỷ, nhóm 3 đến 5 là 50 tỷ. Tỷ lệ nợ xấu 2,5%, nợ nhóm 2 là 4%. Nhóm 2 tăng từ 2% lên 4% trong một quý: cần siết phê duyệt và tăng nhắc nợ ngay.",
      sql: "",
      cau: [
        { q: "Tổng dư nợ 1.000 tỷ; nhóm 2: 40 tỷ, nhóm 3: 10 tỷ, nhóm 4: 5 tỷ, nhóm 5: 15 tỷ. Tỷ lệ nợ xấu?",
          a: ["3%", "7%", "2%", "1,5%"],
          giai: "Nợ xấu = nhóm 3 + 4 + 5 = 30 tỷ, chia 1.000 tỷ = 3%. 7% là lỗi cộng cả nhóm 2." },
        { q: "Khoản vay quá hạn 45 ngày thuộc nhóm nợ nào?",
          a: ["Nhóm 2", "Nhóm 1", "Nhóm 3", "Nhóm 4"],
          giai: "Quá hạn từ 10 đến dưới 90 ngày là nhóm 2 (cần chú ý), chưa phải nợ xấu." },
        { q: "Vì sao theo dõi nợ nhóm 2 quan trọng?",
          a: ["Là tín hiệu sớm, nợ xấu có thể tăng sau 1–2 quý", "Nhóm 2 đã là nợ xấu", "Nhóm 2 không bao giờ thành nợ xấu", "Nhóm 2 quyết định lãi suất cho vay"],
          giai: "Nhóm 2 là khoản vay đang trượt. Không xử lý, chúng sẽ sang nhóm 3 trở đi, nên đây là đèn vàng để hành động sớm." },
        { q: "Dư nợ tăng gấp đôi trong năm, nợ xấu tuyệt đối giữ nguyên, tỷ lệ nợ xấu giảm một nửa. Nên đọc thế nào?",
          a: ["Thận trọng: khoản vay mới chưa đủ thời gian để quá hạn", "Chất lượng tín dụng chắc chắn tốt lên gấp đôi", "Nợ xấu đã được xử lý hết", "Không cần theo dõi thêm"],
          giai: "Mẫu số phình nhanh làm tỷ lệ đẹp tạm thời. Cần theo dõi theo đợt giải ngân để biết khoản vay mới tốt hay xấu." }
      ]
    },
    { id: "b52", so: 52, ten: "Phân tích vintage",
      muc_tieu: "Đánh giá chất lượng khoản vay theo đợt giải ngân bằng số tháng trên sổ.",
      the: [
        ["Vintage = nhóm theo tháng giải ngân", "Gom các khoản vay giải ngân cùng tháng hoặc quý thành một vintage, giống cohort khách hàng nhưng áp dụng cho khoản vay."],
        ["MOB: số tháng trên sổ", "MOB (month on book) là số tháng kể từ giải ngân. MOB 6 nghĩa là khoản vay đã được 6 tháng."],
        ["Đo tỷ lệ quá hạn 30+ theo MOB", "Mỗi ô thường là tỷ lệ dư nợ (hoặc số khoản) quá hạn từ 30 ngày trở lên tại từng MOB. Vẽ mỗi vintage một đường."],
        ["So các vintage ở cùng MOB", "Vintage có đường cao hơn ở cùng MOB là chất lượng kém hơn. Đây là cách phát hiện chính sách phê duyệt bị nới lỏng."],
        ["Phát hiện sớm hơn tỷ lệ chung", "Tỷ lệ nợ xấu chung bị khoản vay cũ và dư nợ tăng nhanh che lấp. Vintage cho thấy đợt mới xấu đi ngay từ MOB 3–6."],
        ["Ghi nhớ", "Vintage là cohort của khoản vay. Hàng: đợt giải ngân; cột: MOB; giá trị: tỷ lệ quá hạn. Thấy vintage xấu, truy về chính sách và kênh của đợt đó."]
      ],
      vi_du: "Vintage quý 1 có tỷ lệ quá hạn 30+ ở MOB 6 là 1,5%; vintage quý 2 là 3%, gấp đôi. Quý 2 trùng lúc hạ điểm cắt phê duyệt và mở kênh đối tác mới. Đề xuất xem lại tiêu chí phê duyệt và tách kết quả theo kênh.",
      sql: "",
      cau: [
        { q: "Vintage giống cohort ở điểm nào?",
          a: ["Đều nhóm theo thời điểm bắt đầu, so ở cùng tuổi", "Đều chỉ dùng cho thẻ tín dụng", "Đều đo số dư tiền gửi", "Đều nhóm theo chi nhánh"],
          giai: "Cả hai nhóm theo thời điểm gia nhập (mở tài khoản hay giải ngân) và so sánh các nhóm ở cùng tuổi đời." },
        { q: "Khoản vay giải ngân cuối tháng 1, đến cuối tháng 7 cùng năm có MOB bao nhiêu?",
          a: ["6", "7", "1", "12"],
          giai: "MOB đếm số tháng kể từ giải ngân: từ cuối tháng 1 đến cuối tháng 7 là 6 tháng." },
        { q: "Vì sao không nên so vintage quý 1 ở MOB 12 với vintage quý 3 ở MOB 6?",
          a: ["Khoản vay càng lâu càng có thời gian để quá hạn", "Vì quý 3 luôn tốt hơn quý 1", "Vì MOB 12 không tính được", "Vì vintage chỉ so trong cùng quý"],
          giai: "Tỷ lệ quá hạn thường tăng dần theo MOB. So khác MOB là so khác tuổi, không công bằng; phải so ở cùng MOB." },
        { q: "Vintage quý 2 có tỷ lệ quá hạn ở MOB 6 gấp đôi quý 1. Hành động đầu tiên hợp lý?",
          a: ["Rà soát thay đổi chính sách, kênh trong quý 2", "Ngừng toàn bộ cho vay tiêu dùng", "Bỏ qua vì tỷ lệ nợ xấu chung vẫn thấp", "Tăng lãi suất toàn danh mục"],
          giai: "Vintage xấu gắn với một đợt cụ thể; truy xem đợt đó khác gì (điểm cắt, kênh, sản phẩm) để sửa đúng chỗ." }
      ]
    },
    { id: "b53", so: 53, ten: "Chấm điểm tín dụng (scorecard)",
      muc_tieu: "Hiểu mô hình chấm điểm bán lẻ, xác suất vỡ nợ và cách đánh giá mô hình.",
      the: [
        ["PD: xác suất vỡ nợ", "PD (probability of default) là xác suất khách hàng vỡ nợ trong 12 tháng tới; vỡ nợ thường được định nghĩa là quá hạn từ 90 ngày."],
        ["Application score: chấm khi xin vay", "Dùng thông tin hồ sơ: tuổi, thu nhập, nghề nghiệp, lịch sử tín dụng. Giúp quyết định duyệt hay từ chối và mức hạn mức."],
        ["Behavior score: chấm khi đang vay", "Dùng hành vi sau giải ngân: trả nợ đúng hạn, mức dùng hạn mức, biến động số dư. Phục vụ cảnh báo, điều chỉnh hạn mức, thu hồi nợ."],
        ["Điểm cắt: tăng trưởng hay rủi ro", "Hạ điểm cắt duyệt được nhiều hồ sơ hơn nhưng vỡ nợ cao hơn. Chọn điểm cắt dựa trên lợi nhuận sau chi phí rủi ro, không chỉ tỷ lệ duyệt."],
        ["Gini, AUC, KS đo khả năng phân biệt", "Mô hình tốt cho khách hàng xấu điểm thấp hơn khách hàng tốt. AUC là xác suất xếp đúng một cặp tốt–xấu; Gini = 2 × AUC – 1; KS là độ tách lớn nhất giữa hai nhóm."],
        ["Ghi nhớ", "Điểm số xếp hạng rủi ro, PD đo mức rủi ro. Gini cao chưa đủ: mô hình còn phải ổn định và khớp với tỷ lệ vỡ nợ thực tế."]
      ],
      vi_du: "Mô hình chấm điểm 1.000 hồ sơ. Đặt điểm cắt 600: duyệt 700 hồ sơ, tỷ lệ vỡ nợ dự kiến 3%. Hạ xuống 550: duyệt 850 hồ sơ nhưng vỡ nợ dự kiến 5%. Chọn phương án nào phải tính lợi nhuận sau chi phí rủi ro của cả hai.",
      sql: "",
      cau: [
        { q: "Mô hình có AUC = 0,75. Gini bằng bao nhiêu?",
          a: ["0,5", "0,75", "0,25", "1,5"],
          giai: "Gini = 2 × AUC – 1 = 2 × 0,75 – 1 = 0,5." },
        { q: "Gini của mô hình cao nghĩa là gì?",
          a: ["Mô hình phân biệt tốt khách hàng tốt và xấu", "Tỷ lệ nợ xấu của danh mục cao", "Mô hình duyệt được nhiều hồ sơ", "Khách hàng có điểm tín dụng cao"],
          giai: "Gini đo khả năng xếp hạng: khách hàng xấu nhận điểm thấp hơn khách hàng tốt. Nó không nói về mức nợ xấu hay tỷ lệ duyệt." },
        { q: "Muốn quyết định tăng hạn mức thẻ cho khách hàng đang dùng thẻ, nên dựa vào điểm nào?",
          a: ["Behavior score", "Application score", "Điểm khi mở tài khoản thanh toán", "Không cần điểm"],
          giai: "Khách hàng đang vay đã có lịch sử trả nợ và dùng hạn mức; behavior score dùng chính dữ liệu đó nên sát thực tế hơn." },
        { q: "Hạ điểm cắt phê duyệt thường dẫn đến điều gì?",
          a: ["Duyệt nhiều hơn nhưng tỷ lệ vỡ nợ tăng", "Duyệt ít hơn và nợ xấu giảm", "Gini của mô hình tăng", "Không thay đổi gì"],
          giai: "Điểm cắt thấp nhận thêm hồ sơ rủi ro hơn. Gini là đặc tính của mô hình, không đổi theo điểm cắt." }
      ]
    },
    { id: "b54", so: 54, ten: "Cảnh báo sớm (EWS)",
      muc_tieu: "Nhận diện tín hiệu khách hàng sắp gặp khó khăn để hành động trước khi quá hạn nặng.",
      the: [
        ["Cảnh báo sớm là gì", "Hệ thống cảnh báo sớm (EWS, early warning system) theo dõi tín hiệu xấu đi của khách hàng đang vay, trước khi họ quá hạn nặng."],
        ["Tín hiệu từ trả nợ", "Quá hạn vài ngày lặp lại, chỉ trả mức tối thiểu thẻ tín dụng nhiều kỳ liền, ngày trả muộn dần."],
        ["Tín hiệu từ dòng tiền", "Số dư tài khoản giảm mạnh, rút tiết kiệm trước hạn, ngừng nhận lương, dùng trên 90% hạn mức thẻ."],
        ["Kết hợp quy tắc và mô hình", "Quy tắc đơn giản, dễ giải thích (ví dụ trả tối thiểu 3 kỳ). Mô hình chấm điểm hành vi bắt được nhiều tín hiệu yếu cộng lại. Nên dùng cả hai."],
        ["Cảnh báo phải đi kèm hành động", "Mỗi mức cảnh báo cần người xử lý và việc cụ thể: nhắc nợ, tư vấn cơ cấu, giảm hạn mức. Cảnh báo không ai xử lý là vô ích."],
        ["Ghi nhớ", "Hành động sớm rẻ hơn thu hồi nợ. Đo hiệu quả bằng tỷ lệ khách hàng bị cảnh báo thực sự xấu đi và tỷ lệ báo động nhầm."]
      ],
      vi_du: "Quy tắc: dùng trên 90% hạn mức thẻ và trả tối thiểu 3 kỳ liên tiếp. Trong 500 khách hàng bị cảnh báo, 100 người quá hạn 30+ trong 6 tháng sau (20%), so với 2% ở nhóm còn lại. Quy tắc phân biệt tốt, đáng đưa vào danh sách nhắc nợ.",
      sql: "",
      cau: [
        { q: "Tín hiệu nào là cảnh báo sớm với khách hàng vay tiêu dùng?",
          a: ["Rút tiết kiệm trước hạn và số dư giảm mạnh", "Đăng ký thêm dịch vụ tin nhắn", "Trả nợ trước hạn", "Cập nhật số điện thoại mới"],
          giai: "Rút tiết kiệm trước hạn và số dư sụt cho thấy dòng tiền đang căng. Trả nợ trước hạn là tín hiệu tốt." },
        { q: "Vì sao nên kết hợp quy tắc và mô hình trong cảnh báo sớm?",
          a: ["Quy tắc dễ giải thích, mô hình bắt tín hiệu kết hợp", "Mô hình luôn sai nên cần quy tắc sửa", "Quy tắc thay thế hoàn toàn mô hình", "Chỉ để có nhiều cảnh báo hơn"],
          giai: "Quy tắc rõ ràng, dễ triển khai; mô hình tổng hợp nhiều tín hiệu yếu. Kết hợp vừa minh bạch vừa nhạy." },
        { q: "500 khách hàng bị cảnh báo, 100 người quá hạn sau đó. Tỷ lệ báo đúng là?",
          a: ["20%", "80%", "5%", "100%"],
          giai: "100 / 500 = 20% khách hàng bị cảnh báo thực sự xấu đi. 80% còn lại là báo động nhầm, cần theo dõi để tinh chỉnh quy tắc." },
        { q: "Khi nào hệ thống cảnh báo sớm không mang lại hiệu quả?",
          a: ["Không có người và quy trình xử lý cảnh báo", "Cảnh báo được gửi quá sớm", "Danh mục có quá ít khoản vay", "Dùng quy tắc đơn giản"],
          giai: "Giá trị của cảnh báo sớm nằm ở hành động sau đó. Danh sách không ai xử lý thì không giảm được tổn thất." }
      ]
    },
    { id: "b55", so: 55, ten: "Quản lý rủi ro mô hình",
      muc_tieu: "Biết các yêu cầu để dùng mô hình có trách nhiệm: chủ sở hữu, kiểm định, giám sát.",
      the: [
        ["Rủi ro mô hình là gì", "Là tổn thất khi mô hình sai, bị dùng sai mục đích hoặc đã lỗi thời. Một mô hình chấm điểm lệch có thể duyệt nhầm hàng nghìn khoản vay."],
        ["Mỗi mô hình cần chủ sở hữu", "Chủ sở hữu chịu trách nhiệm mô hình được dùng đúng mục đích, được giám sát và cập nhật. Không có chủ, mô hình dễ bị bỏ quên."],
        ["Kiểm định độc lập", "Trước khi dùng và định kỳ sau đó, một bên không tham gia xây mô hình kiểm tra dữ liệu, phương pháp, kết quả. Người xây không tự chấm bài mình."],
        ["PSI: độ ổn định của tổng thể", "PSI (population stability index) so phân phối điểm hiện tại với lúc xây mô hình. Quy ước hay dùng: dưới 0,1 ổn định; 0,1–0,25 cần theo dõi; trên 0,25 thay đổi lớn."],
        ["Theo dõi hiệu năng định kỳ", "Tính lại Gini, so xác suất vỡ nợ dự báo với tỷ lệ vỡ nợ thực tế. Hiệu năng giảm là dấu hiệu cần hiệu chỉnh hoặc xây lại."],
        ["Ghi nhớ", "Mô hình không đúng mãi. Khi môi trường thay đổi (khủng hoảng, chính sách mới, tệp khách hàng mới), phải kiểm định lại trước khi tiếp tục tin vào nó."]
      ],
      vi_du: "Mô hình chấm điểm xây trên dữ liệu trước dịch bệnh. Sau dịch, PSI của điểm số lên 0,3 và Gini giảm từ 0,55 xuống 0,35: tệp khách hàng đã khác, mô hình không còn phân biệt tốt. Cần tái kiểm định và hiệu chỉnh trước khi dùng tiếp.",
      sql: "",
      cau: [
        { q: "PSI dùng để theo dõi điều gì?",
          a: ["Phân phối hiện tại có lệch so với lúc xây mô hình", "Tỷ lệ nợ xấu của danh mục", "Lợi nhuận mô hình mang lại", "Số khách hàng được duyệt"],
          giai: "PSI so phân phối điểm hoặc biến đầu vào giữa hai thời điểm. PSI cao nghĩa là tổng thể khách hàng đã thay đổi." },
        { q: "PSI của điểm số tháng này là 0,3. Nên làm gì?",
          a: ["Điều tra nguyên nhân, cân nhắc kiểm định lại", "Không cần làm gì vì PSI dưới 1", "Xóa mô hình ngay lập tức", "Tăng điểm cắt gấp đôi"],
          giai: "Theo quy ước phổ biến, PSI trên 0,25 là thay đổi lớn. Cần tìm nguyên nhân và đánh giá lại mô hình, không phản ứng cực đoan." },
        { q: "Vì sao người xây mô hình không nên tự kiểm định mô hình của mình?",
          a: ["Dễ bỏ qua lỗi và giả định sai của chính mình", "Họ không hiểu mô hình", "Kiểm định không cần chuyên môn", "Người xây không được xem dữ liệu"],
          giai: "Kiểm định độc lập mang góc nhìn khách quan, phát hiện giả định sai mà người xây thường không thấy." },
        { q: "Gini mô hình giảm từ 0,55 xuống 0,35 sau một năm. Diễn giải đúng?",
          a: ["Khả năng phân biệt giảm, cần xem xét hiệu chỉnh", "Mô hình tốt hơn vì Gini thấp hơn", "Tỷ lệ nợ xấu giảm 20%", "Không ảnh hưởng gì"],
          giai: "Gini giảm nghĩa là mô hình xếp hạng khách hàng tốt–xấu kém đi, thường do môi trường hoặc tệp khách hàng đã thay đổi." }
      ]
    }
  ]
});

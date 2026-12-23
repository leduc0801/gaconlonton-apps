window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k12", so: 12, ten: "Truyền đạt và ra quyết định",
  gioi_thieu: "Học xong, bạn trình bày phân tích thuyết phục, thiết kế dashboard dùng được, đo đúng hiệu quả chiến dịch và tự lập lộ trình phát triển.",
  bai: [
    { id: "b56", so: 56, ten: "Kể chuyện bằng dữ liệu",
      muc_tieu: "Cấu trúc bài trình bày phân tích để người nghe nắm kết luận ngay.",
      the: [
        ["Kim tự tháp: kết luận trước", "Người ra quyết định bận. Nói câu trả lời ngay từ đầu, sau đó mới đưa luận cứ và số liệu chứng minh."],
        ["Bối cảnh – Vấn đề – Phát hiện – Đề xuất", "Khung bốn bước giúp người nghe theo kịp: chuyện gì đang xảy ra, vì sao đáng lo, ta tìm thấy gì, nên làm gì."],
        ["Mỗi slide một thông điệp", "Tiêu đề slide là một câu kết luận. Đọc liền các tiêu đề phải ra được câu chuyện hoàn chỉnh."],
        ["Ba luận cứ là đủ", "Chọn ba phát hiện mạnh nhất ủng hộ kết luận. Phần còn lại để ở phụ lục."],
        ["Đề xuất cụ thể, có con số", "Nói rõ làm gì, cho ai, khi nào, kỳ vọng bao nhiêu. 'Tăng cường giữ chân' chưa phải là đề xuất."],
        ["Ghi nhớ", "Nếu người nghe chỉ nhớ một câu, đó là câu nào? Viết câu đó trước, rồi xây bài trình bày quanh nó."]
      ],
      vi_du: "Mở đầu: 'Đề xuất giữ chân 1.500 khách hàng ưu tiên vừa rớt hạng, bảo vệ khoảng 300 tỷ đồng tiền gửi.' Tiếp theo ba luận cứ: nhóm rớt hạng có tỷ lệ rời bỏ gấp 4 lần, tập trung ở 3 vùng, và phản hồi tốt với ưu đãi lãi suất trong thử nghiệm.",
      sql: "",
      cau: [
        { q: "Câu mở đầu nào tốt nhất cho bài phân tích tiền gửi không kỳ hạn (CASA)?",
          a: ["CASA giảm 2 điểm %, đề xuất ưu đãi nhận lương", "Hôm nay tôi trình bày về CASA", "Định nghĩa và cách tính CASA", "Có nhiều yếu tố tác động đến CASA"],
          giai: "Câu mở đầu tốt nêu ngay phát hiện và đề xuất. Các câu khác chỉ giới thiệu chủ đề, người nghe chưa biết cần quyết định gì." },
        { q: "Nguyên tắc kim tự tháp yêu cầu gì?",
          a: ["Kết luận trước, luận cứ sau", "Số liệu chi tiết trước, kết luận cuối", "Mỗi slide càng nhiều số càng tốt", "Kể theo thứ tự thời gian làm việc"],
          giai: "Đặt kết luận lên đầu giúp người bận nắm ý chính ngay; luận cứ theo sau để chứng minh." },
        { q: "Đề xuất nào đủ cụ thể?",
          a: ["Gọi 1.500 khách hàng rớt hạng trong tháng 2, giữ 60%", "Tăng cường giữ chân khách hàng", "Cần quan tâm hơn đến khách hàng ưu tiên", "Nghiên cứu thêm về rời bỏ"],
          giai: "Đề xuất tốt nói làm gì, cho ai, khi nào và kỳ vọng bao nhiêu. Ba phương án còn lại không giao việc hay đo được." },
        { q: "Đọc liền các tiêu đề slide mà không hiểu câu chuyện. Vấn đề nằm ở đâu?",
          a: ["Tiêu đề chỉ mô tả, không phải kết luận", "Slide quá ít số liệu", "Bài trình bày quá ngắn", "Thiếu hình ảnh minh họa"],
          giai: "Mỗi tiêu đề nên là một câu kết luận. Tiêu đề mô tả như 'Số dư theo vùng' không truyền được thông điệp." }
      ]
    },
    { id: "b57", so: 57, ten: "Thiết kế dashboard",
      muc_tieu: "Thiết kế dashboard mà người dùng mở hằng ngày và ra quyết định được.",
      the: [
        ["Bắt đầu từ người dùng", "Ai mở dashboard, họ cần quyết định gì, bao lâu xem một lần? Lãnh đạo, giám đốc chi nhánh và chuyên viên quan hệ khách hàng cần những thứ khác nhau."],
        ["Bố cục: KPI → xu hướng → chi tiết", "Trên cùng là vài chỉ số chính so kế hoạch; giữa là xu hướng; dưới là bảng chi tiết để đào sâu. Mắt đọc từ trên xuống, trái sang phải."],
        ["Ít chỉ số, đúng chỉ số", "5–7 KPI (chỉ số hiệu quả chính) là đủ cho một màn hình. Thêm chỉ số không ai dùng chỉ làm loãng thông điệp."],
        ["Có mốc so sánh và ngưỡng màu", "Mỗi con số cần mốc so: kế hoạch, cùng kỳ. Màu xanh, vàng, đỏ theo ngưỡng giúp thấy ngay chỗ cần xử lý."],
        ["Bộ lọc và định nghĩa rõ", "Cho lọc theo kỳ, vùng, sản phẩm. Ghi chú định nghĩa chỉ số và ngày dữ liệu để mọi người hiểu cùng một con số."],
        ["Ghi nhớ", "Dashboard tốt trả lời câu hỏi thường xuyên của một nhóm người dùng cụ thể. Theo dõi ai dùng, dùng phần nào để bỏ phần thừa."]
      ],
      vi_du: "Dashboard giám đốc chi nhánh: hàng trên là 5 KPI (huy động, dư nợ, tiền gửi không kỳ hạn, nợ xấu, khách hàng mới) so kế hoạch, tô màu theo ngưỡng; giữa là xu hướng 12 tháng; dưới là 3 phòng giao dịch tốt nhất và 3 kém nhất để biết nơi cần hỗ trợ.",
      sql: "",
      cau: [
        { q: "Dashboard cho lãnh đạo khác dashboard cho chuyên viên quan hệ khách hàng thế nào?",
          a: ["Lãnh đạo xem KPI tổng; chuyên viên xem danh sách khách hàng", "Hai bên dùng chung một dashboard là tốt nhất", "Lãnh đạo cần nhiều bảng chi tiết hơn", "Chuyên viên chỉ cần biểu đồ tròn"],
          giai: "Người dùng khác nhau ra quyết định khác nhau: lãnh đạo phân bổ nguồn lực, chuyên viên quyết định hôm nay gọi cho ai." },
        { q: "Bố cục nào hợp lý cho dashboard?",
          a: ["KPI chính ở trên, xu hướng ở giữa, chi tiết ở dưới", "Bảng chi tiết ở trên cùng", "Biểu đồ trang trí ở giữa", "Sắp xếp ngẫu nhiên cho sinh động"],
          giai: "Người xem cần câu trả lời nhanh trước, đào sâu sau. Bố cục từ tổng quan đến chi tiết theo đúng thứ tự đó." },
        { q: "Dashboard có 30 chỉ số trên một màn hình. Vấn đề chính là gì?",
          a: ["Loãng thông điệp, người dùng không biết nhìn đâu", "Quá ít thông tin", "Dashboard sẽ chạy nhanh hơn", "Không có vấn đề gì"],
          giai: "Quá nhiều chỉ số làm mất trọng tâm. Chọn 5–7 KPI gắn với quyết định, phần còn lại đưa vào trang chi tiết." },
        { q: "Ô 'Dư nợ: 1.200 tỷ' trên dashboard còn thiếu gì quan trọng nhất?",
          a: ["Mốc so sánh như kế hoạch hoặc cùng kỳ", "Hiệu ứng 3D", "Màu nền nổi bật", "Phông chữ lớn hơn"],
          giai: "Một con số đứng một mình không cho biết tốt hay xấu. Cần so với kế hoạch, cùng kỳ để biết có phải hành động không." }
      ]
    },
    { id: "b58", so: 58, ten: "Thử nghiệm A/B và đánh giá chiến dịch",
      muc_tieu: "Đo hiệu quả thật của chiến dịch bằng nhóm đối chứng và mức tăng.",
      the: [
        ["Nhóm thử nghiệm và nhóm đối chứng", "Chia ngẫu nhiên khách hàng: nhóm thử nghiệm nhận ưu đãi, nhóm đối chứng không. Vì chia ngẫu nhiên, khác biệt kết quả là do ưu đãi."],
        ["Đo mức tăng (uplift), không đo số thô", "Uplift = kết quả nhóm thử nghiệm – kết quả nhóm đối chứng. Doanh số thô gồm cả phần khách hàng tự làm dù không có chiến dịch."],
        ["Đủ cỡ mẫu", "Nhóm quá nhỏ cho kết quả dao động ngẫu nhiên. Chênh lệch mong đợi càng nhỏ, cần mẫu càng lớn để tin được."],
        ["Đủ thời gian, chạy cùng lúc", "Chạy đủ lâu để vượt qua biến động ngày, tuần. Hai nhóm chạy cùng thời điểm nên mùa vụ tác động như nhau."],
        ["Tính cả chi phí", "Hiệu quả = giá trị tăng thêm – chi phí ưu đãi. Uplift dương nhưng lỗ sau chi phí thì chiến dịch vẫn không đáng làm."],
        ["Ghi nhớ", "Không có nhóm đối chứng thì không biết chiến dịch có tác dụng hay không. Giữ lại một phần nhỏ (ví dụ 10%) làm đối chứng trong mọi chiến dịch."]
      ],
      vi_du: "Gửi ưu đãi kích hoạt thẻ cho 9.000 khách hàng, giữ 1.000 khách hàng làm đối chứng. Nhóm thử nghiệm kích hoạt 30%, nhóm đối chứng 20%. Uplift 10 điểm %, tức 900 thẻ kích hoạt nhờ chiến dịch, không phải 2.700 thẻ như báo cáo thô.",
      sql: "",
      cau: [
        { q: "Nhóm nhận ưu đãi có 15% gửi tiết kiệm, nhóm đối chứng 12%. Uplift là bao nhiêu?",
          a: ["3 điểm %", "15%", "25%", "12%"],
          giai: "Uplift = 15% – 12% = 3 điểm %. Tương đương tăng tương đối 25% (3 / 12); còn 15% chỉ là con số thô." },
        { q: "Vì sao cần nhóm đối chứng?",
          a: ["Để tách phần khách hàng tự làm dù không có chiến dịch", "Để tiết kiệm chi phí gửi tin", "Để có thêm khách hàng tham gia", "Vì nhóm đối chứng luôn mua nhiều hơn"],
          giai: "Một phần khách hàng vẫn hành động dù không nhận ưu đãi. Nhóm đối chứng cho biết mức nền đó." },
        { q: "Chọn nhóm đối chứng thế nào là đúng?",
          a: ["Chia ngẫu nhiên từ cùng tập khách hàng", "Lấy khách hàng không mở tin nhắn", "Lấy khách hàng ở chi nhánh khác", "Lấy khách hàng của năm ngoái"],
          giai: "Chỉ chia ngẫu nhiên mới bảo đảm hai nhóm giống nhau. Các cách khác tạo ra nhóm vốn đã khác, làm sai kết quả." },
        { q: "Chiến dịch tạo thêm 900 thẻ kích hoạt, mỗi thẻ mang lại 200.000 đồng/năm, chi phí ưu đãi 270 triệu đồng. Kết luận năm đầu?",
          a: ["Lỗ 90 triệu, cần xem lại", "Lãi 180 triệu", "Lãi 90 triệu", "Hòa vốn"],
          giai: "Giá trị tăng thêm = 900 × 200.000 = 180 triệu đồng, thấp hơn chi phí 270 triệu, lỗ 90 triệu năm đầu. Cần xét thêm giá trị các năm sau." }
      ]
    },
    { id: "b59", so: 59, ten: "Làm việc với các bên liên quan",
      muc_tieu: "Phối hợp với đơn vị kinh doanh để làm đúng yêu cầu, đúng hạn, ít phải làm lại.",
      the: [
        ["Làm rõ yêu cầu trước khi làm", "Hỏi: kết quả dùng để quyết định gì, ai dùng, cần khi nào, chi tiết đến mức nào. Mười phút hỏi tiết kiệm nhiều ngày làm lại."],
        ["Chốt định nghĩa và phạm vi", "Thống nhất định nghĩa chỉ số (khách hàng hoạt động là gì), kỳ dữ liệu, phạm vi sản phẩm, đơn vị. Ghi lại để hai bên cùng tham chiếu."],
        ["Chia sẻ bản nháp sớm", "Gửi bản nháp thô sau một ngày để xác nhận hướng đi. Phát hiện hiểu sai sớm rẻ hơn nhiều so với lúc nộp bản cuối."],
        ["Báo sớm khi có nguy cơ trễ", "Báo ngay khi dữ liệu thiếu hay cần thêm thời gian, kèm phương án. Im lặng đến hạn mới báo là mất niềm tin."],
        ["Ghi chú nguồn và logic", "Lưu câu truy vấn, nguồn dữ liệu, giả định. Lần sau làm nhanh hơn, người khác kiểm tra được, con số giải thích được."],
        ["Ghi nhớ", "Bốn thứ cần chốt khi nhận yêu cầu: mục đích, định nghĩa, phạm vi dữ liệu, thời hạn. Sau đó: nháp sớm, cập nhật đều, lưu lại cách làm."]
      ],
      vi_du: "Đơn vị sản phẩm cần 'số khách hàng vay tiêu dùng'. Người phân tích hỏi lại: tính khách hàng còn dư nợ hay có giải ngân trong kỳ, tại ngày nào, có gồm thẻ tín dụng không. Gửi bản nháp sau một ngày, phát hiện họ cần chia theo vùng; sửa ngay thay vì làm lại cả tuần.",
      sql: "",
      cau: [
        { q: "Bốn thông tin cần chốt khi nhận một yêu cầu dữ liệu là gì?",
          a: ["Mục đích, định nghĩa, phạm vi dữ liệu, thời hạn", "Màu sắc, phông chữ, logo, số trang", "Công cụ, ngôn ngữ, máy chủ, định dạng file", "Số trang, số biểu đồ, số bảng, số slide"],
          giai: "Bốn yếu tố này quyết định làm đúng hay không. Hình thức trình bày hay công cụ là chuyện sau." },
        { q: "Vì sao nên gửi bản nháp sớm?",
          a: ["Phát hiện hiểu sai khi còn dễ sửa", "Để người yêu cầu làm thay", "Để kéo dài thời gian làm", "Vì bản nháp không cần chính xác"],
          giai: "Bản nháp giúp xác nhận hướng đi. Sửa ở ngày đầu rẻ hơn nhiều so với làm lại cả tuần." },
        { q: "Hai đơn vị báo cáo số khách hàng hoạt động khác nhau. Nguyên nhân thường gặp nhất?",
          a: ["Khác định nghĩa hoặc ngày dữ liệu", "Một bên cố tình làm sai", "Máy tính tính toán sai", "Dữ liệu ngân hàng luôn không chính xác"],
          giai: "Phần lớn chênh lệch đến từ định nghĩa, kỳ, phạm vi khác nhau. Chốt định nghĩa từ đầu sẽ tránh được." },
        { q: "Còn 2 ngày đến hạn mà dữ liệu nguồn chưa có. Nên làm gì?",
          a: ["Báo ngay kèm phương án thay thế hoặc hạn mới", "Im lặng và cố làm cho kịp", "Gửi số ước đoán không ghi chú", "Đợi đến hạn rồi báo"],
          giai: "Báo sớm kèm phương án giúp người yêu cầu chủ động điều chỉnh. Số ước đoán không ghi chú có thể dẫn đến quyết định sai." }
      ]
    },
    { id: "b60", so: 60, ten: "Tổng kết và lộ trình tiếp theo",
      muc_tieu: "Tự đánh giá bốn nhóm năng lực và chọn hướng đào sâu tiếp theo.",
      the: [
        ["Bốn nhóm năng lực", "Nghiệp vụ ngân hàng bán lẻ, tư duy phân tích, công cụ dữ liệu (SQL, Excel, Python) và truyền đạt. Người phân tích giỏi cần đủ cả bốn, không chỉ giỏi công cụ."],
        ["Nghiệp vụ: hiểu dòng tiền", "Biên lãi thuần (NIM), giá điều chuyển vốn (FTP), tỷ lệ chi phí trên thu nhập (CIR), phân khúc, nợ xấu. Hiểu chúng giúp đặt đúng câu hỏi và nhận ra số sai."],
        ["Tư duy dẫn đường cho công cụ", "Câu hỏi rõ, cây vấn đề, giả thuyết quyết định cần lấy dữ liệu gì; SQL và Excel giúp lấy nhanh và đúng. Thiếu tư duy, công cụ chỉ sinh ra bảng số."],
        ["Chọn một mảng đào sâu", "Rủi ro tín dụng, khách hàng và phân khúc, kênh số, hay tự động hóa báo cáo. Chọn theo công việc hiện tại và điểm mạnh của bạn."],
        ["Học bằng một dự án thật", "Chọn một câu hỏi kinh doanh thật, đi hết vòng: câu hỏi → dữ liệu → phân tích → đề xuất → trình bày. Một dự án dạy nhiều hơn mười bài đọc."],
        ["Ghi nhớ", "Tự chấm 1–5 cho bốn nhóm năng lực, cải thiện trước nhóm điểm thấp mà ảnh hưởng lớn nhất đến công việc. Đánh giá lại sau ba tháng."]
      ],
      vi_du: "Dự án gợi ý: phân tích dịch chuyển phân khúc khách hàng trong 12 tháng, tìm nhóm ưu tiên bị rớt hạng, ước tính tiền gửi có nguy cơ mất, đề xuất chương trình giữ chân và kiểm chứng bằng thử nghiệm A/B với 10% nhóm đối chứng.",
      sql: "",
      cau: [
        { q: "Bạn được hỏi 'Vì sao dư nợ tiêu dùng giảm?'. Bước đầu tiên hợp lý?",
          a: ["Làm rõ mục đích và lập cây chỉ số dư nợ", "Viết ngay câu SQL lấy toàn bộ dữ liệu", "Vẽ dashboard 30 chỉ số", "Gửi số dư cuối tháng cho người hỏi"],
          giai: "Câu hỏi rõ và cây chỉ số (số khách hàng vay × dư nợ bình quân) chỉ ra cần dữ liệu gì, tránh lan man." },
        { q: "Muốn biết các khoản vay giải ngân tháng 5 có xấu hơn tháng 4 không, dùng phân tích nào?",
          a: ["Vintage", "RFM", "Phễu chuyển đổi", "Biểu đồ tròn"],
          giai: "Vintage so chất lượng khoản vay theo đợt giải ngân ở cùng số tháng trên sổ." },
        { q: "Muốn khẳng định chương trình ưu đãi làm tăng số dư, cần gì?",
          a: ["Nhóm đối chứng chọn ngẫu nhiên", "Tương quan cao giữa ưu đãi và số dư", "Số dư tăng sau chương trình", "Ý kiến tích cực của chi nhánh"],
          giai: "Tương quan hay so trước–sau không chứng minh nhân quả. Chỉ so với nhóm đối chứng ngẫu nhiên mới tách được tác động của ưu đãi." },
        { q: "Tính số dư tháng của khách hàng từ bảng số dư ngày. Cách nào đúng?",
          a: ["Lấy bình quân các ngày hoặc số dư cuối kỳ", "Cộng số dư của tất cả các ngày", "Lấy số dư cao nhất trong tháng", "Lấy số dư ngày đầu tháng nhân 30"],
          giai: "Số dư là dữ liệu chụp theo ngày, không cộng dồn theo thời gian. Dùng bình quân ngày hoặc cuối kỳ tùy mục đích." }
      ]
    }
  ]
});

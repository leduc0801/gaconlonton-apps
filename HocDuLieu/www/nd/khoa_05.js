window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k05", so: 5, ten: "Tư duy phân tích",
  gioi_thieu: "Học xong khoá này bạn biến yêu cầu mơ hồ thành câu hỏi rõ, phân rã vấn đề, kiểm chứng giả thuyết, so sánh đúng và viết insight có hành động.",
  bai: [
    { id: "b21", so: 21, ten: "Đặt đúng câu hỏi",
      muc_tieu: "Biến một yêu cầu mơ hồ thành câu hỏi phân tích cụ thể, đo được và gắn với một quyết định kinh doanh.",
      the: [
        ["Chưa rõ câu hỏi, chưa viết truy vấn", "Người giao việc thường nêu chủ đề như \"xem tình hình thẻ\". Lao ngay vào lấy số dễ ra báo cáo dày mà không trả lời điều cần, rồi phải làm lại."],
        ["Ai dùng? Quyết định gì? Khi nào?", "Ai dùng quyết định mức chi tiết. Quyết định gì là câu quan trọng nhất. Cần trong 2 giờ thì làm số định hướng, trong 2 tuần thì phân tích sâu."],
        ["Cụ thể, đo được, gắn hành động", "Câu hỏi tốt nêu rõ chỉ tiêu, đối tượng, kỳ, mốc so sánh; chỉ tiêu có định nghĩa và dữ liệu; câu trả lời khác nhau dẫn tới lựa chọn khác nhau."],
        ["Muốn biết hay cần biết?", "Thử hỏi: nếu kết quả là A thì làm gì, là B thì làm gì? Hai hành động giống nhau thì đó chỉ là muốn biết, nên để sau."],
        ["Doanh số = thẻ active × chi tiêu/thẻ", "Tách chỉ tiêu thành cấu phần để câu hỏi hẹp dần về đúng chỗ có vấn đề."],
        ["Tránh câu hỏi chứa sẵn đáp án", "\"Chứng minh chiến dịch X hiệu quả\" dễ dẫn tới chọn số theo ý muốn. Hãy hỏi \"chiến dịch X tạo thêm bao nhiêu so với nhóm đối chứng?\"."],
        ["Ghi nhớ", "Hỏi lại Ai dùng, Quyết định gì, Khi nào cần. Gửi lại 3–4 dòng xác nhận câu hỏi, phạm vi, hạn trả trước khi bắt tay làm."]
      ],
      vi_du: "Yêu cầu \"phân tích thẻ cho anh\". Hỏi lại: dùng cho họp quý, để chọn nhóm khách hàng tung ưu đãi quý 4, cần trước thứ Sáu. Viết lại: \"Vì sao doanh số thẻ tín dụng quý 3 giảm 10% so quý 2, tập trung ở phân khúc nào, để chọn nhóm kích hoạt quý 4?\"",
      sql: "",
      cau: [
        { q: "Số thẻ active quý 2 là 50.000, quý 3 là 45.000; chi tiêu bình quân mỗi thẻ active đều 8 triệu. Doanh số giảm do đâu?",
          a: ["Toàn bộ do số thẻ active giảm", "Do chi tiêu mỗi thẻ giảm", "Do cả hai yếu tố như nhau", "Không xác định được"],
          giai: "Doanh số từ 400 tỷ xuống 360 tỷ (−10%), đúng bằng mức giảm số thẻ active; chi tiêu mỗi thẻ không đổi. Câu hỏi tiếp: 5.000 thẻ ngừng dùng là ai?" },
        { q: "Nhận yêu cầu \"phân tích huy động cho anh\", câu nào quan trọng nhất cần hỏi lại?",
          a: ["Kết quả dùng để quyết định gì?", "Nên dùng công cụ nào vẽ biểu đồ?", "Có cần lấy toàn bộ dữ liệu lịch sử?", "Báo cáo nên dài bao nhiêu trang?"],
          giai: "Biết quyết định cần đưa ra thì mới biết chỉ tiêu, phạm vi và độ sâu phù hợp. Các câu kia chỉ là chi tiết trình bày." },
        { q: "Phép thử nào giúp phân biệt \"muốn biết\" với \"cần biết\"?",
          a: ["Kết quả A hay B có dẫn tới hành động khác?", "Dữ liệu có sẵn trong kho không?", "Lãnh đạo cấp nào yêu cầu?", "Câu hỏi có chứa con số không?"],
          giai: "Nếu dù kết quả thế nào cũng làm như nhau, câu hỏi chưa gắn với quyết định, chỉ là muốn biết." },
        { q: "\"Hãy chứng minh chiến dịch X hiệu quả\" là câu hỏi mắc lỗi gì?",
          a: ["Chứa sẵn đáp án, dễ chọn số theo ý muốn", "Quá hẹp, không đủ dữ liệu", "Không có kỳ so sánh nên không tính được", "Không có lỗi, đây là câu hỏi tốt"],
          giai: "Nên hỏi trung lập: chiến dịch X tạo thêm bao nhiêu so với nhóm đối chứng không tham gia?" }
      ]
    },
    { id: "b22", so: 22, ten: "MECE & cây vấn đề",
      muc_tieu: "Phân rã vấn đề thành các nhánh không trùng, không sót và lập cây chỉ số để tìm đúng chỗ số liệu thay đổi.",
      the: [
        ["MECE: không trùng, không sót", "MECE (Mutually Exclusive, Collectively Exhaustive): mỗi khách hàng hay mỗi đồng số dư thuộc đúng một nhánh, và cộng các nhánh ra đúng tổng."],
        ["Kiểm tra: cộng nhánh có bằng tổng?", "Chia theo tuổi \"dưới 25 / 25–40 / 41–60 / trên 60\" là MECE. Chia \"khách hàng trẻ / có vay / ưu tiên\" thì vừa trùng vừa sót. Có thể thêm nhánh \"Khác\"."],
        ["Cây vấn đề: chia đến khi đo được", "Tách câu hỏi lớn thành câu hỏi nhỏ, đến khi mỗi nhánh cuối trả lời được bằng một truy vấn hoặc một bảng số."],
        ["Tách cộng và tách nhân", "Tách cộng theo cấu thành: dư nợ = mua nhà + ô tô + tiêu dùng... Tách nhân theo động lực: dư nợ = số khách hàng vay × dư nợ bình quân mỗi khách hàng."],
        ["Không cộng dồn chỉ số tỷ lệ", "Dư nợ bình quân mỗi khách hàng hay tỷ lệ nợ xấu của các chi nhánh không cộng được. Tính lại từ tử số và mẫu số tổng."],
        ["Mỗi cấp một tiêu chí chia", "Trộn \"theo kênh\" và \"theo sản phẩm\" ở cùng một cấp làm cộng lại lớn hơn tổng. Dừng ở cấp có dữ liệu và có người hành động được."],
        ["Ghi nhớ", "MECE kiểm tra bằng phép cộng. Cây chỉ số lượng hóa đóng góp từng nhánh vào thay đổi tổng, và mỗi nhánh nên gắn với một đơn vị chịu trách nhiệm."]
      ],
      vi_du: "Tháng 9: 5.000 khách hàng vay × 100 triệu = 500 tỷ. Tháng 10: 5.000 + 300 mới − 500 tất toán = 4.800 khách hàng × 110 triệu = 528 tỷ. Do số khách hàng: −200 × 100 triệu = −20 tỷ. Do dư nợ bình quân: 4.800 × 10 triệu = +48 tỷ. Cộng +28 tỷ, khớp.",
      sql: "",
      cau: [
        { q: "Đầu kỳ 2.000 khách hàng vay, bình quân 200 triệu; cuối kỳ 2.200 khách hàng, bình quân 190 triệu. Phần thay đổi do số khách hàng?",
          a: ["+40 tỷ", "+18 tỷ", "−22 tỷ", "+38 tỷ"],
          giai: "(2.200 − 2.000) × 200 triệu = +40 tỷ. Phần do bình quân = 2.200 × (−10 triệu) = −22 tỷ. Tổng +18 tỷ, khớp 418 − 400." },
        { q: "Cách chia khách hàng nào là MECE?",
          a: ["Theo tuổi: dưới 25, 25–40, 41–60, trên 60", "Khách hàng trẻ, khách hàng có vay, khách hàng ưu tiên", "Theo kênh và theo sản phẩm ở cùng cấp", "Khách hàng có app, khách hàng có thẻ"],
          giai: "Các nhóm tuổi không chồng nhau và phủ hết mọi khách hàng. Các cách còn lại có người thuộc nhiều nhóm hoặc không thuộc nhóm nào." },
        { q: "Chi nhánh A có tỷ lệ nợ xấu 2%, chi nhánh B 4%. Tỷ lệ nợ xấu chung của hai chi nhánh là bao nhiêu?",
          a: ["Chưa đủ dữ liệu, cần dư nợ từng chi nhánh", "3%", "6%", "4%"],
          giai: "Tỷ lệ chung = tổng nợ xấu / tổng dư nợ. Nếu A có dư nợ lớn hơn nhiều, kết quả sẽ gần 2% hơn; không lấy trung bình hay cộng." },
        { q: "Phân tích huy động chỉ gồm CASA và tiết kiệm, tổng không khớp báo cáo. Đây là lỗi gì?",
          a: ["Sót nhánh, ví dụ chứng chỉ tiền gửi", "Trùng nhánh", "Cây quá sâu", "Cộng dồn chỉ số tỷ lệ"],
          giai: "Thiếu một số sản phẩm huy động nên cộng các nhánh không ra tổng: vi phạm phần \"không sót\" của MECE." }
      ]
    },
    { id: "b23", so: 23, ten: "Tư duy giả thuyết",
      muc_tieu: "Đặt giả thuyết trước rồi chỉ lấy đúng dữ liệu cần để chứng minh hoặc bác bỏ, giúp phân tích nhanh và tập trung.",
      the: [
        ["Giả thuyết: câu trả lời tạm thời", "Một nguyên nhân cụ thể, kiểm chứng được. Thay vì kéo 30 bảng số, chỉ lấy dữ liệu cần để chứng minh hoặc bác bỏ nó."],
        ["Tránh \"đun sôi đại dương\"", "Phân tích mọi chiều, mọi chỉ tiêu mất nhiều ngày mà không ra kết luận. Giả thuyết cho biết cần dữ liệu gì và khi nào dừng."],
        ["Cụ thể, bác bỏ được, gắn hành động", "\"Do thị trường khó khăn\" không kiểm chứng được. \"Khách hàng khá giả không tái tục tiền gửi đáo hạn\" thì kiểm chứng được."],
        ["Viết \"nếu đúng thì sẽ thấy gì\"", "Mỗi dấu hiệu là một truy vấn cần chạy. Đúng thì đào sâu và đề xuất; sai thì gạch bỏ, ghi lý do, chuyển giả thuyết khác."],
        ["Ưu tiên tác động lớn, dễ kiểm chứng", "Tỷ lệ đóng góp = thay đổi của nhánh / thay đổi của tổng. Nhánh đóng góp nhiều nhất là chỗ đặt giả thuyết đầu tiên."],
        ["Luôn xét khả năng lỗi dữ liệu", "Số giảm đột biến có thể do đổi mã sản phẩm hay thiếu dữ liệu ngày cuối tháng. Kiểm tra trước khi tìm nguyên nhân kinh doanh."],
        ["Ghi nhớ", "Đặt giả thuyết trước, lấy dữ liệu sau. Tự hỏi \"dữ liệu nào sẽ bác bỏ nó?\" để tránh thiên kiến xác nhận. Ghi lại cả giả thuyết bị bác bỏ."]
      ],
      vi_du: "Tiền gửi có kỳ hạn giảm 50 tỷ: kỳ hạn dưới 6 tháng +5, 6–12 tháng −45, trên 12 tháng −10. Kỳ hạn 6–12 tháng đóng góp −45 / −50 = 90% mức giảm, nên giả thuyết \"đối thủ tăng lãi suất kỳ 6–12 tháng\" được kiểm tra trước.",
      sql: "",
      cau: [
        { q: "Tổng dư nợ giảm 40 tỷ: mua nhà −30, tiêu dùng −20, ô tô +10. Tỷ lệ đóng góp của nhánh tiêu dùng?",
          a: ["50%", "−50%", "33%", "20%"],
          giai: "−20 / −40 = 50%. Mua nhà 75%, ô tô −25% (đi ngược xu hướng); tổng 100%. 33% là chia nhầm cho tổng giá trị tuyệt đối 60." },
        { q: "Giả thuyết nào kiểm chứng được tốt nhất?",
          a: ["Khách hàng khá giả không tái tục tiền gửi 6–12 tháng", "Do thị trường khó khăn", "Do khách hàng không còn thích ngân hàng", "Do kinh tế chung đi xuống"],
          giai: "Giả thuyết cụ thể về nhóm khách hàng, sản phẩm, hành vi nên có thể kiểm tra bằng tỷ lệ tái tục theo kỳ hạn." },
        { q: "Số tài khoản mở mới giảm đột biến đúng từ một ngày, ở mọi kênh như nhau. Nên kiểm tra giả thuyết nào trước?",
          a: ["Thay đổi cách ghi nhận dữ liệu", "Đối thủ chạy khuyến mãi", "App bị lỗi bước xác thực", "Khách hàng hết nhu cầu"],
          giai: "Giảm đồng loạt mọi kênh từ một ngày cụ thể là dấu hiệu đổi logic dữ liệu. Lỗi app chỉ làm giảm kênh online." },
        { q: "Bạn chỉ chạy các truy vấn ủng hộ giả thuyết lãnh đạo đưa ra. Rủi ro lớn nhất là gì?",
          a: ["Bỏ qua dữ liệu có thể bác bỏ giả thuyết", "Mất quá nhiều thời gian", "Truy vấn chạy chậm", "Thiếu biểu đồ minh hoạ"],
          giai: "Đây là thiên kiến xác nhận. Hãy chủ động chạy truy vấn có thể bác bỏ giả thuyết." }
      ]
    },
    { id: "b24", so: 24, ten: "So sánh đúng cách",
      muc_tieu: "Chọn đúng mốc so sánh, tính đúng tốc độ tăng trưởng và chuẩn hóa theo quy mô để không kết luận sai.",
      the: [
        ["Số chỉ có nghĩa khi có mốc", "Kỳ trước: xu hướng ngắn hạn. Cùng kỳ: tăng trưởng thật. Kế hoạch: mức hoàn thành. Đối thủ: vị thế. Bình quân hệ thống: tốt hay kém so với mặt bằng."],
        ["Tăng trưởng = (nay − gốc) / gốc", "MoM so với tháng liền trước, YoY so với cùng tháng năm trước. Hai kỳ phải cùng định nghĩa, cùng phạm vi, cùng đơn vị."],
        ["Có mùa vụ thì dùng YoY", "Tháng 1 thường tăng mạnh nhờ thưởng Tết. So với tháng 12 sẽ quá lạc quan; so cùng kỳ năm trước mới thấy tăng trưởng thật."],
        ["Tỷ lệ thay đổi tính bằng điểm %", "CASA từ 30% xuống 28% là giảm 2 điểm %, tương đương giảm 6,7% tương đối. Nói rõ loại nào để người nghe không hiểu nhầm."],
        ["Chuẩn hóa trước khi so đơn vị", "So số dư trên mỗi khách hàng, mỗi RM, mỗi phòng giao dịch, thay vì so tổng giữa hai chi nhánh khác quy mô."],
        ["Gốc nhỏ, phần trăm ảo", "Sản phẩm mới từ 2 lên 6 tỷ là +200% nhưng chỉ +4 tỷ. Luôn nêu cả số tuyệt đối và số tương đối."],
        ["Ghi nhớ", "Trước khi viết tăng hay giảm: so với mốc nào và vì sao, hai kỳ có cùng định nghĩa và ngày dữ liệu không, đã chuẩn hóa theo quy mô chưa."]
      ],
      vi_du: "Huy động cuối tháng 12 là 1.000 tỷ, cuối tháng 1 là 1.150 tỷ: MoM +15%. Nhưng năm trước tháng 1 cũng tăng 16,3% nhờ thưởng Tết. YoY chỉ (1.150 − 1.070) / 1.070 ≈ +7,5%. Thực chất năm nay tăng chậm hơn.",
      sql: "",
      cau: [
        { q: "Tháng 1 năm trước 1.200 tỷ, tháng 12 năm trước 1.250 tỷ, tháng 1 năm nay 1.320 tỷ. YoY tháng 1 năm nay?",
          a: ["10%", "5,6%", "5,3%", "4,2%"],
          giai: "YoY = (1.320 − 1.200) / 1.200 = 10%. 5,6% là MoM (70 / 1.250); 5,3% là chia nhầm cho kỳ này." },
        { q: "Tỷ lệ nợ xấu tăng từ 2% lên 2,5%. Cách nói nào đúng?",
          a: ["Tăng 0,5 điểm %, tức 25% tương đối", "Tăng 0,5%, tức 25 điểm %", "Tăng 25 điểm %", "Tăng 2,5%"],
          giai: "Hiệu hai tỷ lệ là 0,5 điểm %. Tương đối: 0,5 / 2 = 25%." },
        { q: "Chi nhánh A: 500 tỷ, 25.000 khách hàng có số dư. Chi nhánh B: 300 tỷ, 10.000 khách hàng. Nhận định nào đúng?",
          a: ["B có số dư mỗi khách hàng cao hơn A", "A có tệp khách hàng chất lượng hơn B", "Hai chi nhánh như nhau về chiều sâu", "A có 25 triệu mỗi khách hàng"],
          giai: "A: 500.000 / 25.000 = 20 triệu; B: 300.000 / 10.000 = 30 triệu. A lớn về tổng nhưng B sâu hơn về quan hệ." },
        { q: "Khi nào nên ưu tiên YoY thay vì MoM?",
          a: ["Khi chỉ tiêu có mùa vụ mạnh như Tết", "Khi cần theo dõi sát chương trình đang chạy", "Khi chỉ có dữ liệu hai tháng gần nhất", "Khi so hai chi nhánh cùng tháng"],
          giai: "YoY loại bỏ yếu tố mùa vụ. MoM hợp để bắt biến động ngắn hạn, theo dõi chương trình đang chạy." }
      ]
    },
    { id: "b25", so: 25, ten: "\"So what\": từ số liệu đến insight",
      muc_tieu: "Viết được insight đủ 4 phần: Số liệu, Phát hiện, Ý nghĩa, Hành động, có lượng hóa tác động bằng tiền.",
      the: [
        ["Bốn bậc của một báo cáo", "Mô tả, chẩn đoán, ý nghĩa, hành động: chuyện gì xảy ra, ở đâu và vì sao, thì sao, làm gì. Phần lớn báo cáo dừng ở mô tả; insight cần đủ ý nghĩa và hành động."],
        ["Khung 4 phần của insight", "Số liệu, Phát hiện, Ý nghĩa, Hành động. Số liệu có mốc so sánh; phát hiện chỉ ra chỗ tập trung; ý nghĩa nói tác động; hành động nêu ai làm, với nhóm nào, khi nào, đo bằng gì."],
        ["Quy ý nghĩa ra tiền", "\"Ảnh hưởng lợi nhuận\" yếu hơn nhiều so với \"tăng chi phí vốn 9,6 tỷ mỗi năm\". Con số tiền giúp lãnh đạo biết nên chi bao nhiêu để xử lý."],
        ["Mất CASA tốn bao nhiêu?", "Chi phí lãi tăng thêm = tổng huy động bình quân × mức giảm tỷ trọng CASA × (lãi suất có kỳ hạn − lãi suất CASA)."],
        ["Hành động phải cụ thể", "\"Cần đẩy mạnh bán chéo\" là chung chung. Ghi rõ nhóm khách hàng, đơn vị làm, thời hạn, chỉ số đo và nhóm đối chứng nếu có."],
        ["Ít mà chất: tối đa 3 insight", "15 phát hiện ngang nhau khiến người đọc không biết ưu tiên gì. Chọn tối đa 3, sắp theo mức tác động giảm dần."],
        ["Ghi nhớ", "Với mỗi kết luận, tự hỏi: người đọc biết làm gì tiếp chưa, ai làm, đáng bao nhiêu tiền hoặc rủi ro. Chưa trả lời được thì quay lại phần Phát hiện."]
      ],
      vi_du: "Tổng huy động bình quân 10.000 tỷ, CASA lãi 0,2%/năm, có kỳ hạn lãi 5%/năm. Tỷ trọng CASA giảm từ 25% xuống 23%. Chi phí lãi tăng = 10.000 × 2% × (5% − 0,2%) = 9,6 tỷ mỗi năm, khoảng 0,8 tỷ mỗi tháng.",
      sql: "",
      cau: [
        { q: "Huy động bình quân 5.000 tỷ, tỷ trọng CASA giảm 1 điểm %, lãi có kỳ hạn 5%, lãi CASA 0,5%. Chi phí lãi tăng mỗi năm?",
          a: ["2,25 tỷ", "2,5 tỷ", "50 tỷ", "0,25 tỷ"],
          giai: "5.000 × 1% = 50 tỷ chuyển sang có kỳ hạn; 50 × (5% − 0,5%) = 2,25 tỷ. 2,5 tỷ là quên trừ lãi CASA." },
        { q: "Báo cáo viết: \"Dư nợ tăng 5% so cùng kỳ.\" Câu này mới ở bậc nào?",
          a: ["Mô tả", "Chẩn đoán", "Ý nghĩa", "Hành động"],
          giai: "Câu chỉ nhắc lại số liệu, chưa nói tăng ở đâu, vì sao, thì sao và cần làm gì." },
        { q: "Phần hành động nào tốt nhất cho insight về thẻ ngủ đông?",
          a: ["Ưu đãi giao dịch đầu cho thẻ ngủ đông, trong 3 tháng", "Cần đẩy mạnh kích hoạt thẻ", "Nên quan tâm hơn đến khách hàng", "Tiếp tục theo dõi tỷ lệ active"],
          giai: "Hành động tốt nêu rõ nhóm mục tiêu, việc cụ thể và thời hạn; nên kèm chỉ số đo và nhóm đối chứng." },
        { q: "Vì sao không lấy trung bình cộng (0,2% + 5%) / 2 làm lãi suất huy động bình quân?",
          a: ["Không phản ánh thay đổi cơ cấu nguồn vốn", "Vì phải nhân thêm 12 tháng", "Vì lãi CASA quá nhỏ", "Vì chỉ dùng được cho một kỳ"],
          giai: "Trung bình cộng luôn là 2,6% dù CASA chiếm 25% hay 23%. Phải dùng bình quân gia quyền theo tỷ trọng số dư." }
      ]
    }
  ]
});

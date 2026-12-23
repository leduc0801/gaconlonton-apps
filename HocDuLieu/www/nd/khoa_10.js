window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k10", so: 10, ten: "Phân tích chuyên đề ngân hàng bán lẻ",
  gioi_thieu: "Học xong, bạn tự làm được 5 phân tích hay dùng nhất trong bán lẻ: cohort, phễu, RFM, rời bỏ và bán chéo.",
  bai: [
    { id: "b46", so: 46, ten: "Phân tích cohort",
      muc_tieu: "Theo dõi và so sánh chất lượng các nhóm khách hàng theo thời điểm gia nhập.",
      the: [
        ["Cohort = nhóm cùng thời điểm gia nhập", "Gom khách hàng theo tháng mở tài khoản (hoặc tháng vay, tháng kích hoạt). Mỗi nhóm được theo dõi riêng qua thời gian."],
        ["Bảng cohort: hàng, cột, ô", "Hàng là tháng gia nhập, cột là số tháng kể từ gia nhập (tháng 0, 1, 2…), ô là tỷ lệ còn hoạt động hoặc giá trị bình quân."],
        ["Đọc theo hàng: một nhóm già đi", "Đi ngang một hàng thấy nhóm đó rơi rụng nhanh hay chậm. Thường rơi mạnh nhất ở 1–3 tháng đầu."],
        ["Đọc theo cột: so các đợt", "Cùng cột 'tháng thứ 3' cho thấy nhóm nào giữ chân tốt hơn ở cùng tuổi. Đây là cách so chất lượng chiến dịch công bằng."],
        ["Đừng trộn khách hàng cũ và mới", "Tỷ lệ hoạt động chung có thể ổn định vì khách hàng cũ tốt bù cho khách hàng mới kém. Tách cohort để thấy vấn đề sớm."],
        ["Ghi nhớ", "Cohort trả lời câu hỏi 'đợt khách hàng nào tốt hơn?'. Luôn so ở cùng tuổi đời, không so khách hàng 12 tháng với khách hàng 2 tháng."]
      ],
      vi_du: "Cohort mở tài khoản tháng 6 qua chiến dịch tặng tiền có 10.000 khách hàng; đến tháng thứ 3 chỉ 2.000 người còn giao dịch (20%). Các cohort bình thường giữ được 45% ở tháng thứ 3. Chiến dịch thu hút nhiều nhưng chất lượng thấp.",
      sql: "",
      cau: [
        { q: "Trong bảng cohort giữ chân, hàng và cột thường là gì?",
          a: ["Hàng: tháng gia nhập; cột: số tháng kể từ gia nhập", "Hàng: chi nhánh; cột: sản phẩm", "Hàng: khách hàng; cột: số dư", "Hàng: tháng dương lịch; cột: phân khúc"],
          giai: "Cohort nhóm theo thời điểm gia nhập và đo theo tuổi đời, nhờ vậy các nhóm được so ở cùng mốc." },
        { q: "Cohort tháng 3 có 5.000 khách hàng, đến tháng thứ 2 còn 1.500 người hoạt động. Tỷ lệ giữ chân?",
          a: ["30%", "70%", "15%", "33%"],
          giai: "1.500 / 5.000 = 30%. Còn 70% là tỷ lệ đã rơi rụng." },
        { q: "Muốn biết chiến dịch tháng 6 có kéo về khách hàng kém chất lượng không, nên so thế nào?",
          a: ["So tỷ lệ hoạt động cùng tuổi đời với các cohort khác", "So tổng khách hàng hoạt động tháng 6 với tháng 5", "So số tài khoản mở mới tháng 6 với kế hoạch", "So số dư cuối năm của toàn ngân hàng"],
          giai: "So ở cùng tuổi đời mới công bằng. Tổng khách hàng hoạt động bị khách hàng cũ che lấp; số mở mới chỉ đo lượng, không đo chất." },
        { q: "Tỷ lệ hoạt động toàn ngân hàng ổn định 50%, nhưng các cohort mới giữ chân ngày càng kém. Vì sao tỷ lệ chung không phản ánh?",
          a: ["Khách hàng cũ ổn định che lấp khách hàng mới kém", "Bảng cohort đã tính sai", "Khách hàng mới không ảnh hưởng tỷ lệ chung", "Tỷ lệ chung luôn bằng trung bình các cohort"],
          giai: "Khách hàng cũ chiếm đa số nên chi phối tỷ lệ chung. Vấn đề ở nhóm mới chỉ lộ ra khi tách cohort." }
      ]
    },
    { id: "b47", so: 47, ten: "Phân tích phễu (funnel)",
      muc_tieu: "Đo tỷ lệ chuyển đổi từng bước để tìm điểm khách hàng rơi nhiều nhất.",
      the: [
        ["Phễu = chuỗi bước tuần tự", "Ví dụ mở tài khoản online: tải app → đăng ký → định danh điện tử (eKYC) → mở tài khoản → giao dịch đầu tiên. Mỗi bước đều có người bỏ đi."],
        ["Tỷ lệ bước = bước sau / bước trước", "Tỷ lệ chuyển đổi một bước = số người qua bước này / số người ở bước trước. Tỷ lệ toàn phễu = số người cuối / số người đầu."],
        ["Tìm bước rơi nhiều nhất", "Bước có tỷ lệ chuyển đổi thấp nhất thường là nơi cải thiện mang lại nhiều nhất. Đừng chỉ nhìn tỷ lệ toàn phễu."],
        ["Chia nhỏ theo nhóm để tìm nguyên nhân", "Tách theo hệ điều hành, kênh, độ tuổi, giờ trong ngày. Rơi tập trung ở một nhóm thường chỉ ra một lỗi cụ thể."],
        ["Đặt khung thời gian rõ ràng", "Quy định người dùng phải qua bước tiếp trong bao lâu, ví dụ 7 ngày. Không có khung, tỷ lệ thay đổi tùy ngày lấy số."],
        ["Ghi nhớ", "Phễu trả lời 'khách hàng rơi ở đâu?'. Sửa bước rơi lớn nhất trước, rồi đo lại cả phễu để chắc không đẩy vấn đề sang bước sau."]
      ],
      vi_du: "10.000 người đăng ký, 6.000 qua eKYC (60%), 5.400 mở được tài khoản (90%), 2.700 giao dịch đầu tiên (50%). Toàn phễu: 2.700 / 10.000 = 27%. Bước eKYC rớt 40%, chủ yếu do ảnh giấy tờ mờ, nên ưu tiên cải thiện hướng dẫn chụp ảnh.",
      sql: "",
      cau: [
        { q: "1.000 người vào màn hình vay online, 400 điền hồ sơ, 300 được duyệt, 240 giải ngân. Tỷ lệ chuyển đổi toàn phễu?",
          a: ["24%", "80%", "60%", "40%"],
          giai: "Toàn phễu = 240 / 1.000 = 24%. 80% chỉ là bước duyệt → giải ngân (240 / 300)." },
        { q: "Cũng phễu trên, bước nào rơi nhiều nhất?",
          a: ["Vào màn hình → điền hồ sơ", "Điền hồ sơ → được duyệt", "Được duyệt → giải ngân", "Các bước rơi như nhau"],
          giai: "Tỷ lệ từng bước: 40%, 75%, 80%. Bước đầu chỉ giữ 40%, rơi nhiều nhất nên ưu tiên tìm nguyên nhân ở đây." },
        { q: "Tỷ lệ qua eKYC trên Android thấp hơn hẳn iOS. Bước phân tích tiếp theo hợp lý?",
          a: ["Tách theo dòng máy, phiên bản app để khoanh lỗi", "Bỏ hẳn bước eKYC", "Tăng quảng cáo thu hút người dùng", "Kết luận người dùng Android kém chất lượng"],
          giai: "Rơi tập trung ở một nhóm gợi ý lỗi kỹ thuật. Chia nhỏ hơn để khoanh vùng trước khi sửa." },
        { q: "Vì sao cần quy định khung thời gian (ví dụ 7 ngày) cho phễu?",
          a: ["Để tỷ lệ không thay đổi theo ngày lấy số", "Để phễu có nhiều bước hơn", "Để tăng tỷ lệ chuyển đổi", "Vì luật bắt buộc như vậy"],
          giai: "Không có khung, người đang dở dang hôm nay bị tính là rơi nhưng tuần sau lại qua bước, làm số liệu không so sánh được." }
      ]
    },
    { id: "b48", so: 48, ten: "RFM và phân nhóm hành vi",
      muc_tieu: "Phân nhóm khách hàng theo hành vi giao dịch bằng ba chiều R, F, M.",
      the: [
        ["R – Recency: lần gần nhất", "Số ngày kể từ giao dịch cuối. Càng gần càng tốt; khách hàng lâu không giao dịch dễ rời bỏ."],
        ["F – Frequency: tần suất", "Số giao dịch trong một kỳ, ví dụ 6 tháng. Tần suất cao cho thấy ngân hàng nằm trong thói quen hằng ngày của khách hàng."],
        ["M – Monetary: giá trị", "Tổng giá trị giao dịch hoặc doanh số chi tiêu trong kỳ. Cho biết khách hàng mang lại bao nhiêu."],
        ["Chấm điểm 1–5 cho mỗi chiều", "Chia khách hàng thành 5 nhóm bằng nhau theo từng chiều. Với R, số ngày càng ít điểm càng cao; với F và M, giá trị càng lớn điểm càng cao."],
        ["Ghép điểm thành nhóm hành vi", "555 là trung thành giá trị cao; R thấp nhưng F, M cao là 'có nguy cơ'; cả ba thấp là 'ngủ đông'. Mỗi nhóm một hành động riêng."],
        ["Ghi nhớ", "RFM đơn giản, dễ giải thích, chỉ cần dữ liệu giao dịch. Ưu tiên nhóm từng giá trị cao nhưng R đang xấu đi: giữ họ rẻ hơn tìm khách hàng mới."]
      ],
      vi_du: "Khách hàng thẻ tín dụng A chi tiêu 20 triệu/tháng suốt năm (F, M cao) nhưng 60 ngày nay không quẹt thẻ (R thấp), được chấm R=1, F=5, M=5: nhóm 'có nguy cơ'. Đưa vào danh sách gọi điện tìm hiểu nguyên nhân và tặng ưu đãi giữ chân.",
      sql: "",
      cau: [
        { q: "Với khách hàng thẻ tín dụng, 'Frequency' đo gì?",
          a: ["Số lần quẹt thẻ trong kỳ", "Số ngày từ lần quẹt cuối", "Tổng doanh số chi tiêu", "Hạn mức tín dụng"],
          giai: "F là tần suất giao dịch. Số ngày từ lần cuối là R, tổng doanh số là M; hạn mức không thuộc RFM." },
        { q: "Khách hàng có R=1, F=5, M=5 thuộc nhóm nào?",
          a: ["Có nguy cơ rời bỏ", "Trung thành giá trị cao", "Ngủ đông", "Khách hàng mới"],
          giai: "Từng giao dịch nhiều, giá trị cao nhưng lâu rồi không quay lại: dấu hiệu sắp rời đi, cần giữ chân." },
        { q: "Khi chấm điểm R, khách hàng giao dịch cách đây 3 ngày so với người cách đây 90 ngày thì sao?",
          a: ["Người 3 ngày được điểm cao hơn", "Người 90 ngày được điểm cao hơn", "Hai người bằng điểm", "R không chấm theo số ngày"],
          giai: "R chấm ngược chiều: càng ít ngày từ giao dịch cuối càng tốt, nên điểm càng cao." },
        { q: "Nên ưu tiên nguồn lực giữ chân cho nhóm nào trước?",
          a: ["F, M cao nhưng R đang giảm", "R, F, M đều cao", "R, F, M đều thấp", "R cao, F và M thấp"],
          giai: "Nhóm này giá trị cao và có dấu hiệu rời đi, giữ lại được lợi nhiều nhất. Nhóm 555 đang ổn; nhóm ngủ đông giá trị thấp." }
      ]
    },
    { id: "b49", so: 49, ten: "Phân tích rời bỏ (churn)",
      muc_tieu: "Định nghĩa, đo lường và nhận diện sớm khách hàng rời bỏ.",
      the: [
        ["Định nghĩa rời bỏ trước khi đếm", "Rời bỏ (churn) có thể là đóng tài khoản, số dư về gần 0 hoặc ngừng giao dịch N ngày. Phải ghi rõ ngưỡng và kỳ."],
        ["Rời bỏ 'mềm' phổ biến hơn đóng", "Khách hàng bán lẻ hiếm khi đóng tài khoản mà để đó rồi chuyển sang ngân hàng khác. Chỉ đếm tài khoản đóng sẽ đánh giá thấp vấn đề."],
        ["Tỷ lệ rời bỏ = rời bỏ / đầu kỳ", "Lấy số khách hàng đầu kỳ, đếm số rời bỏ trong kỳ, chia cho số đầu kỳ. Không cộng khách hàng mới vào mẫu số."],
        ["Tín hiệu sớm", "Số dư giảm liên tục, giao dịch thưa dần, ngừng nhận lương qua tài khoản, tất toán tiết kiệm không gửi lại. Phát hiện sớm mới kịp giữ chân."],
        ["Đo theo phân khúc", "Tỷ lệ chung che mất điểm nóng. Mất một khách hàng ưu tiên tốn kém hơn nhiều so với mất một khách hàng phổ thông ít số dư."],
        ["Ghi nhớ", "Định nghĩa rõ, đo theo phân khúc, theo dõi tín hiệu sớm. Mục tiêu không phải đếm người đã đi mà là giữ người sắp đi."]
      ],
      vi_du: "Đầu quý có 20.000 khách hàng nhận lương qua tài khoản. Trong quý, 1.000 người ngừng nhận lương và số dư giảm trên 80%, tức tỷ lệ rời bỏ quý là 5%. Nhóm có dấu hiệu tương tự nhưng chưa đi hẳn được đưa vào danh sách liên hệ giữ chân.",
      sql: "",
      cau: [
        { q: "Đầu năm có 50.000 khách hàng, trong năm 4.000 người rời bỏ và 10.000 khách hàng mới. Tỷ lệ rời bỏ năm?",
          a: ["8%", "6,7%", "20%", "12%"],
          giai: "Tỷ lệ = 4.000 / 50.000 = 8%. Cộng khách hàng mới vào mẫu số (4.000 / 60.000 ≈ 6,7%) là sai." },
        { q: "Định nghĩa rời bỏ nào phù hợp cho khách hàng tiết kiệm?",
          a: ["Tất toán hết sổ, không gửi lại trong 60 ngày", "Có ít nhất một sổ đến hạn", "Rút một phần tiền gốc", "Số dư giảm 1% trong tháng"],
          giai: "Định nghĩa tốt phải rõ hành vi và khung thời gian. Sổ đến hạn hay rút một phần là bình thường, chưa phải rời bỏ." },
        { q: "Tín hiệu nào báo trước rời bỏ mạnh nhất với khách hàng cá nhân?",
          a: ["Ngừng nhận lương qua tài khoản", "Đăng nhập app vào buổi tối", "Mở thêm thẻ ghi nợ", "Gửi thêm tiết kiệm"],
          giai: "Tài khoản nhận lương là quan hệ chính. Lương chuyển đi nghĩa là dòng tiền chuyển sang nơi khác, các giao dịch khác thường theo sau." },
        { q: "Chỉ đếm tài khoản bị đóng để đo rời bỏ sẽ gây sai lệch gì?",
          a: ["Đánh giá thấp vì nhiều người bỏ tài khoản không dùng", "Đánh giá cao tỷ lệ rời bỏ", "Không gây sai lệch", "Tỷ lệ rời bỏ luôn bằng 0"],
          giai: "Phần lớn khách hàng rời bỏ 'mềm': không đóng tài khoản mà ngừng dùng. Chỉ đếm tài khoản đóng sẽ bỏ sót họ." }
      ]
    },
    { id: "b50", so: 50, ten: "Bán chéo và gợi ý sản phẩm tiếp theo",
      muc_tieu: "Tìm sản phẩm phù hợp để gợi ý tiếp cho từng khách hàng.",
      the: [
        ["Ma trận sở hữu sản phẩm", "Mỗi dòng là một khách hàng, mỗi cột là một sản phẩm, ô là có hoặc không. Nhìn vào là thấy khoảng trống: khách hàng có gì, thiếu gì."],
        ["Phân tích giỏ: sản phẩm đi cùng", "Đo xem sản phẩm nào hay được giữ cùng nhau. Chỉ số lift lớn hơn 1 nghĩa là hai sản phẩm đi cùng nhau nhiều hơn mức ngẫu nhiên."],
        ["Hồ sơ tương tự → gợi ý", "Khách hàng giống nhau về tuổi, thu nhập, hành vi thường cần sản phẩm giống nhau. Sản phẩm phổ biến ở nhóm tương tự mà khách hàng chưa có là ứng viên."],
        ["Next Best Offer: một gợi ý tốt nhất", "Thay vì chào mọi thứ, chọn một sản phẩm có xác suất nhận và giá trị cao nhất, đúng thời điểm, đúng kênh."],
        ["Đúng nhu cầu, tránh bán sai", "Gợi ý phải hợp nhu cầu và khả năng của khách hàng. Bán chéo ép buộc làm tăng hủy hợp đồng và mất niềm tin."],
        ["Ghi nhớ", "Bán chéo tốt = dữ liệu tìm khoảng trống + thời điểm đúng + đo kết quả bằng nhóm đối chứng."]
      ],
      vi_du: "Trong 1.000 khách hàng vay mua nhà, 600 người có bảo hiểm và 500 người có thẻ tín dụng. 500 khách hàng chưa có thẻ được đưa vào danh sách gợi ý thẻ cho chuyên viên quan hệ khách hàng, kèm ưu đãi trả góp đồ nội thất.",
      sql: "",
      cau: [
        { q: "Khách hàng vừa nhận lương lần đầu qua tài khoản. Gợi ý tiếp theo hợp lý nhất?",
          a: ["Thẻ ghi nợ và tiết kiệm online tự động", "Vay mua nhà 20 năm", "Bảo hiểm nhân thọ phí cao", "Thẻ tín dụng hạn mức lớn ngay"],
          giai: "Người mới đi làm cần chi tiêu hằng ngày và tích lũy nhỏ. Vay nhà hay bảo hiểm phí cao chưa hợp khả năng, dễ thành bán sai." },
        { q: "10.000 khách hàng: 20% có thẻ tín dụng, 30% có bảo hiểm, 12% có cả hai. Lift của cặp sản phẩm này?",
          a: ["2", "0,6", "1,2", "0,4"],
          giai: "Nếu độc lập, tỷ lệ có cả hai là 20% × 30% = 6%. Thực tế 12%, lift = 12% / 6% = 2: hai sản phẩm thường đi cùng nhau." },
        { q: "Ma trận sở hữu sản phẩm giúp trả lời câu hỏi nào?",
          a: ["Khách hàng nào đang thiếu sản phẩm nào", "Khách hàng nào sẽ vỡ nợ", "Sản phẩm nào lãi suất cao nhất", "Chi nhánh nào chi phí thấp nhất"],
          giai: "Ma trận cho thấy ai đã có và chưa có từng sản phẩm, tức là khoảng trống để bán chéo." },
        { q: "Đo hiệu quả chiến dịch bán chéo thế nào cho đúng?",
          a: ["So tỷ lệ mua giữa nhóm được chào và nhóm đối chứng", "Đếm số sản phẩm bán được trong tháng", "So doanh số với tháng trước", "Hỏi chuyên viên có hài lòng không"],
          giai: "Một phần khách hàng tự mua dù không được chào. Chỉ phần chênh lệch với nhóm đối chứng mới là hiệu quả thật." }
      ]
    }
  ]
});

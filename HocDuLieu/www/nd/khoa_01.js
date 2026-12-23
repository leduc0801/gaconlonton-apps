window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k01", so: 1, ten: "Nền tảng ngân hàng bán lẻ",
  gioi_thieu: "Học xong khoá này bạn giải thích được ngân hàng bán lẻ kiếm tiền ra sao, đọc được bảng cân đối, chuỗi giá trị, kênh phân phối và biết người phân tích đứng ở đâu.",
  bai: [
    { id: "b01", so: 1, ten: "Ngân hàng bán lẻ kiếm tiền thế nào", muc_tieu: "Hiểu 3 nguồn thu chính của ngân hàng bán lẻ và vì sao phải nắm chúng trước khi phân tích bất kỳ con số nào.",
      the: [
        ["Bán lẻ = nhiều khách hàng nhỏ", "Ngân hàng bán lẻ phục vụ cá nhân và hộ kinh doanh: hàng triệu khách hàng, mỗi người giao dịch giá trị nhỏ. Không ai đủ lớn để làm ngân hàng chao đảo khi rời đi, nên rủi ro được phân tán."],
        ["Nguồn 1: Thu nhập lãi thuần", "Ngân hàng huy động tiền gửi với lãi thấp, cho vay với lãi cao hơn; phần chênh lệch là thu nhập lãi thuần (NII – Net Interest Income). Đây thường là nguồn thu lớn nhất."],
        ["Hai đòn bẩy của thu nhập lãi", "Vốn rẻ: tiền gửi không kỳ hạn và thanh toán (CASA) gần như không trả lãi. Lợi suất cao: vay tiêu dùng, thẻ tín dụng lãi cao hơn vay mua nhà nhưng rủi ro cũng cao hơn."],
        ["Nguồn 2: Thu phí dịch vụ", "Phí thanh toán, chuyển tiền, thẻ, hoa hồng bảo hiểm, ngoại hối. Không cần vốn, không gánh rủi ro tín dụng, ít phụ thuộc chu kỳ lãi suất nên ổn định hơn."],
        ["Nguồn 3: Quy mô và dữ liệu", "Càng nhiều khách hàng, chi phí phục vụ mỗi người càng giảm, nhất là qua kênh số. Càng nhiều dữ liệu, ngân hàng càng bán đúng sản phẩm cho đúng người."],
        ["Bẫy: chỉ nhìn tăng trưởng", "Dư nợ tăng 20% nhưng nuôi bằng tiền gửi lãi cao và nợ xấu tăng thì lợi nhuận vẫn có thể giảm. Một triệu tài khoản mới không giao dịch cũng không tạo ra thu nhập."],
        ["Ghi nhớ", "Thu nhập bán lẻ = thu lãi thuần + thu phí, dựa trên lợi thế quy mô. Mỗi con số bạn phân tích nên trả lời được: nó tác động tới nguồn thu nào?"]
      ],
      vi_du: "Anh A (số giả định) gửi tiết kiệm 100 triệu, vay 1 tỷ mua nhà, nhận lương qua tài khoản, mua bảo hiểm khoản vay. Ngân hàng có nguồn vốn, thu lãi cho vay, số dư thanh toán kèm phí và hoa hồng bảo hiểm. Một khách hàng, bốn dòng thu nhập – lý do ngân hàng luôn nói về bán chéo.",
      sql: "",
      cau: [
        { q: "Lãi suất thị trường biến động mạnh. Nguồn thu nào thường ổn định nhất?", a: ["Thu phí dịch vụ", "Thu nhập lãi thuần", "Lãi cho vay tiêu dùng", "Lãi cho vay mua nhà"], giai: "Thu phí không dựa vào chênh lệch lãi suất và không cần vốn, nên ít dao động theo chu kỳ lãi suất. Thu lãi thuần lớn nhất nhưng co giãn theo lãi suất." },
        { q: "Dư nợ chi nhánh tăng 20%, tài trợ bằng tiết kiệm lãi cao, nợ xấu cũng tăng. Kết luận hợp lý nhất?", a: ["Chưa chắc lãi hơn, cần xem chi phí vốn và rủi ro", "Lợi nhuận chắc chắn tăng khoảng 20%", "Thu nhập lãi thuần chắc chắn tăng", "Chỉ cần xem số khách hàng vay mới"], giai: "Lợi nhuận phụ thuộc cả chi phí vốn và chi phí rủi ro. Vốn đắt hơn và nợ xấu tăng có thể xoá hết phần lợi từ dư nợ tăng." },
        { q: "Ngân hàng mở mới 1 triệu tài khoản nhưng 80% không giao dịch. Điều này nói gì?", a: ["Có số lượng nhưng chưa tạo thu nhập tương xứng", "Thu phí dịch vụ chắc chắn tăng mạnh", "Tỷ trọng CASA chắc chắn tăng mạnh", "Rủi ro tín dụng tăng theo số tài khoản"], giai: "Tài khoản không giao dịch không tạo phí, không tạo số dư đáng kể, nhưng vẫn tốn chi phí mở và quản lý. Phải hỏi về chất lượng, không chỉ số lượng." },
        { q: "Vì sao nhiều CASA giúp thu nhập lãi thuần dày hơn?", a: ["Ngân hàng gần như không trả lãi cho khoản này", "CASA có kỳ hạn dài nên lãi cao", "CASA được tính vào thu phí dịch vụ", "Khách hàng không bao giờ rút CASA"], giai: "Thu nhập lãi thuần là chênh lệch lãi cho vay và lãi huy động. Vốn CASA gần như miễn phí nên chênh lệch lớn hơn. Khách vẫn rút được bất kỳ lúc nào." }
      ]
    },
    { id: "b02", so: 2, ten: "Bảng cân đối của ngân hàng bán lẻ", muc_tieu: "Đọc được tài sản – nguồn vốn ở góc độ bán lẻ và hiểu vì sao chênh lệch kỳ hạn tạo ra rủi ro.",
      the: [
        ["Tài sản = Nguồn vốn", "Bảng cân đối là ảnh chụp tại một thời điểm: ngân hàng nắm giữ gì (tài sản) và tiền đến từ đâu (nợ phải trả cộng vốn chủ sở hữu). Hai vế luôn bằng nhau."],
        ["Góc bán lẻ: hai dòng lớn", "Phía tài sản: dư nợ cho vay khách hàng cá nhân (mua nhà, ô tô, kinh doanh hộ, tiêu dùng, thẻ). Phía nguồn vốn: tiền gửi khách hàng cá nhân. Hai dòng này tạo phần lớn thu nhập lãi."],
        ["Tiền gửi: có kỳ hạn và CASA", "Tiền gửi có kỳ hạn chi phí cao nhưng ổn định theo kỳ hạn. CASA (Current Account Savings Account – tiền gửi không kỳ hạn, thanh toán) lãi rất thấp; khách rút bất kỳ lúc nào nhưng tổng thể vẫn giữ số dư nền ổn định."],
        ["Tỷ trọng CASA = CASA / Tổng tiền gửi", "Chỉ số mọi ngân hàng theo dõi sát vì nó quyết định chi phí vốn. CASA càng cao, vốn càng rẻ."],
        ["Huy động ngắn, cho vay dài", "Chênh lệch kỳ hạn tạo lợi nhuận nhưng sinh hai rủi ro: thanh khoản (tiền gửi đáo hạn không tái tục) và lãi suất (chi phí huy động tăng nhanh hơn lãi cho vay)."],
        ["Giới hạn an toàn", "Cơ quan quản lý đặt các giới hạn như tỷ lệ cho vay trên tiền gửi (LDR – Loan to Deposit Ratio). Không cần tính hằng ngày, nhưng chúng giới hạn tốc độ tăng dư nợ."],
        ["Ghi nhớ", "Đọc số huy động hay cho vay luôn hỏi thêm: cơ cấu kỳ hạn thế nào, tỷ trọng CASA đổi ra sao, nguồn vốn có đủ cho kế hoạch tăng dư nợ không."]
      ],
      vi_du: "Chi nhánh X (số giả định) có dư nợ cá nhân 2.000 tỷ, 70% là vay mua nhà 15–20 năm. Tiền gửi 2.200 tỷ: 80% kỳ hạn 6–12 tháng (1.760 tỷ), 20% CASA (440 tỷ). Phần lớn tiền gửi đáo hạn trong một năm, còn khoản vay kéo dài nhiều năm: đó là bài toán kỳ hạn.",
      sql: "",
      cau: [
        { q: "Tổng tiền gửi 2.000 tỷ, trong đó CASA 500 tỷ. Tỷ trọng CASA là bao nhiêu?", a: ["25%", "33%", "20%", "75%"], giai: "500 / 2.000 = 25%. 33% là lỗi chia CASA cho riêng tiền gửi có kỳ hạn (500 / 1.500); 75% là tỷ trọng tiền gửi có kỳ hạn." },
        { q: "Lãi suất thị trường tăng. Vì sao chênh lệch lãi của ngân hàng thường bị thu hẹp?", a: ["Tiền gửi ngắn hạn định giá lại nhanh hơn khoản vay", "Khoản vay dài hạn tăng lãi ngay lập tức", "CASA phải trả lãi bằng tiền gửi kỳ hạn", "Tài sản không còn bằng nguồn vốn"], giai: "Tiền gửi ngắn hạn đáo hạn và tái tục ở lãi mới sớm, còn lãi vay mua nhà chỉ điều chỉnh theo kỳ hoặc đang cố định ưu đãi." },
        { q: "Huy động tăng 10%, nhưng toàn bộ phần tăng là tiết kiệm lãi cao. Cần lưu ý gì?", a: ["Chi phí vốn tăng, tỷ trọng CASA giảm", "Chi phí vốn chắc chắn giảm", "Tỷ trọng CASA chắc chắn tăng", "Không cần lưu ý vì tổng tăng"], giai: "Phần tăng đến từ vốn đắt nên chi phí vốn bình quân tăng; CASA không đổi trên tổng lớn hơn nên tỷ trọng CASA giảm." },
        { q: "So sánh huy động của hai chi nhánh, lỗi nào cần tránh?", a: ["Trộn số dư cuối kỳ với số dư bình quân", "Dùng cùng một định nghĩa tiền gửi", "Tách CASA và tiền gửi có kỳ hạn", "Dùng cùng kỳ báo cáo"], giai: "Số dư cuối kỳ có thể bị đẩy vào ngày cuối tháng, quý; trộn với số dư bình quân làm so sánh lệch. Ba lựa chọn còn lại là cách làm đúng." }
      ]
    },
    { id: "b03", so: 3, ten: "Chuỗi giá trị ngân hàng bán lẻ", muc_tieu: "Nắm hành trình thu hút → kích hoạt → bán chéo → giữ chân khách hàng, chỉ số đo từng khâu và cách tìm điểm rò rỉ.",
      the: [
        ["Chuỗi 4 khâu của khách hàng", "Acquisition (thu hút khách mới), Activation (kích hoạt, khách bắt đầu dùng), Cross-sell (bán chéo, dùng thêm sản phẩm), Retention (giữ chân, ở lại lâu)."],
        ["Khách mới chưa sinh lời", "Mở tài khoản, định danh điện tử (eKYC), phát hành thẻ đều tốn chi phí. Khách chỉ mang lại lợi nhuận khi hoạt động, dùng nhiều sản phẩm và ở lại đủ lâu."],
        ["Mỗi khâu một chỉ số", "Thu hút: số khách mới, chi phí thu hút một khách (CAC). Kích hoạt: tỷ lệ có giao dịch đầu trong 30 ngày. Bán chéo: số sản phẩm dịch vụ trên khách. Giữ chân: tỷ lệ giữ chân, tỷ lệ rời bỏ."],
        ["Retention = Còn active / Khách đầu kỳ", "Tính trên cùng tập khách đầu kỳ; tỷ lệ rời bỏ (churn) = 1 – tỷ lệ giữ chân. Không cộng khách mới trong kỳ vào tử số, nếu không tỷ lệ bị đẩy lên ảo."],
        ["Đừng chỉ khoe khâu đầu", "Mở mới 50.000 tài khoản nghe hay, nhưng 70% không giao dịch thì chi phí thu hút bị lãng phí. Luôn báo kèm chỉ số kích hoạt và định nghĩa rõ thế nào là 'active'."],
        ["Phân tích giỏi = tìm khâu rò rỉ", "Coi chuỗi như đường ống: đo tỷ lệ chuyển tiếp giữa các khâu, so theo kênh, chi nhánh, nhóm khách, rồi chỉ ra chỗ rơi rụng lớn nhất để hành động đúng chỗ."],
        ["Ghi nhớ", "Không đánh giá thành công bằng số khách mới. Tách khách mới và khách cũ (theo đợt gia nhập) trước khi kết luận, vì tỷ lệ chung có thể che lấp nhóm đang xấu đi."]
      ],
      vi_du: "Chi nhánh X (số giả định) mở 2.000 tài khoản qua app trong quý. Sau 30 ngày chỉ 900 khách có giao dịch đầu: tỷ lệ kích hoạt 45%, thấp hơn mức 65% của các kênh khác. Phần lớn khách chưa kích hoạt đến từ chiến dịch tặng quà khi mở tài khoản. Đề xuất: gắn quà với giao dịch đầu tiên.",
      sql: "",
      cau: [
        { q: "Đầu quý có 10.000 khách active. Cuối quý 8.500 người trong số đó còn active, thêm 1.000 khách mới. Tỷ lệ giữ chân?", a: ["85%", "95%", "15%", "90%"], giai: "8.500 / 10.000 = 85%. 95% là lỗi cộng 1.000 khách mới vào tử số (9.500 / 10.000). 15% là tỷ lệ rời bỏ." },
        { q: "Mở mới rất nhiều nhưng tổng số khách active không tăng. Nên xem khâu nào trước?", a: ["Kích hoạt và giữ chân", "Chỉ khâu thu hút", "Số thẻ phát hành", "Ngân sách quảng cáo"], giai: "Thu hút đã tốt; nếu active không tăng thì khách mới không kích hoạt hoặc khách cũ đang rời đi. Phân tích theo chuỗi sẽ chỉ ra khâu rò rỉ." },
        { q: "Chỉ số nào đo khâu bán chéo?", a: ["Số sản phẩm dịch vụ bình quân trên khách hàng", "Tỷ lệ giao dịch đầu tiên trong 30 ngày", "Chi phí thu hút một khách hàng", "Tỷ lệ rời bỏ theo tháng"], giai: "Bán chéo đo độ sâu quan hệ: khách dùng bao nhiêu sản phẩm. Ba chỉ số còn lại lần lượt đo kích hoạt, thu hút và giữ chân." },
        { q: "Tỷ lệ active toàn hệ thống ổn định. Vì sao vẫn nên tách theo đợt gia nhập (cohort)?", a: ["Nhóm khách mới có thể đang xấu đi bị che lấp", "Vì tỷ lệ toàn hệ thống luôn tính sai", "Vì khách cũ không cần theo dõi", "Vì đợt gia nhập quyết định lãi suất"], giai: "Khách cũ ổn định có thể bù cho khách mới kém, làm tỷ lệ chung trông bình thường. Tách theo đợt gia nhập mới thấy xu hướng thật." }
      ]
    },
    { id: "b04", so: 4, ten: "Kênh phân phối", muc_tieu: "Phân biệt kênh truyền thống và kênh số, hiểu vai trò, chi phí và cách đánh giá từng kênh.",
      the: [
        ["4 nhóm kênh", "Chi nhánh, phòng giao dịch; lực lượng bán trực tiếp (RM – cán bộ quan hệ khách hàng, cán bộ tín dụng); kênh số (app, internet banking, tổng đài); đối tác (bảo hiểm, ví điện tử, doanh nghiệp trả lương)."],
        ["Mỗi kênh mạnh một khâu", "Kênh số mạnh ở thu hút số lượng lớn và giao dịch hằng ngày. RM và chi nhánh mạnh ở tư vấn sản phẩm phức tạp, giá trị lớn. Đối tác giúp tiếp cận tệp khách mới với chi phí thấp."],
        ["Kênh số: chi phí giao dịch thấp", "Không tốn mặt bằng, nhân sự, thời gian xử lý. Vì vậy ngân hàng chuyển giao dịch đơn giản sang app để chi nhánh và RM tập trung tư vấn, bán hàng."],
        ["Omni-channel: nối các kênh", "Khách bắt đầu ở kênh này, hoàn tất ở kênh khác, trải nghiệm liền mạch. Dữ liệu được nối qua mã khách hàng (CIF) để thấy trọn hành trình."],
        ["Thống nhất quy tắc ghi nhận kênh", "Khách xem trên app, RM gọi chốt hồ sơ: ghi cho kênh đầu hay kênh cuối? Phải thống nhất quy tắc ghi nhận (attribution) trước khi so sánh kênh."],
        ["Số lượng + chất lượng + chi phí", "Kênh đối tác có thể mở nhiều tài khoản nhưng active thấp, hoặc nợ quá hạn cao hơn. Khách dùng app thường trẻ, thu nhập ổn định hơn, nên so sánh phải cùng tệp."],
        ["Ghi nhớ", "Gần như mọi báo cáo đều có chiều kênh. Hỏi rõ: kênh được ghi nhận ở bước nào, đo theo số lượng, giá trị hay lợi nhuận, có cần tách theo phân khúc không."]
      ],
      vi_du: "Giao dịch tài chính qua app chiếm trên 90% (giả định), nhưng vay mua nhà vẫn chủ yếu do RM chốt. Hành trình: khách xem lãi suất, đăng ký nhu cầu trên app; RM nhận thông tin, tư vấn, thẩm định, giải ngân tại chi nhánh; khách trả nợ hằng tháng qua app. Một hợp đồng đi qua ba kênh.",
      sql: "",
      cau: [
        { q: "Kênh nào phù hợp nhất để chốt một khoản vay mua nhà?", a: ["RM/chi nhánh, kết hợp app ở bước tìm hiểu", "Chỉ app, không cần người tư vấn", "Chỉ ví điện tử đối tác", "Chỉ tổng đài tự động"], giai: "Khoản vay lớn, kỳ hạn dài, cần thẩm định thu nhập và tài sản, khách cần tư vấn. App hiệu quả ở bước tìm hiểu, đăng ký nhu cầu và trả nợ." },
        { q: "Khách xem gói vay trên app, sau đó RM gọi và chốt. Nếu chỉ ghi nhận kênh cuối thì sao?", a: ["Đánh giá thấp vai trò kênh số", "Đánh giá thấp công của RM", "Không ảnh hưởng gì đến so sánh", "Tỷ lệ chuyển đổi của app tăng ảo"], giai: "Ghi kênh cuối thì toàn bộ công thuộc về RM, phần app tạo nhu cầu bị bỏ qua. Ngược lại, chỉ ghi kênh đầu sẽ bỏ qua công RM." },
        { q: "Kênh đối tác mở gấp đôi số tài khoản so với chi nhánh. Cần xem gì trước khi khen?", a: ["Tỷ lệ active và chất lượng sau bán", "Thêm số tài khoản mở theo tuần", "Số nhân viên của đối tác", "Tên chương trình khuyến mãi"], giai: "Kênh được đánh giá theo số lượng, chất lượng và chi phí. Tài khoản mở nhiều nhưng không giao dịch hoặc nợ quá hạn cao thì không hiệu quả." },
        { q: "Khách dùng app có số dư cao hơn khách giao dịch tại quầy. Kết luận nào cẩn trọng nhất?", a: ["Hai tệp khách khác nhau, chưa đủ kết luận", "App làm số dư khách tăng lên", "Nên đóng quầy giao dịch ngay", "Khách tại quầy luôn kém sinh lời"], giai: "Khách dùng app thường trẻ, thu nhập ổn định hơn. So sánh không cùng tệp dễ nhầm tương quan thành nguyên nhân." }
      ]
    },
    { id: "b05", so: 5, ten: "Tổ chức và vai trò phân tích kinh doanh", muc_tieu: "Hiểu vị trí của người phân tích trong khối bán lẻ: ai đặt câu hỏi, ai dùng kết quả, giá trị tạo ra ở đâu.",
      the: [
        ["Hội sở và mạng lưới", "Hội sở thường có các mảng: kế hoạch, sản phẩm, kênh, phân khúc khách hàng, dữ liệu và phân tích. Chi nhánh có lực lượng bán hàng thực thi chiến dịch. Tên gọi mỗi nơi khác nhau, logic tương tự."],
        ["DA: chuyện gì xảy ra và vì sao", "Chuyên viên phân tích dữ liệu (DA – Data Analyst) lấy và làm sạch dữ liệu, tính chỉ tiêu đúng định nghĩa, phân rã biến động, tìm nguyên nhân, dựng báo cáo và dashboard."],
        ["BA: nên làm gì, làm thế nào", "Chuyên viên phân tích nghiệp vụ (BA – Business Analyst) biến phát hiện thành hành động: đề xuất chính sách, thiết kế quy trình, viết yêu cầu nghiệp vụ, ước tính tác động."],
        ["Dữ liệu → Phát hiện → Hành động", "Nhiều nơi một người làm cả hai vai. Điều quan trọng là đi hết chuỗi Dữ liệu → Phát hiện → Ý nghĩa → Hành động; dừng ở bảng số mới đi được nửa đường."],
        ["Mỗi bên hỏi một kiểu", "Kế hoạch hỏi so với chỉ tiêu; sản phẩm hỏi sản phẩm nào tăng giảm, vì sao; kênh hỏi chuyển đổi; phân khúc hỏi khách nào giá trị cao; chi nhánh cần danh sách khách mục tiêu."],
        ["Ba lỗi của người mới", "Làm 'máy xuất số' không hỏi mục đích; không thống nhất định nghĩa nên số vênh nhau; phân tích quá rộng thay vì trả lời câu hỏi cốt lõi."],
        ["Ghi nhớ", "Trước khi chạy số, hỏi: ai dùng kết quả, để quyết định gì, cần khi nào. Kết thúc mỗi báo cáo bằng 1–3 câu kết luận và đề xuất."]
      ],
      vi_du: "Câu hỏi (số giả định): vì sao dư nợ tiêu dùng quý này giảm? DA phân rã dư nợ = số khách vay × dư nợ bình quân: số khách giải ngân mới giảm 18%, bình quân gần như không đổi, giảm tập trung ở kênh đối tác sau khi siết tiêu chí duyệt. BA đề xuất điều chỉnh tiêu chí, theo dõi hằng tuần.",
      sql: "",
      cau: [
        { q: "Câu nào phân biệt đúng DA và BA?", a: ["DA giải thích quá khứ; BA đề xuất hành động", "DA viết yêu cầu hệ thống; BA viết truy vấn", "DA chỉ làm dashboard; BA chỉ làm slide", "DA và BA là một việc"], giai: "DA trả lời 'chuyện gì xảy ra và vì sao'; BA trả lời 'nên làm gì và làm thế nào'. Thực tế hai vai bổ trợ, thường đan xen." },
        { q: "Dư nợ tiêu dùng giảm 18%. Số khách vay giảm 18%, dư nợ bình quân mỗi khách không đổi. Nguyên nhân nằm ở đâu?", a: ["Số lượng khách vay giảm", "Khoản vay bình quân nhỏ đi", "Lãi suất cho vay tăng", "Cả hai yếu tố cùng giảm"], giai: "Dư nợ = số khách × dư nợ bình quân. Bình quân không đổi nên toàn bộ mức giảm đến từ số khách. Bước tiếp theo: tìm vì sao số khách giảm." },
        { q: "Nhận yêu cầu 'cho số khách active theo chi nhánh'. Việc nên làm đầu tiên?", a: ["Hỏi mục đích sử dụng và định nghĩa active", "Chạy truy vấn ngay và gửi file", "Dùng định nghĩa của báo cáo bất kỳ", "Gửi toàn bộ dữ liệu thô"], giai: "Biết mục đích giúp chọn đúng định nghĩa và góc cắt. Chạy ngay dễ ra số đúng kỹ thuật nhưng không giúp ra quyết định." },
        { q: "Hai bộ phận báo số khách active vênh nhau 20%. Nguyên nhân hay gặp nhất?", a: ["Định nghĩa active khác nhau", "Một bên cộng sai", "Dữ liệu bị mất ngẫu nhiên", "Khách hàng thay đổi quá nhanh"], giai: "Active 30 hay 90 ngày, có tính giao dịch tự động hay không... mỗi định nghĩa cho một con số. Thống nhất định nghĩa trước khi so." }
      ]
    }
  ]
});

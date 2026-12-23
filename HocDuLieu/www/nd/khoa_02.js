window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k02", so: 2, ten: "Sản phẩm ngân hàng bán lẻ",
  gioi_thieu: "Học xong khoá này bạn hiểu cấu trúc và chỉ số cốt lõi của huy động, tín dụng, thẻ, ngân hàng số và bảo hiểm qua ngân hàng để đọc đúng số liệu sản phẩm.",
  bai: [
    { id: "b06", so: 6, ten: "Huy động vốn: tiết kiệm và CASA", muc_tieu: "Phân biệt tiết kiệm có kỳ hạn và CASA, dùng đúng số dư cuối kỳ, số dư bình quân và tỷ trọng CASA.",
      the: [
        ["Ba nhóm sản phẩm huy động", "Tiền gửi thanh toán (nhận lương, chuyển khoản, QR); tiết kiệm không kỳ hạn; tiết kiệm có kỳ hạn (lãi cao hơn, rút trước hạn thường chỉ hưởng lãi không kỳ hạn)."],
        ["CASA là vốn rẻ nhất", "CASA (Current Account Savings Account) là tiền gửi không kỳ hạn, chủ yếu là tiền gửi thanh toán. Tỷ trọng CASA = số dư CASA / tổng số dư huy động."],
        ["Kỳ hạn đua giá, CASA đua tiện ích", "Tiết kiệm có kỳ hạn cạnh tranh bằng lãi suất. Với CASA, lãi gần như vô tác dụng: khách để tiền vì app tiện, miễn phí chuyển khoản, nhận lương – ngân hàng phải là 'ngân hàng chính' của khách."],
        ["Cuối kỳ: ảnh chụp một ngày", "Số dư cuối kỳ dễ đọc nhưng dễ bị đẩy số vào ngày cuối tháng, cuối quý. Không dùng để tính thu nhập hay chi phí lãi."],
        ["Bình quân = Tổng số dư các ngày / Số ngày", "Phản ánh vốn ngân hàng thực sự được dùng, nên dùng để tính lãi. Nộp 300 triệu ngày 21, giữ hết tháng 30 ngày: 300 × 10 / 30 = 100 triệu."],
        ["Chi phí vốn tính theo tỷ trọng", "CASA 30% lãi 0,2%, có kỳ hạn 70% lãi 5%: chi phí vốn = 30% × 0,2% + 70% × 5% = 3,56%. Không lấy trung bình cộng (0,2% + 5%) / 2 = 2,6%."],
        ["Ghi nhớ", "Đọc báo cáo huy động phải xem cơ cấu và dòng tiền dịch chuyển giữa CASA và có kỳ hạn, tách theo sản phẩm, kỳ hạn, phân khúc, kênh; để ý mùa vụ như ngày lương, Tết."]
      ],
      vi_du: "Ngân hàng A (giả định) tăng lãi kỳ 12 tháng lên 5,5%. Sau 2 tháng, tiền gửi 12 tháng tăng 500 tỷ nhưng tổng huy động chỉ tăng 200 tỷ: 300 tỷ là tiền khách cũ chuyển từ CASA (0,2%) sang. Chi phí lãi tăng thêm khoảng 300 × 5,3% = 15,9 tỷ/năm cho phần vốn không mới.",
      sql: "",
      cau: [
        { q: "Khách nộp 600 triệu vào ngày 16, giữ đến hết tháng 30 ngày. Số dư bình quân tháng?", a: ["300 triệu", "600 triệu", "280 triệu", "320 triệu"], giai: "Ngày 16 đến 30 là 15 ngày: 600 × 15 / 30 = 300 triệu. 280 triệu là lỗi đếm thiếu một ngày; 600 triệu là số dư cuối kỳ." },
        { q: "Huy động 1.000 tỷ: CASA 400 tỷ lãi 0,2%, có kỳ hạn 600 tỷ lãi 5%. Chi phí vốn bình quân?", a: ["3,08%", "2,60%", "3,56%", "5,20%"], giai: "(400 × 0,2% + 600 × 5%) / 1.000 = (0,8 + 30) / 1.000 = 3,08%. 2,60% là trung bình cộng; 3,56% là cơ cấu CASA 30%." },
        { q: "Tính chi phí lãi tháng của một chi nhánh, nên dùng số dư nào?", a: ["Số dư bình quân trong tháng", "Số dư cuối tháng", "Số dư cao nhất trong tháng", "Tổng số dư cộng dồn các ngày"], giai: "Lãi phát sinh theo số ngày tiền nằm ở ngân hàng, nên dùng số dư bình quân. Cộng dồn các ngày mà không chia số ngày sẽ phóng đại gấp nhiều lần." },
        { q: "Chiến dịch lãi cao làm tiền gửi có kỳ hạn tăng 500 tỷ, tổng huy động tăng 200 tỷ. Tiền mới thực sự?", a: ["200 tỷ", "500 tỷ", "300 tỷ", "700 tỷ"], giai: "Tiền mới là phần tổng huy động tăng: 200 tỷ. 300 tỷ còn lại chỉ chuyển từ CASA sang có kỳ hạn, làm chi phí vốn tăng mà không thêm vốn." }
      ]
    },
    { id: "b07", so: 7, ten: "Tín dụng bán lẻ", muc_tieu: "Phân loại khoản vay cá nhân theo tài sản bảo đảm, tính LTV và lãi suất bình quân danh mục theo cơ cấu.",
      the: [
        ["Có và không có tài sản bảo đảm", "Có tài sản bảo đảm (TSĐB): vay mua nhà, mua ô tô, kinh doanh hộ, cầm cố sổ tiết kiệm. Không TSĐB: vay tín chấp tiêu dùng, thấu chi, thẻ tín dụng."],
        ["Bảo đảm tốt hơn → lãi thấp hơn", "Lãi suất phải bù chi phí vốn, vận hành, rủi ro và lợi nhuận. Có tài sản để xử lý khi vỡ nợ nên tổn thất thấp: lãi thấp hơn, kỳ hạn dài hơn, hạn mức lớn hơn."],
        ["LTV = Dư nợ / Giá trị tài sản định giá", "Tỷ lệ cho vay trên giá trị tài sản (LTV – Loan to Value), dùng giá ngân hàng định giá. Căn hộ định giá 3 tỷ, vay 2,1 tỷ: LTV 70%, giá giảm tới 30% vẫn đủ bù nợ."],
        ["Giá tài sản giảm → LTV tăng", "LTV càng thấp, đệm an toàn càng dày. Khi giá bất động sản đi xuống, LTV của cả danh mục tăng lên, nên phải theo dõi định kỳ."],
        ["Lãi bình quân = Σ(tỷ trọng × lãi suất)", "Hoặc tổng thu lãi / tổng dư nợ bình quân. Không lấy trung bình cộng các mức lãi, vì sản phẩm lãi cao (thẻ, tín chấp) thường chiếm tỷ trọng nhỏ."],
        ["Phân loại theo ba chiều", "Theo tài sản bảo đảm, theo mục đích (nhà ở, tiêu dùng, kinh doanh) và theo kỳ hạn. Vay kinh doanh hộ thế chấp nhà vẫn là có TSĐB – tránh đếm trùng."],
        ["Ghi nhớ", "Đừng đánh giá sản phẩm chỉ bằng lãi suất. Tách danh mục có và không TSĐB khi báo cáo tăng trưởng, lãi suất, nợ xấu; theo dõi LTV và cơ cấu."]
      ],
      vi_du: "Danh mục giả định 1.000 tỷ: mua nhà 500 tỷ lãi 8%, ô tô 150 tỷ lãi 8,5%, kinh doanh hộ 250 tỷ lãi 7%, tín chấp 80 tỷ lãi 14%, thẻ 20 tỷ lãi 25%. Thu lãi 86,45 tỷ, lãi bình quân 8,645%/năm. Trung bình cộng năm mức lãi ra 12,5%, sai gần 4 điểm %.",
      sql: "",
      cau: [
        { q: "Khách vay 1,6 tỷ, tài sản định giá 2 tỷ. LTV là?", a: ["80%", "125%", "20%", "60%"], giai: "LTV = 1,6 / 2 = 80%. 125% là lỗi chia ngược; 20% là phần đệm an toàn còn lại." },
        { q: "Danh mục gồm 800 tỷ lãi 8% và 200 tỷ lãi 18%. Lãi suất bình quân?", a: ["10%", "13%", "26%", "8%"], giai: "(800 × 8% + 200 × 18%) / 1.000 = (64 + 36) / 1.000 = 10%. 13% là trung bình cộng, bỏ qua việc khoản lãi 8% chiếm 80% dư nợ." },
        { q: "Vì sao vay tín chấp thường có lãi cao hơn vay mua nhà?", a: ["Không có tài sản xử lý khi vỡ nợ", "Kỳ hạn vay tín chấp dài hơn", "Chi phí vốn của tín chấp thấp hơn", "Tín chấp luôn có hạn mức lớn"], giai: "Khi khách mất khả năng trả, ngân hàng không có tài sản để thu hồi nên tổn thất cao; phần bù rủi ro trong lãi suất vì thế lớn hơn." },
        { q: "Khoản vay có LTV 60%. Giá tài sản giảm 20%, dư nợ không đổi. LTV mới?", a: ["75%", "80%", "48%", "40%"], giai: "Giá trị còn 80% nên LTV = 60% / 0,8 = 75%. 80% là lỗi cộng thẳng 20 điểm; 48% là lỗi nhân thay vì chia." }
      ]
    },
    { id: "b08", so: 8, ten: "Thẻ và thanh toán", muc_tieu: "Hiểu thẻ kiếm tiền từ đâu và vì sao thẻ active quan trọng hơn số thẻ phát hành.",
      the: [
        ["Thẻ ghi nợ: tiền của khách", "Chi tiêu bằng tiền trên tài khoản thanh toán, ngân hàng không cho vay. Giá trị chính: giữ tiền ở lại tài khoản (tăng tiền gửi không kỳ hạn – CASA) và tạo giao dịch thường xuyên."],
        ["Thẻ tín dụng: tiêu trước, trả sau", "Có thời gian miễn lãi; nếu khách chỉ trả một phần sao kê, phần còn lại thành dư nợ quay vòng (revolve) và bị tính lãi cao vì là khoản vay không tài sản bảo đảm."],
        ["Ba nguồn thu của thẻ", "Phí trao đổi (interchange – phần ngân hàng phát hành nhận từ phí cửa hàng trả khi khách quẹt thẻ), phí thường niên và phí khác, lãi dư nợ quay vòng."],
        ["Thu cần thẻ được dùng, chi thì không", "Gần như mọi nguồn thu chỉ phát sinh khi thẻ được dùng; chi phí phát hành, quản lý, hệ thống phát sinh kể cả khi thẻ nằm yên trong ví."],
        ["Active = Thẻ có giao dịch / Thẻ hiệu lực", "Chỉ tính giao dịch tài chính (chi tiêu, rút tiền), không tính tra cứu, đổi PIN. Ghi rõ kỳ đo 1 hay 3 tháng, vì mỗi cách ra một con số."],
        ["Revolve = Dư nợ chịu lãi / Tổng dư nợ", "Tỷ lệ revolve cao thì thu lãi tốt, nhưng khách chỉ trả tối thiểu nhiều kỳ liền là tín hiệu căng thẳng tài chính – đọc cùng tỷ lệ nợ quá hạn."],
        ["Ghi nhớ", "Số thẻ phát hành chỉ là đầu vào. Theo dõi tỷ lệ active, doanh số trên thẻ active, tỷ lệ revolve, nợ quá hạn và thu nhập ròng mỗi thẻ. Dư nợ thẻ là số dư, không cộng dồn các ngày."]
      ],
      vi_du: "Danh mục 100.000 thẻ (giả định), 45% active. Mỗi thẻ active thu khoảng 1,895 triệu/năm; mỗi thẻ ngủ đông tốn 0,2 triệu/năm. Thu = 45.000 × 1,895 ≈ 85,3 tỷ; 55.000 thẻ ngủ tốn 11 tỷ. Nâng active lên 55% thêm khoảng 19 tỷ mà không cần phát hành thêm thẻ nào.",
      sql: "",
      cau: [
        { q: "Có 80.000 thẻ hiệu lực, 28.000 thẻ có giao dịch trong tháng. Tỷ lệ active?", a: ["35%", "65%", "28%", "54%"], giai: "28.000 / 80.000 = 35%. 65% là tỷ lệ thẻ ngủ đông; 54% là lỗi chia cho số thẻ không giao dịch (28.000 / 52.000)." },
        { q: "Dư nợ thẻ 400 tỷ, trong đó 120 tỷ bị tính lãi. Tỷ lệ revolve?", a: ["30%", "70%", "43%", "12%"], giai: "120 / 400 = 30%. 70% là phần khách trả đủ; 43% là lỗi chia cho phần không chịu lãi (120 / 280)." },
        { q: "Vì sao 'thẻ active' quan trọng hơn 'số thẻ phát hành'?", a: ["Thu nhập cần thẻ được dùng, chi phí thì không", "Phát hành thẻ không tốn chi phí", "Thẻ active được miễn phí thường niên", "Số thẻ phát hành không đếm được"], giai: "Interchange, phí, lãi revolve đều cần thẻ được dùng; chi phí phát hành và quản lý phát sinh cho mọi thẻ. Thẻ ngủ đông chỉ tốn tiền." },
        { q: "Muốn đo doanh số chi tiêu mỗi thẻ để phản ánh hành vi người dùng thật, mẫu số nên là?", a: ["Số thẻ active", "Tổng số thẻ đã từng phát hành", "Số thẻ hiệu lực cuối kỳ", "Tổng số khách hàng của ngân hàng"], giai: "Chia cho thẻ hiệu lực hoặc thẻ đã phát hành làm loãng chỉ số vì gồm cả thẻ không dùng. Chia cho thẻ active mới đo đúng người đang chi tiêu." }
      ]
    },
    { id: "b09", so: 9, ten: "Ngân hàng số", muc_tieu: "Tính và đọc đúng các chỉ số kênh số: user đăng ký, MAU, DAU/MAU, tỷ lệ giao dịch số, giao dịch trên user.",
      the: [
        ["Đếm người, không đếm lượt", "Một khách mở app 30 lần trong tháng vẫn là 1 người dùng active. Luôn đếm theo mã khách hàng không trùng."],
        ["User đăng ký chỉ là đầu vào", "Số đã kích hoạt dịch vụ gần như chỉ tăng, giống số thẻ phát hành. Người dùng thật đo bằng MAU (Monthly Active Users) – số người khác nhau hoạt động ít nhất 1 lần trong tháng."],
        ["Tỷ lệ dùng thật = MAU / User đăng ký", "1,2 triệu MAU trên 2 triệu user đăng ký = 60%. User đăng ký tăng mà tỷ lệ này giảm là dấu hiệu mở cho đủ chỉ tiêu."],
        ["Độ gắn kết = DAU / MAU", "DAU (Daily Active Users) là số người active trong ngày; lấy DAU bình quân tháng chia MAU. 25% tương đương mỗi người dùng app khoảng 7–8 ngày trong tháng 31 ngày."],
        ["Tỷ lệ giao dịch số", "Giao dịch tài chính qua kênh số / tổng giao dịch mọi kênh. Ghi rõ theo số món hay giá trị: theo giá trị thường thấp hơn vì giao dịch lớn hay làm tại quầy."],
        ["Không cộng MAU các tháng", "Người active cả 3 tháng sẽ bị đếm 3 lần. MAU quý phải đếm lại số người khác nhau trong cả quý. Định danh điện tử (eKYC) và phễu mở tài khoản online cũng đếm theo người."],
        ["Ghi nhớ", "MAU tăng nhưng giao dịch trên mỗi người giảm là chất lượng người dùng đi xuống. Tách người dùng mới và cũ trước khi kết luận."]
      ],
      vi_du: "Tháng 9 (giả định): MAU 1 triệu, 9 triệu giao dịch số, 9 giao dịch/người. Tháng 10 sau chiến dịch tặng quà cài app: MAU 1,2 triệu (+20%), giao dịch 9,6 triệu (+6,7%), chỉ còn 8 giao dịch/người (–11%). Người dùng mới chủ yếu đăng nhập nhận quà, chưa giao dịch.",
      sql: "",
      cau: [
        { q: "App có 1,5 triệu user đăng ký, MAU 900.000, DAU bình quân 180.000. DAU/MAU?", a: ["20%", "60%", "12%", "50%"], giai: "180.000 / 900.000 = 20%. 60% là MAU / user đăng ký; 12% là lỗi chia DAU cho user đăng ký." },
        { q: "MAU tháng 7, 8, 9 lần lượt 1,0; 1,1; 1,2 triệu. MAU quý III là?", a: ["Phải đếm lại số người khác nhau trong quý", "3,3 triệu", "1,1 triệu", "1,2 triệu"], giai: "Cộng các tháng đếm trùng người active nhiều tháng. Lấy tháng cao nhất hay bình quân cũng không phải số người khác nhau của cả quý." },
        { q: "Theo số món, 90% giao dịch qua app; theo giá trị chỉ 50%. Giải thích hợp lý nhất?", a: ["Giao dịch giá trị lớn vẫn hay làm tại quầy", "Số liệu chắc chắn bị sai", "App ghi nhận sai giá trị", "Khách tại quầy giao dịch nhiều món hơn"], giai: "App nhận nhiều giao dịch nhỏ, thường xuyên; giao dịch lớn (rút, gửi số tiền lớn) vẫn hay qua quầy. Vì vậy luôn ghi rõ đo theo món hay giá trị." },
        { q: "Phễu mở tài khoản online: 10.000 đăng ký, 8.000 định danh thành công, 7.500 mở tài khoản, 3.000 có giao dịch đầu. Khâu rơi nhiều nhất?", a: ["Từ mở tài khoản đến giao dịch đầu", "Từ đăng ký đến định danh", "Từ định danh đến mở tài khoản", "Không xác định được"], giai: "Khâu cuối rơi 4.500 người (60% của 7.500), lớn hơn 2.000 và 500 người ở các khâu trước. Hành động nên tập trung kích hoạt giao dịch đầu." }
      ]
    },
    { id: "b10", so: 10, ten: "Bảo hiểm qua ngân hàng và dịch vụ thu phí", muc_tieu: "Tính hoa hồng và tỷ lệ hoa hồng bình quân theo cơ cấu, đo tỷ lệ hủy, tỷ lệ duy trì và nhận diện bán chéo sai.",
      the: [
        ["Thu ngoài tín dụng gồm gì", "Phí thanh toán, tài khoản; phí thẻ; hoa hồng bảo hiểm qua ngân hàng (bancassurance); ngoại hối, phân phối chứng chỉ quỹ. Xu hướng miễn phí giao dịch số làm phí thanh toán giảm dần."],
        ["Bancassurance: ngân hàng làm đại lý", "Ngân hàng giới thiệu, bán bảo hiểm nhân thọ (dài hạn, đóng phí nhiều năm) và phi nhân thọ (sức khỏe, nhà, xe, khoản vay – thường 1 năm) để nhận hoa hồng."],
        ["Hoa hồng = Σ(phí bảo hiểm × tỷ lệ)", "Tỷ lệ hoa hồng khác nhau theo sản phẩm và năm hợp đồng; năm đầu cao, các năm sau thấp hơn nhiều. Tỷ lệ bình quân = tổng hoa hồng / tổng phí, không lấy trung bình cộng."],
        ["Bình quân giảm chưa chắc xấu", "Tỷ lệ hoa hồng bình quân giảm có thể do cơ cấu dịch sang sản phẩm hoa hồng thấp, không phải do hợp đồng đại lý kém đi. Tách hiệu ứng cơ cấu trước khi kết luận."],
        ["Đo chất lượng: hủy và duy trì", "Tỷ lệ hủy trong thời gian cân nhắc (khách được hủy, nhận lại phí; ngân hàng thường phải hoàn hoa hồng) và tỷ lệ duy trì năm 2 (hợp đồng còn đóng phí năm thứ hai)."],
        ["Bán chéo sai (mis-selling)", "Bán sản phẩm không hợp nhu cầu hoặc tư vấn thiếu, ví dụ trình bày bảo hiểm như sổ tiết kiệm, gắn mua bảo hiểm với việc được duyệt vay. Pháp luật ngày càng siết chặt hành vi này."],
        ["Ghi nhớ", "Đánh giá bancassurance bằng hoa hồng thuần sau hoàn, tỷ lệ hủy, tỷ lệ duy trì, khiếu nại – tách theo chi nhánh, nhân viên, sản phẩm – không chỉ bằng doanh số."]
      ],
      vi_du: "Chi nhánh X (giả định) dẫn đầu doanh số bảo hiểm quý, 40 tỷ phí. Nhưng tỷ lệ hủy trong thời gian cân nhắc là 15%, gấp 2,5 lần bình quân 6%; phần lớn hợp đồng hủy bán cho khách vừa giải ngân vay. Đề xuất: đánh giá theo hoa hồng thuần, rà soát tư vấn, gắn ngưỡng hủy vào thưởng.",
      sql: "",
      cau: [
        { q: "Phí nhân thọ 60 tỷ (hoa hồng 30%), phi nhân thọ 40 tỷ (hoa hồng 15%). Tỷ lệ hoa hồng bình quân?", a: ["24%", "22,5%", "27%", "45%"], giai: "Hoa hồng = 18 + 6 = 24 tỷ trên 100 tỷ phí = 24%. 22,5% là trung bình cộng, bỏ qua việc nhân thọ chiếm 60% doanh số." },
        { q: "Tỷ lệ hoa hồng từng sản phẩm không đổi, nhưng bình quân giảm từ 27% xuống 24%. Vì sao?", a: ["Tỷ trọng sản phẩm hoa hồng thấp tăng lên", "Công ty bảo hiểm cắt hoa hồng", "Khách hủy hợp đồng nhiều hơn", "Tổng phí bảo hiểm giảm"], giai: "Khi từng tỷ lệ giữ nguyên, bình quân chỉ đổi do cơ cấu: phi nhân thọ hoa hồng thấp chiếm phần lớn hơn. Đây là hiệu ứng cơ cấu." },
        { q: "Phát hành 2.000 hợp đồng; 120 hủy trong thời gian cân nhắc; thêm 380 không đóng phí năm 2. Tỷ lệ duy trì năm 2?", a: ["75%", "81%", "94%", "25%"], giai: "Còn hiệu lực = 2.000 – 120 – 380 = 1.500; 1.500 / 2.000 = 75%. 81% là quên trừ hợp đồng hủy; 94% chỉ trừ hợp đồng hủy." },
        { q: "Vì sao ngân hàng cần đo tỷ lệ hủy hợp đồng bảo hiểm?", a: ["Hủy làm hoàn hoa hồng và báo hiệu bán sai", "Hủy làm tăng thu phí", "Hủy giúp tăng tỷ lệ duy trì", "Vì khách không được phép hủy"], giai: "Ba góc: doanh thu (phải hoàn hoa hồng), khách hàng (mua mà không hiểu hoặc không cần), tuân thủ (dấu hiệu sớm của bán chéo sai)." }
      ]
    }
  ]
});

window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k03", so: 3, ten: "Chỉ tiêu kinh doanh và tài chính",
  gioi_thieu: "Học xong khoá này bạn tính và đọc được NII, NIM, FTP, cơ cấu thu nhập, CIR, chi phí dự phòng và lợi nhuận sau rủi ro của mảng bán lẻ.",
  bai: [
    { id: "b11", so: 11, ten: "Thu nhập lãi thuần (NII) và NIM", muc_tieu: "Tính và đọc NII, NIM; năm hóa NIM tháng và tránh dùng trung bình cộng lãi suất.",
      the: [
        ["NII = Thu lãi – Chi lãi", "Thu nhập lãi thuần (NII – Net Interest Income) là lãi thu từ cho vay và tài sản sinh lãi trừ lãi trả người gửi tiền và nguồn vốn vay. Luôn tính trên số dư bình quân."],
        ["NIM = NII / Tài sản sinh lãi bình quân", "Biên lãi thuần (NIM – Net Interest Margin) cho biết mỗi 100 đồng tài sản sinh lãi tạo bao nhiêu đồng lãi thuần mỗi năm – dùng để so sánh các quy mô khác nhau."],
        ["Tài sản sinh lãi gồm gì", "Cho vay khách hàng, tiền gửi và cho vay liên ngân hàng, chứng khoán nợ. Không gồm tiền mặt, tài sản cố định và tài sản không tạo lãi."],
        ["NIM tháng phải năm hóa", "NIM năm = (NII tháng / tài sản sinh lãi bình quân tháng) × 365 / số ngày của tháng. So 0,41% của một tháng với 4,95% của cả năm là sai."],
        ["NIM có thể cao hơn chênh lệch lãi", "Một phần tài sản được tài trợ bằng vốn chủ sở hữu, không phải trả lãi, nên NIM thường cao hơn hiệu số lợi suất tài sản trừ chi phí vốn."],
        ["NIM bán lẻ thường cao hơn", "Cho vay cá nhân lãi cao hơn cho vay doanh nghiệp lớn; tiền gửi cá nhân và CASA (tiền gửi không kỳ hạn) chi phí thấp. Đổi lại, chi phí vận hành và rủi ro cao hơn."],
        ["Ghi nhớ", "Đọc NII và NIM cùng nhau: NII cho quy mô, NIM cho chất lượng biên. NII tăng chưa chắc tốt nếu NIM đang giảm."]
      ],
      vi_du: "Năm nay (giả định) NII tăng từ 40 lên 44,4 tỷ, nghe rất tốt. Nhưng tài sản sinh lãi bình quân tăng từ 1.000 lên 1.200 tỷ, nên NIM giảm từ 4,0% xuống 3,7%. Nếu giữ NIM 4,0%, NII đã là 48 tỷ: biên co lại làm mất 3,6 tỷ.",
      sql: "",
      cau: [
        { q: "NII 40 tỷ/năm, tài sản sinh lãi bình quân 1.000 tỷ. NIM?", a: ["4%", "40%", "0,4%", "2,5%"], giai: "40 / 1.000 = 0,04 = 4%/năm. Mỗi 100 đồng tài sản sinh lãi tạo 4 đồng lãi thuần mỗi năm." },
        { q: "Tháng 2 (28 ngày): NII 3 tỷ, tài sản sinh lãi bình quân 1.000 tỷ. NIM năm hóa?", a: ["Khoảng 3,91%", "3,6%", "0,3%", "4%"], giai: "3 / 1.000 = 0,3% trong tháng; × 365 / 28 ≈ 3,91%. Nhân 12 ra 3,6% bỏ qua việc tháng 2 ngắn hơn; 0,3% là chưa năm hóa." },
        { q: "Thu lãi 100 tỷ, chi lãi 40,6 tỷ, tài sản sinh lãi bình quân 1.200 tỷ, nguồn vốn trả lãi 1.100 tỷ. NIM?", a: ["4,95%", "8,33%", "5,40%", "3,69%"], giai: "NII = 59,4 tỷ; 59,4 / 1.200 = 4,95%. 5,40% là lỗi chia cho nguồn vốn trả lãi; 8,33% là lợi suất tài sản; 3,69% là chi phí vốn." },
        { q: "NII tăng 11% nhưng NIM giảm. Kết luận đúng?", a: ["Tăng nhờ quy mô, biên lãi đang co lại", "Biên lãi cải thiện mạnh", "Ngân hàng giảm được chi phí vốn", "Tài sản sinh lãi đã giảm"], giai: "NII tăng trong khi NIM giảm nghĩa là tài sản sinh lãi tăng nhanh hơn. Cần tìm vì sao biên co lại: lãi cho vay giảm, chi phí vốn tăng hay cơ cấu đổi." }
      ]
    },
    { id: "b12", so: 12, ten: "FTP – Định giá điều chuyển vốn", muc_tieu: "Hiểu vì sao cần FTP để đánh giá đúng hiệu quả và tính được chênh lệch FTP của huy động, cho vay.",
      the: [
        ["FTP: mua bán vốn nội bộ", "Định giá điều chuyển vốn (FTP – Funds Transfer Pricing): đơn vị huy động 'bán' vốn cho hội sở theo giá FTP mua; đơn vị cho vay 'mua' vốn từ hội sở theo giá FTP bán."],
        ["Hội sở gánh rủi ro, hưởng chênh lệch", "Bộ phận quản lý tài sản nợ – tài sản có (ALM) ở hội sở giữ phần chênh giữa giá bán và giá mua, đổi lại gánh rủi ro lãi suất, thanh khoản. Giá FTP thường khác nhau theo kỳ hạn."],
        ["Huy động lãi khi FTP mua > lãi trả khách", "Thu nhập huy động = số dư bình quân × (FTP mua – lãi trả khách) × số ngày / 365. Ví dụ cả năm: 1.000 tỷ × (6% – 5%) = 10 tỷ."],
        ["Cho vay lãi khi lãi vay > FTP bán", "Thu nhập cho vay = dư nợ bình quân × (lãi cho vay – FTP bán) × số ngày / 365. Ví dụ cả năm: 1.000 tỷ × (9% – 6,5%) = 25 tỷ."],
        ["Tổng các phần = NII toàn hàng", "FTP không tạo thêm đồng lợi nhuận nào, chỉ chia thu nhập lãi thuần (NII) cho đúng người tạo ra. Luôn đối chiếu tổng các phần với NII toàn hàng."],
        ["Cẩn thận khi bảng giá FTP đổi", "So hai kỳ có giá FTP khác nhau: chênh lệch có thể do hội sở đổi giá, không do chi nhánh làm tốt hơn. Tách tác động giá và tác động kinh doanh."],
        ["Ghi nhớ", "FTP là nền của báo cáo hiệu quả theo chi nhánh, sản phẩm, khách hàng. Biên FTP bình quân tính theo tỷ trọng số dư. Chênh lệch FTP chưa phải lợi nhuận cuối cùng."]
      ],
      vi_du: "Giả định cả năm: chi nhánh A chỉ huy động 1.000 tỷ, trả khách 5%, FTP mua 6%: lãi 10 tỷ. Chi nhánh B chỉ cho vay 1.000 tỷ, lãi 9%, FTP bán 6,5%: lãi 25 tỷ. Hội sở hưởng 0,5% = 5 tỷ. Cộng lại 40 tỷ, đúng bằng NII toàn hàng 1.000 × (9% – 5%).",
      sql: "",
      cau: [
        { q: "Huy động bình quân 500 tỷ, trả khách 4,8%, FTP mua 5,5%. Thu nhập FTP cả năm?", a: ["3,5 tỷ", "27,5 tỷ", "24 tỷ", "0,35 tỷ"], giai: "Biên = 5,5% – 4,8% = 0,7%; 500 × 0,7% = 3,5 tỷ. 27,5 tỷ và 24 tỷ là lỗi nhân với cả mức FTP hoặc lãi trả khách thay vì chênh lệch." },
        { q: "Không có FTP, chi nhánh chỉ huy động sẽ bị đánh giá thế nào?", a: ["Luôn lỗ dù mang về vốn rẻ", "Luôn lãi lớn nhất hệ thống", "Không bị ảnh hưởng gì", "Được tính lãi theo dư nợ"], giai: "Chi nhánh chỉ có chi phí trả lãi, không có khoản thu nào bù lại. Kết quả: đánh giá, giao chỉ tiêu và khen thưởng sai, mất động lực huy động." },
        { q: "Chi nhánh có CASA 300 tỷ (biên FTP 4,3%) và có kỳ hạn 700 tỷ (biên 1%). Biên FTP huy động bình quân?", a: ["1,99%", "2,65%", "5,30%", "1,00%"], giai: "(300 × 4,3% + 700 × 1%) / 1.000 = (12,9 + 7) / 1.000 = 1,99%. 2,65% là trung bình cộng, coi CASA nặng ngang có kỳ hạn." },
        { q: "Thu nhập FTP của chi nhánh tăng mạnh so với năm trước. Câu hỏi đầu tiên nên đặt?", a: ["Bảng giá FTP hai năm có thay đổi không", "Chi nhánh có bao nhiêu nhân viên", "Số thẻ phát hành tăng bao nhiêu", "Tổng tài sản ngân hàng là bao nhiêu"], giai: "Nếu giá FTP đổi, phần tăng có thể do giá chứ không do kinh doanh. Phải tách tác động giá và tác động kinh doanh trước khi khen." }
      ]
    },
    { id: "b13", so: 13, ten: "Thu ngoài lãi và cơ cấu thu nhập", muc_tieu: "Biết TOI gồm những gì, tính tỷ trọng thu ngoài lãi và hiểu vì sao ngân hàng muốn tăng tỷ trọng này.",
      the: [
        ["TOI = NII + Thu ngoài lãi", "Tổng thu nhập hoạt động (TOI – Total Operating Income) là thu nhập lãi thuần (NII) cộng thu ngoài lãi, tính trước chi phí hoạt động và chi phí dự phòng."],
        ["Thu ngoài lãi gồm gì", "Lãi thuần dịch vụ (phí thanh toán, thẻ, bảo hiểm, ngân hàng số trừ chi phí dịch vụ), ngoại hối, chứng khoán và hoạt động khác như thu hồi nợ đã xử lý."],
        ["Luôn dùng số thuần", "Thẻ có thu phí lớn nhưng chi phí trả tổ chức thẻ, hoàn tiền cũng lớn. Lãi thuần dịch vụ = thu phí dịch vụ – chi phí dịch vụ."],
        ["Tỷ trọng ngoài lãi = (TOI – NII) / TOI", "NII 40 tỷ, ngoài lãi 15 tỷ: TOI 55 tỷ, tỷ trọng ngoài lãi 15 / 55 ≈ 27,3%. Càng cao, thu nhập càng đa dạng."],
        ["Thu phí là bộ giảm xóc", "Khi biên lãi thuần (NIM) co lại, ngân hàng có tỷ trọng ngoài lãi cao bị ảnh hưởng ít hơn. Thu phí gần như không dùng vốn và ít rủi ro tín dụng."],
        ["Bền vững hay một lần?", "Thanh toán, thẻ, ngân hàng số là nguồn bền vững. Thu hồi nợ đã xử lý, lãi bán chứng khoán, phí trả trước một lần có thể không lặp lại năm sau."],
        ["Ghi nhớ", "Tỷ trọng ngoài lãi tăng có thể chỉ vì NII giảm làm mẫu số nhỏ lại. Luôn đọc tỷ trọng cùng số tuyệt đối và để ý mùa vụ."]
      ],
      vi_du: "Giả định NIM co lại làm NII giảm 12,5%. Ngân hàng A có NII chiếm 72,7% TOI 55 tỷ: TOI giảm 5 / 55 ≈ 9,1%. Ngân hàng B cùng TOI 55 tỷ nhưng NII chiếm 90%: TOI giảm 12,5% × 90% = 11,25%. Thu ngoài lãi cao giúp A chịu cú sốc tốt hơn.",
      sql: "",
      cau: [
        { q: "NII 60 tỷ, lãi thuần dịch vụ 12 tỷ, ngoại hối 4 tỷ, hoạt động khác 4 tỷ. Tỷ trọng thu ngoài lãi?", a: ["25%", "33%", "20%", "75%"], giai: "Ngoài lãi = 20 tỷ, TOI = 80 tỷ; 20 / 80 = 25%. 33% là lỗi chia cho NII (20 / 60); 75% là tỷ trọng NII." },
        { q: "Thu phí dịch vụ 15 tỷ, chi phí dịch vụ 5 tỷ, NII 40 tỷ, không có thu khác. TOI?", a: ["50 tỷ", "55 tỷ", "60 tỷ", "45 tỷ"], giai: "Lãi thuần dịch vụ = 15 – 5 = 10 tỷ; TOI = 40 + 10 = 50 tỷ. 55 tỷ là lỗi dùng thu phí gộp." },
        { q: "Tỷ trọng thu ngoài lãi tăng từ 25% lên 30% trong khi thu phí không đổi. Điều gì đã xảy ra?", a: ["NII giảm làm mẫu số nhỏ lại", "Thu phí tăng mạnh", "Ngân hàng đa dạng hóa thành công", "Chi phí hoạt động giảm"], giai: "Thu phí đứng yên mà tỷ trọng tăng thì TOI phải giảm, tức NII giảm. Đây không phải tin tốt về đa dạng hóa." },
        { q: "Khoản nào kém bền vững nhất trong thu ngoài lãi?", a: ["Thu hồi một khoản nợ lớn đã xử lý", "Phí thanh toán hằng tháng", "Phí từ khách chi tiêu thẻ đều đặn", "Phí dịch vụ ngân hàng số định kỳ"], giai: "Thu hồi nợ đã xử lý là khoản một lần, khó lặp lại. Phí thanh toán, thẻ, ngân hàng số đến từ hành vi thường xuyên của khách." }
      ]
    },
    { id: "b14", so: 14, ten: "Chi phí và CIR", muc_tieu: "Tính và đọc đúng CIR, dùng chỉ số năng suất để đánh giá hiệu quả vận hành.",
      the: [
        ["Chi phí hoạt động gồm gì", "Nhân viên (thường lớn nhất), tài sản (thuê, khấu hao, ATM, hệ thống), quản lý công vụ (marketing, điện nước), công nghệ và kênh (phần mềm, vận hành app, tin nhắn mã OTP)."],
        ["Không gồm chi lãi và dự phòng", "Chi phí trả lãi đã trừ khi tính thu nhập lãi thuần; chi phí dự phòng rủi ro tín dụng tính riêng. Cộng nhầm sẽ đẩy CIR cao bất thường."],
        ["CIR = Chi phí hoạt động / TOI", "Tỷ lệ chi phí trên thu nhập (CIR – Cost-to-Income Ratio), TOI là tổng thu nhập hoạt động. Chi phí 22 tỷ, TOI 55 tỷ: CIR 40%, tức 100 đồng thu nhập tốn 40 đồng vận hành."],
        ["CIR giảm: vì đâu?", "Có thể do thu nhập tăng hoặc chi phí giảm – phân tích cả hai vế. Cắt đầu tư công nghệ, đào tạo làm CIR đẹp ngắn hạn nhưng yếu năng lực dài hạn."],
        ["Năng suất giải thích CIR", "Thu nhập trên nhân sự, số khách hàng trên RM (cán bộ quan hệ khách hàng), chi phí trên khách hàng active. Chi phí trên khách cao gợi ý phục vụ nhiều qua quầy."],
        ["So với nhóm tương đồng", "Chi nhánh mới mở, nhiều phòng giao dịch, địa bàn nông thôn có CIR cao tự nhiên. Kiểm tra cùng kỳ lũy kế và đã phân bổ chi phí hội sở chưa."],
        ["Ghi nhớ", "Đòn bẩy giảm CIR bền vững của bán lẻ: chuyển giao dịch sang kênh số, tăng số sản phẩm trên mỗi khách, tối ưu mạng lưới."]
      ],
      vi_du: "Chi nhánh X (giả định) có 1 triệu giao dịch/năm. Chuyển 200.000 giao dịch từ quầy (20.000 đồng/giao dịch) sang app (2.000 đồng) tiết kiệm 200.000 × 18.000 = 3,6 tỷ. Chi phí từ 22 còn 18,4 tỷ, TOI 55 tỷ: CIR từ 40% xuống khoảng 33,5%, với điều kiện nhân sự quầy chuyển sang bán hàng.",
      sql: "",
      cau: [
        { q: "TOI 80 tỷ, chi phí hoạt động 36 tỷ. Năm sau TOI tăng 10%, chi phí tăng 5%. CIR năm sau?", a: ["Khoảng 43%", "45%", "40%", "Khoảng 41%"], giai: "Năm sau: chi phí 37,8 tỷ, TOI 88 tỷ; 37,8 / 88 ≈ 43%, giảm từ 45%. 40% là lỗi trừ thẳng 5 điểm %. Hiệu quả tốt lên vì thu nhập tăng nhanh hơn chi phí." },
        { q: "Khoản nào KHÔNG thuộc chi phí hoạt động khi tính CIR?", a: ["Chi phí dự phòng rủi ro tín dụng", "Lương nhân viên", "Khấu hao hệ thống công nghệ", "Chi phí marketing"], giai: "Dự phòng và chi phí trả lãi nằm ngoài chi phí hoạt động. Lương, khấu hao, marketing đều là chi phí vận hành bộ máy." },
        { q: "TOI 55 tỷ, chi phí 22 tỷ. Giữ nguyên TOI, muốn CIR còn 35% thì chi phí tối đa là?", a: ["19,25 tỷ", "20,0 tỷ", "17,6 tỷ", "22,0 tỷ"], giai: "Chi phí = 55 × 35% = 19,25 tỷ, tức phải giảm 2,75 tỷ. Cách khác: giữ chi phí 22 tỷ thì TOI phải tăng lên 22 / 35% ≈ 62,86 tỷ." },
        { q: "Nhân sự đầu năm 105, cuối năm 115, TOI cả năm 55 tỷ. Thu nhập trên một nhân sự?", a: ["500 triệu/người", "524 triệu/người", "478 triệu/người", "5 tỷ/người"], giai: "Nhân sự bình quân = (105 + 115) / 2 = 110; 55 tỷ / 110 = 500 triệu. 524 và 478 triệu là lỗi dùng số đầu kỳ hoặc cuối kỳ." }
      ]
    },
    { id: "b15", so: 15, ten: "Chi phí dự phòng và lợi nhuận", muc_tieu: "Đi từ TOI xuống lợi nhuận trước thuế và đánh giá sản phẩm cho vay bằng lợi nhuận sau rủi ro.",
      the: [
        ["Dự phòng: ghi nhận rủi ro sớm", "Ngân hàng trích trước vào chi phí để bù tổn thất khi khách không trả được nợ, ngay khi có dấu hiệu, không chờ đến lúc mất tiền thật."],
        ["Số dư khác chi phí dự phòng", "Số dư dự phòng nằm trên bảng cân đối (tại một thời điểm). Chi phí dự phòng nằm trên báo cáo kết quả kinh doanh (phần trích thêm trong kỳ, làm giảm lợi nhuận)."],
        ["Nợ trượt nhóm, dự phòng tăng vọt", "Nợ được xếp 5 nhóm chủ yếu theo số ngày quá hạn, tỷ lệ trích tăng dần, ví dụ 0% → 5% → 20% → 50% → 100%. Nợ xấu nhỏ có thể chiếm phần lớn dự phòng."],
        ["Chi phí = Cuối kỳ – Đầu kỳ + Xử lý", "Dùng dự phòng để xóa nợ xấu làm số dư giảm nên phải trích bù. Đầu kỳ 20 tỷ, cuối kỳ cần 25,9 tỷ, đã xử lý 8 tỷ: chi phí dự phòng 13,9 tỷ."],
        ["Lợi nhuận = TOI – Chi phí – Dự phòng", "Lợi nhuận trước thuế = tổng thu nhập hoạt động – chi phí hoạt động – chi phí dự phòng. 55 – 22 – 13,9 = 19,1 tỷ: dự phòng ăn mất khoảng 42% lợi nhuận trước dự phòng."],
        ["Biên sau rủi ro mới là thước đo", "Biên = lãi cho vay – giá vốn điều chuyển (FTP) – chi phí hoạt động trên dư nợ – chi phí tín dụng. Chi phí tín dụng = chi phí dự phòng / dư nợ bình quân."],
        ["Ghi nhớ", "Tăng trưởng 'nóng' có thể ăn mòn lợi nhuận sau 1–2 năm vì rủi ro chín muộn. Theo dõi chất lượng theo đợt giải ngân và nợ nhóm 2 ngay từ năm đầu."]
      ],
      vi_du: "Giả định, mỗi sản phẩm dư nợ bình quân 500 tỷ. Vay mua nhà: 9% – 6% FTP – 0,8% vận hành – 0,3% tín dụng = 1,9%, lãi 9,5 tỷ. Vay tiêu dùng: 18% – 6% – 3% – 8% = 1%, lãi 5 tỷ. Lãi suất gấp đôi nhưng lợi nhuận sau rủi ro chỉ bằng khoảng một nửa.",
      sql: "",
      cau: [
        { q: "TOI 100 tỷ, chi phí hoạt động 40 tỷ. Dự phòng đầu năm 30 tỷ, cuối năm cần 36 tỷ, đã xử lý 10 tỷ nợ. Lợi nhuận trước thuế?", a: ["44 tỷ", "54 tỷ", "24 tỷ", "50 tỷ"], giai: "Chi phí dự phòng = 36 – 30 + 10 = 16 tỷ; lợi nhuận = 100 – 40 – 16 = 44 tỷ. 54 tỷ là quên trích bù 10 tỷ nợ đã xử lý." },
        { q: "Dư nợ nhóm 2 là 30 tỷ, tỷ lệ trích 5%, không có tài sản bảo đảm. Dự phòng cụ thể?", a: ["1,5 tỷ", "0,15 tỷ", "15 tỷ", "6 tỷ"], giai: "30 × 5% = 1,5 tỷ. Không có tài sản bảo đảm nên phần khấu trừ bằng 0. 6 tỷ là lỗi dùng tỷ lệ 20% của nhóm 3." },
        { q: "Vay tiêu dùng lãi 18%, FTP 6%, chi phí hoạt động 3%, chi phí tín dụng tăng lên 9%. Biên sau rủi ro?", a: ["0%", "1%", "9%", "12%"], giai: "18% – 6% – 3% – 9% = 0%. Chỉ cần chi phí tín dụng tăng 1 điểm % so với 8%, sản phẩm lãi cao đã hết lợi nhuận. 12% là chỉ trừ FTP." },
        { q: "Dư nợ một chi nhánh tăng 50% trong năm, nợ xấu cuối năm vẫn thấp. Vì sao chưa nên kết luận tốt?", a: ["Rủi ro thường chín sau 12–24 tháng", "Nợ xấu thấp luôn là số liệu sai", "Dư nợ tăng làm giảm thu lãi", "Dự phòng chung không thay đổi"], giai: "Khoản vay mới chưa đến kỳ trả nhiều nên nợ xấu còn thấp. Cần theo dõi chất lượng theo đợt giải ngân (vintage) và nợ nhóm 2 từ sớm." }
      ]
    }
  ]
});

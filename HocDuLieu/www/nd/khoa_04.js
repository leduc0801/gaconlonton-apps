window.NOIDUNG = window.NOIDUNG || [];
window.NOIDUNG.push({
  id: "k04", so: 4, ten: "Khách hàng & Phân khúc",
  gioi_thieu: "Học xong khoá này bạn đếm khách hàng đúng, phân khúc theo giá trị, tính CLV, độ sâu quan hệ và đọc ma trận dịch chuyển phân khúc.",
  bai: [
    { id: "b16", so: 16, ten: "Định nghĩa \"khách hàng\"",
      muc_tieu: "Thống nhất các cách đếm khách hàng và viết được định nghĩa đủ rõ để mọi người ra cùng một con số.",
      the: [
        ["Đếm khách hàng bằng CIF", "CIF (Customer Information File) là mã thông tin khách hàng. Một người có nhiều tài khoản, thẻ, khoản vay nhưng chỉ nên có một CIF. Hãy đếm số CIF khác nhau, không đếm tài khoản."],
        ["5 tầng đếm, từ rộng đến hẹp", "Có CIF, đang có quan hệ, có số dư, có giao dịch, active. Câu hỏi \"có bao nhiêu khách hàng\" chỉ có nghĩa khi nói rõ đang đếm ở tầng nào."],
        ["Định nghĩa tốt có 5 thành phần", "Đối tượng, phạm vi sản phẩm, kỳ quan sát, ngưỡng và loại giao dịch, nguồn và ngày dữ liệu. Thiếu một thành phần là mỗi người hiểu một kiểu."],
        ["Chỉ tính giao dịch chủ động", "Trả lãi, thu phí SMS, ghi có tự động không do khách hàng thực hiện. Tính cả chúng thì người không dùng dịch vụ vẫn bị coi là active."],
        ["Active = A + B − phần trùng", "Khách hàng thỏa điều kiện số dư hoặc giao dịch: cộng hai nhóm rồi trừ phần thỏa cả hai. Cộng thẳng sẽ đếm một người hai lần."],
        ["Tử số, mẫu số cùng định nghĩa", "Tỷ lệ active = khách hàng active / khách hàng đang có quan hệ. Lấy tổng CIF, gồm cả CIF đã đóng, làm mẫu số sẽ kéo tỷ lệ xuống sai."],
        ["Ghi nhớ", "Đếm CIF khác nhau, không cộng thẳng khách hàng theo sản phẩm hay chi nhánh. Định nghĩa đủ 5 thành phần. Chỉ so sánh tỷ lệ khi tử và mẫu dùng cùng định nghĩa."]
      ],
      vi_du: "Chi nhánh X có 120.000 CIF, 20.000 đã đóng hết tài khoản. 38.000 khách hàng có số dư bình quân từ 1 triệu, 45.000 có giao dịch chủ động, 28.000 thỏa cả hai. Active = 38.000 + 45.000 − 28.000 = 55.000. Tỷ lệ active = 55.000 / 100.000 = 55%.",
      sql: "",
      cau: [
        { q: "Chi nhánh có 80.000 khách hàng đang có quan hệ; 30.000 đạt ngưỡng số dư, 36.000 có giao dịch chủ động, 22.000 thỏa cả hai. Tỷ lệ active (thỏa ít nhất một điều kiện)?",
          a: ["55%", "82,5%", "27,5%", "45%"],
          giai: "Active = 30.000 + 36.000 − 22.000 = 44.000; 44.000 / 80.000 = 55%. Cộng thẳng ra 66.000 (82,5%) là đếm trùng 22.000 khách hàng." },
        { q: "Dùng COUNT(so_tai_khoan) để đếm số khách hàng sẽ dẫn tới điều gì?",
          a: ["Phóng đại số khách hàng", "Đếm thiếu khách hàng", "Không sao nếu lọc đúng kỳ", "Chỉ sai với khách hàng doanh nghiệp"],
          giai: "Một khách hàng có nhiều tài khoản bị đếm nhiều lần. Phải dùng COUNT(DISTINCT cif)." },
        { q: "Ba bộ phận báo số khách hàng là 100.000, 35.000 và 60.000. Việc nên làm đầu tiên?",
          a: ["Đối chiếu định nghĩa của từng con số", "Lấy con số lớn nhất", "Lấy trung bình ba con số", "Kết luận dữ liệu bị lỗi"],
          giai: "Mỗi bên có thể đúng theo định nghĩa riêng (CIF có quan hệ, có thẻ, có app). Đối chiếu 5 thành phần định nghĩa trước khi kết luận lỗi." },
        { q: "Giao dịch nào KHÔNG nên dùng để xác định khách hàng active?",
          a: ["Ngân hàng trả lãi tiền gửi hằng tháng", "Khách hàng chuyển khoản trên app", "Khách hàng chi tiêu bằng thẻ", "Khách hàng rút tiền tại ATM"],
          giai: "Trả lãi là giao dịch hệ thống tự sinh, không phản ánh khách hàng có dùng dịch vụ hay không." }
      ]
    },
    { id: "b17", so: 17, ten: "Phân khúc khách hàng",
      muc_tieu: "Hiểu logic phân khúc, xếp hạng khách hàng theo AUM bình quân và đọc cơ cấu đóng góp từng phân khúc.",
      the: [
        ["Ba lớp phân khúc", "Theo giá trị (đầu tư bao nhiêu nguồn lực), theo nhu cầu hay vòng đời (bán gì), theo hành vi (qua kênh nào). Ba lớp bổ sung cho nhau."],
        ["Phổ thông, Khá giả, Ưu tiên, Private", "Phân khúc theo giá trị phổ biến nhất, quyết định sản phẩm, giá, kênh và mức chăm sóc của chuyên viên quan hệ khách hàng (RM)."],
        ["AUM: tài sản khách hàng gửi", "AUM gồm CASA (tiền gửi thanh toán), tiền gửi có kỳ hạn, chứng chỉ tiền gửi, có thể gồm sản phẩm đầu tư phân phối qua ngân hàng. Không tính dư nợ vay vì đó là nợ."],
        ["Xếp hạng theo AUM bình quân", "Dùng số dư bình quân 1–3 tháng, không dùng số dư một ngày, để tránh nộp tiền cuối tháng rồi rút ra vẫn được lên hạng."],
        ["Pareto: ít khách hàng, nhiều số dư", "Luôn đặt cạnh nhau tỷ trọng số khách hàng và tỷ trọng giá trị. Ví dụ 5% khách hàng ưu tiên có thể nắm 60% số dư."],
        ["Đừng chỉ nhìn AUM", "Khách hàng vay mua nhà, nhận lương, chi tiêu thẻ nhiều có thể đóng góp thu nhập cao dù AUM thấp. Nên bổ sung tiêu chí thu nhập đóng góp."],
        ["Ghi nhớ", "Xếp hạng theo AUM bình quân và theo CIF, không theo số dư cuối kỳ hay theo tài khoản. Luôn ghi rõ dùng nhãn phân khúc nào, chốt ngày nào."]
      ],
      vi_du: "Khách hàng A, tháng 30 ngày: CASA 200 triệu và tiết kiệm 600 triệu cả tháng, nộp thêm 1.500 triệu ngày 26 (giữ 5 ngày). AUM bình quân = 200 + 600 + 1.500 × 5/30 = 1.050 triệu, đạt ngưỡng giả định 1 tỷ. Số dư cuối kỳ 2.300 triệu cao gấp hơn 2 lần thực tế.",
      sql: "",
      cau: [
        { q: "Tháng 30 ngày, khách hàng có 400 triệu cả tháng và nộp thêm 600 triệu ngày 21, giữ đến hết ngày 30. AUM bình quân?",
          a: ["600 triệu", "1.000 triệu", "500 triệu", "400 triệu"],
          giai: "Khoản 600 triệu nằm 10 ngày: 400 + 600 × 10/30 = 600 triệu. 1.000 triệu là số dư cuối kỳ, không phải bình quân." },
        { q: "Chi nhánh có 10.000 khách hàng, tổng AUM 5.000 tỷ. Phân khúc ưu tiên có 500 khách hàng, AUM 3.000 tỷ. Nhận định nào đúng?",
          a: ["5% khách hàng nắm 60% AUM", "Ưu tiên chiếm 60% số khách hàng", "AUM bình quân ưu tiên là 0,6 tỷ", "Ưu tiên chiếm 5% AUM"],
          giai: "500 / 10.000 = 5% khách hàng; 3.000 / 5.000 = 60% AUM; AUM bình quân = 3.000 / 500 = 6 tỷ mỗi khách hàng." },
        { q: "Khoản nào KHÔNG tính vào AUM khi xếp hạng khách hàng?",
          a: ["Dư nợ vay mua nhà", "Số dư CASA", "Tiền gửi có kỳ hạn", "Chứng chỉ tiền gửi"],
          giai: "AUM là tài sản khách hàng gửi hoặc đầu tư tại ngân hàng. Dư nợ vay là khoản khách hàng nợ ngân hàng." },
        { q: "Số khách hàng ưu tiên tăng 8% nhưng AUM phân khúc này chỉ tăng 2%. Giả thuyết hợp lý nhất?",
          a: ["Nhiều khách hàng mới vào hạng sát ngưỡng", "Khách hàng ưu tiên cũ tăng số dư mạnh", "Dữ liệu chắc chắn bị lỗi", "Ngân hàng vừa tăng lãi suất tiền gửi"],
          giai: "AUM bình quân mỗi khách hàng giảm, tức người mới vào hạng có số dư thấp, sát ngưỡng. Nên theo dõi riêng nhóm sát ngưỡng." }
      ]
    },
    { id: "b18", so: 18, ten: "Vòng đời & giá trị khách hàng (CLV)",
      muc_tieu: "Tính được CLV từng bước và dùng CLV để quyết định chi phí thu hút, giữ chân khách hàng.",
      the: [
        ["CLV: lợi nhuận cả vòng đời", "Giá trị vòng đời khách hàng (CLV) là tổng lợi nhuận kỳ vọng từ một khách hàng suốt thời gian quan hệ, quy về giá trị hiện tại."],
        ["Lợi nhuận, giữ chân, thời gian", "Ba yếu tố quyết định CLV: mỗi năm khách hàng đóng góp bao nhiêu, xác suất còn ở lại, và tiền tương lai phải chiết khấu vì kém giá trị hơn tiền hôm nay."],
        ["Tính trên lợi nhuận đóng góp năm", "Lợi nhuận năm = thu nhập lãi theo FTP (giá điều chuyển vốn nội bộ) + phí dịch vụ − chi phí phục vụ − chi phí dự phòng nếu khách hàng có vay."],
        ["CLV = m × (1+d) / (1+d−r)", "m: lợi nhuận đóng góp năm, r: tỷ lệ giữ chân, d: tỷ lệ chiết khấu. Với m = 1,5 triệu, r = 80%, d = 10%: CLV = 1,65 / 0,3 = 5,5 triệu."],
        ["Giữ chân +5 điểm %, CLV +20%", "Tăng giữ chân từ 80% lên 85%: CLV = 1,65 / 0,25 = 6,6 triệu. Cải thiện nhỏ ở giữ chân làm giá trị tăng mạnh."],
        ["Chi phí thu hút phải thấp hơn CLV", "Không chi để thu hút một khách hàng nhiều hơn CLV của nhóm đó. Thông lệ tham khảo muốn CLV gấp chi phí thu hút từ 3 lần trở lên."],
        ["Ghi nhớ", "Tính CLV trên lợi nhuận đóng góp, không trên số dư hay doanh thu. Đo tỷ lệ giữ chân riêng theo phân khúc và kênh. Luôn ghi giả định và độ nhạy."]
      ],
      vi_du: "Chiến dịch tặng 300 nghìn đồng mỗi tài khoản mới: sau 12 tháng chỉ 30% còn active, lợi nhuận năm 0,4 triệu. CLV = 0,4 × 1,1 / (1,1 − 0,3) = 0,55 triệu, chỉ gấp 1,8 lần chi phí tặng. Kênh chi lương: chi phí 1 triệu, CLV 6,6 triệu, gấp 6,6 lần.",
      sql: "",
      cau: [
        { q: "Lợi nhuận đóng góp 2 triệu/năm, giữ chân 75%, chiết khấu 10%. CLV theo công thức rút gọn?",
          a: ["Khoảng 6,3 triệu", "8 triệu", "Khoảng 5,7 triệu", "2,2 triệu"],
          giai: "CLV = 2 × 1,1 / (1,1 − 0,75) = 2,2 / 0,35 ≈ 6,3 triệu. 8 triệu là cách tính thô 2 / (1 − 0,75), bỏ qua chiết khấu." },
        { q: "CLV của khách hàng nhận lương là 5 triệu. Có nên chi 7 triệu để thu hút một khách hàng loại này?",
          a: ["Không, lỗ 2 triệu mỗi khách hàng", "Có, vì khách hàng sẽ ở lâu", "Có, nếu chi phí chỉ trả một lần", "Không, vì CLV phải gấp 7 lần"],
          giai: "CLV đã tính cả thời gian ở lại. 5 − 7 = −2 triệu mỗi khách hàng; tỷ lệ CLV / chi phí ≈ 0,7 lần, quá thấp." },
        { q: "Vì sao không nên tính CLV trên số dư hoặc doanh thu?",
          a: ["Bỏ qua chi phí và dự phòng rủi ro", "Số dư khó lấy dữ liệu", "Doanh thu luôn thấp hơn lợi nhuận", "CLV chỉ dùng cho khách hàng vay"],
          giai: "Khoản vay tiêu dùng lãi cao trông rất giá trị theo doanh thu, nhưng sau dự phòng rủi ro có thể lợi nhuận thấp." },
        { q: "Dùng một tỷ lệ giữ chân chung cho mọi phân khúc sẽ gây lỗi gì?",
          a: ["CLV sai lệch giữa các nhóm khách hàng", "CLV luôn bị âm", "Không lỗi nếu chiết khấu đúng", "Chỉ ảnh hưởng năm đầu tiên"],
          giai: "Khách hàng ưu tiên và khách hàng mở qua chiến dịch tặng tiền giữ chân rất khác nhau, phải đo riêng theo phân khúc và kênh thu hút." }
      ]
    },
    { id: "b19", so: 19, ten: "Độ sâu quan hệ: SPDV/khách hàng",
      muc_tieu: "Tính đúng số sản phẩm dịch vụ (SPDV) bình quân mỗi khách hàng, đọc ma trận sở hữu và hiểu vì sao nó giúp giữ chân.",
      the: [
        ["SPDV/khách hàng đo độ gắn kết", "Số loại sản phẩm dịch vụ bình quân mỗi khách hàng đang dùng. Số khách hàng cho biết có bao nhiêu người; chỉ số này cho biết mỗi người gắn bó chặt đến đâu."],
        ["Đếm loại sản phẩm, không đếm tài khoản", "3 sổ tiết kiệm vẫn là 1 SPDV tiết kiệm. Chỉ đếm sản phẩm đang dùng: thẻ không giao dịch, tài khoản số dư 0 không tính."],
        ["Bình quân gia quyền, không trung bình cộng", "Lấy tổng SPDV chia tổng khách hàng, hoặc cộng tỷ trọng nhóm × số SPDV. Lấy (1+2+3+4)/4 là coi các nhóm đông bằng nhau, phóng đại kết quả."],
        ["Ma trận sở hữu sản phẩm", "Hàng là phân khúc, cột là sản phẩm, ô là tỷ lệ thâm nhập. Ô thấp ở phân khúc phù hợp chính là khoảng trống cần bán chéo."],
        ["Từ 3 SPDV, ít rời bỏ hơn", "Chi phí chuyển đổi cao hơn, nhiều điểm chạm hơn, ngân hàng hiểu khách hàng hơn. Nhưng đây là tương quan; đo tác động thật cần nhóm đối chứng."],
        ["Không ép bán để đạt chỉ tiêu", "Mở sản phẩm khách hàng không cần sẽ tạo sản phẩm ngủ đông và rủi ro bán sai (mis-selling)."],
        ["Ghi nhớ", "SPDV/khách hàng = tổng SPDV đang dùng / tổng khách hàng active. Luôn xem kèm phân phối (bao nhiêu % chỉ có 1 SPDV) và ma trận sở hữu."]
      ],
      vi_du: "Chi nhánh có 1.000 khách hàng active: 400 dùng 1 SPDV, 300 dùng 2, 200 dùng 3, 100 dùng 4. Tổng SPDV = 400 + 600 + 600 + 400 = 2.000, bình quân 2,0. 40% khách hàng chỉ có 1 sản phẩm: đây là dư địa bán chéo lớn nhất.",
      sql: "",
      cau: [
        { q: "500 khách hàng: 200 dùng 1 SPDV, 200 dùng 2, 100 dùng 3. SPDV bình quân mỗi khách hàng?",
          a: ["1,8", "2,0", "1,5", "2,2"],
          giai: "(200 + 400 + 300) / 500 = 900 / 500 = 1,8. 2,0 là trung bình cộng (1+2+3)/3, sai vì bỏ qua số khách hàng mỗi nhóm." },
        { q: "Khách hàng có 5 sổ tiết kiệm và 1 thẻ ghi nợ, đều đang dùng. Tính là bao nhiêu SPDV?",
          a: ["2", "6", "5", "1"],
          giai: "Đếm theo loại sản phẩm: tiết kiệm và thẻ ghi nợ là 2 loại, dù có 5 sổ." },
        { q: "Nhóm 1 SPDV: 400 khách hàng đầu năm, 60 rời bỏ. Nhóm từ 3 SPDV: 300 khách hàng, 9 rời bỏ. Kết luận nào đúng?",
          a: ["Nhóm 1 SPDV rời bỏ gấp 5 lần", "Bán chéo chắc chắn giảm rời bỏ 5 lần", "Nhóm 1 SPDV rời bỏ gấp 6,7 lần", "Hai nhóm rời bỏ như nhau"],
          giai: "60/400 = 15% so với 9/300 = 3%, gấp 5 lần. Đây là tương quan, chưa chứng minh nhân quả. 6,7 lần là so số người, quên chia quy mô nhóm." },
        { q: "Nếu chia tổng SPDV cho toàn bộ CIF thay vì khách hàng active, chỉ số sẽ thế nào?",
          a: ["Thấp hơn vì mẫu số gồm khách hàng ngủ đông", "Cao hơn", "Không đổi", "Luôn bằng 1"],
          giai: "Toàn bộ CIF gồm cả người không còn giao dịch, mẫu số lớn hơn nên chỉ số thấp hơn. Phải ghi rõ mẫu số trong định nghĩa." }
      ]
    },
    { id: "b20", so: 20, ten: "Dịch chuyển phân khúc (migration)",
      muc_tieu: "Lập và đọc ma trận dịch chuyển kỳ T sang T+1, tính đúng tỷ lệ giữ, nâng, rớt hạng và rời bỏ.",
      the: [
        ["Ma trận: hàng đầu kỳ, cột cuối kỳ", "Mỗi hàng là phân khúc kỳ T, mỗi cột là phân khúc kỳ T+1, thêm cột Rời bỏ. Mỗi ô là số khách hàng đi từ hạng ở hàng sang hạng ở cột."],
        ["Đường chéo = giữ hạng", "Khi cột xếp từ thấp lên cao, ô bên phải đường chéo là nâng hạng, ô bên trái là rớt hạng."],
        ["Mẫu số luôn là khách hàng đầu kỳ", "Giữ + nâng + rớt + rời bỏ = 100% tổng hàng. Chia cho số cuối kỳ thì các tỷ lệ không cộng đủ 100%."],
        ["Tỷ lệ chung: bình quân gia quyền", "Gộp nhiều phân khúc: tổng khách hàng rớt hạng / tổng khách hàng đầu kỳ. Trung bình cộng các tỷ lệ làm nhóm nhỏ nặng ngang nhóm lớn."],
        ["Rớt hạng báo trước rời bỏ", "Khách hàng thường rời dần: không tái tục tiết kiệm, chuyển nơi nhận lương, giảm chi tiêu thẻ. Theo dõi rớt hạng cho ngân hàng vài tháng để giữ chân."],
        ["Giữ nguyên tiêu chí giữa hai kỳ", "Đổi ngưỡng AUM làm khách hàng rớt hạng do quy định, không do hành vi. Dùng số dư bình quân và kỳ quý hoặc năm để bớt nhiễu."],
        ["Ghi nhớ", "Hàng đầu kỳ, cột cuối kỳ cộng Rời bỏ; mẫu số là đầu kỳ. Khách hàng mới không nằm trong ma trận, đếm riêng. Lập danh sách khách hàng rớt hạng giao RM hành động sớm."]
      ],
      vi_du: "Đầu năm có 100 khách hàng ưu tiên. Cuối năm: 80 giữ hạng, 5 lên Private, 10 xuống Khá giả, 5 xuống Phổ thông. Giữ 80%, nâng 5%, rớt 15%, rời bỏ 0%; cộng đủ 100%. 5 khách hàng rớt 2 bậc là nhóm cần xem trước.",
      sql: "",
      cau: [
        { q: "Đầu kỳ 200 khách hàng Khá giả; cuối kỳ 150 giữ, 20 lên Ưu tiên, 25 xuống Phổ thông, 5 rời bỏ. Tỷ lệ rớt hạng?",
          a: ["12,5%", "15%", "10%", "2,5%"],
          giai: "25 / 200 = 12,5%. 15% là gộp nhầm cả rời bỏ; 10% là nâng hạng; 2,5% là rời bỏ. Tổng 75% + 10% + 12,5% + 2,5% = 100%." },
        { q: "Gộp Khá giả (2.000 khách hàng, 300 rớt hạng) và Private (20 khách hàng, 2 rớt hạng). Tỷ lệ rớt hạng chung?",
          a: ["Khoảng 14,95%", "12,5%", "25%", "10%"],
          giai: "(300 + 2) / 2.020 ≈ 14,95%. 12,5% là trung bình cộng của 15% và 10%, làm nhẹ vấn đề vì Private chỉ có 20 khách hàng." },
        { q: "Khi lập ma trận bằng SQL, vì sao nối bảng đầu kỳ sang cuối kỳ bằng LEFT JOIN?",
          a: ["Để giữ lại khách hàng đã rời bỏ", "Để thêm khách hàng mới trong kỳ", "Để truy vấn chạy nhanh hơn", "Để loại CIF trùng"],
          giai: "Khách hàng có ở đầu kỳ nhưng không có ở cuối kỳ vẫn được giữ và gắn nhãn Rời bỏ. Khách hàng mới không có ở đầu kỳ nên đếm riêng." },
        { q: "Năm nay ngưỡng AUM ưu tiên được nâng lên và tỷ lệ rớt hạng tăng mạnh. Cần làm gì trước khi kết luận?",
          a: ["Tách riêng tác động của thay đổi ngưỡng", "Kết luận khách hàng đang rời đi", "Bỏ cột Rời bỏ khỏi ma trận", "Chia cho số khách hàng cuối kỳ"],
          giai: "Một phần khách hàng rớt hạng do quy định mới, không do hành vi. Áp cùng tiêu chí cho hai kỳ hoặc tách riêng phần do đổi ngưỡng." }
      ]
    }
  ]
});

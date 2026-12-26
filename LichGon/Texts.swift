import Foundation

/// Nội dung lưu ý (mang tính tham khảo).
enum Texts {
    // MARK: Trực
    static let trucTot: [String] = [
        "Kiến: hợp khởi đầu, xuất hành, gặp gỡ; tránh động thổ.",
        "Trừ: hợp dọn dẹp, chữa bệnh, bỏ thói quen cũ; tránh cưới hỏi.",
        "Mãn: hợp cầu tài, khai trương, nhận hàng; tránh kiện tụng.",
        "Bình: ngày cân bằng, hợp sửa sang, việc thường ngày.",
        "Định: hợp ký kết, cưới hỏi, nhận việc; tránh kiện tụng.",
        "Chấp: hợp xây dựng, nhận người, giữ gìn; tránh xuất tiền lớn.",
        "Phá: hợp phá dỡ, chữa bệnh; tránh việc lớn, cưới hỏi.",
        "Nguy: nên thận trọng, tránh leo cao, đi xa, việc mạo hiểm.",
        "Thành: hợp khai trương, cưới hỏi, nhập học, mọi việc tốt.",
        "Thu: hợp thu nợ, nhập kho, gặt hái; tránh khởi công.",
        "Khai: hợp khai trương, nhập trạch, bắt đầu dự án.",
        "Bế: hợp đắp đê, lấp hố, nghỉ ngơi; tránh khai trương, đi xa."
    ]
    static let trucGood: Set<Int> = [0, 2, 3, 4, 8, 10]

    // MARK: Quan hệ địa chi với tuổi
    enum ChiRel { case trung, tamHop, lucHop, xung, hai, hinh, binh }
    static func chiRel(_ a: Int, _ b: Int) -> ChiRel {
        if a == b { return .trung }
        if (a - b + 12) % 12 == 6 { return .xung }
        if (a % 4) == (b % 4) { return .tamHop }
        if (a + b) % 12 == 1 { return .lucHop }
        if (a + b) % 12 == 7 { return .hai }
        let hinh: [Set<Int>] = [[0, 3], [2, 5, 8], [1, 10, 7]]
        if hinh.contains(where: { $0.contains(a) && $0.contains(b) }) { return .hinh }
        return .binh
    }

    static func dayRelText(_ r: ChiRel, tuoi: String) -> (String, Tone) {
        switch r {
        case .tamHop: return ("Ngày tam hợp với tuổi \(tuoi): thuận để gặp gỡ, bàn việc, nhờ người giúp.", .good)
        case .lucHop: return ("Ngày lục hợp với tuổi \(tuoi): dễ được hỗ trợ, hợp hợp tác và việc gia đình.", .good)
        case .xung: return ("Ngày xung tuổi \(tuoi): nên giữ nhịp chậm, tránh quyết định lớn vội vàng.", .careful)
        case .hai: return ("Ngày hại tuổi \(tuoi): dễ hiểu lầm nhỏ, nói rõ ràng và kiểm tra kỹ giấy tờ.", .careful)
        case .hinh: return ("Ngày hình tuổi \(tuoi): cẩn thận lời nói, đi lại và việc pháp lý.", .careful)
        case .trung: return ("Ngày trùng chi với tuổi \(tuoi): hợp làm việc sở trường, quen thuộc.", .neutral)
        case .binh: return ("Ngày bình hòa với tuổi \(tuoi): làm việc theo kế hoạch là ổn.", .neutral)
        }
    }

    static func yearRelText(_ r: ChiRel) -> (String, Tone) {
        switch r {
        case .trung: return ("Năm tuổi (trùng Thái Tuế): nên ổn định, làm chắc từng bước, hạn chế thay đổi lớn.", .careful)
        case .xung: return ("Xung Thái Tuế: năm có nhiều biến động, chuẩn bị kỹ trước khi chuyển việc, chuyển nhà.", .careful)
        case .hinh: return ("Hình Thái Tuế: chú ý sức khỏe, lời nói và các việc liên quan giấy tờ.", .careful)
        case .hai: return ("Hại Thái Tuế: dễ vướng chuyện thị phi, giữ quan hệ rõ ràng, minh bạch.", .careful)
        case .tamHop: return ("Tam hợp với năm: nhiều quý nhân, thuận để mở rộng, hợp tác.", .good)
        case .lucHop: return ("Lục hợp với năm: năm hòa thuận, có người nâng đỡ.", .good)
        case .binh: return ("Năm bình hòa với tuổi: tiến đều, kết quả tương xứng công sức.", .neutral)
        }
    }

    static func monthRelText(_ r: ChiRel) -> (String, Tone) {
        switch r {
        case .tamHop, .lucHop: return ("Tháng hợp tuổi: thuận để triển khai việc mới, gặp gỡ đối tác.", .good)
        case .xung: return ("Tháng xung tuổi: ưu tiên việc đang làm, hạn chế mở việc lớn.", .careful)
        case .hai, .hinh: return ("Tháng cần thận trọng: rà soát giấy tờ, giữ hòa khí.", .careful)
        case .trung: return ("Tháng trùng chi tuổi: phát huy thế mạnh quen thuộc.", .neutral)
        case .binh: return ("Tháng bình hòa: giữ nhịp đều, làm theo kế hoạch.", .neutral)
        }
    }

    // MARK: Sao chiếu mệnh
    static let saoNam = ["Mộc Đức", "La Hầu", "Thổ Tú", "Thủy Diệu", "Thái Bạch", "Thái Dương", "Vân Hán", "Kế Đô", "Thái Âm"]
    static let saoNu = ["Thủy Diệu", "Kế Đô", "Vân Hán", "Mộc Đức", "Thái Âm", "Thổ Tú", "La Hầu", "Thái Dương", "Thái Bạch"]
    static let saoText: [String: (String, Tone)] = [
        "Thái Dương": ("sao tốt, công việc sáng sủa, dễ được ghi nhận.", .good),
        "Thái Âm": ("sao tốt, thuận tài lộc và chuyện gia đạo.", .good),
        "Mộc Đức": ("sao tốt, hòa thuận, hợp học hành và các mối quan hệ.", .good),
        "Thủy Diệu": ("sao khá, có tài lộc; cẩn thận khi đi sông nước và lời nói.", .neutral),
        "Thổ Tú": ("sao trung bình, đề phòng tiểu nhân, chú ý giấy tờ khi đi xa.", .careful),
        "Vân Hán": ("sao trung bình, dễ nóng nảy; giữ ôn hòa, tránh tranh chấp.", .careful),
        "La Hầu": ("sao cần lưu ý, dễ gặp chuyện thị phi; nói ít, làm chắc.", .careful),
        "Kế Đô": ("sao cần lưu ý, dễ lo âu; giữ tinh thần thoải mái, chăm sóc sức khỏe.", .careful),
        "Thái Bạch": ("sao cần lưu ý về tiền bạc; quản lý chi tiêu, tránh cho vay lớn.", .careful)
    ]

    // MARK: Thập thần (nhóm)
    static func thapThan(dm: Int, other: Int) -> (name: String, text: String, tone: Tone) {
        if dm == other { return ("Tỷ Kiếp", "năng lượng bạn bè, đồng nghiệp; hợp làm việc nhóm, lưu ý cạnh tranh và chi tiêu theo người khác.", .neutral) }
        if Lunar.sinh(dm, other) { return ("Thực Thương", "hợp sáng tạo, trình bày, chia sẻ ý tưởng; tránh nói quá thẳng.", .good) }
        if Lunar.khac(dm, other) { return ("Tài", "thuận cho việc tiền bạc, chốt kết quả; cân nhắc trước khoản chi lớn.", .good) }
        if Lunar.khac(other, dm) { return ("Quan Sát", "áp lực và trách nhiệm tăng; giữ kỷ luật, làm đúng quy trình là được việc.", .careful) }
        return ("Ấn", "hợp học hỏi, nghỉ ngơi, nhận hỗ trợ từ người lớn; tốt để lên kế hoạch.", .good)
    }

    static let mauHanh = ["trắng, xám, bạc", "xanh lá", "đen, xanh dương", "đỏ, hồng, tím", "vàng, nâu"]
    static let hanhTinhChat = [
        "Kim: quyết đoán, nguyên tắc, coi trọng sự rõ ràng.",
        "Mộc: phát triển, nhân hậu, thích học hỏi và giúp người.",
        "Thủy: linh hoạt, nhạy bén, giỏi giao tiếp.",
        "Hỏa: nhiệt huyết, chủ động, truyền cảm hứng.",
        "Thổ: vững vàng, đáng tin, chăm lo cho người xung quanh."
    ]

    // MARK: Cung hoàng đạo
    static let signTraits = [
        "Chủ động, can đảm, thích dẫn đầu; cần kiên nhẫn hơn.",
        "Kiên định, thực tế, yêu cái đẹp; tránh cố chấp.",
        "Nhanh nhạy, tò mò, giỏi giao tiếp; cần tập trung hơn.",
        "Tình cảm, chu đáo, coi trọng gia đình; tránh ôm lo lắng.",
        "Tự tin, hào phóng, có sức hút; nên lắng nghe nhiều hơn.",
        "Tỉ mỉ, chăm chỉ, giỏi sắp xếp; đừng quá cầu toàn.",
        "Hòa nhã, công bằng, khéo léo; cần quyết đoán hơn.",
        "Sâu sắc, bền bỉ, trực giác tốt; tránh giữ hết trong lòng.",
        "Lạc quan, thích tự do, ham hiểu biết; chú ý cam kết.",
        "Kỷ luật, có trách nhiệm, nhìn xa; nhớ dành thời gian nghỉ.",
        "Độc lập, sáng tạo, vì cộng đồng; cởi mở cảm xúc hơn.",
        "Giàu tưởng tượng, đồng cảm, nhân hậu; giữ ranh giới rõ."
    ]
    static let signYear = [
        "Phát huy: khởi động việc mới. Cần chú ý: không ôm quá nhiều việc cùng lúc.",
        "Phát huy: xây nền tài chính bền. Cần chú ý: mở lòng với thay đổi.",
        "Phát huy: kết nối, học kỹ năng mới. Cần chú ý: chọn ít mục tiêu và theo đến cùng.",
        "Phát huy: chăm lo gia đình, tổ ấm. Cần chú ý: đừng gánh hết cảm xúc của người khác.",
        "Phát huy: thể hiện bản thân, dẫn dắt. Cần chú ý: chia sẻ công lao.",
        "Phát huy: tối ưu cách làm việc, sức khỏe. Cần chú ý: chấp nhận \"đủ tốt\".",
        "Phát huy: hợp tác, đàm phán. Cần chú ý: tự quyết những việc của mình.",
        "Phát huy: đào sâu chuyên môn, đầu tư dài hạn. Cần chú ý: buông những gì đã cũ.",
        "Phát huy: học hỏi, đi xa, mở rộng tầm nhìn. Cần chú ý: giữ lời hứa.",
        "Phát huy: sự nghiệp, mục tiêu dài hạn. Cần chú ý: cân bằng công việc và nghỉ ngơi.",
        "Phát huy: ý tưởng mới, cộng đồng. Cần chú ý: gần gũi người thân hơn.",
        "Phát huy: sáng tạo, giúp đỡ người khác. Cần chú ý: sắp xếp thời gian rõ ràng."
    ]
    /// Hai nguyên tố hợp nhau: cùng nguyên tố, hoặc Lửa–Khí, Đất–Nước.
    static func elementHarmony(_ a: Int, _ b: Int) -> Int {
        if a == b { return 2 }
        if (a == 0 && b == 2) || (a == 2 && b == 0) || (a == 1 && b == 3) || (a == 3 && b == 1) { return 1 }
        return 0
    }

    // MARK: Nhà (chiêm tinh)
    static let houses = [
        "bản thân, hình ảnh và sức khỏe",
        "tiền bạc, tài sản và giá trị bản thân",
        "giao tiếp, học hỏi, anh chị em và đi lại gần",
        "gia đình, nhà cửa và gốc rễ",
        "niềm vui, sáng tạo, tình cảm và con cái",
        "công việc hằng ngày, thói quen và sức khỏe",
        "đối tác, hôn nhân và hợp đồng",
        "tài chính chung, chuyển hóa và những điều sâu kín",
        "học cao, du lịch xa và niềm tin",
        "sự nghiệp, danh tiếng và mục tiêu lớn",
        "bạn bè, cộng đồng và kế hoạch tương lai",
        "nghỉ ngơi, tĩnh tâm và khép lại chu kỳ cũ"
    ]
    static func phaseTip(_ a: Double) -> String {
        switch a {
        case ..<22.5, 337.5...: return "Trăng non: hợp đặt mục tiêu mới, viết ra điều muốn làm."
        case ..<157.5: return "Trăng đang tròn dần: hợp bắt đầu, xây dựng và đẩy nhanh việc đang làm."
        case ..<202.5: return "Trăng tròn: hợp hoàn tất, tổng kết; cảm xúc dễ dâng cao, nên bình tĩnh."
        default: return "Trăng đang khuyết dần: hợp dọn dẹp, rút kinh nghiệm, buông việc không cần."
        }
    }

    // MARK: Thần số học
    static let lifePath: [Int: String] = [
        1: "Người tiên phong, độc lập, quyết đoán, thích tự mở đường.",
        2: "Người kết nối, tinh tế, hợp tác, giỏi hòa giải.",
        3: "Người truyền cảm hứng, sáng tạo, vui vẻ, giỏi diễn đạt.",
        4: "Người xây nền, kỷ luật, thực tế, đáng tin cậy.",
        5: "Người tự do, thích trải nghiệm, linh hoạt, thích nghi nhanh.",
        6: "Người chăm sóc, trách nhiệm, yêu thương, coi trọng gia đình.",
        7: "Người tìm hiểu, sâu sắc, thích phân tích, cần không gian riêng.",
        8: "Người điều hành, tham vọng, giỏi quản lý tiền bạc và nguồn lực.",
        9: "Người cống hiến, nhân ái, bao dung, hướng tới cộng đồng.",
        11: "Trực giác mạnh, giàu cảm hứng, dễ nhạy cảm.",
        22: "Người kiến tạo lớn, biến ý tưởng thành hiện thực.",
        33: "Người thầy, giàu lòng trắc ẩn và tinh thần phục vụ."
    ]
    static let personalYear: [Int: String] = [
        1: "Năm khởi đầu, gieo hạt cho chu kỳ 9 năm mới, mạnh dạn bắt đầu.",
        2: "Năm kiên nhẫn, vun đắp quan hệ, hợp tác, để mọi thứ chín dần.",
        3: "Năm thể hiện, sáng tạo, giao lưu, lan tỏa ý tưởng.",
        4: "Năm xây nền, làm việc chăm chỉ, sắp xếp tài chính và nề nếp.",
        5: "Năm thay đổi, đón cơ hội mới, đi lại nhiều, linh hoạt.",
        6: "Năm trách nhiệm, gia đình, nhà cửa, chăm sóc người thân.",
        7: "Năm chiêm nghiệm, học sâu, nghỉ ngơi, nhìn lại bản thân.",
        8: "Năm gặt hái, sự nghiệp, tài chính, quyền hạn tăng.",
        9: "Năm khép lại, hoàn tất, buông bỏ cái cũ, chuẩn bị chu kỳ mới."
    ]
    static let personalMonth: [Int: String] = [
        1: "Tháng bắt đầu việc mới, chủ động đề xuất.",
        2: "Tháng hợp tác, lắng nghe, chăm chút chi tiết.",
        3: "Tháng giao lưu, sáng tạo, chia sẻ ý tưởng.",
        4: "Tháng tập trung, làm chắc, sắp xếp lại việc.",
        5: "Tháng có thay đổi, thử điều mới, đi lại.",
        6: "Tháng dành cho gia đình và trách nhiệm.",
        7: "Tháng học hỏi, suy ngẫm, giữ nhịp chậm.",
        8: "Tháng chốt kết quả, tiền bạc, công việc.",
        9: "Tháng hoàn tất, dọn dẹp, cho đi."
    ]
    static let personalDay: [Int: String] = [
        1: "Hợp khởi đầu, đưa ra quyết định, tự làm.",
        2: "Hợp hợp tác, lắng nghe, việc cần tỉ mỉ.",
        3: "Hợp gặp gỡ, trình bày, việc sáng tạo.",
        4: "Hợp làm việc tập trung, dọn việc tồn.",
        5: "Hợp đi lại, thử cách mới, linh hoạt.",
        6: "Hợp chăm lo gia đình, giúp đỡ người khác.",
        7: "Hợp đọc, học, nghỉ ngơi, suy nghĩ sâu.",
        8: "Hợp việc tiền bạc, đàm phán, chốt việc.",
        9: "Hợp hoàn tất, dọn dẹp, cho đi."
    ]
}

enum Tone { case good, neutral, careful }

extension String {
    var lowercasedFirst: String { prefix(1).lowercased() + dropFirst() }
}

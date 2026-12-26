import Foundation

extension Texts {
    static let dayOverview = [
        "Hôm nay bạn là tâm điểm: năng lượng dồi dào, hợp chủ động đề xuất và chăm chút hình ảnh bản thân.",
        "Ngày để ý chuyện tiền bạc và giá trị bản thân; rà lại chi tiêu, đừng mua sắm theo cảm hứng.",
        "Ngày giao tiếp nhiều: tin nhắn, cuộc gọi, gặp gỡ ngắn đều thuận; viết ra ý tưởng để không quên.",
        "Ngày hướng về nhà: dành thời gian cho gia đình, dọn dẹp góc sống sẽ giúp bạn thấy nhẹ nhõm.",
        "Ngày vui vẻ, sáng tạo: hợp hẹn hò, chơi với con, làm điều mình thích sau giờ làm.",
        "Ngày làm việc chăm chỉ: hoàn thành việc tồn, sắp xếp lịch, chăm sóc sức khỏe nhỏ mỗi ngày.",
        "Ngày của các mối quan hệ: đối tác, người thương hay khách hàng đều cần bạn lắng nghe nhiều hơn.",
        "Ngày sâu lắng: hợp bàn chuyện tài chính chung, giải quyết điều còn vướng bận trong lòng.",
        "Ngày mở rộng tầm nhìn: đọc, học, lên kế hoạch chuyến đi; tránh tranh luận chuyện quan điểm.",
        "Ngày đẩy sự nghiệp: cấp trên dễ để ý đến bạn, hợp trình bày kết quả và nhận việc mới.",
        "Ngày bạn bè: kết nối nhóm, cộng đồng; một lời giới thiệu có thể mở ra cơ hội mới.",
        "Ngày nên chậm lại: nghỉ ngơi, ngủ đủ, làm việc một mình sẽ hiệu quả hơn ồn ào."
    ]
    static let monthOverview = [
        "Tháng của bạn: hợp đổi mới hình ảnh, đặt mục tiêu cá nhân và bắt đầu thói quen tốt.",
        "Tháng tập trung tài chính: tăng thu nhập, sắp xếp ngân sách, đầu tư cho kỹ năng.",
        "Tháng bận rộn giao tiếp, học hành và đi lại ngắn; hợp ký kết giấy tờ nhỏ.",
        "Tháng hướng về gia đình, nhà cửa; hợp sửa sang, chăm lo cha mẹ.",
        "Tháng vui chơi và sáng tạo: tình cảm thăng hoa, hợp làm dự án mình đam mê.",
        "Tháng làm việc hiệu quả: tối ưu quy trình, chăm sóc sức khỏe, sắp xếp lại lịch sống.",
        "Tháng của hợp tác và hôn nhân: hợp ký hợp đồng, gắn kết đôi lứa.",
        "Tháng chuyển hóa: xử lý nợ, bảo hiểm, tài chính chung; buông điều không còn hợp.",
        "Tháng mở rộng: học sâu, du lịch xa, tìm hướng đi mới.",
        "Tháng sự nghiệp: dễ được ghi nhận, hợp xin thăng tiến hoặc nhận trách nhiệm lớn.",
        "Tháng kết nối: bạn bè, nhóm làm việc và kế hoạch dài hạn đều thuận.",
        "Tháng khép lại chu kỳ: nghỉ ngơi, tổng kết, chuẩn bị cho sinh nhật sắp tới."
    ]
    static let yearOverview = [
        "Năm khởi đầu chu kỳ 12 năm: tập trung vào bản thân, sức khỏe và hướng đi mới.",
        "Năm xây nền tài chính: tăng thu nhập, tích lũy, hiểu rõ điều mình coi trọng.",
        "Năm học hỏi và giao tiếp: mở rộng mối quan hệ gần, học kỹ năng mới.",
        "Năm của gia đình và nhà cửa: an cư, chăm lo người thân, xây tổ ấm.",
        "Năm sáng tạo và tình cảm: hợp yêu đương, sinh con, theo đuổi đam mê.",
        "Năm làm việc chăm chỉ và chăm sóc sức khỏe: sắp xếp lại nếp sống.",
        "Năm của đối tác và hôn nhân: các mối quan hệ quan trọng định hình năm.",
        "Năm chuyển hóa: thay đổi sâu về tài chính chung và suy nghĩ.",
        "Năm mở rộng: học cao, đi xa, khám phá niềm tin mới.",
        "Năm sự nghiệp: vị trí và danh tiếng có bước tiến rõ.",
        "Năm cộng đồng: bạn bè, nhóm và mục tiêu dài hạn mang lại cơ hội.",
        "Năm khép lại: nghỉ ngơi, chữa lành, chuẩn bị cho chu kỳ mới."
    ]
    /// [lĩnh vực][mức: tốt, vừa, thận trọng][biến thể]
    static let areaTexts: [[[String]]] = [
        [["Tình cảm ngọt ngào, dễ nói ra điều trong lòng.", "Người độc thân dễ gặp người hợp ý; cặp đôi thêm gắn bó."],
         ["Tình cảm êm đềm, quan tâm nhỏ sẽ được đáp lại.", "Không có biến động lớn, hãy dành thời gian cho người thương."],
         ["Dễ hiểu lầm vì lời nói vội, nên lắng nghe trước khi phản ứng.", "Cảm xúc thất thường, tránh bàn chuyện nhạy cảm hôm nay."]],
        [["Công việc trôi chảy, ý kiến của bạn được đánh giá cao.", "Thuận để trình bày, nhận việc mới và chốt kết quả."],
         ["Công việc ổn định, làm theo kế hoạch là đủ.", "Tập trung việc chính, tránh ôm thêm việc phát sinh."],
         ["Áp lực tăng, kiểm tra kỹ trước khi gửi đi.", "Dễ trễ hẹn hoặc thay đổi kế hoạch, nên dự phòng thời gian."]],
        [["Tài chính khởi sắc, có thể có khoản thu ngoài dự kiến.", "Thuận cho thương lượng giá, chốt giao dịch đã chuẩn bị kỹ."],
         ["Thu chi cân bằng, ghi lại chi tiêu để kiểm soát tốt hơn.", "Tài chính ổn, chưa phải lúc cho khoản đầu tư lớn."],
         ["Hạn chế chi tiêu theo cảm hứng và cho vay.", "Dễ phát sinh khoản chi bất ngờ, giữ quỹ dự phòng."]],
        [["Tinh thần sảng khoái, hợp vận động và thử bài tập mới.", "Năng lượng tốt, ngủ ngon, tâm trạng tích cực."],
         ["Sức khỏe ổn, nhớ uống đủ nước và đứng dậy vận động.", "Giữ nhịp sinh hoạt đều là đủ khỏe."],
         ["Dễ mệt mỏi, nên nghỉ sớm và giảm cà phê.", "Chú ý cổ vai gáy và giấc ngủ, đừng thức khuya."]]
    ]
    static let moodByElement = ["Hăng hái, quyết đoán", "Điềm tĩnh, thực tế", "Cởi mở, nhiều ý tưởng", "Nhạy cảm, tình cảm"]
    static let colorByElement = ["Đỏ, cam", "Nâu đất, xanh rêu", "Vàng nhạt, xanh trời", "Xanh biển, bạc"]

    static let numberTraits: [Int: String] = [
        1: "độc lập, tiên phong, dám làm điều mới",
        2: "tinh tế, hợp tác, giỏi kết nối mọi người",
        3: "sáng tạo, vui vẻ, diễn đạt cuốn hút",
        4: "kỷ luật, chắc chắn, giỏi xây nền tảng",
        5: "linh hoạt, thích tự do và trải nghiệm",
        6: "trách nhiệm, chăm sóc, coi trọng gia đình",
        7: "sâu sắc, thích nghiên cứu, cần không gian riêng",
        8: "tham vọng, giỏi điều hành và quản lý tiền bạc",
        9: "nhân ái, bao dung, hướng tới cộng đồng",
        11: "trực giác mạnh, truyền cảm hứng cho người khác",
        22: "biến tầm nhìn lớn thành việc làm cụ thể",
        33: "giàu lòng trắc ẩn, sống để nâng đỡ người khác"
    ]
    static func numberTrait(_ n: Int) -> String { numberTraits[n] ?? numberTraits[Numerology.reduce(n)] ?? "" }

    /// (điểm mạnh, cần chú ý, tình yêu, nghề hợp)
    static let signProfile: [(String, String, String, String)] = [
        ("Can đảm, nhiệt huyết, dám làm.", "Nóng vội, thiếu kiên nhẫn.", "Yêu nồng nhiệt, thích chủ động theo đuổi.", "Kinh doanh, thể thao, khởi nghiệp, quản lý dự án."),
        ("Kiên định, đáng tin, có gu thẩm mỹ.", "Cố chấp, ngại thay đổi.", "Chung thủy, thể hiện bằng sự chăm sóc thực tế.", "Tài chính, ngân hàng, ẩm thực, thiết kế, bất động sản."),
        ("Nhanh nhạy, hoạt ngôn, ham học.", "Dễ phân tán, hay đổi ý.", "Cần người trò chuyện hợp, tình yêu bắt đầu từ tình bạn.", "Truyền thông, bán hàng, giáo dục, viết lách."),
        ("Chu đáo, giàu cảm xúc, bảo vệ người thân.", "Dễ tự ái, hay lo xa.", "Yêu sâu, cần cảm giác an toàn và tổ ấm.", "Chăm sóc sức khỏe, giáo dục, nhân sự, nhà hàng."),
        ("Tự tin, hào phóng, có tố chất lãnh đạo.", "Thích được khen, đôi khi kiêu.", "Lãng mạn, rộng rãi, muốn được trân trọng.", "Lãnh đạo, giải trí, sự kiện, thương hiệu."),
        ("Tỉ mỉ, chăm chỉ, giỏi phân tích.", "Cầu toàn, hay tự trách.", "Thể hiện tình cảm bằng việc làm cụ thể.", "Phân tích dữ liệu, kế toán, y tế, kiểm soát chất lượng."),
        ("Hòa nhã, công bằng, có óc thẩm mỹ.", "Khó quyết định, ngại va chạm.", "Coi trọng sự hài hòa và tôn trọng trong tình yêu.", "Luật, ngoại giao, thiết kế, tư vấn."),
        ("Bền bỉ, sâu sắc, trực giác tốt.", "Đa nghi, giữ hết trong lòng.", "Yêu mãnh liệt, cần sự tin tưởng tuyệt đối.", "Nghiên cứu, điều tra, tài chính, tâm lý."),
        ("Lạc quan, phóng khoáng, ham hiểu biết.", "Bộp chộp, ngại ràng buộc.", "Cần người đồng hành tự do, cùng khám phá.", "Du lịch, giảng dạy, xuất bản, kinh doanh quốc tế."),
        ("Kỷ luật, có trách nhiệm, nhìn xa.", "Khắt khe, ít bộc lộ cảm xúc.", "Chậm mà chắc, coi trọng cam kết lâu dài.", "Quản lý, ngân hàng, kỹ thuật, hành chính."),
        ("Độc lập, sáng tạo, nghĩ khác người.", "Xa cách, cứng đầu.", "Cần là bạn trước, tôn trọng không gian riêng.", "Công nghệ, khoa học, đổi mới, hoạt động xã hội."),
        ("Giàu tưởng tượng, đồng cảm, nhân hậu.", "Mơ mộng, dễ bị ảnh hưởng.", "Lãng mạn, hy sinh vì người mình thương.", "Nghệ thuật, âm nhạc, chăm sóc, tư vấn tâm lý.")
    ]
}

import SwiftUI

struct DashboardView: View {
    @EnvironmentObject var store: MarketStore
    @State private var showSettings = false
    @AppStorage("disclaimerAccepted") private var disclaimerAccepted = false
    /// Chế độ chụp ảnh App Store: launch arg "-SNAP home|signal|indicators|backtest|settings".
    private let snap = UserDefaults.standard.string(forKey: "SNAP")

    var body: some View {
        NavigationStack {
            ScrollViewReader { proxy in
            ScrollView {
                VStack(spacing: 14) {
                    header
                    sourceBar
                    if let a = store.analysis {
                        Card(title: "Diễn biến giá & khối lượng", trailing: "\(a.chart.count) nến cuối") {
                            PriceChart(points: a.chart)
                        }
                        signalCard(a).id("signal")
                        indicatorCard(a).id("indicators")
                        backtestCard(a).id("backtest")
                    } else {
                        placeholder
                    }
                    DisclaimerBox()
                    Text("Mọi tính toán chạy ngay trên máy. Ứng dụng không thu thập dữ liệu cá nhân.")
                        .font(.system(size: 11)).foregroundStyle(Theme.dim)
                        .multilineTextAlignment(.center)
                        .padding(.bottom, 8)
                }
                .padding(.horizontal, 16)
                .padding(.top, 4)
            }
            .refreshable { await store.refresh() }
            .onChange(of: store.analysis != nil) { _, ready in
                guard ready, let snap, ["signal", "indicators", "backtest"].contains(snap) else { return }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                    proxy.scrollTo(snap, anchor: .top)
                }
            }
            }
            .background(Theme.bg.ignoresSafeArea())
            .toolbarBackground(Theme.bg, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(Market.symbol).font(.system(size: 17, weight: .semibold, design: .monospaced))
                        Text("Hỗ trợ quyết định · phân tích kỹ thuật")
                            .font(.system(size: 10)).foregroundStyle(Theme.muted)
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showSettings = true } label: { Image(systemName: "slider.horizontal.3") }
                        .accessibilityLabel("Cài đặt")
                }
            }
            .sheet(isPresented: $showSettings) { SettingsView().environmentObject(store) }
            .onAppear { if snap == "settings" { showSettings = true } }
            .fullScreenCover(isPresented: Binding(get: { !disclaimerAccepted && !isSnapshot },
                                                  set: { _ in })) {
                FirstRunView { disclaimerAccepted = true }
            }
        }
        .tint(Theme.accent)
    }

    private var isSnapshot: Bool { ProcessInfo.processInfo.arguments.contains("-DEMO") || snap != nil }

    // MARK: - Sections

    private var header: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 2) {
                Text("Giá gần nhất").font(.system(size: 11)).foregroundStyle(Theme.muted)
                if let a = store.analysis {
                    Text(Market.timeFormatter.string(from: a.lastTime))
                        .font(.system(size: 11, design: .monospaced)).foregroundStyle(Theme.dim)
                }
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 2) {
                Text(store.analysis.map { Market.price($0.last) } ?? "—")
                    .font(.system(size: 30, weight: .semibold, design: .monospaced))
                    .foregroundStyle(Theme.text)
                if let a = store.analysis {
                    let arrow = a.change > 0 ? "▲" : a.change < 0 ? "▼" : "■"
                    Text("\(arrow) \(String(format: "%+.1f", a.change)) (\(String(format: "%+.2f", a.changePct))%)")
                        .font(.system(size: 14, design: .monospaced))
                        .foregroundStyle(Theme.color(for: a.change))
                } else {
                    Text("chưa có dữ liệu").font(.system(size: 13)).foregroundStyle(Theme.muted)
                }
            }
        }
        .padding(.top, 6)
    }

    private var sourceBar: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 8) {
                tag(store.source.label, color: store.source == .demo ? Theme.neutral : Theme.long)
                if !store.candles.isEmpty { tag("\(store.candles.count) nến", color: Theme.muted) }
                Spacer()
                if store.isLoading { ProgressView().controlSize(.small) }
            }
            if let err = store.errorMessage {
                HStack(alignment: .top, spacing: 6) {
                    Image(systemName: "exclamationmark.triangle.fill").foregroundStyle(Theme.neutral)
                    Text(err).font(.system(size: 12)).foregroundStyle(Theme.text)
                }
            } else if let t = store.lastUpdated {
                Text(updatedText(t))
                    .font(.system(size: 11, design: .monospaced)).foregroundStyle(Theme.dim)
            }
        }
    }

    private func updatedText(_ t: Date) -> String {
        var s = "Cập nhật " + Market.clockFormatter.string(from: t)
        if store.source == .live {
            s += Market.inSession() ? " · trong phiên, 15 giây/lần" : " · ngoài phiên"
        }
        return s
    }

    private func tag(_ s: String, color: Color) -> some View {
        Text(s)
            .font(.system(size: 11, design: .monospaced))
            .foregroundStyle(color)
            .lineLimit(1)
            .padding(.horizontal, 8).padding(.vertical, 3)
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(color.opacity(0.4), style: StrokeStyle(lineWidth: 1, dash: [3])))
    }

    private var placeholder: some View {
        Card(title: "Dữ liệu") {
            VStack(alignment: .leading, spacing: 12) {
                if store.isLoading {
                    HStack { ProgressView(); Text("Đang tải nến 1 phút…").foregroundStyle(Theme.muted) }
                } else {
                    Text("Chưa tải được dữ liệu thị trường. Kéo xuống để thử lại, hoặc xem thử bằng dữ liệu mô phỏng.")
                        .font(.system(size: 13)).foregroundStyle(Theme.muted)
                    HStack {
                        Button("Thử lại") { Task { await store.refresh() } }
                            .buttonStyle(.borderedProminent)
                        Button("Dữ liệu mô phỏng") { store.useDemo() }
                            .buttonStyle(.bordered)
                    }
                }
            }
        }
    }

    private func signalCard(_ a: Analysis) -> some View {
        Card(title: "Thiên hướng tổng hợp · 30 phút tới") {
            VStack(spacing: 10) {
                Text(a.bias.rawValue)
                    .font(.system(size: 40, weight: .bold, design: .monospaced))
                    .foregroundStyle(Theme.color(for: a.bias))
                    .frame(maxWidth: .infinity)
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color(hex: 0x0B0F17))
                        Capsule().fill(Theme.color(for: a.bias))
                            .frame(width: g.size.width * min(1, Double(abs(a.score)) / 100))
                    }
                }
                .frame(height: 8)
                Text(a.strengthText).font(.system(size: 12)).foregroundStyle(Theme.muted)
                    .multilineTextAlignment(.center)
                HStack(spacing: 8) {
                    StatBox(label: "Điểm tổng (-100…100)", value: (a.score > 0 ? "+" : "") + "\(a.score)",
                            color: Theme.color(for: Double(a.score)))
                    StatBox(label: "Biến động (ATR%)", value: a.atrPct.map { String(format: "%.2f%%", $0) } ?? "—")
                    StatBox(label: "Phiên", value: a.session)
                }
            }
        }
    }

    private func indicatorCard(_ a: Analysis) -> some View {
        Card(title: "Chi tiết chỉ báo (mỗi chỉ báo một phiếu)") {
            VStack(spacing: 0) {
                ForEach(a.votes) { v in
                    HStack {
                        Text(v.name).font(.system(size: 13)).foregroundStyle(Theme.text)
                        Spacer()
                        Text(v.value).font(.system(size: 12, design: .monospaced)).foregroundStyle(Theme.muted)
                        Pill(side: v.side).frame(width: 96, alignment: .trailing)
                    }
                    .padding(.vertical, 9)
                    if v.id != a.votes.last?.id { Divider().overlay(Color(hex: 0x161C28)) }
                }
            }
        }
    }

    private func backtestCard(_ a: Analysis) -> some View {
        let b = a.backtest
        return Card(title: "Kiểm chứng nhanh trên dữ liệu đã tải") {
            VStack(alignment: .leading, spacing: 10) {
                Text("Áp dụng luật EMA 9/21 cho toàn bộ lịch sử đã tải: sau mỗi tín hiệu 30 phút, giá có đi đúng hướng không? Đây là thước đo trung thực về chất lượng tín hiệu.")
                    .font(.system(size: 12)).foregroundStyle(Theme.muted)
                HStack(spacing: 8) {
                    StatBox(label: "Số tín hiệu", value: b.count > 0 ? "\(b.count)" : "—")
                    StatBox(label: "Tỷ lệ đúng hướng", value: b.winRate.map { String(format: "%.1f%%", $0) } ?? "—",
                            color: b.winRate.map { $0 > 53 ? Theme.long : $0 < 47 ? Theme.short : Theme.neutral } ?? Theme.text)
                    StatBox(label: "Kỳ vọng / lệnh (điểm)", value: b.expectancy.map { String(format: "%+.2f", $0) } ?? "—",
                            color: b.expectancy.map { $0 > 0 ? Theme.long : Theme.short } ?? Theme.text)
                }
                (Text("Kết luận: ").bold().foregroundColor(Theme.text) + Text(b.verdict).foregroundColor(Theme.muted))
                    .font(.system(size: 12))
            }
        }
    }
}

struct DisclaimerBox: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("⚠ Không phải khuyến nghị đầu tư").font(.system(size: 13, weight: .semibold)).foregroundStyle(Theme.neutral)
            Text("Đây là công cụ hỗ trợ ra quyết định dựa trên chỉ báo kỹ thuật, không phải dự báo và không đảm bảo kết quả. Ở khung phút, hướng giá phái sinh gần với nhiễu ngẫu nhiên. Phái sinh có đòn bẩy: quản trị rủi ro và cắt lỗ là bắt buộc. Ứng dụng không đặt lệnh và không liên kết với công ty chứng khoán nào.")
                .font(.system(size: 12)).foregroundStyle(Color(hex: 0x9AA3B2))
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(hex: 0x16100C), in: RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color(hex: 0x3A2A18), lineWidth: 1))
    }
}

struct FirstRunView: View {
    let onAccept: () -> Void
    var body: some View {
        ZStack {
            Theme.bg.ignoresSafeArea()
            VStack(alignment: .leading, spacing: 18) {
                Spacer()
                Text("VN30F").font(.system(size: 34, weight: .bold, design: .monospaced)).foregroundStyle(Theme.text)
                Text("Bảng phân tích kỹ thuật hợp đồng tương lai VN30F1M: EMA, RSI, MACD, Bollinger, khối lượng và thiên hướng tổng hợp, kèm kiểm chứng trên chính dữ liệu đã tải.")
                    .font(.system(size: 15)).foregroundStyle(Theme.muted)
                DisclaimerBox()
                Text("Dữ liệu giá lấy từ nguồn công khai trên Internet, có thể trễ hoặc gián đoạn.")
                    .font(.system(size: 12)).foregroundStyle(Theme.dim)
                Spacer()
                Button(action: onAccept) {
                    Text("Bắt đầu").font(.system(size: 16, weight: .semibold)).frame(maxWidth: .infinity).padding(.vertical, 6)
                }
                .buttonStyle(.borderedProminent)
                .tint(Theme.accent)
            }
            .padding(24)
        }
        .preferredColorScheme(.dark)
    }
}

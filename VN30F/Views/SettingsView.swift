import SwiftUI
import UniformTypeIdentifiers

struct SettingsView: View {
    @EnvironmentObject var store: MarketStore
    @Environment(\.dismiss) private var dismiss
    @AppStorage("candleCount") private var candleCount = 1500
    @AppStorage("autoRefresh") private var autoRefresh = true
    @State private var importing = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Nguồn dữ liệu") {
                    Button { store.useLive(); dismiss() } label: {
                        row("Live (nến 1 phút)", selected: store.source == .live)
                    }
                    Button { store.useDemo(); dismiss() } label: {
                        row("Dữ liệu mô phỏng", selected: store.source == .demo)
                    }
                    Button { importing = true } label: {
                        if case .csv(let n) = store.source { row("CSV: \(n)", selected: true) }
                        else { row("Nạp file CSV…", selected: false) }
                    }
                }
                Section {
                    Picker("Số nến tải về", selection: $candleCount) {
                        ForEach([500, 1000, 1500, 3000], id: \.self) { Text("\($0)").tag($0) }
                    }
                    Toggle("Tự cập nhật", isOn: $autoRefresh)
                } header: { Text("Live") } footer: {
                    Text("Trong giờ giao dịch (9:00–11:30, 13:00–14:45) ứng dụng cập nhật 15 giây một lần khi đang mở.")
                }
                Section {
                    Text("CSV cần dòng tiêu đề time,open,high,low,close,volume; mỗi dòng một nến phút.")
                        .font(.footnote).foregroundStyle(.secondary)
                } header: { Text("Định dạng CSV") }
                Section("Lưu ý") {
                    Text("Ứng dụng chỉ hiển thị phân tích kỹ thuật, không phải khuyến nghị đầu tư, không đặt lệnh và không liên kết với công ty chứng khoán nào. Dữ liệu giá lấy từ nguồn công khai trên Internet và có thể trễ hoặc gián đoạn.")
                        .font(.footnote)
                    LabeledContent("Phiên bản", value: Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "1.0")
                }
            }
            .navigationTitle("Cài đặt")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Xong") { dismiss() } } }
            .fileImporter(isPresented: $importing, allowedContentTypes: [.commaSeparatedText, .plainText, .text]) { result in
                if case .success(let url) = result {
                    store.importCSV(from: url)
                    dismiss()
                }
            }
        }
        .preferredColorScheme(.dark)
    }

    private func row(_ title: String, selected: Bool) -> some View {
        HStack {
            Text(title).foregroundStyle(.primary)
            Spacer()
            if selected { Image(systemName: "checkmark").foregroundStyle(Theme.accent) }
        }
    }
}

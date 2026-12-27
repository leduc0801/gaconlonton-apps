import Foundation

/// Ngôn ngữ giao diện: tiếng Việt nếu máy đặt tiếng Việt, còn lại tiếng Anh.
enum Lang {
    static let vi: Bool = (Locale.preferredLanguages.first ?? "vi").lowercased().hasPrefix("vi")
}

/// L("tiếng Việt", "English")
@inline(__always) func L(_ vi: String, _ en: String) -> String { Lang.vi ? vi : en }

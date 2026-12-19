import SwiftUI

extension Color {
    init(hex: UInt32) {
        self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255)
    }
}

enum Theme {
    static let bg = Color(hex: 0x0B0E14)
    static let panel = Color(hex: 0x141925)
    static let panel2 = Color(hex: 0x10141E)
    static let line = Color(hex: 0x222B3D)
    static let text = Color(hex: 0xC8D0DE)
    static let muted = Color(hex: 0x6B7688)
    static let dim = Color(hex: 0x48505F)
    static let long = Color(hex: 0x2DD4A7)
    static let short = Color(hex: 0xFB7185)
    static let neutral = Color(hex: 0xFBBF24)
    static let accent = Color(hex: 0x5B8DEF)

    static func color(for bias: Bias) -> Color {
        switch bias { case .long: return long; case .short: return short; case .neutral: return neutral }
    }

    static func color(for value: Double) -> Color {
        value > 0 ? long : value < 0 ? short : neutral
    }
}

struct Card<Content: View>: View {
    let title: String
    var trailing: String? = nil
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text(title.uppercased())
                    .font(.system(size: 11, weight: .semibold))
                    .tracking(1.2)
                    .foregroundStyle(Theme.muted)
                Spacer()
                if let trailing {
                    Text(trailing).font(.system(size: 11, design: .monospaced)).foregroundStyle(Theme.dim)
                }
            }
            content
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel, in: RoundedRectangle(cornerRadius: 12))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.line, lineWidth: 1))
    }
}

struct StatBox: View {
    let label: String
    let value: String
    var color: Color = Theme.text

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label.uppercased())
                .font(.system(size: 9.5, weight: .medium))
                .tracking(0.5)
                .foregroundStyle(Theme.muted)
                .lineLimit(2)
                .minimumScaleFactor(0.8)
            Text(value)
                .font(.system(size: 19, weight: .semibold, design: .monospaced))
                .foregroundStyle(color)
                .lineLimit(1)
                .minimumScaleFactor(0.6)
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Theme.panel2, in: RoundedRectangle(cornerRadius: 8))
        .overlay(RoundedRectangle(cornerRadius: 8).stroke(Theme.line, lineWidth: 1))
    }
}

struct Pill: View {
    let side: Vote.Side
    var body: some View {
        let (txt, fg, bg): (String, Color, Color) = {
            switch side {
            case .long: return ("LONG", Theme.long, Color(hex: 0x0E2A22))
            case .short: return ("SHORT", Theme.short, Color(hex: 0x2C1119))
            case .neutral: return ("TRUNG TÍNH", Theme.neutral, Color(hex: 0x2A230C))
            }
        }()
        Text(txt)
            .font(.system(size: 11, weight: .bold, design: .monospaced))
            .foregroundStyle(fg)
            .padding(.horizontal, 9).padding(.vertical, 3)
            .background(bg, in: Capsule())
    }
}

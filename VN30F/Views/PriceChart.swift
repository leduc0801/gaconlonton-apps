import SwiftUI
import Charts

/// Giá đóng cửa + EMA9/EMA21 và khối lượng cho 180 nến cuối. Trục x theo thứ tự nến để không hở giữa các phiên.
struct PriceChart: View {
    let points: [Analysis.ChartPoint]

    private var domain: ClosedRange<Double> {
        let lo = points.map(\.low).min() ?? 0, hi = points.map(\.high).max() ?? 1
        let pad = max((hi - lo) * 0.06, 0.5)
        return (lo - pad)...(hi + pad)
    }

    var body: some View {
        VStack(spacing: 4) {
            Chart {
                ForEach(points) { p in
                    LineMark(x: .value("Nến", p.id), y: .value("Giá", p.close), series: .value("S", "Giá"))
                        .foregroundStyle(Theme.text)
                        .lineStyle(StrokeStyle(lineWidth: 1.6))
                    LineMark(x: .value("Nến", p.id), y: .value("EMA9", p.ema9), series: .value("S", "EMA9"))
                        .foregroundStyle(Theme.accent)
                        .lineStyle(StrokeStyle(lineWidth: 1.1))
                    LineMark(x: .value("Nến", p.id), y: .value("EMA21", p.ema21), series: .value("S", "EMA21"))
                        .foregroundStyle(Theme.neutral)
                        .lineStyle(StrokeStyle(lineWidth: 1.1))
                }
                if let last = points.last {
                    PointMark(x: .value("Nến", last.id), y: .value("Giá", last.close))
                        .foregroundStyle(last.close >= (points.first?.close ?? last.close) ? Theme.long : Theme.short)
                        .symbolSize(30)
                }
            }
            .chartYScale(domain: domain)
            .chartXScale(domain: 0...max(1, points.count - 1))
            .chartXAxis {
                AxisMarks(values: stride(from: 0, to: points.count, by: max(1, points.count / 4)).map { $0 }) { v in
                    AxisGridLine().foregroundStyle(Theme.line)
                    AxisValueLabel {
                        if let i = v.as(Int.self), i < points.count {
                            Text(Market.timeFormatter.string(from: points[i].time).prefix(5))
                                .font(.system(size: 9, design: .monospaced)).foregroundStyle(Theme.dim)
                        }
                    }
                }
            }
            .chartYAxis {
                AxisMarks(position: .trailing, values: .automatic(desiredCount: 5)) { v in
                    AxisGridLine().foregroundStyle(Theme.line)
                    AxisValueLabel {
                        if let d = v.as(Double.self) {
                            Text(String(format: "%.1f", d)).font(.system(size: 9, design: .monospaced))
                                .foregroundStyle(Theme.dim)
                        }
                    }
                }
            }
            .frame(height: 230)

            Chart(points) { p in
                BarMark(x: .value("Nến", p.id), y: .value("KL", p.volume), width: .fixed(2))
                    .foregroundStyle(p.close >= p.open ? Color(hex: 0x1C3A33) : Color(hex: 0x3A1F27))
            }
            .chartXScale(domain: 0...max(1, points.count - 1))
            .chartXAxis(.hidden)
            .chartYAxis(.hidden)
            .frame(height: 46)

            HStack(spacing: 12) {
                legend(Theme.text, "Giá")
                legend(Theme.accent, "EMA 9")
                legend(Theme.neutral, "EMA 21")
                Spacer()
            }
        }
    }

    private func legend(_ c: Color, _ t: String) -> some View {
        HStack(spacing: 4) {
            RoundedRectangle(cornerRadius: 1).fill(c).frame(width: 12, height: 2)
            Text(t).font(.system(size: 10)).foregroundStyle(Theme.muted)
        }
    }
}

import Foundation

/// Thiên văn gần đúng cho phần chiêm tinh (đủ cho cung, không dùng để định vị chính xác).
enum Astro {
    static let signs = ["Bạch Dương", "Kim Ngưu", "Song Tử", "Cự Giải", "Sư Tử", "Xử Nữ",
                        "Thiên Bình", "Bọ Cạp", "Nhân Mã", "Ma Kết", "Bảo Bình", "Song Ngư"]
    static let signSymbols = ["♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎", "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"]
    static let signDates = ["21/3–19/4", "20/4–20/5", "21/5–20/6", "21/6–22/7", "23/7–22/8", "23/8–22/9",
                            "23/9–22/10", "23/10–21/11", "22/11–21/12", "22/12–19/1", "20/1–18/2", "19/2–20/3"]
    /// 0 Lửa, 1 Đất, 2 Khí, 3 Nước
    static let elements = ["Lửa", "Đất", "Khí", "Nước"]
    static func element(_ sign: Int) -> Int { sign % 4 }
    static let rulers = ["Sao Hỏa", "Sao Kim", "Sao Thủy", "Mặt Trăng", "Mặt Trời", "Sao Thủy",
                         "Sao Kim", "Sao Diêm Vương", "Sao Mộc", "Sao Thổ", "Sao Thiên Vương", "Sao Hải Vương"]

    /// Ngày Julius thực (UT) của một thời điểm.
    static func julian(_ date: Date) -> Double { date.timeIntervalSince1970 / 86400 + 2440587.5 }

    static func sunLongitude(_ date: Date) -> Double {
        Lunar.sunLongitudeRad(julian(date)) * 180 / .pi
    }

    static func moonLongitude(_ date: Date) -> Double {
        let d = julian(date) - 2451545.0
        let r = Double.pi / 180
        let L = 218.316 + 13.176396 * d
        let Mm = (134.963 + 13.064993 * d) * r
        let Ms = (357.529 + 0.98560028 * d) * r
        let D = (297.850 + 12.190749 * d) * r
        let F = (93.272 + 13.229350 * d) * r
        var lon = L + 6.289 * sin(Mm) + 1.274 * sin(2 * D - Mm) + 0.658 * sin(2 * D)
            + 0.214 * sin(2 * Mm) - 0.186 * sin(Ms) - 0.114 * sin(2 * F)
        lon = lon.truncatingRemainder(dividingBy: 360)
        if lon < 0 { lon += 360 }
        return lon
    }

    static func sign(ofLongitude lon: Double) -> Int { Int(lon / 30) % 12 }

    /// Góc pha 0..360 (0 = trăng non, 180 = trăng tròn).
    static func phaseAngle(_ date: Date) -> Double {
        var a = moonLongitude(date) - sunLongitude(date)
        a = a.truncatingRemainder(dividingBy: 360)
        if a < 0 { a += 360 }
        return a
    }

    static func phaseName(_ a: Double) -> (name: String, icon: String) {
        switch a {
        case ..<22.5: return ("Trăng non", "moonphase.new.moon")
        case ..<67.5: return ("Trăng lưỡi liềm đầu tháng", "moonphase.waxing.crescent")
        case ..<112.5: return ("Trăng thượng huyền", "moonphase.first.quarter")
        case ..<157.5: return ("Trăng gần tròn", "moonphase.waxing.gibbous")
        case ..<202.5: return ("Trăng tròn", "moonphase.full.moon")
        case ..<247.5: return ("Trăng bắt đầu khuyết", "moonphase.waning.gibbous")
        case ..<292.5: return ("Trăng hạ huyền", "moonphase.last.quarter")
        case ..<337.5: return ("Trăng lưỡi liềm cuối tháng", "moonphase.waning.crescent")
        default: return ("Trăng non", "moonphase.new.moon")
        }
    }

    /// Cung Mặt Trời theo ngày giờ sinh (đã quy về giờ chuẩn).
    static func sunSign(_ birth: Date) -> Int { sign(ofLongitude: sunLongitude(birth)) }
}

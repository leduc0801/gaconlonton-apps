// Thú Cười Kart Racing — mô phỏng cuộc đua (không phụ thuộc đồ hoạ).
// Toạ độ đường: s = quãng đường dọc tâm (cộng dồn qua các vòng), x = lệch ngang (dương = phải theo hướng chạy).
import Foundation
import simd

let ROAD_W: Float = 9
let LANES: [Float] = [-6, 0, 6]
let FENCE: Float = ROAD_W + 4

struct RacerDef { let key, name, en, skill: String; let speed, accel, grip: Float; var heavy = false; var price = 0; var drift: Float = 1; let model: String; let color: UInt32 }
struct KartDef { let key, name: String; var price = 0; let model: String; let color: UInt32 }
struct ItemDef { let key, name: String }
struct TrackDef { let key, name: String; let pts: [SIMD2<Float>]; var cut: [Int] = [] }
/// nửa bề rộng đường tắt (đất)
let CUT_W: Float = 4.5

let RACERS: [RacerDef] = [
  RacerDef(key: "cat", name: L("Mèo Cam", "Mango"), en: "Mango", skill: L("Vào cua gắt", "Sharp cornering"), speed: 0.7, accel: 0.9, grip: 1.0, heavy: false, price: 0, drift: 1.0, model: "cat", color: 0xFFA65A),
  RacerDef(key: "dog", name: L("Cún Vàng", "Buddy"), en: "Buddy", skill: L("Cân bằng", "Balanced"), speed: 0.8, accel: 0.8, grip: 0.85, heavy: false, price: 0, drift: 1.0, model: "dog", color: 0xF2C27A),
  RacerDef(key: "bunny", name: L("Thỏ Hồng", "Bunbun"), en: "Bunbun", skill: L("Tăng tốc nhanh", "Quick acceleration"), speed: 0.75, accel: 0.95, grip: 0.9, heavy: false, price: 0, drift: 1.0, model: "bunny", color: 0xFF9EC0),
  RacerDef(key: "bear", name: L("Gấu Nâu", "Bobo"), en: "Bobo", skill: L("Nặng, khó bị đẩy", "Heavy, hard to push"), speed: 0.85, accel: 0.7, grip: 0.85, heavy: true, price: 0, drift: 1.0, model: "bear", color: 0xB97A4E),
  RacerDef(key: "panda", name: L("Gấu Trúc", "Pando"), en: "Pando", skill: L("Trượt dài", "Long drifts"), speed: 0.8, accel: 0.8, grip: 0.9, heavy: false, price: 0, drift: 1.2, model: "panda", color: 0x2B2B38),
  RacerDef(key: "pig", name: L("Heo Ủn", "Oinky"), en: "Oinky", skill: L("Nặng, khó bị đẩy", "Heavy, hard to push"), speed: 0.85, accel: 0.75, grip: 0.8, heavy: true, price: 0, drift: 1.0, model: "pig", color: 0xFFB3C7),
  RacerDef(key: "fox", name: L("Cáo Cam", "Foxy"), en: "Foxy", skill: L("Tốc độ cao", "High top speed"), speed: 0.95, accel: 0.65, grip: 0.8, heavy: false, price: 0, drift: 1.0, model: "fox", color: 0xFF7A33),
  RacerDef(key: "chick", name: L("Gà Con", "Peep"), en: "Peep", skill: L("Tăng tốc nhanh", "Quick acceleration"), speed: 0.7, accel: 1.0, grip: 0.9, heavy: false, price: 0, drift: 1.0, model: "chick", color: 0xFFE14B),
  RacerDef(key: "penguin", name: L("Cánh Cụt", "Pingu"), en: "Pingu", skill: L("Trượt dài", "Long drifts"), speed: 0.8, accel: 0.8, grip: 0.85, heavy: false, price: 0, drift: 1.3, model: "penguin", color: 0x34405E),
  RacerDef(key: "frog", name: L("Ếch Xanh", "Hoppy"), en: "Hoppy", skill: L("Vào cua gắt", "Sharp cornering"), speed: 0.75, accel: 0.85, grip: 1.0, heavy: false, price: 150, drift: 1.0, model: "frog", color: 0x74D66A),
  RacerDef(key: "mouse", name: L("Chuột Xám", "Squeak"), en: "Squeak", skill: L("Tăng tốc nhanh", "Quick acceleration"), speed: 0.72, accel: 1.0, grip: 0.95, heavy: false, price: 150, drift: 1.0, model: "mouse", color: 0xC9CCD9),
  RacerDef(key: "tiger", name: L("Hổ Con", "Stripes"), en: "Stripes", skill: L("Tốc độ cao", "High top speed"), speed: 1.0, accel: 0.6, grip: 0.75, heavy: false, price: 250, drift: 1.0, model: "tiger", color: 0xFFAE33),
  RacerDef(key: "duck", name: L("Vịt Bông", "Quacky"), en: "Quacky", skill: L("Trượt dài", "Long drifts"), speed: 0.8, accel: 0.85, grip: 0.85, heavy: false, price: 250, drift: 1.3, model: "duck", color: 0x3CA0FF),
  RacerDef(key: "monkey", name: L("Khỉ Con", "Momo"), en: "Momo", skill: L("Vào cua gắt", "Sharp cornering"), speed: 0.8, accel: 0.85, grip: 1.0, heavy: false, price: 300, drift: 1.1, model: "monkey", color: 0xA86A45),
  RacerDef(key: "sheep", name: L("Cừu Bông", "Fluffy"), en: "Fluffy", skill: L("Nặng, khó bị đẩy", "Heavy, hard to push"), speed: 0.88, accel: 0.7, grip: 0.85, heavy: true, price: 350, drift: 1.0, model: "sheep", color: 0xF0F0F0),
]
let KARTS: [KartDef] = [
  KartDef(key: "tim", name: L("Kart Tím", "Purple Kart"), model: "kart_e", color: 0x9B8CFF),
  KartDef(key: "hong", name: L("Kart Hồng", "Pink Kart"), model: "kart_b", color: 0xFF8CB4),
  KartDef(key: "vang", name: L("Kart Vàng", "Yellow Kart"), price: 200, model: "kart_c", color: 0xFFC83C),
  KartDef(key: "bacha", name: L("Kart Bạc Hà", "Mint Kart"), price: 250, model: "kart_d", color: 0x50D2AA),
  KartDef(key: "dao", name: L("Kart Đào", "Peach Kart"), price: 350, model: "kart_a", color: 0xFFB48C),
]
enum Item: String, CaseIterable { case turbo, balloon, jelly, shield, rain, spring, magnet, giant, snail, confetti, ice, fire, thunder, freeze, rocket, tornado, bomb, ghost, rainbow, bees
  var name: String {
    switch self {
    case .turbo: return L("Cà rốt Turbo", "Turbo Carrot")
    case .balloon: return L("Bóng nước", "Water Balloon")
    case .jelly: return L("Kẹo dẻo dính", "Sticky Jelly")
    case .shield: return L("Khiên bong bóng", "Bubble Shield")
    case .rain: return L("Mây mưa", "Rain Cloud")
    case .spring: return L("Lò xo nhảy", "Jump Spring")
    case .magnet: return L("Nam châm kẹo", "Candy Magnet")
    case .giant: return L("Bánh phồng to", "Puff-Up Cake")
    case .snail: return L("Ốc sên chậm", "Slow Snail")
    case .confetti: return L("Pháo giấy", "Confetti")
    case .ice: return L("Băng giá", "Ice Blast")
    case .fire: return L("Cầu lửa", "Fireball")
    case .thunder: return L("Sấm sét", "Thunder")
    case .freeze: return L("Đồng hồ ngưng", "Stop Clock")
    case .rocket: return L("Tên lửa sao", "Star Rocket")
    case .tornado: return L("Lốc xoáy", "Tornado")
    case .bomb: return L("Bom kẹo", "Candy Bomb")
    case .ghost: return L("Áo tàng hình", "Invisibility Cloak")
    case .rainbow: return L("Cầu vồng thần", "Magic Rainbow")
    case .bees: return L("Đàn ong", "Bee Swarm")
    }
  }
}
let TRACKS: [TrackDef] = [
  TrackDef(key: "keo", name: L("Đồi Kẹo", "Candy Hills"), pts: [[0, 0], [8, 0], [16.1, 0], [24.1, 0], [32.1, 0], [40.2, 0], [48.2, 0], [56.2, 0], [64.2, 0], [72.3, 0], [80.3, 0], [88.3, 0], [96.4, 0], [104.4, 0], [112.4, 0], [120.5, 0], [128.5, 0], [136.7, 1.4], [143.9, 5.6], [151.1, 9.8], [159.4, 11.2], [167.6, 9.8], [174.8, 5.6], [182, 1.4], [190.2, 0], [198.2, 0], [206.2, 0], [214.2, 0], [222.2, -0], [230.3, 1.2], [237.7, 4.8], [243.6, 10.4], [247.6, 17.6], [249.4, 25.6], [249.4, 33.7], [249.4, 41.8], [249.4, 49.9], [249.4, 58], [249.4, 66.2], [249.4, 74.3], [251, 82.2], [255.5, 89], [262.2, 93.5], [270.2, 95.1], [278.2, 95.1], [286.2, 95.1], [294.2, 95.1], [302.2, 95.1], [310.2, 95.1], [318.2, 95.1], [326.2, 95.1], [334.2, 95.1], [342.1, 96.9], [348.3, 102.1], [351.5, 109.4], [351.1, 117.5], [347.2, 124.5], [340.6, 129.1], [332.6, 130.3], [324.6, 130.3], [316.6, 130.3], [308.6, 130.3], [300.6, 130.3], [292.6, 130.3], [284.6, 130.3], [276.6, 130.3], [268.6, 130.3], [260.8, 132.5], [254.4, 137.6], [250.4, 144.7], [249.4, 152.7], [249.4, 160.7], [249.4, 168.7], [249.4, 176.7], [249.4, 184.7], [249.4, 192.7], [249.4, 200.7], [247.6, 208.7], [243.6, 215.9], [237.7, 221.5], [230.3, 225.1], [222.2, 226.3], [214.2, 226.3], [206.2, 226.3], [198.2, 226.3], [190.2, 226.3], [182.2, 226.3], [174.2, 224.8], [167.3, 220.6], [161.5, 214.9], [154.3, 211.2], [146.3, 210.3], [138.4, 212.4], [131.8, 217.1], [125.9, 222.6], [118.4, 225.8], [110.4, 226.3], [102.4, 226.3], [94.4, 226.3], [86.4, 226.3], [78.4, 226.3], [70.2, 226], [62.3, 223.5], [55.7, 218.3], [50.9, 211.5], [44.7, 205.9], [37, 202.8], [28.8, 202.3], [20.8, 202.3], [12.8, 202.3], [4.8, 202.3], [-3.3, 202.1], [-11.2, 199.9], [-18, 195.4], [-23.3, 189.2], [-26.4, 181.6], [-27.2, 173.5], [-27.2, 165.5], [-27.2, 157.5], [-27.2, 149.5], [-27.2, 141.5], [-27.2, 133.5], [-27.1, 125.4], [-25, 117.1], [-20.2, 110.1], [-15.5, 103.4], [-13.3, 95.6], [-13.8, 87.5], [-17.1, 80], [-22.4, 73.6], [-26.2, 66], [-27.2, 57.6], [-27.2, 49.6], [-27.2, 41.6], [-27.2, 33.6], [-27.2, 25.6], [-25.4, 17.6], [-21.4, 10.4], [-15.5, 4.8], [-8.1, 1.2]], cut: [48, 61]),
  TrackDef(key: "bien", name: L("Biển Kem", "Ice Cream Beach"), pts: [[0, 0], [8.1, 0], [16.1, 0], [24.2, 0], [32.2, 0], [40.3, 0], [48.4, 0], [56.4, 0], [64.5, 0], [72.5, 0], [80.6, 0], [88.6, 0], [96.7, 0], [104.8, 0], [112.8, 0], [120.9, 0], [128.9, 0], [137, 0], [145.1, 0], [153.1, 0], [161.2, 0], [169.2, 0], [177.3, 0], [185.4, 0], [193.6, 1.6], [201.2, 5.2], [207.5, 10.6], [212.2, 17.4], [216.2, 24.3], [221, 32.6], [225.8, 40.9], [230.6, 49.3], [235.4, 55.7], [241.9, 60.3], [249.6, 62.6], [257, 65.8], [262.9, 71.2], [267.1, 78.1], [271.1, 85], [275.1, 91.9], [279.1, 98.9], [282.8, 106.1], [284.5, 114.1], [283.9, 122.2], [281, 129.9], [276.1, 136.4], [270.4, 142], [264.8, 147.7], [259.1, 153.4], [253.5, 159], [249, 165.8], [247.4, 173.7], [249, 181.7], [253.5, 188.4], [259.1, 194.1], [264.8, 199.7], [270.4, 205.4], [276.1, 211.1], [281.8, 216.7], [287.4, 222.4], [293.1, 228], [298.7, 233.7], [303, 240.5], [303.7, 248.6], [300.8, 256.1], [294.9, 261.5], [287.1, 263.7], [279.2, 262.2], [272.7, 257.4], [267.1, 251.8], [261.4, 246.1], [255.7, 240.5], [250.1, 234.8], [244.4, 229.2], [238.8, 223.5], [233.1, 217.8], [227.4, 212.2], [220.3, 208.2], [212.2, 207.3], [204.4, 209.5], [198, 214.5], [191.3, 221.2], [184.5, 228], [177.7, 234.8], [170.9, 241.6], [166.1, 248.3], [163.6, 256.1], [163.8, 264.3], [166.4, 272], [168.2, 280.1], [167.3, 288.2], [163.8, 295.6], [158.4, 301.7], [151.6, 308.5], [144.9, 315.3], [138.1, 322.1], [131.6, 326.8], [124.1, 329.5], [116.1, 329.9], [108.3, 327.9], [101.5, 323.8], [96.1, 317.8], [92.1, 310.9], [88.1, 304], [84.1, 297], [80.1, 290.1], [76, 283.1], [72, 276.2], [68, 269.3], [64, 262.3], [60, 255.4], [56, 248.5], [52, 241.5], [48, 234.6], [44, 227.6], [40, 220.7], [36, 213.8], [32, 206.8], [28, 199.9], [24, 193], [20, 186], [16, 179.1], [12, 172.1], [8, 165.2], [4, 158.3], [-0.1, 151.3], [-4.1, 144.4], [-7.4, 136.8], [-7.9, 128.5], [-7.5, 120.2], [-9.8, 112.2], [-14.7, 105.4], [-21.6, 100.7], [-29, 97], [-34.8, 91], [-38.9, 84], [-43.7, 75.7], [-48.5, 67.4], [-53.3, 59.1], [-58.1, 50.8], [-61.8, 43.6], [-63.8, 35.7], [-63.7, 27.5], [-61.5, 19.7], [-57.4, 12.6], [-51.7, 6.8], [-44.7, 2.6], [-36.9, 0.4], [-28.8, 0], [-20.8, 0], [-12.8, 0], [-4.8, 0]], cut: [58, 71]),
  TrackDef(key: "tuyet", name: L("Đường Tuyết", "Snow Road"), pts: [[0, 0], [8.2, 0], [16.5, 0], [24.7, 0], [33, 0], [41.2, 0], [49.4, 0], [57.6, -0.6], [65, -4], [70.5, -9.9], [73.3, -17.5], [73.5, -25.6], [73.5, -33.6], [73.5, -41.6], [73.5, -49.6], [73.5, -57.6], [73.5, -65.6], [73.5, -73.6], [74.2, -81.6], [78.1, -88.7], [84.8, -93.2], [92.8, -94.3], [100.4, -91.8], [106.1, -86.1], [108.7, -78.4], [108.7, -70.4], [108.7, -62.4], [108.7, -54.4], [108.7, -46.4], [108.7, -38.4], [108.7, -30.4], [108.7, -22.4], [109.8, -14.4], [113.7, -7.3], [120.1, -2.3], [127.9, -0.1], [135.9, 0], [143.9, 0], [151.9, 0], [159.9, 0], [167.9, 0], [175.9, 0], [184, 0.8], [191.6, 3.9], [197.9, 9.2], [202.3, 16], [204.5, 23.9], [204.7, 32.1], [204.7, 40.2], [204.7, 48.3], [204.7, 56.4], [204.7, 64.6], [204.7, 72.7], [204.7, 80.8], [204.2, 88.9], [201.1, 96.4], [195.5, 102.3], [190.8, 108.9], [188.8, 116.7], [189.7, 124.8], [193.4, 132], [199.1, 137.8], [203.3, 144.7], [204.7, 152.7], [204.7, 160.7], [204.7, 168.7], [204.7, 176.7], [204.7, 184.7], [203.5, 192.6], [199.8, 199.7], [194.2, 205.4], [187, 209], [179.1, 210.3], [171.1, 210.3], [163.1, 210.3], [155.1, 210.3], [147.1, 210.3], [139.1, 210.3], [131.1, 210.3], [122.9, 211.7], [115.7, 215.9], [110.4, 222.3], [105.2, 228.5], [98.3, 232.6], [90.4, 234.3], [82.4, 233.2], [75.2, 229.5], [69.6, 223.7], [64.7, 217], [57.8, 212.4], [49.7, 210.3], [41.6, 210.3], [33.6, 210.3], [25.6, 210.3], [17.6, 210.3], [9.6, 210.3], [1.6, 210.3], [-6.5, 209.5], [-14.1, 206.4], [-20.4, 201.1], [-24.8, 194.2], [-27, 186.4], [-27.2, 178.3], [-27.2, 170.3], [-27.2, 162.3], [-27.2, 154.3], [-27.2, 146.3], [-27.2, 138.3], [-27.2, 130.3], [-26.7, 122], [-23.4, 114.1], [-18, 107.6], [-14.3, 100.4], [-13.2, 92.3], [-14.8, 84.3], [-19.1, 77.4], [-24.3, 70.7], [-27, 62.6], [-27.2, 54.4], [-27.2, 46.4], [-27.2, 38.4], [-27.2, 30.4], [-26.8, 22.3], [-24.1, 14.6], [-19.2, 8], [-12.6, 3.1], [-4.9, 0.4]], cut: [14, 27]),
  TrackDef(key: "hoa", name: L("Vườn Hoa", "Flower Garden"), pts: [[0, 0], [8, 0], [16.1, 0], [24.1, 0], [32.2, 0], [40.2, 0], [48.2, 0], [56.3, 0], [64.3, 0], [72.3, 0], [80.4, 0], [88.4, 0], [96.5, 0], [104.5, 0], [112.5, 0], [120.6, 0], [128.6, 0], [136.6, 0], [144.7, 0], [152.7, 0], [160.8, 0], [168.8, 0], [176.8, 0], [184.9, 0], [192.9, 0], [200.9, 0], [209.4, 0.6], [217.3, 4.3], [223.9, 9.7], [231.7, 12.7], [240, 12.7], [247.8, 9.7], [254.4, 4.3], [262.3, 0.6], [270.7, -0], [278.7, -0], [286.7, -0], [294.7, -0], [302.8, 0.2], [310.7, 2.1], [317.8, 6.1], [323.6, 11.8], [327.6, 18.9], [329.7, 26.7], [329.6, 34.9], [327.3, 42.7], [323.4, 49.8], [319.4, 56.7], [315.4, 63.6], [311.4, 70.5], [307.4, 77.5], [303.4, 84.4], [298.9, 91.2], [292.2, 96.2], [284.1, 98.3], [275.8, 99.4], [268.5, 103.3], [263, 109.6], [258.2, 117.9], [253.4, 126.2], [248.6, 134.5], [243.8, 142.8], [238.9, 149.5], [232, 154.1], [224.6, 157.9], [218.8, 163.9], [215.4, 171.5], [214.8, 179.8], [215.3, 188.2], [213, 196.2], [209, 203.2], [205, 210.1], [201, 217], [197, 224], [192.2, 230.7], [185.5, 235.7], [177.6, 238.5], [169.4, 239], [161.4, 239], [153.4, 239], [145.4, 239], [137.4, 239], [129.4, 239], [121.4, 239], [113.4, 238.7], [105.7, 236.1], [99.5, 231], [93.2, 225.8], [85.6, 223.2], [77.5, 223.5], [70, 226.6], [64.1, 232.2], [57.5, 236.9], [49.6, 238.9], [41.6, 239], [33.6, 239], [25.6, 239], [17.6, 239], [9.6, 239], [1.6, 239], [-6.5, 238.2], [-14.1, 235], [-20.4, 229.8], [-24.8, 222.9], [-27, 215], [-27.2, 206.9], [-27.2, 198.9], [-27.2, 190.8], [-27.2, 182.7], [-27.2, 174.7], [-27.2, 166.6], [-27.2, 158.6], [-27.2, 150.5], [-27.2, 142.4], [-27.3, 134.4], [-29.5, 126.6], [-34.5, 120.2], [-41.6, 116.2], [-49.6, 115.2], [-57.6, 115.2], [-65.6, 115.2], [-73.6, 115.2], [-81.6, 115.2], [-89.6, 115.2], [-97.6, 115.2], [-105.6, 115.1], [-113.3, 112.6], [-119, 106.9], [-121.5, 99.2], [-120.4, 91.2], [-115.9, 84.6], [-108.8, 80.7], [-100.8, 80], [-92.8, 80], [-84.8, 80], [-76.8, 80], [-68.8, 80], [-60.8, 80], [-52.8, 80], [-44.7, 79.7], [-37.1, 76.9], [-31.2, 71.4], [-27.8, 64.1], [-27.2, 56], [-27.2, 48], [-27.2, 40], [-27.2, 32], [-27, 23.9], [-24.8, 16], [-20.4, 9.2], [-14.1, 3.9], [-6.5, 0.8]], cut: [122, 135]),
  TrackDef(key: "nam", name: L("Rừng Nấm", "Mushroom Forest"), pts: [[0, 0], [8.1, 0], [16.2, 0], [24.3, 0], [32.5, 0], [40.6, 0], [48.7, 0], [56.8, 0], [64.9, 0], [73, 0], [81.1, 0], [89.3, 1.4], [96.6, 5.6], [101.9, 12], [107.3, 18.4], [114.5, 22.6], [122.7, 24], [130.7, 24], [138.7, 24], [146.7, 24], [154.7, 24], [162.8, 25.2], [170.2, 28.8], [176.1, 34.4], [180.1, 41.6], [181.9, 49.6], [181.9, 57.6], [181.9, 65.6], [181.9, 73.6], [181.9, 81.6], [181.9, 89.6], [182.9, 97.6], [186.9, 104.7], [193.3, 109.7], [201.1, 111.9], [209.3, 112], [217.5, 112], [225.6, 112], [233.8, 112], [241.9, 112], [249.9, 112], [257.9, 112], [265.9, 112.3], [273.3, 115.6], [278.5, 121.8], [280.3, 129.6], [278.5, 137.4], [273.3, 143.6], [265.9, 146.9], [257.9, 147.2], [249.9, 147.2], [241.9, 147.2], [233.8, 147.2], [225.6, 147.2], [217.5, 147.2], [209.3, 147.2], [201.1, 147.3], [193.3, 149.5], [186.9, 154.5], [182.9, 161.6], [181.9, 169.6], [181.9, 177.6], [181.9, 185.6], [181.9, 193.6], [181.9, 201.6], [181.8, 209.7], [179.6, 217.6], [174.4, 224], [168.3, 229.7], [164.8, 237.1], [164.4, 245.4], [167.3, 253.1], [173, 259.1], [178.7, 265.1], [181.6, 272.8], [181.9, 281], [181.9, 289], [181.9, 297], [181.9, 305], [181.5, 313.1], [178.7, 320.9], [173.8, 327.6], [167.1, 332.4], [159.5, 335.4], [150.5, 338.6], [141.5, 341.9], [132.4, 345.2], [123.4, 348.5], [115.9, 351.5], [109.6, 356.5], [105.5, 363.5], [101.4, 370.5], [95.1, 375.6], [87.4, 378.1], [79.3, 377.7], [71.8, 374.5], [64, 372.3], [56, 373.1], [48.4, 375.8], [39.4, 379.1], [30.4, 382.4], [21.3, 385.6], [12.3, 388.9], [4.6, 391.3], [-3.6, 391.4], [-11.4, 389.2], [-18.2, 384.7], [-23.3, 378.4], [-26.4, 370.9], [-27.2, 362.9], [-27.2, 354.9], [-27.2, 346.8], [-27.2, 338.8], [-27.2, 330.8], [-27.2, 322.8], [-27.2, 314.8], [-27.2, 306.8], [-27.2, 298.8], [-27.2, 290.8], [-27.2, 282.8], [-27.2, 274.7], [-27.2, 266.7], [-27.2, 258.7], [-27.2, 250.7], [-27.2, 242.7], [-27.2, 234.7], [-27.2, 226.7], [-27.2, 218.7], [-27.2, 210.7], [-27.2, 202.7], [-27.2, 194.6], [-27.2, 186.6], [-27.2, 178.6], [-27.2, 170.6], [-27.2, 162.6], [-27.2, 154.6], [-27.2, 146.6], [-27.2, 138.6], [-27.2, 130.6], [-27.2, 122.6], [-25.5, 114], [-20.6, 106.7], [-15.9, 99.8], [-14.1, 91.7], [-15.3, 83.5], [-19.5, 76.3], [-24.8, 69.4], [-27.1, 61], [-27.2, 52.8], [-27.2, 44.8], [-27.2, 36.8], [-27.2, 28.8], [-26.4, 20.7], [-23.3, 13.1], [-18, 6.8], [-11.2, 2.4], [-3.3, 0.2]], cut: [38, 52]),
]
func racerDef(_ k: String) -> RacerDef { RACERS.first { $0.key == k } ?? RACERS[0] }
func kartDef(_ k: String) -> KartDef { KARTS.first { $0.key == k } ?? KARTS[0] }
func trackDef(_ k: String) -> TrackDef { TRACKS.first { $0.key == k } ?? TRACKS[0] }
/// điểm kiểu F1 cho 6 xe
let POINTS = [25, 18, 15, 12, 10, 8]
struct CupDef { let key, name: String; let tracks: [String] }
let CUPS: [CupDef] = [
  CupDef(key: "keo", name: L("Cúp Kẹo Ngọt", "Sweet Candy Cup"), tracks: ["keo", "hoa", "bien"]),
  CupDef(key: "tuyet", name: L("Cúp Băng Tuyết", "Snow & Ice Cup"), tracks: ["tuyet", "nam", "keo", "bien"]),
  CupDef(key: "sao", name: L("Cúp Siêu Sao", "Superstar Cup"), tracks: ["keo", "bien", "tuyet", "hoa", "nam"]),
]
func starsFor(_ place: Int) -> Int { [60, 40, 30, 20, 15, 10][max(0, min(5, place - 1))] }

// ---------- đường đua ----------
final class Track {
  let def: TrackDef; let L: Float; let N: Int; let step: Float
  let S: [SIMD2<Float>], tan: [SIMD2<Float>], nor: [SIMD2<Float>], kap: [Float]
  /// đường tắt: từ s0 tới s1 (dọc đường), đi thẳng từ A tới B ở mép bên cutSide
  var hasCut = false, cutS0: Float = 0, cutS1: Float = 0, cutArc: Float = 0, cutLen: Float = 1, cutSide: Float = 1
  var cutA = SIMD2<Float>(0, 0), cutB = SIMD2<Float>(0, 0)
  init(_ def: TrackDef, scale: Float = 1.25) {
    self.def = def
    let P = def.pts.map { $0 * scale }, n = P.count
    var raw: [SIMD2<Float>] = []
    for i in 0..<n {
      let p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n]
      for k in 0..<60 { let t = Float(k) / 60, t2 = t * t, t3 = t2 * t
        let c0: SIMD2<Float> = 2 * p1
        let c1: SIMD2<Float> = p2 - p0
        let c2a: SIMD2<Float> = 2 * p0 - 5 * p1
        let c2: SIMD2<Float> = c2a + 4 * p2 - p3
        let c3a: SIMD2<Float> = 3 * p1 - p0
        let c3: SIMD2<Float> = c3a - 3 * p2 + p3
        let sum: SIMD2<Float> = c0 + c1 * t + c2 * t2 + c3 * t3
        raw.append(0.5 * sum) }
    }
    var cum: [Float] = [0]
    for i in 1...raw.count { cum.append(cum[i - 1] + simd_distance(raw[i - 1], raw[i % raw.count])) }
    let L = cum[raw.count], N = Int((L / 1.5).rounded())
    var S: [SIMD2<Float>] = []; var j = 0
    for i in 0..<N {
      let d = Float(i) * L / Float(N)
      while cum[j + 1] < d { j += 1 }
      let a = raw[j], b = raw[(j + 1) % raw.count], den = cum[j + 1] - cum[j]
      let t = (d - cum[j]) / (den == 0 ? 1 : den)
      S.append(a + (b - a) * t)
    }
    let step = L / Float(N)
    var tan: [SIMD2<Float>] = [], nor: [SIMD2<Float>] = [], kap: [Float] = []
    for i in 0..<N { let t = simd_normalize(S[(i + 1) % N] - S[(i - 1 + N) % N]); tan.append(t); nor.append([-t.y, t.x]) }
    for i in 0..<N { let a = tan[(i - 2 + N) % N], b = tan[(i + 2) % N]; kap.append((a.x * b.y - a.y * b.x) / (4 * step)) }
    var ks: [Float] = []
    for i in 0..<N { var s: Float = 0; for d in -4...4 { s += kap[(i + d + N) % N] }; ks.append(s / 9) }
    self.L = L; self.N = N; self.step = step; self.S = S; self.tan = tan; self.nor = nor; self.kap = ks
    if def.cut.count == 2 {
      let s0 = cum[def.cut[0] * 60], s1 = cum[def.cut[1] * 60]
      hasCut = true; cutS0 = s0; cutS1 = s1; cutArc = (s1 - s0 + L).truncatingRemainder(dividingBy: L)
      var best: Float = 1e9
      for sd in [Float(1), -1] { let a = worldPos(s0, sd * ROAD_W), b = worldPos(s1, sd * ROAD_W), d = simd_distance(a, b)
        if d < best { best = d; cutSide = sd; cutA = a; cutB = b } }
      cutLen = max(1, best)
    }
  }
  /// khoảng cách từ điểm p tới đường tắt (đoạn thẳng A–B); rất lớn nếu không có
  func cutDist(_ p: SIMD2<Float>) -> Float {
    guard hasCut else { return 1e9 }
    let ab = cutB - cutA, u = max(0, min(1, simd_dot(p - cutA, ab) / simd_length_squared(ab)))
    return simd_distance(p, cutA + ab * u)
  }
  /// điểm p có nằm sát mặt đường (cách tâm < r) không
  func nearRoad(_ p: SIMD2<Float>, _ r: Float) -> Bool {
    var i = 0; while i < N { if simd_distance_squared(p, S[i]) < r * r { return true }; i += 2 }; return false
  }
  struct Sample { let p, t, n: SIMD2<Float>; let k: Float }
  func sample(_ s: Float) -> Sample {
    let u = (s.truncatingRemainder(dividingBy: L) + L).truncatingRemainder(dividingBy: L) / step
    let i = Int(u) % N, j = (i + 1) % N, t = u - Float(Int(u))
    return Sample(p: S[i] + (S[j] - S[i]) * t, t: tan[i] + (tan[j] - tan[i]) * t, n: nor[i] + (nor[j] - nor[i]) * t, k: kap[i] + (kap[j] - kap[i]) * t)
  }
  func worldPos(_ s: Float, _ x: Float) -> SIMD2<Float> { let q = sample(s); return q.p + q.n * x }
}

// ---------- cuộc đua ----------
let VMAX: Float = 38, CENT: Float = 0.34, STEER: Float = 17

struct RNG { var s: UInt64 = 1
  mutating func next() -> Float { s = (s &* 16807) % 2147483647; return Float(Double(s - 1) / 2147483646) } }

struct RaceEvent { let type: String; let id: Int; var item: Item? = nil; var level = 0; var place = 0; var by = -1; var target = -1; var lap = 0; var start = false }

final class Kart {
  let id: Int; let racer: String; let kart: String; let human: Bool
  var s: Float, x: Float, v: Float = 0, steer: Float = 0, yaw: Float = 0
  var item: Item? = nil
  var boostT: Float = 0, spinT: Float = 0, slowT: Float = 0, rainT: Float = 0, jumpT: Float = 0, magT: Float = 0, bigT: Float = 0, snailT: Float = 0, confT: Float = 0
  var shield = false
  var frozenT: Float = 0, tinyT: Float = 0, stopT: Float = 0, rocketT: Float = 0, invisT: Float = 0, rainbowT: Float = 0
  var drift: Float = 0, driftT: Float = 0, charge: Float = 0, level = 0
  var finished = false, finishTime: Float = 0, lap = -99
  /// đang đi đường tắt: tiến độ 0…1 (âm = không), cutBase = s lúc vào
  var cutU: Float = -1, cutBase: Float = 0, aiCut = false
  var aiLane: Float, aiLaneT: Float = 0, aiSkill: Float, aiUseT: Float
  init(id: Int, racer: String, kart: String, human: Bool, s: Float, x: Float, skill: Float, useT: Float) {
    self.id = id; self.racer = racer; self.kart = kart; self.human = human; self.s = s; self.x = x; aiLane = x; aiSkill = skill; aiUseT = useT
  }
}
struct Shot { var s, x, v, life: Float; let owner: Int; var kind = 0 }
struct Hazard { var s, x, life: Float; let owner: Int }
struct Cloud { let target: Int; var t: Float }
struct SnailShot { let target, owner: Int; var t: Float; var done = false; var kind = 0 }
struct Bubble { let s, x: Float; var t: Float }
enum RaceState { case count, race, done, over }
struct Input { var steer: Float = 0; var item = false; var tap = false }

final class Race {
  let tr: Track; let laps: Int
  var karts: [Kart] = []; var bubbles: [Bubble] = []
  var hazards: [Hazard] = [], shots: [Shot] = [], clouds: [Cloud] = [], snails: [SnailShot] = []
  var time: Float = -3.2; var state: RaceState = .count; var events: [RaceEvent] = []
  var finishOrder: [Int] = []; var playerId = 0; var startBoostWindow = false; var doneAt: Float = 0
  var rng = RNG()
  var player: Kart { karts[playerId] }

  init(track: String, racer: String, kart: String, laps: Int = 3, seed: UInt64 = UInt64(Date().timeIntervalSince1970) % 100000, grid fixed: [String]? = nil) {
    tr = Track(trackDef(track)); self.laps = laps; rng.s = seed % 2147483646 + 1
    var others = RACERS.map(\.key).filter { $0 != racer }
    for i in stride(from: others.count - 1, to: 0, by: -1) { let j = Int(rng.next() * Float(i + 1)) % (i + 1); others.swapAt(i, j) }
    let grid = fixed ?? Array(([racer] + others).prefix(6))
    let order = Array(grid.dropFirst()) + [grid[0]]
    for (i, r) in order.enumerated() {
      let isP = r == racer
      let k = Kart(id: i, racer: r, kart: isP ? kart : KARTS[(i + 2) % KARTS.count].key, human: isP,
                   s: -6 - Float(i / 3) * 7 - Float(i % 3) * 0.8, x: LANES[i % 3], skill: 0.9 + rng.next() * 0.1, useT: 1 + rng.next() * 2)
      karts.append(k); if isP { playerId = i }
    }
    for q in 0..<4 { let s0 = tr.L * (Float(q) + 0.45) / 4; for x in LANES { bubbles.append(Bubble(s: s0, x: x, t: 0)) } }
  }

  func rank() -> [Kart] {
    karts.sorted { a, b in
      if a.finished && b.finished { return a.finishTime < b.finishTime }
      if a.finished != b.finished { return a.finished }
      return a.s > b.s
    }
  }
  private func emit(_ k: Kart?, _ type: String, _ f: (inout RaceEvent) -> Void = { _ in }) { var e = RaceEvent(type: type, id: k?.id ?? -1); f(&e); events.append(e) }

  private func rollItem(_ k: Kart) -> Item {
    let r = rank(); let back = Float(r.firstIndex { $0 === k } ?? 0) / Float(karts.count - 1)
    let ai: Float = k.human ? 1 : 0.35
    var pool: [(Item, Float)] = [(.turbo, 2 + back * 2), (.balloon, 2.2), (.jelly, 1.6 - back), (.shield, 1.1), (.rain, back * 1.8), (.spring, 1.2), (.magnet, 0.5 + back * 1.6), (.giant, back * 1.6), (.snail, 0.5 + back * 1.1), (.confetti, 1.0)]
    pool += [(.ice, 1.3), (.fire, 1.6), (.thunder, (0.2 + back * 1.2) * ai), (.freeze, (0.2 + back * 1.0) * ai), (.rocket, back * 1.6), (.tornado, 1.0), (.bomb, 1.3), (.ghost, 0.9), (.rainbow, 0.4 + back), (.bees, 0.5 + back)]
    let sum = pool.reduce(0) { $0 + max(0, $1.1) }; var x = rng.next() * sum
    for (it, w) in pool { x -= max(0, w); if x <= 0 { return it } }
    return .turbo
  }

  @discardableResult func hit(_ k: Kart, _ kind: String, by: Int = -1, item: Item? = nil) -> Bool {
    if k.bigT > 0 && kind != "rain" { emit(k, "boing"); return false }
    if k.jumpT > 0 && kind != "rain" && kind != "snail" { emit(k, "dodge"); return false }
    if k.rocketT > 0 || k.invisT > 0 || k.rainbowT > 0 { emit(k, "dodge"); return false }
    if k.shield { k.shield = false; emit(k, "boing"); return false }
    switch kind {
    case "balloon": k.spinT = 1.3; k.drift = 0; k.charge = 0; emit(k, "splash")
    case "jelly": k.slowT = 1.6; emit(k, "stuck")
    case "rain": k.rainT = 3; emit(k, "rain")
    case "snail": k.snailT = 3; emit(k, "snailed")
    case "confetti": k.confT = 1.8; emit(k, "confused")
    case "squash": k.spinT = 0.7; emit(k, "squashed")
    case "fire": k.spinT = 1.4; k.drift = 0; k.charge = 0; emit(k, "burnt")
    case "ice": k.frozenT = 1.6; k.drift = 0; k.charge = 0; emit(k, "frozen")
    case "zap": k.tinyT = 3; k.spinT = max(k.spinT, 0.5); k.drift = 0; emit(k, "zapped")
    case "stop": k.stopT = 2.2; k.drift = 0; k.charge = 0; emit(k, "stopped")
    case "whirl": k.spinT = 1.1; k.drift = 0; emit(k, "whirled")
    case "blast": k.spinT = 1.2; k.drift = 0; emit(k, "blasted")
    case "bees": k.slowT = 1.0; k.spinT = 0.8; emit(k, "stung")
    default: break
    }
    if by >= 0 && by != k.id { emit(k, "hitby") { $0.by = by; $0.item = item } }
    return true
  }

  func useItem(_ k: Kart) {
    guard let it = k.item, !k.finished else { return }
    k.item = nil
    switch it {
    case .turbo: k.boostT = max(k.boostT, 1.3); emit(k, "turbo")
    case .shield: k.shield = true; emit(k, "shield")
    case .balloon: shots.append(Shot(s: k.s + 2.5, x: k.x, v: max(k.v, 10) + 30, life: 2.6, owner: k.id)); emit(k, "throw")
    case .jelly: hazards.append(Hazard(s: k.s - 3, x: k.x, life: 30, owner: k.id)); emit(k, "drop")
    case .rain:
      let r = rank().filter { !$0.finished }
      if let tg = (r.first === k ? (r.count > 1 ? r[1] : nil) : r.first) { clouds.append(Cloud(target: tg.id, t: 0)); emit(k, "rainCast") { $0.target = tg.id }; if hit(tg, "rain", by: k.id, item: .rain) { emit(tg, "achoo") } }
    case .spring: k.jumpT = 1.1; k.boostT = max(k.boostT, 0.5); emit(k, "spring")
    case .magnet: k.magT = 2.6; emit(k, "magnet")
    case .giant: k.bigT = 5; emit(k, "giant")
    case .snail:
      let r = rank().filter { !$0.finished }
      if let i = r.firstIndex(where: { $0 === k }) {
        let tg: Kart? = i > 0 ? r[i - 1] : (r.count > 1 ? r[1] : nil)
        if let tg { snails.append(SnailShot(target: tg.id, owner: k.id, t: 0)); emit(k, "throwsnail") { $0.target = tg.id } }
      }
    case .confetti:
      emit(k, "confetti")
      for o in karts where o !== k && !o.finished && o.s - k.s > -4 && o.s - k.s < 32 { hit(o, "confetti", by: k.id, item: .confetti) }
    case .ice:
      if let tg = nearestAhead(k) ?? rank().first(where: { $0 !== k && !$0.finished }) { emit(k, "throwice") { $0.target = tg.id }; hit(tg, "ice", by: k.id, item: .ice) }
    case .fire: shots.append(Shot(s: k.s + 2.5, x: k.x, v: max(k.v, 10) + 45, life: 2.2, owner: k.id, kind: 1)); emit(k, "fireball")
    case .thunder: emit(k, "thunder"); for o in karts where o !== k && !o.finished { hit(o, "zap", by: k.id, item: .thunder) }
    case .freeze: emit(k, "timestop"); for o in karts where o !== k && !o.finished { hit(o, "stop", by: k.id, item: .freeze) }
    case .rocket: k.rocketT = 2.8; k.boostT = max(k.boostT, 2.8); emit(k, "rocket")
    case .tornado: emit(k, "tornado"); for o in karts where o !== k && !o.finished && o.s - k.s > -6 && o.s - k.s < 45 { hit(o, "whirl", by: k.id, item: .tornado) }
    case .bomb:
      emit(k, "bomb"); let bs = k.s + 22
      for o in karts where o !== k && !o.finished && abs(o.s - bs) < 10 { hit(o, "blast", by: k.id, item: .bomb) }
    case .ghost:
      k.invisT = 3.2; emit(k, "ghost")
      if let v = karts.filter({ $0 !== k && $0.item != nil && $0.s > k.s }).min(by: { $0.s < $1.s }) { let got = v.item; k.item = got; v.item = nil; emit(k, "steal") { $0.target = v.id; $0.item = got } }
    case .rainbow: k.rainbowT = 4; emit(k, "rainbow")
    case .bees:
      let r = rank().filter { !$0.finished && $0 !== k }
      if let tg = r.first { snails.append(SnailShot(target: tg.id, owner: k.id, t: 0, kind: 1)); emit(k, "bees") { $0.target = tg.id } }
    }
  }

  struct Frame { let p, t, n: SIMD2<Float> }
  /// khung toạ độ của xe, cách xe d mét dọc đường (tính cả khi đang đi đường tắt)
  func frame(_ k: Kart, _ d: Float = 0) -> Frame {
    if k.cutU >= 0 {
      let u = k.cutU + d / tr.cutLen
      if u < 0 { let q = tr.sample(tr.cutS0 + u * tr.cutLen); return Frame(p: q.p, t: q.t, n: q.n) }
      if u > 1 { let q = tr.sample(tr.cutS1 + (u - 1) * tr.cutLen); return Frame(p: q.p, t: q.t, n: q.n) }
      let t = simd_normalize(tr.cutB - tr.cutA), c = tr.cutA + (tr.cutB - tr.cutA) * u
      return Frame(p: c, t: t, n: [-t.y, t.x])
    }
    let q = tr.sample(k.s + d); return Frame(p: q.p, t: q.t, n: q.n)
  }
  func pos(_ k: Kart) -> SIMD2<Float> { let f = frame(k); return f.p + f.n * k.x }
  private func nearestAhead(_ k: Kart) -> Kart? { karts.filter { $0 !== k && $0.s > k.s && $0.s - k.s < 45 }.min { $0.s < $1.s } }

  private func aiThink(_ k: Kart, _ dt: Float) {
    k.aiLaneT -= dt
    if k.aiLaneT <= 0 { k.aiLane = LANES[Int(rng.next() * 3) % 3]; k.aiLaneT = 2 + rng.next() * 3 }
    var tx = k.aiLane
    if k.item == nil {
      let ks = k.s.truncatingRemainder(dividingBy: tr.L)
      if let b = bubbles.filter({ $0.t <= 0 && (($0.s - ks + tr.L).truncatingRemainder(dividingBy: tr.L)) < 35 }).min(by: { abs($0.x - k.x) < abs($1.x - k.x) }) { tx = b.x }
    }
    for h in hazards {
      let ds = ((h.s - k.s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
      if ds < 20 && abs(h.x - tx) < 3 { tx = h.x > 0 ? h.x - 6 : h.x + 6 }
    }
    if k.magT > 0, let a = nearestAhead(k) { tx = a.x }
    if tr.hasCut && k.cutU < 0 {
      let ahead = ((tr.cutS0 - k.s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
      if ahead > 60 && ahead < 70 { k.aiCut = rng.next() < 0.35 * k.aiSkill }
      if k.aiCut && ahead < 40 { tx = tr.cutSide * (ROAD_W + 3) }
    }
    if k.cutU >= 0 { tx = 0 }
    let q = tr.sample(k.s + 6), comp = k.cutU >= 0 ? 0 : q.k * k.v * k.v * CENT / STEER
    let wob: Float = k.confT > 0 ? sin(time * 9 + Float(k.id)) * 0.7 : 0
    k.steer = max(-1, min(1, (tx - k.x) * 0.22 + comp + wob))
    k.aiUseT -= dt
    if k.item != nil && k.aiUseT <= 0 {
      k.aiUseT = 0.8 + rng.next() * 2
      let ahead = karts.contains { $0 !== k && !$0.finished && $0.s - k.s > 3 && $0.s - k.s < 30 && abs($0.x - k.x) < 3 }
      let behind = karts.contains { $0 !== k && k.s - $0.s > 2 && k.s - $0.s < 15 }
      let anyAhead = karts.contains { $0 !== k && $0.s - k.s > 2 && $0.s - k.s < 30 }
      if k.item == .balloon && !ahead && rng.next() < 0.6 { return }
      if k.item == .jelly && !behind && rng.next() < 0.6 { return }
      if (k.item == .magnet || k.item == .confetti) && !anyAhead && rng.next() < 0.7 { return }
      useItem(k)
    }
  }

  func step(_ dt: Float, _ input: inout Input) {
    events.removeAll(keepingCapacity: true)
    time += dt
    if state == .count {
      if input.tap && time > -0.55 && time < 0 { startBoostWindow = true }
      if input.tap && time <= -0.55 { startBoostWindow = false }
      input.tap = false
      if time >= 0 {
        state = .race
        if startBoostWindow { player.boostT = 1.2; emit(player, "turbo") { $0.start = true } }
        for k in karts where !k.human && rng.next() < 0.4 { k.boostT = 0.8 }
        emit(nil, "go")
      }
      return
    }
    for k in karts {
      let st = racerDef(k.racer)
      if k.human && !k.finished {
        let wob: Float = k.confT > 0 ? sin(time * 9) * 0.35 : 0
        k.steer = k.frozenT > 0 || k.stopT > 0 ? 0 : max(-1, min(1, input.steer + wob))
        if input.item { useItem(k) }
      } else { aiThink(k, dt) }
      var vmax = VMAX * (0.86 + 0.14 * st.speed)
      if !k.human && !k.finished {
        let gap = k.s - player.s
        vmax *= k.aiSkill * (gap > 30 ? 0.93 : gap < -30 ? 1.08 : 1)
      }
      if k.boostT > 0 { vmax *= 1.45 }
      if k.slowT > 0 { vmax *= 0.35 }
      if k.rainT > 0 { vmax *= 0.75 }
      if k.snailT > 0 { vmax *= 0.62 }
      if k.confT > 0 { vmax *= 0.88 }
      if k.magT > 0 { vmax *= 1.3 }
      if k.bigT > 0 { vmax *= 1.08 }
      if k.tinyT > 0 { vmax *= 0.7 }
      if k.rocketT > 0 { vmax *= 1.15 }
      if k.rainbowT > 0 { vmax *= 1.22 }
      if k.jumpT > 0 { vmax *= 1.12 }
      let off = k.cutU < 0 && abs(k.x) > ROAD_W + 0.3 && k.jumpT <= 0
      if off { vmax *= 0.6 }
      if k.cutU >= 0 && k.jumpT <= 0 { vmax *= 0.66 }
      // máy tự phanh trước khúc cua gắt để không đâm hàng rào
      if !k.human && k.cutU < 0 && k.rocketT <= 0 {
        var kmax: Float = 0; var d: Float = 0; while d <= 30 { kmax = max(kmax, abs(tr.sample(k.s + d).k)); d += 3 }
        if kmax > 0.001 { vmax = min(vmax, sqrt(1.25 * STEER * (0.75 + 0.35 * st.grip) / (kmax * CENT)) + 3) }
      }
      if k.frozenT > 0 || k.stopT > 0 { k.v *= pow(0.01, dt) }
      else if k.spinT > 0 { k.v *= pow(0.25, dt) }
      else {
        let acc = (20 + 12 * st.accel) * (k.boostT > 0 ? 2 : 1)
        let d = vmax - k.v
        k.v += (d > 0 ? 1 : -1) * min(abs(d), (k.v > vmax ? 30 : acc) * dt)
      }
      let q0 = tr.sample(k.s)
      let q = k.cutU >= 0 ? Track.Sample(p: q0.p, t: q0.t, n: q0.n, k: 0) : q0
      let ctrl: Float = k.spinT > 0 || k.frozenT > 0 || k.stopT > 0 ? 0 : 1
      if k.rocketT > 0 { k.steer = max(-1, min(1, -k.x * 0.2 + q.k * k.v * k.v * CENT / STEER)); k.drift = 0 }
      let grip = 0.75 + 0.35 * st.grip
      var lat = k.steer * STEER * grip * min(1, k.v / 10) * ctrl
      if k.drift != 0 {
        lat = (k.steer * 0.7 + k.drift * 0.55) * STEER * grip * 1.1
        k.charge += dt * st.drift * (abs(k.steer) > 0.5 ? 1.2 : 0.7)
        let lv = k.charge > 2.4 ? 3 : k.charge > 1.4 ? 2 : k.charge > 0.6 ? 1 : 0
        if lv != k.level { k.level = lv; emit(k, "drift") { $0.level = lv } }
        if abs(k.steer) < 0.25 || k.spinT > 0 || k.v < 8 {
          if k.level > 0 && k.spinT <= 0 { k.boostT = max(k.boostT, [0, 0.6, 1, 1.5][k.level]); let l = k.level; emit(k, "miniturbo") { $0.level = l } }
          k.drift = 0; k.charge = 0; k.level = 0
        }
      } else {
        if abs(k.steer) > 0.75 && k.v > 14 && ctrl > 0 { k.driftT += dt; if k.driftT > 0.22 { k.drift = k.steer > 0 ? 1 : -1; k.charge = 0; emit(k, "driftstart") } }
        else { k.driftT = 0 }
      }
      if k.magT > 0 && k.human, let a = nearestAhead(k) { k.x += max(-6, min(6, (a.x - k.x) * 2)) * dt }
      k.x += (lat - q.k * k.v * k.v * CENT) * dt
      let fence = k.cutU >= 0 ? CUT_W : FENCE
      if k.x > fence { k.x = fence; k.v *= 0.97 }
      if k.x < -fence { k.x = -fence; k.v *= 0.97 }
      k.yaw = (k.drift != 0 ? k.drift * 0.5 : k.steer * 0.18) + (k.spinT > 0 ? (1.3 - k.spinT) * 9 : 0)
      if k.cutU >= 0 {
        k.cutU += k.v * dt / tr.cutLen; k.s = k.cutBase + min(1, k.cutU) * tr.cutArc
        if k.cutU >= 1 { k.cutU = -1; k.s = k.cutBase + tr.cutArc; k.x = tr.cutSide * (ROAD_W - 1.5) }
      } else {
        k.s += k.v * dt
        // rẽ vào đường tắt: bám sát mép đúng phía ở cửa vào
        if tr.hasCut && !k.finished {
          let loc = k.s.truncatingRemainder(dividingBy: tr.L), dd = loc - tr.cutS0
          if dd > -3 && dd < 8 && k.x * tr.cutSide > ROAD_W + 0.4 {
            k.cutU = max(0, dd) / tr.cutLen; k.cutBase = k.s - dd; k.x = 0; k.drift = 0; k.charge = 0; k.level = 0
            emit(k, "shortcut")
          }
        }
      }
      k.boostT = max(0, k.boostT - dt); k.spinT = max(0, k.spinT - dt); k.slowT = max(0, k.slowT - dt); k.rainT = max(0, k.rainT - dt)
      k.jumpT = max(0, k.jumpT - dt); k.magT = max(0, k.magT - dt); k.bigT = max(0, k.bigT - dt); k.snailT = max(0, k.snailT - dt); k.confT = max(0, k.confT - dt)
      k.frozenT = max(0, k.frozenT - dt); k.tinyT = max(0, k.tinyT - dt); k.stopT = max(0, k.stopT - dt); k.rocketT = max(0, k.rocketT - dt); k.invisT = max(0, k.invisT - dt); k.rainbowT = max(0, k.rainbowT - dt)
      if !k.finished && k.s >= Float(laps) * tr.L {
        k.finished = true; k.finishTime = time; finishOrder.append(k.id); let p = finishOrder.count
        emit(k, "finish") { $0.place = p }
      }
      let lap = Int(floor(k.s / tr.L))
      if lap != k.lap { if k.lap != -99 && lap > 0 && lap < laps { emit(k, "lap") { $0.lap = lap + 1 } }; k.lap = lap }
    }
    // va chạm giữa xe
    for i in 0..<karts.count { for j in (i + 1)..<karts.count {
      let a = karts[i], b = karts[j], ds = b.s - a.s, dx = b.x - a.x
      if abs(ds) < 2.6 && abs(dx) < 2.2 && (a.cutU < 0) == (b.cutU < 0) {
        let push = (2.2 - abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1)
        let wa: Float = racerDef(a.racer).heavy ? 0.3 : 0.5, wb: Float = racerDef(b.racer).heavy ? 0.3 : 0.5
        a.x -= push * wa * 2 * (wa / (wa + wb)) * 2; b.x += push * wb * 2 * (wb / (wa + wb)) * 2
        if abs(ds) < 1.6 { if ds > 0 { a.v *= 0.985 } else { b.v *= 0.985 } }
        if a.bigT > 0 && b.bigT <= 0 && b.spinT <= 0 { hit(b, "squash", by: a.id, item: .giant) }
        if b.bigT > 0 && a.bigT <= 0 && a.spinT <= 0 { hit(a, "squash", by: b.id, item: .giant) }
        if a.human || b.human { emit(a.human ? a : b, "bump") }
      }
    } }
    // bong bóng vật phẩm
    for bi in bubbles.indices {
      bubbles[bi].t = max(0, bubbles[bi].t - dt)
      if bubbles[bi].t > 0 { continue }
      for k in karts {
        let ds = ((k.s - bubbles[bi].s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
        if k.cutU < 0 && (ds < 1.8 || ds > tr.L - 1.8) && abs(k.x - bubbles[bi].x) < 2.4 {
          bubbles[bi].t = 3
          emit(k, "pop")
          if k.item == nil && !k.finished { let it = rollItem(k); k.item = it; emit(k, "pickup") { $0.item = it } }
          break
        }
      }
    }
    // bóng nước bay
    for si in shots.indices {
      shots[si].s += shots[si].v * dt; shots[si].life -= dt
      for k in karts {
        if k.id == shots[si].owner && shots[si].life > 2.3 { continue }
        if k.cutU < 0 && abs(k.s - shots[si].s) < 2 && abs(k.x - shots[si].x) < 2.2 && shots[si].life > 0 {
          shots[si].life = 0; if hit(k, shots[si].kind == 1 ? "fire" : "balloon", by: shots[si].owner, item: shots[si].kind == 1 ? .fire : .balloon) { let o = shots[si].owner; emit(k, "ouch") { $0.by = o } }
        }
      }
    }
    shots.removeAll { $0.life <= 0 }
    for hi in hazards.indices {
      hazards[hi].life -= dt
      for k in karts {
        let ds = ((k.s - hazards[hi].s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
        if k.cutU < 0 && (ds < 1.6 || ds > tr.L - 1.6) && abs(k.x - hazards[hi].x) < 2.2 && k.slowT <= 0 && hazards[hi].life > 0 {
          if k.id == hazards[hi].owner && hazards[hi].life > 29 { continue }
          hazards[hi].life = 0; hit(k, "jelly", by: hazards[hi].owner, item: .jelly)
        }
      }
    }
    hazards.removeAll { $0.life <= 0 }
    for i in snails.indices { snails[i].t += dt; if !snails[i].done && snails[i].t > (snails[i].kind == 1 ? 0.7 : 0.9) { snails[i].done = true; hit(karts[snails[i].target], snails[i].kind == 1 ? "bees" : "snail", by: snails[i].owner, item: snails[i].kind == 1 ? .bees : .snail) } }
    snails.removeAll { $0.t >= 4 }
    for i in clouds.indices { clouds[i].t += dt }
    clouds.removeAll { $0.t >= 3 }
    if player.finished && state == .race { state = .done; doneAt = time }
    if state == .done && (finishOrder.count == karts.count || time - doneAt > 8) { state = .over }
    input.item = false
  }

  struct Result { let id: Int; let racer: String; let human: Bool; let place: Int; let time: Float? }
  func results() -> [Result] { rank().enumerated().map { Result(id: $1.id, racer: $1.racer, human: $1.human, place: $0 + 1, time: $1.finished ? $1.finishTime : nil) } }
}

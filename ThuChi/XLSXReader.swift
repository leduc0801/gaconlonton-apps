import Foundation
import Compression

/// Đọc bảng tính .xlsx (zip + XML) và .csv thành các dòng chữ. Không cần thư viện ngoài.
enum SheetReader {
    enum Failure: Error, LocalizedError {
        case notZip, missing(String), inflate, oldXLS, unreadable
        var errorDescription: String? {
            switch self {
            case .notZip: return L("File không phải Excel .xlsx hợp lệ.", "The file is not a valid Excel .xlsx file.")
            case .missing(let s): return L("Thiếu phần \(s) trong file Excel.", "The Excel file is missing part \(s).")
            case .inflate: return L("Không giải nén được file Excel.", "Could not unzip the Excel file.")
            case .oldXLS: return L("File .xls đời cũ chưa đọc được. Hãy mở bằng Excel hoặc Numbers rồi lưu lại thành .xlsx hoặc .csv.", "Old .xls files can't be read yet. Open it in Excel or Numbers and save it as .xlsx or .csv.")
            case .unreadable: return L("Không đọc được nội dung file.", "Could not read the file.")
            }
        }
    }

    /// Trả về danh sách (tên sheet, các dòng).
    static func read(data: Data, fileName: String) throws -> [(String, [[String]])] {
        let b = [UInt8](data)
        if b.count >= 4 && b[0] == 0x50 && b[1] == 0x4B { return try readXLSX(b) }
        if b.count >= 8 && b[0] == 0xD0 && b[1] == 0xCF && b[2] == 0x11 && b[3] == 0xE0 { throw Failure.oldXLS }
        let lower = fileName.lowercased()
        if lower.hasSuffix(".xlsx") { throw Failure.notZip }
        return [("CSV", try readCSV(data))]
    }

    // MARK: zip
    struct Zip {
        let b: [UInt8]
        var entries: [String: (local: Int, method: UInt16, csize: Int, usize: Int)] = [:]
        var order: [String] = []

        static func u16(_ b: [UInt8], _ i: Int) -> Int { Int(b[i]) | Int(b[i + 1]) << 8 }
        static func u32(_ b: [UInt8], _ i: Int) -> Int { Int(b[i]) | Int(b[i + 1]) << 8 | Int(b[i + 2]) << 16 | Int(b[i + 3]) << 24 }

        init(_ b: [UInt8]) throws {
            self.b = b
            guard b.count >= 22 else { throw Failure.notZip }
            var eocd = -1
            var i = b.count - 22
            let lower = max(0, b.count - 22 - 65_535)
            while i >= lower {
                if b[i] == 0x50 && b[i + 1] == 0x4B && b[i + 2] == 0x05 && b[i + 3] == 0x06 { eocd = i; break }
                i -= 1
            }
            guard eocd >= 0 else { throw Failure.notZip }
            let count = Zip.u16(b, eocd + 10)
            var p = Zip.u32(b, eocd + 16)
            for _ in 0..<count {
                guard p + 46 <= b.count, Zip.u32(b, p) == 0x0201_4B50 else { throw Failure.notZip }
                let method = UInt16(Zip.u16(b, p + 10))
                let csize = Zip.u32(b, p + 20), usize = Zip.u32(b, p + 24)
                let nlen = Zip.u16(b, p + 28), elen = Zip.u16(b, p + 30), clen = Zip.u16(b, p + 32)
                let local = Zip.u32(b, p + 42)
                guard p + 46 + nlen <= b.count else { throw Failure.notZip }
                let name = String(decoding: b[(p + 46)..<(p + 46 + nlen)], as: UTF8.self)
                entries[name] = (local, method, csize, usize)
                order.append(name)
                p += 46 + nlen + elen + clen
            }
        }

        func has(_ name: String) -> Bool { entries[name] != nil }

        func file(_ name: String) throws -> Data {
            guard let e = entries[name] else { throw Failure.missing(name) }
            let l = e.local
            guard l + 30 <= b.count, Zip.u32(b, l) == 0x0403_4B50 else { throw Failure.notZip }
            let start = l + 30 + Zip.u16(b, l + 26) + Zip.u16(b, l + 28)
            guard start + e.csize <= b.count else { throw Failure.notZip }
            let src = Array(b[start..<(start + e.csize)])
            if e.method == 0 { return Data(src) }
            guard e.method == 8 else { throw Failure.inflate }
            return try Zip.inflate(src, size: e.usize)
        }

        static func inflate(_ src: [UInt8], size: Int) throws -> Data {
            if src.isEmpty || size == 0 { return Data() }
            let out = UnsafeMutablePointer<UInt8>.allocate(capacity: size)
            defer { out.deallocate() }
            let n = src.withUnsafeBufferPointer { buf -> Int in
                compression_decode_buffer(out, size, buf.baseAddress!, src.count, nil, COMPRESSION_ZLIB)
            }
            guard n > 0 else { throw Failure.inflate }
            return Data(bytes: out, count: n)
        }
    }

    static func readXLSX(_ b: [UInt8]) throws -> [(String, [[String]])] {
        let z = try Zip(b)
        var sst: [String] = []
        if z.has("xl/sharedStrings.xml") {
            let p = SSTParser()
            let x = XMLParser(data: try z.file("xl/sharedStrings.xml"))
            x.delegate = p
            x.parse()
            sst = p.strings
        }
        // thứ tự sheet theo workbook.xml
        var sheets: [(String, String)] = []
        if z.has("xl/workbook.xml"), z.has("xl/_rels/workbook.xml.rels") {
            let wb = WorkbookParser()
            let x1 = XMLParser(data: try z.file("xl/workbook.xml")); x1.delegate = wb; x1.parse()
            let rel = RelsParser()
            let x2 = XMLParser(data: try z.file("xl/_rels/workbook.xml.rels")); x2.delegate = rel; x2.parse()
            for (name, rid) in wb.sheets {
                guard var t = rel.targets[rid] else { continue }
                if t.hasPrefix("/") { t.removeFirst() } else { t = "xl/" + t }
                if z.has(t) { sheets.append((name, t)) }
            }
        }
        if sheets.isEmpty {
            sheets = z.order.filter { $0.hasPrefix("xl/worksheets/sheet") && $0.hasSuffix(".xml") }.sorted().map { ($0, $0) }
        }
        guard !sheets.isEmpty else { throw Failure.missing("worksheet") }
        return try sheets.map { (name, path) in
            let p = SheetParser(sst: sst)
            let x = XMLParser(data: try z.file(path))
            x.delegate = p
            x.parse()
            return (name, p.rows)
        }
    }

    static func local(_ e: String) -> String {
        if let i = e.lastIndex(of: ":") { return String(e[e.index(after: i)...]) }
        return e
    }

    final class SSTParser: NSObject, XMLParserDelegate {
        var strings: [String] = []
        private var cur = "", inSI = false, inT = false, inPh = false
        func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String: String] = [:]) {
            switch SheetReader.local(elementName) {
            case "si": inSI = true; cur = ""
            case "rPh": inPh = true
            case "t": if inSI && !inPh { inT = true }
            default: break
            }
        }
        func parser(_ parser: XMLParser, foundCharacters string: String) { if inT { cur += string } }
        func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName qName: String?) {
            switch SheetReader.local(elementName) {
            case "t": inT = false
            case "rPh": inPh = false
            case "si": strings.append(cur); inSI = false
            default: break
            }
        }
    }

    final class WorkbookParser: NSObject, XMLParserDelegate {
        var sheets: [(String, String)] = []
        func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String: String] = [:]) {
            guard SheetReader.local(elementName) == "sheet" else { return }
            let rid = attributeDict.first { SheetReader.local($0.key) == "id" && $0.key != "sheetId" }?.value ?? ""
            sheets.append((attributeDict["name"] ?? "Sheet", rid))
        }
    }

    final class RelsParser: NSObject, XMLParserDelegate {
        var targets: [String: String] = [:]
        func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String: String] = [:]) {
            guard SheetReader.local(elementName) == "Relationship", let id = attributeDict["Id"], let t = attributeDict["Target"] else { return }
            targets[id] = t
        }
    }

    final class SheetParser: NSObject, XMLParserDelegate {
        let sst: [String]
        var rows: [[String]] = []
        private var row: [Int: String] = [:]
        private var col = 0, nextCol = 0
        private var type = "n", buf = ""
        private var inV = false, inT = false, inCell = false
        init(sst: [String]) { self.sst = sst }

        static func colIndex(_ ref: String) -> Int? {
            var n = 0, any = false
            for ch in ref.uppercased().unicodeScalars {
                guard ch.value >= 65 && ch.value <= 90 else { break }
                n = n * 26 + Int(ch.value - 64); any = true
            }
            return any ? n - 1 : nil
        }

        func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName qName: String?, attributes attributeDict: [String: String] = [:]) {
            switch SheetReader.local(elementName) {
            case "row": row = [:]; nextCol = 0
            case "c":
                inCell = true
                col = attributeDict["r"].flatMap(SheetParser.colIndex) ?? nextCol
                type = attributeDict["t"] ?? "n"
                buf = ""
            case "v": if inCell { inV = true }
            case "t": if inCell { inT = true }
            default: break
            }
        }
        func parser(_ parser: XMLParser, foundCharacters string: String) { if inV || inT { buf += string } }
        func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName qName: String?) {
            switch SheetReader.local(elementName) {
            case "v": inV = false
            case "t": inT = false
            case "c":
                var v = buf
                if type == "s", let i = Int(buf.trimmingCharacters(in: .whitespaces)), i >= 0, i < sst.count { v = sst[i] }
                if type == "b" { v = buf == "1" ? "TRUE" : "FALSE" }
                row[col] = v
                nextCol = col + 1
                inCell = false
            case "row":
                let maxc = row.keys.max() ?? -1
                rows.append(maxc < 0 ? [] : (0...maxc).map { row[$0] ?? "" })
            default: break
            }
        }
    }

    // MARK: csv
    static func readCSV(_ data: Data) throws -> [[String]] {
        var text: String
        if data.count >= 2 && ((data[data.startIndex] == 0xFF && data[data.startIndex + 1] == 0xFE) || (data[data.startIndex] == 0xFE && data[data.startIndex + 1] == 0xFF)) {
            guard let t = String(data: data, encoding: .utf16) else { throw Failure.unreadable }
            text = t
        } else if let t = String(data: data, encoding: .utf8) {
            text = t
        } else if let t = String(data: data, encoding: .windowsCP1252) {
            text = t
        } else { throw Failure.unreadable }
        if text.hasPrefix("\u{FEFF}") { text.removeFirst() }
        let firstLine = text.split(whereSeparator: { $0 == "\n" || $0 == "\r" }).first.map(String.init) ?? ""
        let delims: [Character] = [",", ";", "\t"]
        let delim = delims.max { a, b in firstLine.filter { $0 == a }.count < firstLine.filter { $0 == b }.count } ?? ","
        var rows: [[String]] = []
        var row: [String] = [], field = "", inQ = false
        var it = Array(text)
        it.append("\n")
        var i = 0
        while i < it.count {
            let ch = it[i]
            if inQ {
                if ch == "\"" {
                    if i + 1 < it.count && it[i + 1] == "\"" { field.append("\""); i += 1 } else { inQ = false }
                } else { field.append(ch) }
            } else if ch == "\"" {
                inQ = true
            } else if ch == delim {
                row.append(field); field = ""
            } else if ch == "\n" || ch == "\r" || ch == "\r\n" {
                if ch == "\r" && i + 1 < it.count && it[i + 1] == "\n" { i += 1 }
                row.append(field); field = ""
                if !(row.count == 1 && row[0].isEmpty) { rows.append(row) }
                row = []
            } else { field.append(ch) }
            i += 1
        }
        return rows
    }
}

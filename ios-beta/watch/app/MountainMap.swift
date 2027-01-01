// The mountain's small map on the watch: the file the phone sends once (src/watchmap.js), and the arithmetic of looking
// at it. Map metres: x east, y north.
import SwiftUI

/// The file as sent.
struct MapFile: Codable {
    struct Line: Codable {
        var i: Int
        var c: String?
        var p: [Int]
    }
    struct Shade: Codable {
        var w: Int
        var h: Int
        var cell: Double
        var d: String
    }
    var v: Int
    var id: String
    var name: String
    var hull: [Double]
    var lift: String
    var runs: [Line]
    var lifts: [Line]
    var shade: Shade
}

/// The map ready to draw.
final class MountainMap {
    static let version = 1
    let id: String
    let name: String
    /// Corner points of everything drawn: the view never leaves them.
    let hull: [CGPoint]
    let allRuns: Path
    let runsByColor: [(color: Color, path: Path)]
    let allLifts: Path
    let liftColor: Color
    private let runs: [Int: (path: Path, color: Color)]
    private let lifts: [Int: Path]
    private let shade: MapFile.Shade
    private let slopes: [Int8]
    private var picture: (turned: Int, image: CGImage)?

    init?(_ data: Data) {
        guard let f = try? JSONDecoder().decode(MapFile.self, from: data), f.v <= MountainMap.version,
              let raw = Data(base64Encoded: f.shade.d), f.shade.w > 1, f.shade.h > 1, f.shade.cell > 0,
              raw.count == f.shade.w * f.shade.h * 2 else { return nil }
        id = f.id
        name = f.name
        hull = stride(from: 0, to: f.hull.count - 1, by: 2).map { CGPoint(x: f.hull[$0], y: f.hull[$0 + 1]) }
        guard !hull.isEmpty else { return nil }
        var all = Path(), byColor: [String: Path] = [:], single: [Int: (path: Path, color: Color)] = [:]
        for run in f.runs {
            let line = MountainMap.line(run.p), c = run.c ?? "#59636e"
            all.addPath(line)
            byColor[c, default: Path()].addPath(line)
            single[run.i] = (line, Color(hex: c) ?? .gray)
        }
        allRuns = all
        runsByColor = byColor.sorted { $0.key < $1.key }.map { (Color(hex: $0.key) ?? .gray, $0.value) }
        runs = single
        var up = Path(), ropes: [Int: Path] = [:]
        for lift in f.lifts {
            let line = MountainMap.line(lift.p)
            up.addPath(line)
            ropes[lift.i] = line
        }
        allLifts = up
        lifts = ropes
        liftColor = Color(hex: f.lift) ?? .red
        shade = f.shade
        slopes = raw.map { Int8(bitPattern: $0) }
    }

    /// Each point is the step from the one before it.
    private static func line(_ p: [Int]) -> Path {
        var path = Path(), x = 0, y = 0
        for k in stride(from: 0, to: p.count - 1, by: 2) {
            x += p[k]
            y += p[k + 1]
            let point = CGPoint(x: x, y: y)
            if k == 0 { path.move(to: point) } else { path.addLine(to: point) }
        }
        return path
    }

    func run(_ id: Int?) -> (path: Path, color: Color)? { id.flatMap { runs[$0] } }
    func lift(_ id: Int?) -> Path? { id.flatMap { lifts[$0] } }

    /// Where the hill picture lies on the map. Its first row is the south edge.
    var ground: CGRect {
        CGRect(x: -shade.cell / 2, y: -shade.cell / 2, width: Double(shade.w) * shade.cell, height: Double(shade.h) * shade.cell)
    }

    /// The hills, lit from the same side of the screen however the map is turned. Made again only after 12 degrees.
    func hills(heading: Double) -> CGImage? {
        let turned = Int((heading / 12).rounded())
        if let picture, picture.turned == turned { return picture.image }
        let a = Double(turned) * 12 * .pi / 180, s = sin(a), c = cos(a)
        var pixels = [UInt8](repeating: 255, count: shade.w * shade.h * 4)
        for k in 0..<(shade.w * shade.h) {
            let gx = Double(slopes[2 * k]) / 100, gy = Double(slopes[2 * k + 1]) / 100
            let right = (gx * c - gy * s) * 1.8, up = (gx * s + gy * c) * 1.8
            let q = min(1.4, max(0, (0.5 * right - 0.5 * up + 0.72) / (right * right + up * up + 1).squareRoot()))
            pixels[4 * k] = UInt8(14 + 34 * q)
            pixels[4 * k + 1] = UInt8(38 + 62 * q)
            pixels[4 * k + 2] = UInt8(36 + 48 * q)
        }
        guard let provider = CGDataProvider(data: Data(pixels) as CFData),
              let image = CGImage(width: shade.w, height: shade.h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: shade.w * 4,
                                  space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue),
                                  provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent) else { return nil }
        picture = (turned, image)
        return image
    }
    static let flatGround = Color(red: 38 / 255, green: 83 / 255, blue: 71 / 255)
}

/// How the map lies on the screen: the map point in the middle of the free part of the screen, the direction at the top
/// and the metres in one point.
struct MapCamera: Equatable {
    static let close = 4.6        // metres in a point where the zoom starts
    static let margin = 70.0      // metres kept free around the outermost runs

    var x: Double
    var y: Double
    var heading: Double
    var scale: Double

    private var s: Double { sin(heading * .pi / 180) }
    private var c: Double { cos(heading * .pi / 180) }

    /// Map metres to screen points, with the camera's point at `middle`.
    func transform(_ middle: CGPoint) -> CGAffineTransform {
        let k = 1 / scale
        return CGAffineTransform(a: c * k, b: -s * k, c: -s * k, d: -c * k,
                                 tx: middle.x - (c * x - s * y) * k, ty: middle.y + (s * x + c * y) * k)
    }

    /// The view of `look` at this zoom (0 = close, 1 = the whole mountain). `look` stays in the middle until an edge of the
    /// map reaches the edge of the free screen; that edge then stays there while the rest opens up.
    static func looking(at look: CGPoint, heading: Double, zoom: Double, map: MountainMap, keep: CGPoint?, free: CGSize) -> MapCamera {
        let s = sin(heading * .pi / 180), c = cos(heading * .pi / 180)
        let points = map.hull + (keep.map { [$0] } ?? [])
        let across = points.map { Double($0.x) * c - Double($0.y) * s }, along = points.map { Double($0.x) * s + Double($0.y) * c }
        let left = across.min()! - margin, right = across.max()! + margin, low = along.min()! - margin, high = along.max()! + margin
        let fit = max((right - left) / Double(max(free.width, 1)), (high - low) / Double(max(free.height, 1)))
        let near = min(close, fit), scale = near * pow(fit / near, min(1, max(0, zoom)))
        func hold(_ v: Double, _ a: Double, _ b: Double, _ half: Double) -> Double {
            b - a <= 2 * half ? (a + b) / 2 : min(max(v, a + half), b - half)
        }
        let u = hold(Double(look.x) * c - Double(look.y) * s, left, right, Double(free.width) / 2 * scale)
        let v = hold(Double(look.x) * s + Double(look.y) * c, low, high, Double(free.height) / 2 * scale)
        return MapCamera(x: u * c + v * s, y: -u * s + v * c, heading: heading, scale: scale)
    }

    /// The map point the camera looks at after the finger has moved the map by this much.
    func slid(by d: CGSize) -> CGPoint {
        let u = -Double(d.width) * scale, v = Double(d.height) * scale
        return CGPoint(x: x + u * c + v * s, y: y - u * s + v * c)
    }
}

/// The same direction counted on from `old`, so a turn goes the short way round (350 to 370, not back to 10).
func unwound(_ new: Double, from old: Double) -> Double {
    old + (((new - old).truncatingRemainder(dividingBy: 360) + 540).truncatingRemainder(dividingBy: 360) - 180)
}

/// "0.1 mi ahead, right": where something is, seen with the top of the map as straight ahead.
func whereabouts(_ dist: String, from me: Position, x: Double, y: Double) -> String {
    let a = me.up * .pi / 180, dx = x - me.x, dy = y - me.y
    let right = dx * cos(a) - dy * sin(a), ahead = dx * sin(a) + dy * cos(a)
    if abs(right) < abs(ahead) * 0.4 { return ahead >= 0 ? tr("{0} ahead", dist) : tr("{0} behind you", dist) }
    if abs(ahead) < abs(right) * 0.4 { return right >= 0 ? tr("{0} to your right", dist) : tr("{0} to your left", dist) }
    if ahead >= 0 { return right >= 0 ? tr("{0} ahead, right", dist) : tr("{0} ahead, left", dist) }
    return right >= 0 ? tr("{0} behind, right", dist) : tr("{0} behind, left", dist)
}

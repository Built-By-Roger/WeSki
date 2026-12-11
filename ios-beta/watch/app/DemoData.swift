// A made-up snapshot (an invented mountain and a 555 number, never real ones) for the simulator screenshots in CI (launched with `-demo 1`, and `-page N` for a screen).
// WatchConnectivity does not work in the simulator, so this is the only way to see filled-in screens there.
import Foundation

enum DemoData {
    static func fromLaunchArguments(_ args: [String] = ProcessInfo.processInfo.arguments) -> Snapshot? {
        guard args.contains("-demo") else { return nil }
        var s = snapshot
        // -lang de: the screens in another language (the phone normally sends its own)
        if let i = args.firstIndex(of: "-lang"), i + 1 < args.count { s.lang = args[i + 1] }
        // -nav 1: following directions to a friend
        if args.contains("-nav") { s.nav = directions }
        return s
    }

    static let directions = Directions(
        to: "Anna", next: "Turn left onto Lower Ridge", meta: "Blue · 0.4 mi", arrived: false, problem: nil,
        step: "ski:Lower Ridge", left: "300 ft", cue: nil, lift: LiftWait(name: "Summit Quad", wait: "6 min wait now"))

    static func startPage(_ args: [String] = ProcessInfo.processInfo.arguments) -> Int {
        guard let i = args.firstIndex(of: "-page"), i + 1 < args.count, let n = Int(args[i + 1]) else { return 0 }
        return min(max(n, 0), 3)
    }

    static let snapshot = Snapshot(
        v: watchSnapshotVersion, at: Date().timeIntervalSince1970 * 1000, units: "imperial", resort: "Demo Mountain",
        track: Track(on: true, kind: "solo", state: "ski", gps: true),
        here: Here(kind: "run", name: "Summit Run", color: "#16181d", sym: "◆"),
        speed: "23.4", speedUnit: "mph", moving: false,
        stats: DayStats(runs: 7, vert: "8,420 ft", dist: "9.8 mi", top: "41.2 mph", lifts: 8, time: "1h 52m"),
        group: SkiGroup(code: "K7QX", online: true, sharing: true, friends: [
            Friend(id: "a", name: "Anna", color: "#e8590c", m: 320, dist: "0.2 mi", deg: 40, dir: "NE", stale: false, age: "just now", what: "On Summit Quad"),
            Friend(id: "b", name: "Ben", color: "#1c7ed6", m: 1450, dist: "0.9 mi", deg: 210, dir: "SW", stale: false, age: "12s ago", what: "Skiing"),
            Friend(id: "c", name: "Cleo", color: "#2fb6a6", m: 2200, dist: "1.4 mi", deg: 300, dir: "NW", stale: true, age: "6 min ago", what: ""),
        ], meet: MeetingPoint(name: "Summit lodge", m: 900, dist: "0.6 mi", deg: 15, dir: "N")),
        nav: nil,
        sos: Emergency(
            patrol: PhoneNumber(label: "Ski patrol (demo number)", phone: "(555) 010-0100", tel: "5550100100", hours: nil),
            general: [PhoneNumber(label: "Emergency (police, fire, ambulance)", phone: "911", tel: "911")],
            main: "911", coords: "44.00000° N, 72.00000° W", near: "On Summit Run · Near lift Summit Quad", old: nil)
    )
}

// The snapshot the iPhone app sends (src/watchlink.js, watchSnapshot). Shared by the watch app and its widget.
// Every field the phone may leave out is optional, so an older or newer phone never stops the watch from decoding.
import Foundation

/// The snapshot shape this watch understands (src/watchlink.js WATCH_V).
let watchSnapshotVersion = 1

struct Snapshot: Codable, Equatable {
    var v: Int
    var at: Double
    var units: String?
    /// The phone app's language (en, es, fr, de, it, pt, nl, ja, ko, zh).
    var lang: String?
    var resort: String?
    var track: Track?
    var here: Here?
    /// The small map that belongs to this mountain (MountainMap.id); sent once, as a file.
    var map: String?
    /// Where the skier is on that map, and which way is up on the watch.
    var pos: Position?
    var speed: String?
    var speedUnit: String?
    var moving: Bool?
    var stats: DayStats?
    var group: SkiGroup?
    var nav: Directions?
    var lift: LiftWait?
    var sos: Emergency?

    /// When the phone made it.
    var date: Date { Date(timeIntervalSince1970: at / 1000) }
    /// Seconds since the phone made it.
    func age(_ now: Date = Date()) -> TimeInterval { max(0, now.timeIntervalSince(date)) }
    var tracking: Bool { track?.on == true }
    var groupDay: Bool { track?.kind == "group" }
}

struct Track: Codable, Equatable {
    var on: Bool
    var kind: String?
    var state: String?
    var gps: Bool?
    /// The phone is asking about location for the first time, and nobody has answered yet.
    var ask: Bool?
}

/// The run or lift the skier is on.
struct Here: Codable, Equatable {
    var kind: String
    var name: String
    var color: String?
    var sym: String?
    /// The run's or lift's number on the map.
    var id: Int?
    /// Riding the lift down.
    var down: Bool?
    /// Minutes left on the lift.
    var mins: Int?
}

/// Map metres (x east, y north) and the compass direction at the top of the watch's map.
struct Position: Codable, Equatable {
    var x: Double
    var y: Double
    var up: Double
}

struct DayStats: Codable, Equatable {
    var runs: Int
    var vert: String
    var dist: String
    var top: String
    var lifts: Int
    var time: String
    /// The day's ups and downs, 0 to 99.
    var profile: [Int]?
}

struct Friend: Codable, Equatable, Identifiable {
    var id: String
    var name: String
    var color: String?
    var m: Int?
    var dist: String?
    var deg: Int?
    var dir: String?
    var stale: Bool?
    var age: String?
    var what: String?
    /// Place on the map, only while on the mountain.
    var x: Double?
    var y: Double?
    /// The picture of their own rider, and the plain drawing shown until it has arrived.
    var pic: String?
    var who: String?
}

struct MeetingPoint: Codable, Equatable {
    var name: String
    var x: Double?
    var y: Double?
    var m: Int?
    var dist: String?
    var deg: Int?
    var dir: String?
}

struct SkiGroup: Codable, Equatable {
    var code: String
    var online: Bool?
    var sharing: Bool?
    var friends: [Friend]
    var meet: MeetingPoint?
}

struct Directions: Codable, Equatable {
    var to: String
    var next: String
    var meta: String
    var arrived: Bool
    var problem: String?
    var step: String
    /// The big arrow: turn (by `turn` degrees, right is positive), on (straight on), lift, walk or end.
    var icon: String?
    var turn: Double?
    /// The run to turn onto.
    var onto: Here?
    /// Where that turn is, in map metres.
    var at: MapSpot?
    /// The way there, packed like the map's lines: each point as the step from the one before.
    var line: [Int]?
    /// Distance to the next turn ("300 ft").
    var left: String?
    /// The wrist tap due now; a new id means tap once.
    var cue: TurnCue?
    /// The next lift on the route and its wait.
    var lift: LiftWait?
}

struct MapSpot: Codable, Equatable {
    var x: Double
    var y: Double
}

struct TurnCue: Codable, Equatable {
    var id: String
    /// start, prep (a turn is coming), turn (turn now), arrive
    var kind: String
    /// The phone asks for each tap in a message of its own (WatchModel.tap). Missing from an older phone app.
    var asked: Bool?
}

struct LiftWait: Codable, Equatable {
    var name: String
    var wait: String
}

struct PhoneNumber: Codable, Equatable, Hashable {
    var label: String
    var phone: String
    var tel: String
    var hours: String?
}

struct Emergency: Codable, Equatable {
    var patrol: PhoneNumber?
    var general: [PhoneNumber]
    var main: String
    var coords: String?
    var near: String?
    var old: String?
}

/// The newest snapshot, kept where the widget can read it too (the app group both are signed with).
enum SnapshotStore {
    static let appGroup = "group.app.builtbyroger.skiwithme"
    private static let key = "snapshot"
    private static var defaults: UserDefaults { UserDefaults(suiteName: appGroup) ?? .standard }

    static func decode(_ json: String?) -> Snapshot? {
        guard let data = json?.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(Snapshot.self, from: data)
    }

    static func save(_ json: String) { defaults.set(json, forKey: key) }

    static func load() -> Snapshot? { decode(defaults.string(forKey: key)) }
}

// The watch's link to the iPhone app (WatchConnectivity). It keeps the newest snapshot, sends button presses, and
// taps the wrist ahead of each turn during directions.
import Foundation
import SwiftUI
import UIKit
import WatchConnectivity
import WatchKit
import WidgetKit

@MainActor
final class WatchModel: NSObject, ObservableObject {
    @Published private(set) var snap: Snapshot?
    @Published private(set) var reachable = false
    /// A short line after a button press: sent, or why it could not be.
    @Published private(set) var notice: String?
    /// The phone sent a snapshot shape this watch does not know.
    @Published private(set) var phoneIsNewer = false

    /// The mountain's map, once its file is here.
    @Published private(set) var map: MountainMap?
    /// Friends' own riders, by Friend.pic.
    @Published private var faces: [String: UIImage] = [:]
    private var missingSince: Date?
    private var lastAsked = Date.distantPast
    private var noticeCount = 0

    /// Presses made before the link was ready, sent once it is (never dropped).
    private var queued: [[String: Any]] = []
    private var activated = false
    private var lastCue = ""
    private var lastWidgetKey = ""
    private var lastWidgetReload = Date.distantPast

    init(demo: Snapshot? = nil) {
        super.init()
        if let demo {
            L10n.use(demo.lang)
            snap = demo
            reachable = true
            map = DemoData.file("map.json").flatMap(MountainMap.init)
            for f in demo.group?.friends ?? [] { if let pic = f.pic, let d = DemoData.file("face-\(pic).png") { faces[pic] = UIImage(data: d) } }
            return
        }
        snap = SnapshotStore.load()
        L10n.use(snap?.lang)
        if let data = WatchFiles.read(WatchFiles.map) { map = MountainMap(data) }
        checkMap()
        loadFaces()
        lastCue = snap?.nav?.cue?.id ?? ""   // never tap again for a cue already felt before the app restarted
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
        #if targetEnvironment(simulator)
        watchSimulatorFolder()
        #endif
    }

    // MARK: buttons

    func start() { send(["cmd": "start"], done: tr("Starting on your iPhone…")) }
    func stop() { send(["cmd": "stop"], done: tr("Saving your ski day on your iPhone…")) }
    func goTo(_ friend: Friend) { send(["cmd": "friend", "id": friend.id], done: tr("Directions to {0} on your iPhone", friend.name)) }
    func goToMeetingPoint() { send(["cmd": "meet"], done: tr("Directions to the meeting point on your iPhone")) }
    func endDirections() { send(["cmd": "endnav"], done: tr("Directions ended")) }
    func refresh() { if activated && reachable { send(["cmd": "refresh"], done: nil) } }

    private func send(_ message: [String: Any], done: String?) {
        guard activated else {
            queued.append(message)
            say(tr("Connecting to your iPhone…"))
            return
        }
        guard WCSession.default.isReachable else {
            say(tr("Open SkiWithMe on your iPhone, then try again."))
            WKInterfaceDevice.current().play(.failure)
            return
        }
        say(done)
        WCSession.default.sendMessage(message, replyHandler: { _ in }, errorHandler: { error in
            let text = error.localizedDescription
            Task { @MainActor in
                self.say(tr("Your iPhone did not answer. {0}", text))
                WKInterfaceDevice.current().play(.failure)
            }
        })
        if done != nil { WKInterfaceDevice.current().play(.click) }
    }

    // MARK: snapshots from the phone

    func apply(json: String) {
        guard let new = SnapshotStore.decode(json) else { return }
        phoneIsNewer = new.v > watchSnapshotVersion
        if let old = snap, old.at > new.at { return } // an older one arriving late
        SnapshotStore.save(json)
        L10n.use(new.lang)
        snap = new
        checkMap()
        loadFaces()
        tapForDirections(new.nav?.cue)
        reloadWidgetIfNeeded(new)
    }

    /// Shows the map only when it is this mountain's. When its file has not come after a while (a new watch, its storage
    /// cleared), asks the phone to send its files again.
    private func checkMap() {
        guard let want = snap?.map else { map = nil; return }
        if map?.id == want { missingSince = nil; return }
        map = nil
        if let data = WatchFiles.read(WatchFiles.map), let kept = MountainMap(data), kept.id == want { map = kept; missingSince = nil; return }
        let now = Date()
        if missingSince == nil { missingSince = now }
        guard let since = missingSince, now.timeIntervalSince(since) > 10, now.timeIntervalSince(lastAsked) > 60, activated, reachable else { return }
        lastAsked = now
        WCSession.default.sendMessage(["cmd": "map"], replyHandler: { _ in }, errorHandler: { _ in })
    }

    func face(_ key: String?) -> UIImage? { key.flatMap { faces[$0] } }

    /// Pictures already on the watch, read once each.
    private func loadFaces() {
        for f in snap?.group?.friends ?? [] {
            guard let pic = f.pic, faces[pic] == nil, let data = WatchFiles.read(WatchFiles.face(pic)) else { continue }
            faces[pic] = UIImage(data: data)
        }
    }

    private func arrived(kind: String, key: String) {
        if kind == "map" { checkMap() } else { loadFaces() }
    }

    /// Shown for a few seconds, then gone.
    private func say(_ text: String?) {
        notice = text
        noticeCount += 1
        let mine = noticeCount
        guard text != nil else { return }
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: 5_000_000_000)
            if self.noticeCount == mine { self.notice = nil }
        }
    }

    /// One tap per cue from the phone (src/watchlink.js TurnCues, the spoken directions' timing): a light one when a turn
    /// is coming, a strong one at the turn, and distinct ones for a new route and for arriving.
    private func tapForDirections(_ cue: TurnCue?) {
        guard let cue, cue.id != lastCue else { return }
        lastCue = cue.id
        let device = WKInterfaceDevice.current()
        switch cue.kind {
        case "prep": device.play(.click)
        case "turn": device.play(.directionUp)
        case "arrive": device.play(.success)
        default: device.play(.start)
        }
    }

    /// The watch face only needs a fresh picture when what it shows changes, and the system limits reloads.
    private func reloadWidgetIfNeeded(_ s: Snapshot) {
        let key = WidgetText.make(s).joined(separator: "|")
        let now = Date()
        guard key != lastWidgetKey, now.timeIntervalSince(lastWidgetReload) > 300 || lastWidgetKey.isEmpty else { return }
        lastWidgetKey = key
        lastWidgetReload = now
        WidgetCenter.shared.reloadAllTimelines()
    }

    private func linkReady(reachable: Bool) {
        activated = true
        self.reachable = reachable
        let waiting = queued
        queued = []
        for message in waiting { send(message, done: nil) }
        if reachable { refresh() }
    }
}

extension WatchModel: WCSessionDelegate {
    nonisolated func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        let json = session.receivedApplicationContext["s"] as? String
        let reachable = session.isReachable
        Task { @MainActor in
            if let json { self.apply(json: json) }
            self.linkReady(reachable: reachable)
        }
    }

    nonisolated func sessionReachabilityDidChange(_ session: WCSession) {
        let reachable = session.isReachable
        Task { @MainActor in
            self.reachable = reachable
            if reachable { self.refresh() }
        }
    }

    nonisolated func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        guard let json = applicationContext["s"] as? String else { return }
        #if targetEnvironment(simulator)
        NSLog("SWMLINK watch got context \(json.count)")
        #endif
        Task { @MainActor in self.apply(json: json) }
    }

    /// The mountain's map or a friend's picture. The file is gone when this returns, so it is kept first.
    nonisolated func session(_ session: WCSession, didReceive file: WCSessionFile) {
        guard let kind = file.metadata?["kind"] as? String, let key = file.metadata?["key"] as? String,
              let data = try? Data(contentsOf: file.fileURL) else { return }
        #if targetEnvironment(simulator)
        NSLog("SWMLINK watch got a real file \(kind)")
        #endif
        keep(data, kind: kind, key: key)
    }

    nonisolated private func keep(_ data: Data, kind: String, key: String) {
        switch kind {
        case "map": WatchFiles.write(data, WatchFiles.map)
        case "face": if let png = Data(base64Encoded: data) { WatchFiles.write(png, WatchFiles.face(key)) }
        default: return
        }
        Task { @MainActor in self.arrived(kind: kind, key: key) }
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        guard let json = message["s"] as? String else { return }
        #if targetEnvironment(simulator)
        NSLog("SWMLINK watch got message \(json.count)")
        #endif
        Task { @MainActor in self.apply(json: json) }
    }
}

#if targetEnvironment(simulator)
/// Files do not travel between two simulators, so there the phone also leaves them in a folder on the Mac
/// (SimulatorFiles in SkiWithMeWatchPlugin.swift). From here on they take the same way as a file from a real phone.
extension WatchModel {
    private func watchSimulatorFolder() {
        Task { @MainActor in
            let folder = URL(fileURLWithPath: "/tmp/skiwithme-simulator-files")
            var seen: [String: Date] = [:]
            while true {
                for url in (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? [] {
                    let name = url.lastPathComponent
                    let date = (try? FileManager.default.attributesOfItem(atPath: url.path))?[.modificationDate] as? Date ?? .distantPast
                    guard seen[name] != date, let cut = name.firstIndex(of: "_"), let data = try? Data(contentsOf: url) else { continue }
                    seen[name] = date
                    keep(data, kind: String(name[..<cut]), key: String(name[name.index(after: cut)...]))
                }
                try? await Task.sleep(nanoseconds: 500_000_000)
            }
        }
    }
}
#endif

/// The phone's files on the watch. The system may clear them; the phone then sends them again.
enum WatchFiles {
    static let map = "map.json"
    static func face(_ key: String) -> String { "face-" + key.filter { $0.isLetter || $0.isNumber } + ".png" }
    private static var folder: URL? { FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first }

    static func read(_ name: String) -> Data? { folder.flatMap { try? Data(contentsOf: $0.appendingPathComponent(name)) } }

    static func write(_ data: Data, _ name: String) {
        guard let folder else { return }
        try? data.write(to: folder.appendingPathComponent(name), options: .atomic)
        // pictures of riders met long ago do not pile up
        let keys: [URLResourceKey] = [.contentModificationDateKey]
        let faces = ((try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: keys)) ?? [])
            .filter { $0.lastPathComponent.hasPrefix("face-") }
        guard faces.count > 80 else { return }
        func date(_ u: URL) -> Date { (try? u.resourceValues(forKeys: Set(keys)))?.contentModificationDate ?? .distantPast }
        for old in faces.sorted(by: { date($0) < date($1) }).prefix(faces.count - 60) { try? FileManager.default.removeItem(at: old) }
    }
}

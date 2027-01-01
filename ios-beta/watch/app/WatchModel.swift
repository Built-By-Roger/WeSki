// The watch's link to the iPhone app (WatchConnectivity). It keeps the newest snapshot, sends button presses, and
// taps the wrist ahead of each turn during directions.
import Foundation
import SwiftUI
import UIKit
import UserNotifications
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
    private var lastCuePlayed = false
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
        UNUserNotificationCenter.current().delegate = self
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
        #if targetEnvironment(simulator)
        startSimulatorLink()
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
        #if targetEnvironment(simulator)
        if SimulatorLink.on || SimulatorLink.presses {
            say(done)
            SimulatorLink.press(message)
            if done != nil { WKInterfaceDevice.current().play(.click) }
            return
        }
        #endif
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
        if let cue = new.nav?.cue, cue.asked != true { play(cue.id, cue.kind) }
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
    /// is coming, a strong one at the turn, and distinct ones for a new route and for arriving. False when it could not be
    /// felt: the system plays nothing for an app that is not active (wrist down).
    @discardableResult
    private func play(_ id: String, _ kind: String) -> Bool {
        guard id != lastCue else { return lastCuePlayed }
        lastCue = id
        lastCuePlayed = WKApplication.shared().applicationState == .active
        guard lastCuePlayed else { return false }
        let device = WKInterfaceDevice.current()
        switch kind {
        case "prep": device.play(.click)
        case "turn": device.play(.directionUp)
        case "arrive": device.play(.success)
        default: device.play(.start)
        }
        return true
    }

    /// The phone asks for a tap and waits 1.5 s for the answer before it shows a notification instead, so one that took
    /// more than a second to get here is not played.
    private func tap(_ id: String, _ kind: String, sent: Double) -> Bool {
        Date().timeIntervalSince1970 - sent < 1 && play(id, kind)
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
        SimulatorLink.note("watch got a real context, \(json.count) letters")
        #endif
        Task { @MainActor in self.apply(json: json) }
    }

    /// The mountain's map or a friend's picture. The file is gone when this returns, so it is kept first.
    nonisolated func session(_ session: WCSession, didReceive file: WCSessionFile) {
        guard let kind = file.metadata?["kind"] as? String, let key = file.metadata?["key"] as? String,
              let data = try? Data(contentsOf: file.fileURL) else { return }
        #if targetEnvironment(simulator)
        SimulatorLink.note("watch got a real file \(kind)")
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
        SimulatorLink.note("watch got a real message, \(json.count) letters")
        #endif
        Task { @MainActor in self.apply(json: json) }
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        guard let id = message["tap"] as? String, let kind = message["kind"] as? String, let sent = message["at"] as? Double else {
            replyHandler([:])
            return
        }
        Task { @MainActor in replyHandler(["played": self.tap(id, kind, sent: sent)]) }
    }
}

extension WatchModel: UNUserNotificationCenterDelegate {
    /// With this app in front, also with the wrist down, the system silences the phone's notifications unless told
    /// otherwise here. A turn already played by `play` stays silent.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                            withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        let cue = notification.request.content.userInfo["cue"] as? String
        Task { @MainActor in completionHandler(cue != nil && cue == self.lastCue && self.lastCuePlayed ? [] : [.banner, .list, .sound]) }
    }
}

#if targetEnvironment(simulator)
/// Only in the simulator: the other end of the folder described in SkiWithMeWatchPlugin.swift.
enum SimulatorLink {
    static let folder = URL(fileURLWithPath: "/tmp/skiwithme-link")
    static var on: Bool { FileManager.default.fileExists(atPath: folder.appendingPathComponent("on").path) }
    static var presses: Bool { FileManager.default.fileExists(atPath: folder.appendingPathComponent("presses").path) }
    static func press(_ message: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: message) else { return }
        try? data.write(to: folder.appendingPathComponent("press_\(Int(Date().timeIntervalSince1970 * 1000))"), options: .atomic)
    }
    static func note(_ text: String) {
        let url = folder.appendingPathComponent("notes-watch.txt"), old = (try? Data(contentsOf: url)) ?? Data()
        try? (old + Data("\(Date().timeIntervalSince1970) \(text)\n".utf8)).write(to: url)
    }
}

extension WatchModel {
    /// Looks for snapshots and files from the phone ten times a second. What is found takes the same way as from a real phone.
    private func startSimulatorLink() {
        Task { @MainActor in
            var seen: [String: Date] = [:]
            var linked = false
            while true {
                if SimulatorLink.on && !linked { linked = true; linkReady(reachable: true) }
                for name in (try? FileManager.default.contentsOfDirectory(atPath: SimulatorLink.folder.path)) ?? [] where name == "state" || name.hasPrefix("file_") {
                    let url = SimulatorLink.folder.appendingPathComponent(name)
                    guard let date = (try? FileManager.default.attributesOfItem(atPath: url.path))?[.modificationDate] as? Date,
                          seen[name] != date, let data = try? Data(contentsOf: url) else { continue }
                    seen[name] = date
                    if name == "state" { apply(json: String(decoding: data, as: UTF8.self)); continue }
                    let parts = name.split(separator: "_", maxSplits: 2).map(String.init)
                    if parts.count == 3 { keep(data, kind: parts[1], key: parts[2]) }
                }
                try? await Task.sleep(nanoseconds: 100_000_000)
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

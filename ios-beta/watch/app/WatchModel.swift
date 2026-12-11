// The watch's link to the iPhone app (WatchConnectivity). It keeps the newest snapshot, sends button presses, and
// taps the wrist ahead of each turn during directions.
import Foundation
import SwiftUI
import WatchConnectivity
import WatchKit
import WidgetKit

@MainActor
final class WatchModel: NSObject, ObservableObject {
    @Published private(set) var snap: Snapshot?
    @Published private(set) var reachable = false
    /// A short line after a button press: sent, or why it could not be.
    @Published var notice: String?
    /// The phone sent a snapshot shape this watch does not know.
    @Published private(set) var phoneIsNewer = false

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
            return
        }
        snap = SnapshotStore.load()
        L10n.use(snap?.lang)
        lastCue = snap?.nav?.cue?.id ?? ""   // never tap again for a cue already felt before the app restarted
        if WCSession.isSupported() {
            WCSession.default.delegate = self
            WCSession.default.activate()
        }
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
            notice = tr("Connecting to your iPhone…")
            return
        }
        guard WCSession.default.isReachable else {
            notice = tr("Open SkiWithMe on your iPhone, then try again.")
            WKInterfaceDevice.current().play(.failure)
            return
        }
        notice = done
        WCSession.default.sendMessage(message, replyHandler: { _ in }, errorHandler: { error in
            let text = error.localizedDescription
            Task { @MainActor in
                self.notice = tr("Your iPhone did not answer. {0}", text)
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
        tapForDirections(new.nav?.cue)
        reloadWidgetIfNeeded(new)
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
        Task { @MainActor in self.apply(json: json) }
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        guard let json = message["s"] as? String else { return }
        Task { @MainActor in self.apply(json: json) }
    }
}

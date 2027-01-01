// The iPhone side of the Apple Watch link (#312, docs/WATCH_PLAN.md). Added to the iPhone app's target by
// ios-beta/watch/add_watch.py. JavaScript (src/watchlink.js, WatchBridge) calls `status` and `update`, and hears
// "watch" (paired, installed, reachable) and "command" (a button pressed on the watch). `tap` taps the wrist before a turn.
//
// What is sent: one small JSON snapshot of plain text (resort, run, stats, friends and where they are, emergency
// numbers), and as files, once each: the mountain's small map and the pictures of the friends' riders.
// Never a sign-in token or anything secret: application context is stored on disk on both devices.
import Foundation
import Capacitor
import UserNotifications
import WatchConnectivity

@objc(SkiWithMeWatchPlugin)
public class SkiWithMeWatchPlugin: CAPPlugin, CAPBridgedPlugin, WCSessionDelegate {
    public let identifier = "SkiWithMeWatchPlugin"
    public let jsName = "SkiWithMeWatch"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "file", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tap", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "endTaps", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tapPermission", returnType: CAPPluginReturnPromise),
    ]

    /// The newest snapshot that arrived before the session was ready (main queue only). Sent once it is.
    private var pending: String?
    /// The wrist tap being worked on, or the last one (main queue only). Nil once directions are over.
    private var cue: String?
    /// One name for every turn's notification, so each replaces the one before.
    private let turnNotification = "skiwithme-turn"

    override public func load() {
        #if targetEnvironment(simulator)
        startSimulatorLink()
        #endif
        removeTurn()   // one left from before the app was closed
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func statusDict() -> [String: Any] {
        #if targetEnvironment(simulator)
        if SimulatorLink.on { return ["supported": true, "paired": true, "installed": true, "reachable": true] }
        #endif
        guard WCSession.isSupported() else {
            return ["supported": false, "paired": false, "installed": false, "reachable": false]
        }
        let session = WCSession.default
        let on = session.activationState == .activated
        return ["supported": true, "paired": on && session.isPaired, "installed": on && session.isWatchAppInstalled,
                "reachable": on && session.isReachable]
    }

    @objc func status(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.statusDict()) }
    }

    @objc func update(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), json.utf8.count < 60_000 else {
            call.reject("A snapshot (json, under 60 KB) is needed")
            return
        }
        DispatchQueue.main.async {
            self.send(json)
            call.resolve()
        }
    }

    /// A file for the watch: kind "map" or "face", its name, and its text. The system delivers it even when the watch
    /// app is closed.
    @objc func file(_ call: CAPPluginCall) {
        guard let kind = call.getString("kind"), ["map", "face"].contains(kind),
              let key = call.getString("key"), !key.isEmpty, key.count <= 80, key.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-") }),
              let text = call.getString("text"), text.utf8.count < 2_000_000 else {
            call.reject("A kind, a key and a text under 2 MB are needed")
            return
        }
        DispatchQueue.main.async {
            #if targetEnvironment(simulator)
            // files never travel between two simulators, so they go through the folder there in any case
            SimulatorLink.write(Data(text.utf8), "file_\(kind)_\(key)")
            if SimulatorLink.on { call.resolve(); return }
            #endif
            guard WCSession.isSupported(), WCSession.default.activationState == .activated,
                  WCSession.default.isPaired, WCSession.default.isWatchAppInstalled else {
                call.reject("No watch to send to")
                return
            }
            let session = WCSession.default
            // an older map still waiting to go is no longer wanted
            if kind == "map" {
                for waiting in session.outstandingFileTransfers where waiting.file.metadata?["kind"] as? String == "map" { waiting.cancel() }
            }
            let url = FileManager.default.temporaryDirectory.appendingPathComponent("watch-\(kind)-\(key)")
            do {
                try Data(text.utf8).write(to: url, options: .atomic)
                session.transferFile(url, metadata: ["kind": kind, "key": key])
                call.resolve()
            } catch {
                call.reject("Could not write the file for the watch")
            }
        }
    }

    public func session(_ session: WCSession, didFinish fileTransfer: WCSessionFileTransfer, error: Error?) {
        if let error { CAPLog.print("SkiWithMe watch: a file did not arrive: \(error.localizedDescription)") }
        try? FileManager.default.removeItem(at: fileTransfer.file.fileURL)
    }

    /// Main queue only.
    private func send(_ json: String) {
        #if targetEnvironment(simulator)
        if SimulatorLink.on { SimulatorLink.write(Data(json.utf8), "state"); return }
        #endif
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        guard session.activationState == .activated else { pending = json; return }
        guard session.isPaired, session.isWatchAppInstalled else { return }
        do {
            // kept by the system and handed to the watch app when it next runs: only the newest one matters
            try session.updateApplicationContext(["s": json])
        } catch {
            CAPLog.print("SkiWithMe watch: could not update the watch: \(error.localizedDescription)")
        }
        // the watch screen is open: show it at once rather than when the system gets round to it
        if session.isReachable {
            session.sendMessage(["s": json], replyHandler: nil, errorHandler: nil)
        }
    }

    // MARK: wrist taps before a turn (#1115)

    /// Asks the watch app to play the tap. When it cannot (wrist down, app closed, no answer), shows `text` as a
    /// notification, which the system brings to the watch while the phone is locked.
    @objc func tap(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), id.count <= 64, let kind = call.getString("kind"), kind.count <= 16 else {
            call.reject("An id and a kind are needed")
            return
        }
        let text = call.getString("text") ?? ""
        DispatchQueue.main.async {
            self.cue = id
            self.askWatch(id, kind) { played in
                guard self.cue == id else { return }   // a newer one came, or directions ended
                if played || text.isEmpty || UIApplication.shared.applicationState == .active { self.removeTurn() } else { self.showTurn(id, text) }
            }
            call.resolve()
        }
    }

    /// Calls `done` once, on the main queue: did the watch app play it? The watch plays nothing it gets more than a
    /// second late (WatchModel.tap), so after 1.5 s without an answer it has not and will not.
    private func askWatch(_ id: String, _ kind: String, done: @escaping (Bool) -> Void) {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated, WCSession.default.isReachable else { done(false); return }
        var answered = false
        let answer = { (played: Bool) in
            DispatchQueue.main.async {
                guard !answered else { return }
                answered = true
                done(played)
            }
        }
        WCSession.default.sendMessage(["tap": id, "kind": kind, "at": Date().timeIntervalSince1970],
                                      replyHandler: { answer($0["played"] as? Bool == true) }, errorHandler: { _ in answer(false) })
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { answer(false) }
    }

    /// Main queue only. Without the permission the system drops it.
    private func showTurn(_ id: String, _ text: String) {
        let content = UNMutableNotificationContent()
        content.title = text
        content.sound = .default   // without a sound the watch may not tap
        content.userInfo = ["cue": id]   // the watch app silences one it has already played
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: turnNotification, content: content, trigger: nil))
        // an old turn is no use on the lock screen
        DispatchQueue.main.asyncAfter(deadline: .now() + 120) { if self.cue == id { self.removeTurn() } }
    }

    private func removeTurn() {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [turnNotification])
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [turnNotification])
    }

    @objc func endTaps(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.cue = nil
            self.removeTurn()
            call.resolve()
        }
    }

    /// May turns be shown as notifications: "prompt" (never asked), "granted" or "denied". With `ask`, asks first; the
    /// system shows its question only once ever.
    @objc func tapPermission(_ call: CAPPluginCall) {
        let center = UNUserNotificationCenter.current()
        let reply = {
            center.getNotificationSettings { settings in
                let state = settings.authorizationStatus
                call.resolve(["state": state == .notDetermined ? "prompt" : state == .denied ? "denied" : "granted"])
            }
        }
        if call.getBool("ask") == true { center.requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in reply() } } else { reply() }
    }

    private func announce() {
        DispatchQueue.main.async { self.notifyListeners("watch", data: self.statusDict()) }
    }

    // MARK: WCSessionDelegate (called on a background queue)

    public func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        DispatchQueue.main.async {
            self.notifyListeners("watch", data: self.statusDict())
            if let json = self.pending {
                self.pending = nil
                self.send(json)
            }
        }
    }

    public func sessionDidBecomeInactive(_ session: WCSession) {}

    /// The skier switched to another watch: start again with the new one.
    public func sessionDidDeactivate(_ session: WCSession) {
        session.activate()
    }

    public func sessionWatchStateDidChange(_ session: WCSession) { announce() }

    public func sessionReachabilityDidChange(_ session: WCSession) { announce() }

    public func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        handle(message)
    }

    public func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        handle(message)
        replyHandler(["ok": true])
    }

    private func handle(_ message: [String: Any]) {
        guard let cmd = message["cmd"] as? String, cmd.count <= 16 else { return }
        #if targetEnvironment(simulator)
        SimulatorLink.note("phone heard \(message)")
        #endif
        var data: [String: Any] = ["cmd": cmd]
        if let id = message["id"] as? String, id.count <= 64 { data["id"] = id }
        // kept until JavaScript is listening, so a press made while the app was starting is not lost
        DispatchQueue.main.async { self.notifyListeners("command", data: data, retainUntilConsumed: true) }
    }
}

#if targetEnvironment(simulator)
/// Only in the simulator: the same messages and files through a folder on the Mac, because two simulators do not carry
/// them reliably (docs/WATCH_PLAN.md). Messages use it only while the folder holds a file called "on" (or "presses": only
/// those from the watch); files always.
enum SimulatorLink {
    static let folder = URL(fileURLWithPath: "/tmp/skiwithme-link")
    static var on: Bool { FileManager.default.fileExists(atPath: folder.appendingPathComponent("on").path) }
    static var presses: Bool { FileManager.default.fileExists(atPath: folder.appendingPathComponent("presses").path) }
    static func write(_ data: Data, _ name: String) { try? data.write(to: folder.appendingPathComponent(name), options: .atomic) }
    static func note(_ text: String) {
        let url = folder.appendingPathComponent("notes-phone.txt"), old = (try? Data(contentsOf: url)) ?? Data()
        try? (old + Data("\(Date().timeIntervalSince1970) \(text)\n".utf8)).write(to: url)
    }
}

extension SkiWithMeWatchPlugin {
    /// Looks for presses from the watch ten times a second.
    private func startSimulatorLink() {
        var was = false, said = "", ticks = 0
        Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { [weak self] _ in
            guard let self else { return }
            ticks += 1
            if ticks % 20 == 0, case let s = "\(self.statusDict())", s != said { said = s; SimulatorLink.note("phone link \(s)") }
            guard SimulatorLink.on || SimulatorLink.presses else { return }
            if SimulatorLink.on && !was { was = true; self.announce() }
            let all = (try? FileManager.default.contentsOfDirectory(atPath: SimulatorLink.folder.path)) ?? []
            for name in all.filter({ $0.hasPrefix("press_") }).sorted() {
                let url = SimulatorLink.folder.appendingPathComponent(name)
                guard let data = try? Data(contentsOf: url), let message = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { continue }
                try? FileManager.default.removeItem(at: url)
                self.handle(message)
            }
        }
    }
}
#endif

/// The app's screen, with the watch plugin registered (Capacitor finds npm plugins by itself, not this one).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SkiWithMeWatchPlugin())
    }
}

// The iPhone side of the Apple Watch link (#312, docs/WATCH_PLAN.md). Added to the iPhone app's target by
// ios-beta/watch/add_watch.py. JavaScript (src/watchlink.js, WatchBridge) calls `status` and `update`, and hears
// "watch" (paired, installed, reachable) and "command" (a button pressed on the watch).
//
// What is sent: one small JSON snapshot of plain text (resort, run, stats, friends and where they are, emergency
// numbers), and as files, once each: the mountain's small map and the pictures of the friends' riders.
// Never a sign-in token or anything secret: application context is stored on disk on both devices.
import Foundation
import Capacitor
import WatchConnectivity

@objc(SkiWithMeWatchPlugin)
public class SkiWithMeWatchPlugin: CAPPlugin, CAPBridgedPlugin, WCSessionDelegate {
    public let identifier = "SkiWithMeWatchPlugin"
    public let jsName = "SkiWithMeWatch"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "file", returnType: CAPPluginReturnPromise),
    ]

    /// The newest snapshot that arrived before the session was ready (main queue only). Sent once it is.
    private var pending: String?

    override public func load() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func statusDict() -> [String: Any] {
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
                #if targetEnvironment(simulator)
                SimulatorFiles.put(Data(text.utf8), kind: kind, key: key)
                #endif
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
        #if targetEnvironment(simulator)
        NSLog("SWMLINK phone got \(message)")
        #endif
        guard let cmd = message["cmd"] as? String, cmd.count <= 16 else { return }
        var data: [String: Any] = ["cmd": cmd]
        if let id = message["id"] as? String, id.count <= 64 { data["id"] = id }
        // kept until JavaScript is listening, so a press made while the app was starting is not lost
        DispatchQueue.main.async { self.notifyListeners("command", data: data, retainUntilConsumed: true) }
    }
}

#if targetEnvironment(simulator)
/// Files do not travel between two simulators (messages do), so in the simulator they also go through a folder on the Mac.
enum SimulatorFiles {
    static func put(_ data: Data, kind: String, key: String) {
        let folder = URL(fileURLWithPath: "/tmp/skiwithme-simulator-files")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try? data.write(to: folder.appendingPathComponent("\(kind)_\(key)"), options: .atomic)
    }
}
#endif

/// The app's screen, with the watch plugin registered (Capacitor finds npm plugins by itself, not this one).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(SkiWithMeWatchPlugin())
    }
}

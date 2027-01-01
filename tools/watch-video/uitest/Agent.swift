// A finger for the video: waits for small command files that story.mjs writes on the Mac (1.cmd, 2.cmd, ...), does each
// one as a real touch in the simulator through XCUITest, and writes down where and when (1.done, ...).
import XCTest
import ObjectiveC
#if os(iOS)
import CoreLocation
#endif

final class Agent: XCTestCase {
    #if os(watchOS)
    let folder = URL(fileURLWithPath: "/tmp/watch-video/watch")
    let home = "app.builtbyroger.skiwithme.watchkitapp"
    #else
    let folder = URL(fileURLWithPath: "/tmp/watch-video/phone")
    let home = "app.builtbyroger.skiwithme"
    #endif

    func testRun() throws {
        continueAfterFailure = true
        Quiet.install()
        var n = 1
        try? Data("ready".utf8).write(to: folder.appendingPathComponent("ready"))
        while true {
            let file = folder.appendingPathComponent("\(n).cmd")
            guard let data = try? Data(contentsOf: file), let cmd = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else {
                RunLoop.current.run(until: Date().addingTimeInterval(0.03))
                continue
            }
            var out = run(cmd)
            out["op"] = cmd["op"]
            try? JSONSerialization.data(withJSONObject: out).write(to: folder.appendingPathComponent("\(n).done"), options: .atomic)
            n += 1
            if cmd["op"] as? String == "quit" { return }
        }
    }

    #if os(iOS)
    private var way: [[Double]] = []
    private var clock: Timer?
    /// The newest position whose time has come; those a busy moment skipped are left out.
    private func move(since t0: Date) {
        let t = Date().timeIntervalSince(t0)
        guard let i = way.lastIndex(where: { $0[0] <= t }) else { return }
        let p = way[i]
        way.removeSubrange(0...i)
        XCUIDevice.shared.location = XCUILocation(location: CLLocation(coordinate: CLLocationCoordinate2D(latitude: p[1], longitude: p[2]), altitude: 0,
            horizontalAccuracy: 5, verticalAccuracy: -1, course: p[4], speed: p[3], timestamp: Date()))
    }
    #endif

    private func now() -> Double { Date().timeIntervalSince1970 * 1000 }
    private func num(_ c: [String: Any], _ k: String) -> CGFloat? { (c[k] as? NSNumber).map { CGFloat(truncating: $0) } }

    private func run(_ c: [String: Any]) -> [String: Any] {
        let app = XCUIApplication(bundleIdentifier: c["app"] as? String ?? home)
        let origin = app.coordinate(withNormalizedOffset: .zero)
        func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate { origin.withOffset(CGVector(dx: x, dy: y)) }
        switch c["op"] as? String {
        case "launch":
            app.launch()
            let f = app.frame
            return ["ok": true, "w": f.width, "h": f.height]
        case "activate":
            app.activate()
            let f = app.frame
            return ["ok": true, "w": f.width, "h": f.height]
        case "find", "tap":
            var at: CGPoint?
            var label = ""
            if let x = num(c, "x"), let y = num(c, "y") { at = CGPoint(x: x, y: y) } else {
                guard let e = find(app, c) else { return ["ok": false, "why": "not found"] }
                let f = e.frame
                label = e.label
                at = CGPoint(x: f.midX + (num(c, "dx") ?? 0), y: f.midY + (num(c, "dy") ?? 0))
                if c["op"] as? String == "find" { return ["ok": true, "label": label, "x": f.midX, "y": f.midY, "fw": f.width, "fh": f.height, "value": "\(e.value ?? "")", "enabled": e.isEnabled] }
                if c["how"] as? String == "element" { let t0 = now(); e.tap(); return ["ok": true, "label": label, "x": f.midX, "y": f.midY, "t0": t0, "t1": now()] }
            }
            let t0 = now()
            if let hold = num(c, "hold") { point(at!.x, at!.y).press(forDuration: Double(hold)) } else { point(at!.x, at!.y).tap() }
            return ["ok": true, "label": label, "x": at!.x, "y": at!.y, "t0": t0, "t1": now()]
        case "drag":
            let x = num(c, "x")!, y = num(c, "y")!, x2 = num(c, "x2")!, y2 = num(c, "y2")!
            let t0 = now()
            point(x, y).press(forDuration: 0.1, thenDragTo: point(x2, y2), withVelocity: XCUIGestureVelocity(rawValue: num(c, "v") ?? 120), thenHoldForDuration: 0.1)
            return ["ok": true, "x": x, "y": y, "x2": x2, "y2": y2, "t0": t0, "t1": now()]
        #if os(iOS)
        case "gps":
            // where the phone is from now on: [seconds from now, latitude, longitude, speed, course] in order of time
            way = (c["way"] as? [[NSNumber]] ?? []).map { $0.map(\.doubleValue) }.filter { $0.count == 5 }
            let t0 = Date()
            clock?.invalidate()
            clock = Timer(timeInterval: 0.1, repeats: true) { [weak self] _ in self?.move(since: t0) }
            RunLoop.current.add(clock!, forMode: .common)
            return ["ok": !way.isEmpty]
        #endif
        #if os(watchOS)
        case "crown":
            let t0 = now()
            XCUIDevice.shared.rotateDigitalCrown(delta: num(c, "delta")!, velocity: XCUIGestureVelocity(rawValue: num(c, "v") ?? 1))
            return ["ok": true, "delta": num(c, "delta")!, "t0": t0, "t1": now()]
        #endif
        case "type":
            let t0 = now()
            app.typeText(c["text"] as? String ?? "")
            return ["ok": true, "t0": t0, "t1": now()]
        case "dump":
            return ["ok": true, "tree": app.debugDescription]
        default:
            return ["ok": true]
        }
    }

    /// The first element with this text (label), of a kind when given, within `wait` seconds.
    private func find(_ app: XCUIApplication, _ c: [String: Any]) -> XCUIElement? {
        let kinds: [String: XCUIElement.ElementType] = ["button": .button, "text": .staticText, "field": .textField, "search": .searchField, "other": .other, "check": .checkBox, "switch": .switch]
        let q = app.descendants(matching: kinds[c["kind"] as? String ?? ""] ?? .any)
        let text = c["text"] as? String
        let list = text.map { q.matching(NSPredicate(format: c["exact"] as? Bool == true ? "label ==[c] %@" : "label CONTAINS[c] %@", $0)) } ?? q
        let e = list.element(boundBy: (c["n"] as? NSNumber)?.intValue ?? 0)
        let until = Date().addingTimeInterval((c["wait"] as? NSNumber)?.doubleValue ?? 10)
        repeat {
            if e.exists, e.frame.width > 0 { return e }
            RunLoop.current.run(until: Date().addingTimeInterval(0.15))
        } while Date() < until
        return nil
    }
}

/// XCUITest normally waits until an app stops moving before each touch. Maps never stop, so that wait is left out.
enum Quiet {
    static func install() {
        guard let c: AnyClass = NSClassFromString("XCUIApplicationProcess") else { print("AGENT no process class"); return }
        let one: @convention(block) (AnyObject, Bool) -> Void = { _, _ in }
        let two: @convention(block) (AnyObject, Bool, Bool) -> Void = { _, _, _ in }
        for (name, block) in [("waitForQuiescenceIncludingAnimationsIdle:", one as Any), ("waitForQuiescenceIncludingAnimationsIdle:isPreEvent:", two as Any)] {
            if let m = class_getInstanceMethod(c, NSSelectorFromString(name)) { method_setImplementation(m, imp_implementationWithBlock(block)); print("AGENT quiet \(name)") }
        }
    }
}

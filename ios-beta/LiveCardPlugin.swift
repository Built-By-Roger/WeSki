import ActivityKit
import Capacitor
import Foundation
import SwiftUI
import UIKit

/// The card on the iPhone's lock screen while a ski day is recorded (#1083), for ios-beta/native.js and src/livecard.js.
/// It starts, changes and ends the Live Activity; how it looks is in ios-beta/livecard/. Nothing is sent anywhere: the app
/// itself, awake for its location, tells the phone what to show. In the app only when built with LOCK_CARD "on"
/// (ios-beta/configure.py, docs/LOCK_SCREEN.md).
@objc(LiveCardPlugin)
public class LiveCardPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "LiveCardPlugin"
    public let jsName = "LiveCard"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise),
    ]

    private static let old: TimeInterval = 15 * 60          // without news for this long, the card says so
    private static let longest: TimeInterval = 8 * 3600     // Apple ends every card after eight hours
    private var current: Any?                               // the Activity; its type needs iOS 16.2
    private var began = Date.distantPast
    private var day = 0.0

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(opened(_:)), name: .capacitorOpenURL, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(closing), name: UIApplication.willTerminateNotification, object: nil)
        tell(ApplicationDelegateProxy.shared.lastURL)       // the tap that started the app
        if #available(iOS 16.2, *) {
            let left = Activity<LiveCardAttributes>.activities   // of an app that was closed by force
            Task { for card in left { await card.end(nil, dismissalPolicy: .immediate) } }
        }
        #if DEBUG
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { self.demo() }
        #endif
    }

    /// The whole card (src/livecard.js, cardContent). shown: false when the phone does not show it now; it is tried again.
    @objc func update(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else { call.resolve(["shown": false]); return }
        guard let options = call.options as? [String: Any], JSONSerialization.isValidJSONObject(options),
              let json = try? JSONSerialization.data(withJSONObject: options),
              let state = try? JSONDecoder().decode(LiveCardAttributes.ContentState.self, from: json) else {
            call.reject("Not a card", "BAD_CARD")
            return
        }
        Task { @MainActor in call.resolve(["shown": await self.show(state)]) }
    }

    @objc func end(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else { call.resolve(); return }
        #if DEBUG
        if ProcessInfo.processInfo.environment["CARD_DEMO"] != nil { call.resolve(); return }   // the web page's clean-up at the start would take the sample card away
        #endif
        Task { @MainActor in
            let card = self.current as? Activity<LiveCardAttributes>
            self.current = nil
            self.day = 0
            await card?.end(nil, dismissalPolicy: .immediate)
            call.resolve()
        }
    }

    @available(iOS 16.2, *)
    @MainActor private func show(_ state: LiveCardAttributes.ContentState) async -> Bool {
        let content = ActivityContent(state: state, staleDate: Date().addingTimeInterval(LiveCardPlugin.old))
        if let card = current as? Activity<LiveCardAttributes> {
            switch card.activityState {
            case .active, .stale:
                await card.update(content)
                return true
            case .dismissed where day == state.start && Date().timeIntervalSince(began) < LiveCardPlugin.longest:
                return true                                 // the skier swiped it away: it stays away for this day
            default:
                current = nil
                await card.end(nil, dismissalPolicy: .immediate)
            }
        }
        // the phone lets a card start only while the app is open on the screen
        guard ActivityAuthorizationInfo().areActivitiesEnabled, UIApplication.shared.applicationState == .active, current == nil else { return false }
        do { current = try Activity.request(attributes: LiveCardAttributes(), content: content, pushType: nil) } catch {
            CAPLog.print("The lock screen card did not start:", error)
            return false
        }
        began = Date()
        day = state.start
        return true
    }

    @objc private func opened(_ note: Notification) { tell((note.object as? [String: Any])?["url"] as? URL) }

    private func tell(_ url: URL?) {
        guard let url = url, url.scheme == "skiwithme", let what = url.host, what == "sos" || what == "map" else { return }
        notifyListeners("open", data: ["what": what], retainUntilConsumed: true)
    }

    /// The app is closed by force: nothing would change the card any more, so it goes too.
    @objc private func closing() {
        guard #available(iOS 16.2, *), let card = current as? Activity<LiveCardAttributes> else { return }
        let done = DispatchSemaphore(value: 0)
        Task.detached { await card.end(nil, dismissalPolicy: .immediate); done.signal() }
        _ = done.wait(timeout: .now() + 2)
    }

    #if DEBUG
    /// The build's own pictures (.github/workflows/ios-beta.yml): draws the sample cards given in CARD_DEMO on the screen,
    /// and starts the first one for real. With CARD_DEMO_WATCH it only draws them, as the small card of the Apple Watch. Never in a build for skiers.
    private func demo() {
        guard #available(iOS 16.2, *), let json = ProcessInfo.processInfo.environment["CARD_DEMO"], !json.isEmpty else { return }
        setvbuf(stdout, nil, _IONBF, 0)     // into the log file at once
        print("CARD_DEMO allowed: \(ActivityAuthorizationInfo().areActivitiesEnabled), app state: \(UIApplication.shared.applicationState.rawValue)")
        do {
            let states = try JSONDecoder().decode([LiveCardAttributes.ContentState].self, from: Data(json.utf8))
            let watch = ProcessInfo.processInfo.environment["CARD_DEMO_WATCH"] != nil
            let page = ScrollView {
                VStack(spacing: 12) {
                    if watch {
                        ForEach(Array(states.enumerated()), id: \.offset) { i, state in
                            HStack(spacing: 8) {
                                ForEach([CGSize(width: 152, height: 69.5), CGSize(width: 198, height: 81.5)], id: \.width) { size in
                                    LiveCardSmall(state: state, isOld: i == states.count - 1).frame(width: size.width, height: size.height)
                                        .background(Color.cardNavy).clipShape(RoundedRectangle(cornerRadius: 16))
                                }
                            }
                        }
                    } else {
                        ForEach(Array(states.enumerated()), id: \.offset) { i, state in
                            LiveCardView(state: state, isOld: i == states.count - 1)
                                .background(GeometryReader { g in Color.cardNavy.onAppear { print("CARD_DEMO height \(i): \(g.size.height)") } })
                                .clipShape(RoundedRectangle(cornerRadius: 24))
                        }
                    }
                }.padding(12)
            }.background(Color(card: "#3b5168"))
            let host = UIHostingController(rootView: page)
            host.modalPresentationStyle = .fullScreen
            bridge?.viewController?.present(host, animated: false)
            Task { @MainActor in
                guard !watch, let first = states.first else { return }
                let shown = await self.show(first)
                print("CARD_DEMO shown: \(shown), running: \(Activity<LiveCardAttributes>.activities.count)")
            }
        } catch { print("CARD_DEMO failed: \(error)") }
    }
    #endif
}

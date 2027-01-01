// SkiWithMe on Apple Watch (#312, docs/WATCH_PLAN.md): a small remote and display for the iPhone app. It opens on the
// mountain's map; the bar under it leads to Friends, Today, Directions and Emergency. While skiing fast (the phone's
// motion lock, src/motionlock.js) the map only follows, and SOS stays one press away.
import SwiftUI

@main
struct SkiWithMeWatchApp: App {
    @StateObject private var model = WatchModel(demo: DemoData.fromLaunchArguments())

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
        }
    }
}

struct RootView: View {
    @EnvironmentObject var model: WatchModel
    @Environment(\.scenePhase) private var phase
    @State private var path: [Screen] = DemoData.path
    @State private var target: Target? = DemoData.target

    var body: some View {
        NavigationStack(path: $path) {
            // ages ("updated 2 min ago") move on even when no new snapshot arrives
            TimelineView(.periodic(from: .now, by: 10)) { context in
                MapScreen(now: context.date, path: $path, target: $target)
            }
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: Screen.self) { screen in
                switch screen {
                case .menu: MenuView(path: $path)
                case .friends: FriendsView(path: $path, target: $target)
                case .today: TodayView(path: $path)
                case .directions: DirectionsView(path: $path)
                case .sos: SosView()
                }
            }
        }
        .onChange(of: phase) { _, new in
            if new == .active { model.refresh() }
        }
        // directions started: show them at once, unless the emergency screen is open
        .onChange(of: model.snap?.nav != nil) { _, on in
            if on && path != [.sos] { target = nil; path = [.directions] }
            if !on && path == [.directions] { path = [] }
        }
        // skiing fast: back to the map (or the directions), never away from the emergency screen
        .onChange(of: model.snap?.moving) { _, moving in
            if moving == true && path.last != .sos { target = nil; path = model.snap?.nav != nil ? [.directions] : [] }
        }
    }
}

// SkiWithMe on Apple Watch (#312, docs/WATCH_PLAN.md): a small remote and display for the iPhone app.
// Screens: Now (where you are, speed, start or stop), Today (the day's numbers), Friends (and the meeting point),
// Emergency. While skiing fast (the phone's motion lock, src/motionlock.js) only one big screen shows, no paging.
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
    @State private var page = DemoData.startPage()

    var body: some View {
        // ages ("updated 2 min ago") move on even when no new snapshot arrives
        TimelineView(.periodic(from: .now, by: 10)) { context in
            content(now: context.date)
        }
        .onChange(of: phase) { _, new in
            if new == .active { model.refresh() }
        }
    }

    @ViewBuilder
    private func content(now: Date) -> some View {
        if let s = model.snap, s.moving == true, s.age(now) < 30 {
            MovingView(snap: s)
        } else {
            NavigationStack {
                TabView(selection: $page) {
                    NowView(now: now).tag(0)
                    TodayView().tag(1)
                    FriendsView(now: now).tag(2)
                    SosView().tag(3)
                }
                .tabViewStyle(.verticalPage)
            }
        }
    }
}

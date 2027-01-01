import ActivityKit
import SwiftUI
import WidgetKit

/// The card's own small extension (#1083): the lock screen, and the top of the screen on phones with a Dynamic Island.
@main
struct LiveCardBundle: WidgetBundle {
    var body: some Widget { LiveCardWidget() }
}

struct LiveCardWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: LiveCardAttributes.self) { context in
            LiveCardView(state: context.state, isOld: context.isStale)
                .activityBackgroundTint(Color.cardNavy.opacity(0.95)).activitySystemActionForegroundColor(.white).widgetURL(URL(string: "skiwithme://map"))
        } dynamicIsland: { context in
            let state = context.state
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    HStack(spacing: 7) { CardIcon(); Text(state.mountain).font(.system(size: 13, weight: .bold)).lineLimit(1) }.padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) { SosButton(state: state, small: true) }
                DynamicIslandExpandedRegion(.bottom) {
                    Group {
                        if state.kind == "meet", let meet = state.meet { CardMeet(meet: meet) }
                        else if state.kind == "group" { CardFriends(state: state) }
                        else { CardNow(state: state).frame(maxWidth: .infinity, alignment: .leading) }
                    }.foregroundStyle(.white).padding(.top, 4)
                }
            } compactLeading: {
                HStack(spacing: 4) { CardIcon(size: 18); Text(state.left).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7) }
            } compactTrailing: {
                Text(state.right).font(.system(size: 13, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: 84)
            } minimal: {
                CardIcon(size: 20)
            }
            .widgetURL(URL(string: "skiwithme://map")).keylineTint(Color.cardTeal)
        }
    }
}

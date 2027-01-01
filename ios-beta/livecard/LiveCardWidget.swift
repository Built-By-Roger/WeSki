import ActivityKit
import SwiftUI
import WidgetKit

/// The card's own small extension (#1083): the lock screen, and the top of the screen on phones with a Dynamic Island.
@main
struct LiveCardBundle: WidgetBundle {
    var body: some Widget { LiveCardWidget() }
}

/// The full card on the lock screen, the small one in the Apple Watch's Smart Stack (and in CarPlay, which shares it).
@available(iOS 18.0, *)
struct LiveCardByPlace: View {
    let state: LiveCardAttributes.ContentState, isOld: Bool
    @Environment(\.activityFamily) private var family
    var body: some View {
        if family == .small { LiveCardSmall(state: state, isOld: isOld) } else { LiveCardView(state: state, isOld: isOld) }
    }
}

struct LiveCardWidget: Widget {
    // iOS 18 added the small card. "return" on both sides: only so may the two differ in type
    var body: some WidgetConfiguration {
        if #available(iOS 18.0, *) { return card.supplementalActivityFamilies([.small]) } else { return card }
    }

    private var card: some WidgetConfiguration {
        ActivityConfiguration(for: LiveCardAttributes.self) { context in
            Group {
                if #available(iOS 18.0, *) { LiveCardByPlace(state: context.state, isOld: context.isStale) }
                else { LiveCardView(state: context.state, isOld: context.isStale) }
            }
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

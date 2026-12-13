// The watch-face widget (complication and Smart Stack): today's vertical while tracking, friends on the mountain in a
// group, otherwise the app's name. It reads the newest snapshot the watch app saved (SnapshotStore, app group);
// the phone cannot write to the watch face directly. The watch app asks for a new picture when the text changes.
import SwiftUI
import WidgetKit

struct SkiEntry: TimelineEntry {
    let date: Date
    let big: String
    let small: String
}

struct SkiProvider: TimelineProvider {
    func placeholder(in context: Context) -> SkiEntry { SkiEntry(date: Date(), big: "8,420 ft", small: runsText(7)) }

    func getSnapshot(in context: Context, completion: @escaping (SkiEntry) -> Void) {
        completion(context.isPreview ? placeholder(in: context) : entry(Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SkiEntry>) -> Void) {
        let now = Date()
        // the text goes back to the app's name six hours after the last snapshot, so check again then at the latest
        completion(Timeline(entries: [entry(now)], policy: .after(now.addingTimeInterval(30 * 60))))
    }

    private func entry(_ now: Date) -> SkiEntry {
        let snap = SnapshotStore.load()
        L10n.use(snap?.lang)
        let text = WidgetText.make(snap, now: now)
        return SkiEntry(date: now, big: text[0], small: text[1])
    }
}

struct SkiWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SkiEntry

    var body: some View {
        switch family {
        case .accessoryInline:
            Text(entry.small.isEmpty ? entry.big : "\(entry.big) · \(entry.small)")
        case .accessoryCircular:
            VStack(spacing: 0) {
                Image(systemName: "figure.skiing.downhill").font(.system(size: 12))
                Text(entry.big).font(.system(size: 11, weight: .bold)).minimumScaleFactor(0.5).lineLimit(1)
            }
        case .accessoryCorner:
            Image(systemName: "figure.skiing.downhill")
                .widgetLabel { Text(entry.big) }
        default:
            VStack(alignment: .leading, spacing: 1) {
                Label("SkiWithMe", systemImage: "figure.skiing.downhill").font(.caption2).foregroundStyle(.secondary)
                Text(entry.big).font(.headline).lineLimit(1).minimumScaleFactor(0.6)
                if !entry.small.isEmpty { Text(entry.small).font(.caption2).lineLimit(1) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

@main
struct SkiWithMeWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SkiWithMeDay", provider: SkiProvider()) { entry in
            SkiWidgetView(entry: entry)
                .containerBackground(for: .widget) { Color.clear }
        }
        .configurationDisplayName("SkiWithMe")
        .description(tr("Today's vertical, or friends on the mountain."))
        .supportedFamilies([.accessoryRectangular, .accessoryCircular, .accessoryInline, .accessoryCorner])
    }
}

// What the watch-face widget shows, worked out in one place so the app knows when the face needs a new picture.
import Foundation

enum WidgetText {
    /// [big, small]: today's vertical while tracking, friends on the mountain in a group, or just the name.
    static func make(_ s: Snapshot?, now: Date = Date()) -> [String] {
        guard let s, s.age(now) < 6 * 3600 else { return ["SkiWithMe", ""] }
        if s.tracking, let st = s.stats {
            return [st.vert, st.runs == 1 ? "1 run" : "\(st.runs) runs"]
        }
        if let g = s.group {
            let live = g.friends.filter { $0.stale != true && $0.m != nil }.count
            return [live == 1 ? "1 friend" : "\(live) friends", s.resort ?? ""]
        }
        return [s.resort ?? "SkiWithMe", ""]
    }
}

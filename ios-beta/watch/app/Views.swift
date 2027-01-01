// Small pieces the watch's screens share.
import SwiftUI
import WatchKit

// MARK: - pieces

extension Color {
    /// "#1fa750" → a colour; anything else → nil.
    init?(hex: String?) {
        guard let hex, hex.count == 7, hex.hasPrefix("#"), let v = UInt32(hex.dropFirst(), radix: 16) else { return nil }
        self.init(red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
    }
    /// Needs a light ring to show on a dark screen.
    static func isDark(_ hex: String?) -> Bool {
        guard let hex, let v = UInt32(hex.dropFirst(), radix: 16) else { return false }
        let r = Double((v >> 16) & 0xff), g = Double((v >> 8) & 0xff), b = Double(v & 0xff)
        return 0.299 * r + 0.587 * g + 0.114 * b < 60
    }
    static let ski = Color(red: 0.18, green: 0.71, blue: 0.65)   // the app's teal
    static let sos = Color(red: 0.86, green: 0.15, blue: 0.15)
}

/// The run's rating symbol in its colour (black runs get a light ring, so they show on the black screen).
struct RatingChip: View {
    let here: Here
    var size: CGFloat = 24
    var body: some View {
        let color = Color(hex: here.color) ?? .gray
        Text(here.kind == "lift" ? "↑" : (here.sym ?? "●"))
            .font(.system(size: size * 0.56, weight: .heavy))
            .foregroundStyle(.white)
            .frame(minWidth: size, minHeight: size)
            .padding(.horizontal, here.sym == "◆◆" ? 2 : 0)
            .background(RoundedRectangle(cornerRadius: 6).fill(color))
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(.white.opacity(Color.isDark(here.color) ? 0.8 : 0), lineWidth: 1))
            .accessibilityHidden(true)
    }
}

/// Shown when the newest snapshot is old or the phone cannot be reached.
struct LinkLine: View {
    @EnvironmentObject var model: WatchModel
    let now: Date
    var body: some View {
        if model.phoneIsNewer {
            Label(tr("Update SkiWithMe on this watch"), systemImage: "arrow.down.circle").font(.footnote).foregroundStyle(.orange)
        } else if let s = model.snap, s.age(now) > 90 {
            Text(tr("Updated {0} ago. Open SkiWithMe on your iPhone.", ageText(s.age(now))))
                .font(.footnote).foregroundStyle(.orange).onDark()
        } else if !model.reachable && model.snap == nil {
            Text(tr("iPhone not reachable")).font(.footnote).lineLimit(1).minimumScaleFactor(0.7).foregroundStyle(.orange).onDark().padding(.bottom, 4)
        }
    }
}

func ageText(_ s: TimeInterval) -> String {
    if s < 120 { return tr("{0} s", "\(Int(s))") }
    if s < 7200 { return tr("{0} min", "\(Int(s / 60))") }
    return tr("{0} h", "\(Int(s / 3600))")
}

extension View {
    /// A line of text over the map or the green ground.
    func onDark() -> some View { padding(.horizontal, 8).padding(.vertical, 2).background(RoundedRectangle(cornerRadius: 9).fill(.black.opacity(0.7))) }
}

/// A line under a button press ("Directions to Anna on your iPhone").
struct NoticeLine: View {
    @EnvironmentObject var model: WatchModel
    var body: some View {
        if let n = model.notice {
            Text(n).font(.footnote).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
        }
    }
}

/// A lift and its wait: "Gondola · 6 min wait now".
struct LiftWaitLine: View {
    let lift: LiftWait
    var body: some View {
        Label { Text("\(lift.name) · \(lift.wait)").lineLimit(2) } icon: { Image(systemName: "clock") }
            .font(.caption2)
            .foregroundStyle(.secondary)
            .accessibilityElement(children: .combine)
    }
}

struct CallButton: View {
    let title: String
    let number: PhoneNumber
    let primary: Bool
    var body: some View {
        Button {
            if let url = URL(string: "tel:\(number.tel)") { WKApplication.shared().openSystemURL(url) }
        } label: {
            VStack(alignment: .leading, spacing: 0) {
                Text(title).font(.system(size: 16, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.7)
                if !title.contains(number.phone) { Text(number.phone).font(.caption2).lineLimit(1).minimumScaleFactor(0.8) }
            }
            .multilineTextAlignment(.leading)
            .foregroundStyle(.white)
            .padding(.horizontal, 10)
            .frame(maxWidth: .infinity, minHeight: 40, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 14).fill(primary ? Color.sos : Color(white: 0.3)))
        }
        .buttonStyle(.plain)   // lower than the system's own, so your position fits on the same screen
        .accessibilityLabel(tr("Call {0}, {1}", number.label, number.phone))
    }
}

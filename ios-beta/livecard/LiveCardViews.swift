import SwiftUI

// How the card on the lock screen looks (#1083). At most 160 points high: the iPhone cuts off anything beyond.

/// The pictures are in the extension only; the app reads them there too (it draws the card for the build's own pictures).
let cardBundle: Bundle = Bundle.main.bundlePath.hasSuffix(".appex") ? .main
    : Bundle.main.builtInPlugInsURL.flatMap { Bundle(url: $0.appendingPathComponent("LiveCard.appex")) } ?? .main

extension Color {
    /// "#2b7de9"
    init(card hex: String) {
        let n = UInt32(hex.dropFirst(), radix: 16) ?? 0xff5a36
        self.init(red: Double(n >> 16 & 255) / 255, green: Double(n >> 8 & 255) / 255, blue: Double(n & 255) / 255)
    }
    static let cardNavy = Color(card: "#0d1a28"), cardGrey = Color(card: "#9fb0c0"), cardTeal = Color(card: "#3ee6c4"), cardRed = Color(card: "#e03131")
}

struct CardIcon: View {
    var size: CGFloat = 20
    var body: some View {
        Image("CardIcon", bundle: cardBundle).resizable().frame(width: size, height: size).clipShape(RoundedRectangle(cornerRadius: size / 4)).accessibilityHidden(true)
    }
}

/// The run's sign as on the map. A thin light edge keeps a black one visible on the dark card.
struct RunSign: View {
    let sym: String, color: Color
    var body: some View {
        HStack(spacing: 1) {
            ForEach(0..<max(1, sym.count), id: \.self) { _ in
                if sym.hasPrefix("◆") { sign(Rectangle()).scaleEffect(0.74).rotationEffect(.degrees(45)) }
                else if sym.hasPrefix("■") { sign(Rectangle()) }
                else { sign(Circle()) }
            }
        }.accessibilityHidden(true)
    }
    private func sign<S: InsettableShape>(_ shape: S) -> some View {
        shape.fill(color).overlay(shape.strokeBorder(.white.opacity(0.75), lineWidth: 1)).frame(width: 14, height: 14)
    }
}

@available(iOS 16.2, *)
struct SosButton: View {
    let state: LiveCardAttributes.ContentState
    var small = false
    var body: some View {
        Link(destination: URL(string: "skiwithme://sos")!) {
            Text(state.sos).font(.system(size: small ? 12 : 14, weight: .heavy)).foregroundStyle(.white)
                .padding(.horizontal, small ? 13 : 15).frame(height: small ? 28 : 36).background(Capsule().fill(Color.cardRed))
        }.accessibilityLabel(state.sosSay)
    }
}

@available(iOS 16.2, *)
struct RiderPicture: View {
    let friend: LiveCardAttributes.ContentState.Friend
    var size: CGFloat = 30
    var body: some View {
        let color = Color(card: friend.color)
        ZStack {
            Circle().fill(color.opacity(0.2))
            Image(friend.pic, bundle: cardBundle).resizable().padding(2)
            Image(friend.pic + "-jacket", bundle: cardBundle).renderingMode(.template).resizable().padding(2).foregroundStyle(color)
        }
        .clipShape(Circle()).overlay(Circle().strokeBorder(color, lineWidth: 2)).frame(width: size, height: size).opacity(friend.old ? 0.45 : 1)
    }
}

/// The run you are on, or the lift and its ride so far.
@available(iOS 16.2, *)
struct CardNow: View {
    let state: LiveCardAttributes.ContentState
    var body: some View {
        if let lift = state.lift {
            VStack(alignment: .leading, spacing: 7) {
                HStack(spacing: 5) {
                    Text("↑").font(.system(size: 17, weight: .bold)).foregroundStyle(Color(card: "#ff9f5a")).accessibilityHidden(true)
                    Text(lift.name).font(.system(size: 16, weight: .bold)).lineLimit(1).minimumScaleFactor(0.75)
                    Spacer(minLength: 6)
                    Text(lift.left).font(.system(size: 12, weight: .medium)).foregroundStyle(Color.cardGrey).lineLimit(1).fixedSize()
                }
                if let from = lift.from, let to = lift.to, to > from {
                    ProgressView(timerInterval: Date(timeIntervalSince1970: from)...Date(timeIntervalSince1970: to), countsDown: false, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                        .tint(Color.cardTeal).accessibilityHidden(true)
                }
            }
        } else {
            VStack(alignment: .leading, spacing: 2) {
                if let label = state.label { Text(label).font(.system(size: state.place == nil ? 17 : 12, weight: state.place == nil ? .bold : .medium)).foregroundStyle(state.place == nil ? .white : Color.cardGrey).lineLimit(1) }
                if let place = state.place {
                    HStack(spacing: 8) {
                        RunSign(sym: place.sym, color: Color(card: place.color))
                        Text(place.name).font(.system(size: 19, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                    }
                }
            }
        }
    }
}

@available(iOS 16.2, *)
struct CardMeet: View {
    let meet: LiveCardAttributes.ContentState.Meet
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "flag.fill").font(.system(size: 18)).foregroundStyle(.white).frame(width: 42, height: 42).background(Circle().fill(Color(card: "#c96f00"))).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 1) {
                Text(meet.by).font(.system(size: 12, weight: .medium)).foregroundStyle(Color.cardGrey).lineLimit(1)
                Text(meet.name).font(.system(size: 18, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                if !meet.away.isEmpty { Text(meet.away).font(.system(size: 12, weight: .medium)).foregroundStyle(Color(card: "#b9c7d5")).lineLimit(1) }
            }
            Spacer(minLength: 0)
        }
    }
}

@available(iOS 16.2, *)
struct CardFriends: View {
    let state: LiveCardAttributes.ContentState
    var body: some View {
        HStack(alignment: .top, spacing: 4) {
            ForEach(Array(state.friends.enumerated()), id: \.offset) { _, f in
                column(f.name, f.line1, f.line2, f.old ? Color.cardGrey : Color(card: "#8ee8a9")) { RiderPicture(friend: f) }
            }
            if let more = state.more {
                column(more.l, more.s, "", Color.cardGrey) {
                    Text(more.n).font(.system(size: 12, weight: .bold)).frame(width: 30, height: 30).background(Circle().fill(.white.opacity(0.12))).overlay(Circle().strokeBorder(.white.opacity(0.35), lineWidth: 2))
                }
            }
        }
    }
    private func column<P: View>(_ name: String, _ line1: String, _ line2: String, _ color: Color, @ViewBuilder picture: () -> P) -> some View {
        VStack(spacing: 1) {
            picture()
            Text(name).font(.system(size: 12, weight: .bold)).lineLimit(1).padding(.top, 1)
            Text(line1).font(.system(size: 11)).foregroundStyle(color).lineLimit(line2.isEmpty ? 2 : 1).minimumScaleFactor(0.8).multilineTextAlignment(.center)
            if !line2.isEmpty { Text(line2).font(.system(size: 11)).foregroundStyle(color).lineLimit(1) }
        }.frame(maxWidth: .infinity).accessibilityElement(children: .combine)
    }
}

/// The whole card on the lock screen.
@available(iOS 16.2, *)
struct LiveCardView: View {
    let state: LiveCardAttributes.ContentState
    var isOld = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 7) {
                CardIcon()
                Text(state.mountain).font(.system(size: 13, weight: .bold)).lineLimit(1)
                Spacer(minLength: 6)
                if isOld { Text(state.old).font(.system(size: 11, weight: .semibold)).foregroundStyle(Color(card: "#ffc46b")).lineLimit(1).minimumScaleFactor(0.8) }
                else if let pill = state.pill { Text(pill).font(.system(size: 12, weight: .semibold)).lineLimit(1).padding(.horizontal, 9).padding(.vertical, 2).background(Capsule().fill(.white.opacity(0.15))) }
                else {
                    Circle().fill(Color(card: "#ff453a")).frame(width: 8, height: 8).accessibilityHidden(true)
                    Text(timerInterval: Date(timeIntervalSince1970: state.start)...Date(timeIntervalSince1970: state.start + 86400), countsDown: false)
                        .font(.system(size: 13, weight: .semibold)).monospacedDigit().foregroundStyle(Color(card: "#b9c7d5")).multilineTextAlignment(.trailing).frame(width: 58, alignment: .trailing)
                }
            }.frame(height: 20)
            if state.kind == "meet", let meet = state.meet {
                CardMeet(meet: meet).padding(.vertical, 7)
                line
                HStack(spacing: 4) {
                    ForEach(Array(state.friends.prefix(3).enumerated()), id: \.offset) { _, f in RiderPicture(friend: f, size: 26).accessibilityHidden(true) }
                    Text(meet.there).font(.system(size: 13)).lineLimit(1).minimumScaleFactor(0.8).padding(.leading, 5)
                    Spacer(minLength: 6)
                    SosButton(state: state, small: true)
                }.padding(.top, 7)
            } else if state.kind == "group" {
                CardFriends(state: state).padding(.vertical, 4)
                line
                HStack(spacing: 14) {
                    Text(state.runs).font(.system(size: 13, weight: .semibold))
                    ForEach(Array(state.stats.dropFirst().enumerated()), id: \.offset) { _, s in value(s, 13) }   // vertical, distance
                    Spacer(minLength: 0)
                    SosButton(state: state, small: true).fixedSize()
                }.lineLimit(1).minimumScaleFactor(0.7).padding(.top, 5)
            } else {
                HStack(spacing: 14) {
                    CardNow(state: state)
                    Spacer(minLength: 0)
                    SosButton(state: state)
                }.frame(height: 44).padding(.vertical, 8)
                line
                HStack(alignment: .top, spacing: 6) {
                    ForEach(Array(state.stats.enumerated()), id: \.offset) { _, s in
                        VStack(alignment: .leading, spacing: 0) {
                            value(s, 22)
                            Text(s.l).font(.system(size: 12)).foregroundStyle(Color.cardGrey)
                        }.lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity, alignment: .leading).accessibilityElement(children: .combine)
                    }
                }.padding(.top, 7)
            }
        }
        .foregroundStyle(.white).padding(.horizontal, 16).padding(.top, 10).padding(.bottom, 9)
        .dynamicTypeSize(.large)
    }
    private var line: some View { Rectangle().fill(.white.opacity(0.12)).frame(height: 1) }
    private func value(_ s: LiveCardAttributes.ContentState.Stat, _ size: CGFloat) -> some View {
        (Text(s.v).font(.system(size: size, weight: .bold)) + Text(s.u.isEmpty ? "" : " " + s.u).font(.system(size: size > 15 ? 12 : size, weight: .medium)).foregroundColor(.cardGrey))
    }
}

/// The card in the Apple Watch's Smart Stack: one name and one or two numbers, for a glance with gloves on. 152 by 69.5
/// points on the smallest watch. No SOS button: a tap anywhere on this card opens SkiWithMe on the watch, which has its own.
@available(iOS 16.2, *)
struct LiveCardSmall: View {
    let state: LiveCardAttributes.ContentState
    var isOld = false

    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if state.kind == "meet", let meet = state.meet {
                top(meet.name) { Image(systemName: "flag.fill").font(.system(size: 16)).foregroundStyle(Color(card: "#ff9f5a")).accessibilityHidden(true) }
                below(meet.away.isEmpty ? meet.there : meet.away)
            } else if state.kind == "group", let friend = state.friends.first {
                top(friend.name) { RiderPicture(friend: friend, size: 28).accessibilityHidden(true) }
                below([friend.line1, friend.line2].filter { !$0.isEmpty }.joined(separator: " · "), friend.old ? .cardGrey : Color(card: "#8ee8a9"))
            } else if let lift = state.lift {
                top(lift.name) { Text("↑").font(.system(size: 20, weight: .bold)).foregroundStyle(Color(card: "#ff9f5a")).accessibilityHidden(true) }
                if lift.left.isEmpty { day } else { below(lift.left) }
            } else {
                if let place = state.place { top(place.name) { RunSign(sym: place.sym, color: Color(card: place.color)) } } else { top(state.mountain) { CardIcon() } }
                day
            }
        }
        .foregroundStyle(.white).padding(.horizontal, 10).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    private func top<P: View>(_ name: String, @ViewBuilder sign: () -> P) -> some View {
        HStack(spacing: 6) {
            sign()
            ViewThatFits(in: .horizontal) {
                Text(name).font(.system(size: 19, weight: .bold)).lineLimit(1)
                Text(name).font(.system(size: 15, weight: .bold)).lineLimit(isOld ? 1 : 2).minimumScaleFactor(0.8)   // "to update" needs two lines of its own
            }
        }
    }
    /// Without news for 15 minutes the numbers may be wrong: the card says so in their place.
    private func below(_ text: String, _ color: Color = .white) -> some View {
        Text(isOld ? state.old : text).font(.system(size: isOld ? 14 : 17, weight: .semibold)).foregroundStyle(isOld ? Color(card: "#ffc46b") : color).lineLimit(isOld ? 2 : 1).minimumScaleFactor(0.7)
    }
    @ViewBuilder private var day: some View {
        if isOld { below("") } else {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                if state.stats.count > 1 { Text(state.stats[1].v + " " + state.stats[1].u).font(.system(size: 20, weight: .bold)) }   // vertical
                Text(state.runs).font(.system(size: 14, weight: .semibold)).foregroundStyle(Color.cardGrey)
            }.lineLimit(1).minimumScaleFactor(0.7)
        }
    }
}

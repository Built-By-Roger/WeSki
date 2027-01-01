// The other screens, reached from the bar under the map: Friends, Today, Directions and Emergency.
import SwiftUI
import WatchKit

enum Screen: Hashable {
    case menu, friends, today, directions, sos
}

// MARK: - menu

struct MenuView: View {
    @Binding var path: [Screen]
    var body: some View {
        // all four in view at once, whatever the size of the watch
        VStack(spacing: 3) {
            row(tr("Friends"), "person.2.fill", .friends)
            row(tr("Today"), "mountain.2.fill", .today)
            row(tr("Directions"), "arrow.turn.up.left", .directions)
            row(tr("Emergency"), "exclamationmark", .sos, Color(red: 0.65, green: 0.11, blue: 0.11))
        }
        .padding(.bottom, 9)   // the last row clear of the screen's round corners
        .ignoresSafeArea(edges: .bottom)
        .navigationTitle("SkiWithMe")
    }

    private func row(_ title: String, _ icon: String, _ to: Screen, _ color: Color = Color(red: 0.11, green: 0.14, blue: 0.17)) -> some View {
        Button { path.append(to) } label: {
            HStack(spacing: 10) {
                Image(systemName: icon).font(.system(size: 17, weight: .bold)).frame(width: 30)
                Text(title).font(.system(size: 16, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 8).frame(maxHeight: .infinity)
            .background(RoundedRectangle(cornerRadius: 14).fill(color))
        }
        .buttonStyle(.plain)
    }
}

// MARK: - directions

/// The big arrow for the next step.
struct TurnArrow: View {
    let nav: Directions
    let size: CGFloat
    var body: some View {
        let color = Color(hex: nav.onto?.color) ?? .ski
        Image(systemName: symbol).font(.system(size: size, weight: .heavy))
            .foregroundStyle(.white)
            .frame(width: size * 1.5, height: size * 1.5)
            .background(RoundedRectangle(cornerRadius: size * 0.35).fill(color))
            .overlay(RoundedRectangle(cornerRadius: size * 0.35).stroke(.white.opacity(Color.isDark(nav.onto?.color) ? 0.8 : 0), lineWidth: 1))
            .accessibilityHidden(true)
    }
    private var symbol: String {
        switch nav.icon {
        case "turn":
            let a = nav.turn ?? 0
            return abs(a) < 60 ? (a < 0 ? "arrow.up.left" : "arrow.up.right") : (a < 0 ? "arrow.turn.up.left" : "arrow.turn.up.right")
        case "lift": return "cablecar"
        case "walk": return "figure.walk"
        case "end": return "flag.checkered"
        default: return "arrow.up"
        }
    }
}

struct DirectionsView: View {
    @EnvironmentObject var model: WatchModel
    @Binding var path: [Screen]
    var body: some View {
        ScrollView {
            VStack(spacing: 5) {
                if let nav = model.snap?.nav {
                    if let problem = nav.problem {
                        Text(problem).font(.headline).foregroundStyle(.orange).multilineTextAlignment(.center)
                    } else {
                        HStack(spacing: 10) {
                            TurnArrow(nav: nav, size: 32)
                            if let left = nav.left {
                                Text(left).font(.system(size: 28, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.5)
                            }
                        }
                        if let onto = nav.onto, let words = words(nav) {
                            Text(words).font(.system(size: 13)).foregroundStyle(Color(white: 0.8))
                            HStack(spacing: 6) {
                                RatingChip(here: onto, size: 20)
                                Text(onto.name).font(.system(size: 17, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.7)
                            }
                        } else {
                            Text(nav.next).font(.system(size: 15, weight: .bold)).multilineTextAlignment(.center)
                        }
                        if let lift = nav.lift { LiftWaitLine(lift: lift) }
                    }
                    goal(nav)
                    if model.snap?.moving != true {
                        Button(tr("End directions")) { model.endDirections(); path = [] }.font(.footnote).padding(.top, 4)
                    }
                } else {
                    Text(tr("No directions right now. Tap a friend on the map, or choose a place on your iPhone."))
                        .font(.footnote).multilineTextAlignment(.center)
                    Button(tr("Friends")) { path.append(.friends) }.tint(.ski)
                }
                NoticeLine()
            }
            .frame(maxWidth: .infinity)
        }
        .navigationTitle(tr("Directions"))
    }

    private func words(_ nav: Directions) -> String? {
        switch nav.icon {
        case "on": return tr("Continue onto")
        case "turn":
            let a = nav.turn ?? 0
            return abs(a) < 60 ? (a < 0 ? tr("Bear left onto") : tr("Bear right onto")) : (a < 0 ? tr("Turn left onto") : tr("Turn right onto"))
        default: return nil
        }
    }

    /// Who or what the directions lead to, and how far it still is.
    private func goal(_ nav: Directions) -> some View {
        HStack(spacing: 7) {
            if let f = model.snap?.group?.friends.first(where: { $0.name == nav.to }) { FriendFace(friend: f, size: 26) }
            else { Image(systemName: "mappin.circle.fill").font(.system(size: 20)).foregroundStyle(.orange) }
            VStack(alignment: .leading, spacing: 0) {
                Text(nav.to).font(.system(size: 13, weight: .bold)).lineLimit(1)
                if !nav.meta.isEmpty { Text(nav.meta).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(1) }
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 9).padding(.vertical, 5)
        .background(RoundedRectangle(cornerRadius: 13).fill(Color(red: 0.11, green: 0.14, blue: 0.17)))
        .accessibilityElement(children: .combine)
    }
}

// MARK: - today

struct TodayView: View {
    @EnvironmentObject var model: WatchModel
    @Binding var path: [Screen]
    @State private var confirmStop = false
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 5) {
                if let s = model.snap, let st = s.stats {
                    Text(tr("Vertical")).font(.caption2).foregroundStyle(.secondary).padding(.leading, 6)
                    Text(st.vert).font(.system(size: 31, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6).padding(.leading, 5)
                    if let p = st.profile, p.count > 2 { Laps(heights: p).frame(height: 34).accessibilityHidden(true) }
                    Grid(horizontalSpacing: 5, verticalSpacing: 5) {
                        GridRow { box(tr("Runs"), "\(st.runs)"); box(tr("Lift rides"), "\(st.lifts)") }
                        GridRow { box(tr("Distance"), st.dist); box(tr("Top speed"), st.top) }
                    }
                    if s.groupDay {
                        Text(tr("Group ski day: it ends when you leave the group on your iPhone.")).font(.footnote).foregroundStyle(.secondary)
                    } else if s.tracking {
                        Button(role: .destructive) { confirmStop = true } label: { Label(tr("End & save"), systemImage: "stop.fill") }.padding(.top, 4)
                    }
                } else {
                    Text(tr("Your ski day")).font(.headline)
                    Text(tr("Start tracking on the map screen or on your iPhone to see runs, vertical and speed here."))
                        .font(.footnote).foregroundStyle(.secondary)
                    if model.snap?.resort != nil { Button(tr("Start tracking")) { model.start(); path = [] }.tint(.ski) }
                }
                NoticeLine()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(tr("Today"))
        .confirmationDialog(tr("End tracking and save this ski day?"), isPresented: $confirmStop, titleVisibility: .visible) {
            Button(tr("End and save"), role: .destructive) { model.stop(); path = [] }
            Button(tr("Keep tracking"), role: .cancel) {}
        }
    }

    private func box(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(label).font(.system(size: 11)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
            NumberText(text: value, size: 17).minimumScaleFactor(0.6)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 8).padding(.vertical, 4)
        .background(RoundedRectangle(cornerRadius: 11).fill(Color(red: 0.11, green: 0.14, blue: 0.17)))
        .accessibilityElement(children: .combine)
    }
}

/// The day's ups and downs, drawn as a mountain.
struct Laps: View {
    let heights: [Int]
    var body: some View {
        Canvas { c, size in
            var line = Path()
            for (i, h) in heights.enumerated() {
                let p = CGPoint(x: size.width * CGFloat(i) / CGFloat(heights.count - 1), y: 2 + (size.height - 4) * (1 - CGFloat(h) / 99))
                if i == 0 { line.move(to: p) } else { line.addLine(to: p) }
            }
            var fill = line
            fill.addLine(to: CGPoint(x: size.width, y: size.height))
            fill.addLine(to: CGPoint(x: 0, y: size.height))
            fill.closeSubpath()
            c.fill(fill, with: .linearGradient(Gradient(colors: [Color.ski.opacity(0.6), Color.ski.opacity(0.08)]), startPoint: .zero, endPoint: CGPoint(x: 0, y: size.height)))
            c.stroke(line, with: .color(.ski), style: StrokeStyle(lineWidth: 2, lineCap: .round, lineJoin: .round))
        }
    }
}

// MARK: - friends

struct FriendsView: View {
    @EnvironmentObject var model: WatchModel
    @Binding var path: [Screen]
    @Binding var target: Target?
    var body: some View {
        ScrollView {
            VStack(spacing: 4) {
                if let g = model.snap?.group {
                    if let meet = g.meet {
                        PersonRow(color: .orange.opacity(0.28), title: meet.name, under: line(meet.dist, meet.x, meet.y), press: { target = .meet; path = [] }) {
                            Image(systemName: "mappin.circle.fill").font(.system(size: 25)).foregroundStyle(.orange)
                        }
                    }
                    ForEach(g.friends) { f in
                        PersonRow(title: f.name, under: f.line, press: { target = .friend(f.id); path = [] }) { FriendFace(friend: f, size: 30) }
                    }
                    if g.friends.isEmpty { Text(tr("No one else in group {0} yet.", g.code)).font(.footnote).foregroundStyle(.secondary) }
                    if g.sharing == false {
                        Text(tr("You are not sharing your location. Turn it on in the Group tab on your iPhone.")).font(.footnote).foregroundStyle(.orange)
                    }
                } else {
                    Text(tr("Join or create a group in SkiWithMe on your iPhone to see your friends here.")).font(.footnote).foregroundStyle(.secondary)
                }
            }
        }
        .navigationTitle(tr("Friends"))
    }

    private func line(_ dist: String?, _ x: Double?, _ y: Double?) -> String {
        guard let dist else { return "" }
        if let me = model.snap?.pos, let x, let y { return whereabouts(dist, from: me, x: x, y: y) }
        return dist
    }

}

extension Friend {
    /// "0.2 mi · On Summit Quad", or when they were last seen.
    var line: String {
        if stale == true, let age { return [dist, tr("Last seen {0}", age)].compactMap { $0 }.joined(separator: " · ") }
        return [dist, what].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · ")
    }
}

/// One person (or the meeting point) in a list.
struct PersonRow<Icon: View>: View {
    var color = Color(red: 0.11, green: 0.14, blue: 0.17)
    let title: String
    let under: String
    let press: () -> Void
    @ViewBuilder let icon: () -> Icon
    var body: some View {
        Button(action: press) {
            HStack(spacing: 8) {
                icon().frame(width: 32)
                VStack(alignment: .leading, spacing: 0) {
                    Text(title).font(.system(size: 15, weight: .bold)).lineLimit(1).minimumScaleFactor(0.75)
                    if !under.isEmpty { Text(under).font(.system(size: 12)).foregroundStyle(Color(white: 0.75)).lineLimit(1).minimumScaleFactor(0.8) }
                }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 7).frame(minHeight: 42)
            .background(RoundedRectangle(cornerRadius: 14).fill(color))
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
    }
}

/// Everyone in a shared bubble, listed over the see-through map: choose whom to find. The crown scrolls it. The bar with
/// the run and the day's numbers stays in view under it.
struct PickFriend: View {
    @EnvironmentObject var model: WatchModel
    let ids: [String]
    /// The chosen friend, or nil when it was closed.
    let done: (String?) -> Void
    @FocusState private var focused: Bool
    var body: some View {
        ScrollView {
            VStack(spacing: 4) {
                ForEach((model.snap?.group?.friends ?? []).filter { ids.contains($0.id) }) { f in
                    PersonRow(color: .black.opacity(0.78), title: f.name, under: f.line, press: { done(f.id) }) { FriendFace(friend: f, size: 28) }
                }
            }
            .padding(.horizontal, 8).padding(.vertical, 3)
        }
        .focused($focused)
        .onAppear { focused = true }
        .background(LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .black.opacity(0.35), location: 0.12)], startPoint: .top, endPoint: .bottom)
            .contentShape(Rectangle()).onTapGesture { done(nil) })
        .accessibilityAddTraits(.isModal)
    }
}

// MARK: - emergency

struct SosView: View {
    @EnvironmentObject var model: WatchModel
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 4) {
                if let e = model.snap?.sos {
                    let first = e.general.first { $0.phone == e.main } ?? e.general.first
                    if let p = e.patrol { CallButton(title: tr("Ski patrol"), number: p, primary: true) }
                    if let first {
                        CallButton(title: e.patrol == nil ? tr("Call {0}", first.phone) : tr("Not sure? Call {0}", first.phone), number: first, primary: e.patrol == nil)
                    }
                    whereIAm(e)
                    ForEach(e.general.filter { $0 != first }, id: \.self) { CallButton(title: $0.label, number: $0, primary: false) }
                    if let h = e.patrol?.hours { Text(tr("Hours: {0}", h)).font(.caption2).foregroundStyle(.secondary) }
                } else {
                    Text(tr("If someone is hurt, call your local emergency number.")).font(.footnote.weight(.semibold))
                    CallButton(title: tr("USA and Canada"), number: PhoneNumber(label: tr("USA and Canada"), phone: "911", tel: "911"), primary: true)
                    CallButton(title: tr("Europe"), number: PhoneNumber(label: tr("Europe"), phone: "112", tel: "112"), primary: true)
                }
                Text(tr("Pressing Call opens the watch's phone. SkiWithMe contacts no one for you. You can also hold the side button for the watch's own Emergency SOS, or tell any lift attendant."))
                    .font(.caption2).foregroundStyle(.secondary).padding(.top, 4)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(tr("Emergency"))
    }

    @ViewBuilder private func whereIAm(_ e: Emergency) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            if let c = e.coords {
                Text(tr("Your position")).font(.system(size: 11)).foregroundStyle(Color(white: 0.72))
                if let near = e.near, !near.isEmpty { Text(near).font(.system(size: 13, weight: .bold)).lineLimit(2).minimumScaleFactor(0.8) }
                Text(c).font(.system(size: 11).monospacedDigit()).foregroundStyle(Color(white: 0.8))
                if let old = e.old { Text(old).font(.caption2).foregroundStyle(.orange) }
            } else {
                Text(tr("Position not known yet: describe the run, lift or sign nearest to you.")).font(.caption2)
            }
        }
        .padding(.horizontal, 12)   // clear of the screen's round corners
        .accessibilityElement(children: .combine)
    }
}

// The watch's screens. One big number per screen, two taps at most to anything, plain words.
import SwiftUI
import WatchKit

// MARK: - pieces

extension Color {
    /// "#1fa750" → a colour; anything else → nil.
    init?(hex: String?) {
        guard let hex, hex.count == 7, hex.hasPrefix("#"), let v = UInt32(hex.dropFirst(), radix: 16) else { return nil }
        self.init(red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
    }
    static let ski = Color(red: 0.18, green: 0.71, blue: 0.65)   // the app's teal
    static let sos = Color(red: 0.86, green: 0.15, blue: 0.15)
}

/// The run's rating symbol in its colour (black runs get a light ring, so they show on the black screen).
struct RatingChip: View {
    let here: Here
    var body: some View {
        let color = Color(hex: here.color) ?? .gray
        Text(here.kind == "lift" ? "↑" : (here.sym ?? "●"))
            .font(.system(size: 13, weight: .heavy))
            .foregroundStyle(.white)
            .frame(minWidth: 24, minHeight: 24)
            .padding(.horizontal, 2)
            .background(RoundedRectangle(cornerRadius: 6).fill(color))
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(.white.opacity(isDark(here.color) ? 0.8 : 0), lineWidth: 1))
            .accessibilityHidden(true)
    }
    private func isDark(_ hex: String?) -> Bool {
        guard let hex, let v = UInt32(hex.dropFirst(), radix: 16) else { return false }
        let r = Double((v >> 16) & 0xff), g = Double((v >> 8) & 0xff), b = Double(v & 0xff)
        return 0.299 * r + 0.587 * g + 0.114 * b < 60
    }
}

/// An arrow pointing toward a compass bearing, north up (the watch does not know which way you face).
struct BearingArrow: View {
    let deg: Int?
    var size: CGFloat = 18
    var body: some View {
        if let deg {
            Image(systemName: "location.north.fill")
                .font(.system(size: size, weight: .bold))
                .rotationEffect(.degrees(Double(deg)))
                .accessibilityHidden(true)
        }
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
                .font(.footnote).foregroundStyle(.orange)
        } else if !model.reachable && model.snap == nil {
            Text(tr("iPhone not reachable")).font(.footnote).foregroundStyle(.orange)
        }
    }
}

func ageText(_ s: TimeInterval) -> String {
    if s < 120 { return tr("{0} s", "\(Int(s))") }
    if s < 7200 { return tr("{0} min", "\(Int(s / 60))") }
    return tr("{0} h", "\(Int(s / 3600))")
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

// MARK: - Now

struct NowView: View {
    @EnvironmentObject var model: WatchModel
    let now: Date
    @State private var confirmStop = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                if let s = model.snap, s.resort != nil {
                    header(s)
                    if let nav = s.nav { DirectionsCard(nav: nav) }
                    hereLine(s)
                    if s.nav == nil, let lift = s.lift { LiftWaitLine(lift: lift) }
                    speedBlock(s)
                    trackButton(s)
                } else {
                    Text("SkiWithMe").font(.title3.bold())
                    Text(tr("Open a mountain in SkiWithMe on your iPhone. Its run, speed, friends and emergency numbers show here."))
                        .font(.footnote).foregroundStyle(.secondary)
                }
                NoticeLine()
                LinkLine(now: now)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(tr("Now"))
        .confirmationDialog(tr("End tracking and save this ski day?"), isPresented: $confirmStop, titleVisibility: .visible) {
            Button(tr("End and save"), role: .destructive) { model.stop() }
            Button(tr("Keep tracking"), role: .cancel) {}
        }
    }

    private func header(_ s: Snapshot) -> some View {
        HStack {
            Text(s.resort ?? "").font(.headline).lineLimit(1)
            Spacer(minLength: 4)
            NavigationLink { SosView() } label: {
                Text("SOS").font(.caption.bold()).padding(.horizontal, 6).padding(.vertical, 2)
                    .background(Capsule().fill(Color.sos)).foregroundStyle(.white)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(tr("Emergency"))
        }
        .padding(.trailing, 8)   // clear of the page and scroll marks on the right edge
    }

    @ViewBuilder
    private func hereLine(_ s: Snapshot) -> some View {
        if let here = s.here {
            HStack(spacing: 6) {
                RatingChip(here: here)
                Text(here.kind == "lift" ? tr("On {0}", here.name) : here.name).font(.body.weight(.semibold)).lineLimit(2)
            }
            .accessibilityElement(children: .combine)
        } else if s.track?.gps == false {
            Text(tr("Waiting for GPS on your iPhone")).font(.footnote).foregroundStyle(.secondary)
        }
    }

    @ViewBuilder
    private func speedBlock(_ s: Snapshot) -> some View {
        if let speed = s.speed {
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(speed).font(.system(size: 40, weight: .bold, design: .rounded)).monospacedDigit()
                Text(s.speedUnit ?? "").font(.footnote).foregroundStyle(.secondary)
            }
            .accessibilityElement(children: .combine)
        }
        if let st = s.stats {
            Text("\(st.vert) · \(runsText(st.runs))").font(.footnote).foregroundStyle(.secondary)
        }
    }

    @ViewBuilder
    private func trackButton(_ s: Snapshot) -> some View {
        if !s.tracking {
            Button { model.start() } label: { Label(tr("Start tracking"), systemImage: "play.fill") }
                .tint(.ski)
        } else if s.groupDay {
            Text(tr("Group ski day: it ends when you leave the group on your iPhone.")).font(.footnote).foregroundStyle(.secondary)
        } else {
            Button(role: .destructive) { confirmStop = true } label: { Label(tr("End & save"), systemImage: "stop.fill") }
        }
    }
}

/// Directions started on the phone: where to, the next step, and End.
struct DirectionsCard: View {
    @EnvironmentObject var model: WatchModel
    let nav: Directions
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(tr("To {0}", nav.to)).font(.caption).foregroundStyle(.secondary).lineLimit(1)
            if let problem = nav.problem {
                Text(problem).font(.footnote.weight(.semibold)).foregroundStyle(.orange)
            } else {
                if let left = nav.left { Text(tr("In {0}", left)).font(.caption.weight(.bold)).foregroundStyle(Color.ski) }
                Text(nav.next).font(.body.weight(.semibold)).fixedSize(horizontal: false, vertical: true)
                if !nav.meta.isEmpty { Text(nav.meta).font(.caption2).foregroundStyle(.secondary) }
                if let lift = nav.lift { LiftWaitLine(lift: lift) }
            }
            Button(tr("End directions")) { model.endDirections() }.font(.footnote)
        }
        .padding(8)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.ski.opacity(0.22)))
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

/// While skiing fast: speed and the next step only, readable at a glance (the phone's motion lock rules).
struct MovingView: View {
    let snap: Snapshot
    var body: some View {
        VStack(spacing: 6) {
            Text(snap.speed ?? "–").font(.system(size: 56, weight: .bold, design: .rounded)).monospacedDigit()
                .minimumScaleFactor(0.6)
            Text(snap.speedUnit ?? "").font(.footnote).foregroundStyle(.secondary)
            if let nav = snap.nav, nav.problem == nil {
                if let left = nav.left { Text(tr("In {0}", left)).font(.title3.bold()).foregroundStyle(Color.ski) }
                Text(nav.next).font(.headline).multilineTextAlignment(.center).lineLimit(3).minimumScaleFactor(0.7)
            } else if let here = snap.here {
                Text(here.name).font(.headline).lineLimit(2).multilineTextAlignment(.center)
            }
        }
        .padding(.horizontal, 4)
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Today

struct TodayView: View {
    @EnvironmentObject var model: WatchModel
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                if let st = model.snap?.stats {
                    stat(tr("Vertical"), st.vert, big: true)
                    HStack {
                        stat(tr("Runs"), "\(st.runs)")
                        Spacer()
                        stat(tr("Lift rides"), "\(st.lifts)")
                    }
                    stat(tr("Distance"), st.dist)
                    stat(tr("Top speed"), st.top)
                    stat(tr("Ski time"), st.time)
                } else {
                    Text(tr("Your ski day")).font(.headline)
                    Text(tr("Start tracking on the Now screen or on your iPhone to see runs, vertical and speed here."))
                        .font(.footnote).foregroundStyle(.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(tr("Today"))
    }

    private func stat(_ label: String, _ value: String, big: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(label).font(.caption2).foregroundStyle(.secondary)
            Text(value).font(big ? .system(size: 30, weight: .bold, design: .rounded) : .title3.weight(.semibold)).monospacedDigit()
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Friends

struct FriendsView: View {
    @EnvironmentObject var model: WatchModel
    let now: Date
    var body: some View {
        Group {
            if let g = model.snap?.group {
                List {
                    if let meet = g.meet {
                        NavigationLink { MeetDetail(meet: meet) } label: {
                            HStack {
                                Image(systemName: "mappin.circle.fill").foregroundStyle(.orange)
                                VStack(alignment: .leading) {
                                    Text(meet.name).lineLimit(1)
                                    if let d = meet.dist { Text("\(d) \(meet.dir ?? "")").font(.caption2).foregroundStyle(.secondary) }
                                }
                                Spacer()
                                BearingArrow(deg: meet.deg, size: 14)
                            }
                        }
                    }
                    if g.friends.isEmpty {
                        Text(tr("No one else in group {0} yet.", g.code)).font(.footnote).foregroundStyle(.secondary)
                    }
                    ForEach(g.friends) { f in
                        NavigationLink { FriendDetail(friend: f) } label: { FriendRow(friend: f) }
                    }
                    if g.sharing == false {
                        Text(tr("You are not sharing your location. Turn it on in the Group tab on your iPhone."))
                            .font(.footnote).foregroundStyle(.orange)
                    }
                }
            } else {
                ScrollView {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(tr("Friends")).font(.headline)
                        Text(tr("Join or create a group in SkiWithMe on your iPhone to see your friends here."))
                            .font(.footnote).foregroundStyle(.secondary)
                    }
                }
            }
        }
        .navigationTitle(tr("Friends"))
    }
}

struct FriendRow: View {
    let friend: Friend
    var body: some View {
        HStack(spacing: 6) {
            Circle().fill(Color(hex: friend.color) ?? .ski).frame(width: 10, height: 10)
            VStack(alignment: .leading, spacing: 0) {
                Text(friend.name).lineLimit(1)
                if let d = friend.dist {
                    Text("\(d) \(friend.dir ?? "")").font(.caption2).foregroundStyle(friend.stale == true ? .orange : .secondary)
                }
                if let w = friend.what, !w.isEmpty {
                    Text(w).font(.caption2).foregroundStyle(.secondary).lineLimit(2)
                }
            }
            Spacer(minLength: 2)
            BearingArrow(deg: friend.deg, size: 14).opacity(friend.stale == true ? 0.5 : 1)
        }
        .accessibilityElement(children: .combine)
    }
}

struct FriendDetail: View {
    @EnvironmentObject var model: WatchModel
    let friend: Friend
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                BearingArrow(deg: friend.deg, size: 40).foregroundStyle(Color(hex: friend.color) ?? .ski)
                if let d = friend.dist {
                    Text(d).font(.system(size: 30, weight: .bold, design: .rounded))
                    Text(tr("{0} · north is up", friend.dir ?? "")).font(.caption2).foregroundStyle(.secondary)
                }
                if let w = friend.what, !w.isEmpty { Text(w).font(.footnote) }
                if let age = friend.age {
                    Text(friend.stale == true ? tr("Last seen {0}", age) : tr("Updated {0}", age))
                        .font(.caption2).foregroundStyle(friend.stale == true ? .orange : .secondary)
                }
                Button { model.goTo(friend) } label: { Label(tr("Go to {0}", friend.name), systemImage: "arrow.triangle.turn.up.right.diamond.fill") }
                    .tint(.ski)
                NoticeLine()
            }
        }
        .navigationTitle(friend.name)
    }
}

struct MeetDetail: View {
    @EnvironmentObject var model: WatchModel
    let meet: MeetingPoint
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                BearingArrow(deg: meet.deg, size: 40).foregroundStyle(.orange)
                if let d = meet.dist { Text(d).font(.system(size: 30, weight: .bold, design: .rounded)) }
                Text(meet.name).font(.footnote).multilineTextAlignment(.center)
                Button { model.goToMeetingPoint() } label: { Label(tr("Go to meeting point"), systemImage: "mappin") }
                    .tint(.orange)
                NoticeLine()
            }
        }
        .navigationTitle(tr("Meeting point"))
    }
}

// MARK: - Emergency

struct SosView: View {
    @EnvironmentObject var model: WatchModel
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                if let e = model.snap?.sos {
                    Text(tr("If someone is hurt, call for help. If unsure who to call, call {0}.", e.main))
                        .font(.footnote.weight(.semibold))
                    if let p = e.patrol {
                        Text(tr("Ski patrol")).font(.caption2).foregroundStyle(.secondary)
                        CallButton(number: p, primary: true)
                        if let h = p.hours { Text(tr("Hours: {0}", h)).font(.caption2).foregroundStyle(.secondary) }
                    }
                    Text(tr("Emergency numbers")).font(.caption2).foregroundStyle(.secondary)
                    ForEach(e.general, id: \.self) { n in CallButton(number: n, primary: e.patrol == nil && n.phone == e.main) }
                    if let c = e.coords {
                        Text(tr("Your position")).font(.caption2).foregroundStyle(.secondary)
                        Text(c).font(.footnote.monospacedDigit())
                        if let near = e.near, !near.isEmpty { Text(near).font(.caption2) }
                        if let old = e.old { Text(old).font(.caption2).foregroundStyle(.orange) }
                    } else {
                        Text(tr("Position not known yet: describe the run, lift or sign nearest to you.")).font(.caption2)
                    }
                } else {
                    Text(tr("If someone is hurt, call your local emergency number.")).font(.footnote.weight(.semibold))
                    CallButton(number: PhoneNumber(label: tr("USA and Canada"), phone: "911", tel: "911"), primary: true)
                    CallButton(number: PhoneNumber(label: tr("Europe"), phone: "112", tel: "112"), primary: false)
                }
                Text(tr("Pressing Call opens the watch's phone. SkiWithMe contacts no one for you. You can also hold the side button for the watch's own Emergency SOS, or tell any lift attendant."))
                    .font(.caption2).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .navigationTitle(tr("Emergency"))
    }
}

struct CallButton: View {
    let number: PhoneNumber
    let primary: Bool
    var body: some View {
        Button {
            if let url = URL(string: "tel:\(number.tel)") { WKApplication.shared().openSystemURL(url) }
        } label: {
            VStack(alignment: .leading, spacing: 0) {
                Text(tr("Call {0}", number.phone)).font(.body.bold())
                Text(number.label).font(.caption2).lineLimit(2)
            }
            .multilineTextAlignment(.leading)
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .buttonStyle(.borderedProminent)
        .buttonBorderShape(.roundedRectangle(radius: 14))   // the default capsule cuts into three lines of text
        .tint(primary ? .sos : .gray)
        .accessibilityLabel(tr("Call {0}, {1}", number.label, number.phone))
    }
}

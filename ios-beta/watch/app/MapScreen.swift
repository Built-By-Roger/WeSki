// The main screen: the mountain with you in the middle, downhill (or the way the lift goes) at the top. The crown zooms
// out to the whole mountain, a finger slides the map, and the round button brings you back.
import SwiftUI

/// What "find a friend" is looking for.
enum Target: Equatable {
    case friend(String)
    case meet
}

struct MapScreen: View {
    @EnvironmentObject var model: WatchModel
    @Environment(\.isLuminanceReduced) private var dimmed
    let now: Date
    @Binding var path: [Screen]
    @Binding var target: Target?

    /// 1 = close, 0 = the whole mountain: turning the crown up zooms in.
    @State private var crown = 1 - DemoData.zoom
    /// The map point a finger slid to; nil = follow me.
    @State private var look: CGPoint?
    @State private var slideFrom: MapCamera?
    /// The map's direction, counted on without a jump at north.
    @State private var heading = 0.0
    /// The friends of a shared bubble that was tapped, to choose one from.
    @State private var picking: [String]? = DemoData.picking

    private var snap: Snapshot? { model.snap }
    private var zoom: Double { min(1, max(0, 1 - crown)) }
    /// Skiing fast: the map follows, but cannot be moved (the phone's motion lock).
    private var locked: Bool { snap?.moving == true && (snap?.age(now) ?? 99) < 30 }
    /// Everything is in view: the bar makes room.
    private var wide: Bool { target == nil && snap?.nav == nil && snap?.tracking == true && zoom > 0.97 }

    var body: some View {
        GeometryReader { g in
            let size = CGSize(width: g.size.width + g.safeAreaInsets.leading + g.safeAreaInsets.trailing,
                              height: g.size.height + g.safeAreaInsets.top + g.safeAreaInsets.bottom)
            let top = max(22, g.safeAreaInsets.top), bar = barHeight(size)
            let free = CGRect(x: 0, y: top, width: size.width, height: max(40, size.height - top - bar))
            ZStack(alignment: .topLeading) {
                MountainMap.flatGround
                if let map = model.map { mountain(map, free) }
                if let picking, !locked {
                    PickFriend(ids: picking) { id in
                        self.picking = nil
                        if let id { target = .friend(id) }
                    }
                    .frame(width: free.width, height: free.height)
                    .offset(y: free.minY)
                }
                VStack(spacing: 4) {
                    Spacer(minLength: model.map == nil ? top + 2 : 0)
                    if model.map == nil { waiting }
                    HStack {
                        Spacer()
                        if (look != nil || zoom > 0.9) && me != nil && picking == nil && !locked { recenter }
                    }
                    .padding(.trailing, 7)
                    message
                    BottomBar(target: $target, path: $path, now: now, wide: wide, locked: locked)
                        .frame(width: size.width, height: bar)
                        .background(Color.black.opacity(0.86))
                }
                .frame(width: size.width, height: size.height)
                if picking != nil && !locked {
                    // between SOS and the clock, so the list and the bar stay whole
                    Button { picking = nil } label: {
                        Image(systemName: "xmark").font(.system(size: 13, weight: .heavy)).foregroundStyle(.white)
                            .frame(width: 26, height: 26).background(Circle().fill(Color(white: 0.3)))
                            .padding(9).contentShape(Rectangle()).padding(-9)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(tr("Close"))
                    .frame(width: size.width, alignment: .center)
                    .padding(.top, max(2, top - 30))
                }
                SosPill { path = [.sos] }
                    .padding(.leading, size.width * 0.085)
                    .padding(.top, max(4, top - 27))
            }
            .frame(width: size.width, height: size.height)
            .ignoresSafeArea()
        }
        .focusable(!locked && picking == nil)   // the crown scrolls the list while it is open
        .digitalCrownRotation($crown, from: 0, through: 1, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: false)
        .onAppear { heading = snap?.pos?.up ?? 0 }
        .onChange(of: snap?.at) { _, _ in
            guard let up = snap?.pos?.up else { return }
            heading = unwound(up, from: heading)
        }
        .onChange(of: snap?.moving) { _, moving in if moving == true { look = nil; slideFrom = nil; picking = nil } }
        .onChange(of: snap?.map) { _, _ in look = nil; crown = 1 }
        .onChange(of: target) { _, _ in look = nil; crown = 1 }
    }

    private func barHeight(_ size: CGSize) -> CGFloat {
        if snap?.resort == nil && target == nil { return 24 }
        let full = min(66, max(56, size.height * 0.28))
        if target != nil || snap?.tracking != true { return full + 6 }
        return wide ? 30 : full
    }

    // MARK: the map

    private var me: CGPoint? { snap?.pos.map { CGPoint(x: $0.x, y: $0.y) } }

    private func camera(_ map: MountainMap, _ free: CGRect) -> MapCamera {
        // no position: the whole mountain
        let middle = look ?? me ?? CGPoint(x: map.ground.midX, y: map.ground.midY)
        let close = me == nil && look == nil ? 1 : zoom
        let view = MapCamera.looking(at: middle, heading: heading, zoom: close, map: map, keep: me, free: free.size)
        guard look == nil, target == nil, me != nil, let nav = snap?.nav, nav.line != nil, !nav.arrived else { return view }
        // directions: you stand lower, so that most of the map shows the way ahead
        return .looking(at: view.slid(by: CGSize(width: 0, height: free.height * 0.24 * (1 - close))), heading: heading, zoom: close, map: map, keep: me, free: free.size)
    }

    private func mountain(_ map: MountainMap, _ free: CGRect) -> some View {
        let view = camera(map, free)
        return MapCanvas(content: content(map), camera: view, me: me, zoom: me == nil && look == nil ? 1 : zoom, free: free, tap: tapped)
            .animation(dimmed ? nil : .linear(duration: 1.9), value: snap?.at)
            .gesture(
                DragGesture(minimumDistance: 6)
                    .onChanged { drag in
                        guard !locked else { return }
                        if slideFrom == nil { slideFrom = view }
                        guard let from = slideFrom else { return }
                        // held inside the map, so sliding past an edge does not have to be undone
                        let held = MapCamera.looking(at: from.slid(by: drag.translation), heading: heading, zoom: zoom, map: map, keep: me, free: free.size)
                        look = CGPoint(x: held.x, y: held.y)
                    }
                    .onEnded { _ in slideFrom = nil })
            .onAppear {
                if let d = DemoData.slide { look = view.slid(by: d) }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(tr("Map of {0}", snap?.resort ?? map.name))
    }

    private func content(_ map: MountainMap) -> MapContent {
        let here = snap?.here, all = (snap?.group?.friends ?? []).filter { $0.x != nil }
        var c = MapContent(map: map, run: here?.kind == "run" ? here?.id : nil, lift: here?.kind == "lift" ? here?.id : nil)
        c.old = (snap?.age(now) ?? 0) > 60
        let meet = snap?.group?.meet.flatMap { m in m.x.flatMap { x in m.y.map { CGPoint(x: x, y: $0) } } }
        c.friends = picking == nil ? all : []   // the list over the map names them
        c.meet = meet
        switch target {
        case .friend(let id):
            c.found = id
            if let f = all.first(where: { $0.id == id }), let x = f.x, let y = f.y { c.link = CGPoint(x: x, y: y) }
        case .meet: c.link = meet
        case nil: break
        }
        if target == nil, let nav = snap?.nav, !nav.arrived {
            c.route = nav.line.map { MountainMap.line($0) }
            c.turn = nav.at.map { CGPoint(x: $0.x, y: $0.y) }
            c.turnColor = Color(hex: nav.onto?.color) ?? .ski
        }
        return c
    }

    private func tapped(_ b: MapBubble) {
        guard !locked, picking == nil else { return }
        if b.friends.count == 1 { target = .friend(b.friends[0].id) } else { picking = b.friends.map(\.id) }
    }

    // MARK: what lies over it

    private var recenter: some View {
        Button {
            withAnimation(.easeInOut(duration: 0.3)) { look = nil; crown = 1 }
        } label: {
            CrosshairMark()
                .frame(width: 23, height: 23)
                .foregroundStyle(Color(red: 0.05, green: 0.5, blue: 0.45))
                .frame(width: 32, height: 32)
                .background(Circle().fill(.white).shadow(color: .black.opacity(0.6), radius: 2))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tr("Back to where I am"))
    }

    @ViewBuilder private var waiting: some View {
        Text(snap?.resort == nil ? tr("Open a mountain in SkiWithMe on your iPhone.")
             : tr("Getting the map from your iPhone…"))
            .font(.system(size: 15, weight: .semibold)).multilineTextAlignment(.center).padding(.horizontal, 14)
        Spacer(minLength: 0)
    }

    @ViewBuilder private var message: some View {
        VStack(spacing: 2) {
            NoticeLine()
            if model.map != nil && snap?.pos == nil && snap?.track?.gps == false {
                Text(snap?.track?.ask == true ? tr("Answer the question on your iPhone") : tr("Waiting for GPS on your iPhone")).font(.footnote)
            }
            LinkLine(now: now)
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, 10)
        .shadow(color: .black, radius: 2)
    }
}

/// The app's "my location" symbol (index.html, data-act="locate").
struct CrosshairMark: View {
    var body: some View {
        Canvas { c, size in
            let k = size.width / 24
            func ring(_ r: Double) -> Path { Path(ellipseIn: CGRect(x: (12 - r) * k, y: (12 - r) * k, width: 2 * r * k, height: 2 * r * k)) }
            c.fill(ring(3.6), with: .foreground)
            c.stroke(ring(8), with: .foreground, lineWidth: 2 * k)
            var lines = Path()
            for (a, b) in [((12.0, 1.0), (12.0, 5.0)), ((12.0, 19.0), (12.0, 23.0)), ((1.0, 12.0), (5.0, 12.0)), ((19.0, 12.0), (23.0, 12.0))] {
                lines.move(to: CGPoint(x: a.0 * k, y: a.1 * k))
                lines.addLine(to: CGPoint(x: b.0 * k, y: b.1 * k))
            }
            c.stroke(lines, with: .foreground, style: StrokeStyle(lineWidth: 2 * k, lineCap: .round))
        }
    }
}

struct SosPill: View {
    let press: () -> Void
    var body: some View {
        Button(action: press) {
            Text(verbatim: "SOS").font(.system(size: 12, weight: .heavy)).foregroundStyle(.white)
                .padding(.horizontal, 8).frame(height: 20)
                .background(Capsule().fill(Color.sos))
                .padding(12)   // a larger place to press than it looks
                .contentShape(Rectangle())
                .padding(-12)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(tr("Emergency"))
    }
}

/// Text with its numbers bold and its units small: "8,420 ft".
struct NumberText: View {
    let text: String
    var size: CGFloat = 13
    var body: some View {
        var out = Text(verbatim: "")
        for part in NumberText.parts(text) {
            out = out + Text(verbatim: part.text)
                .font(.system(size: part.number ? size : size - 2, weight: part.number ? .bold : .medium))
                .foregroundColor(part.number ? .white : Color(white: 0.78))
        }
        return out.lineLimit(1)
    }
    static func parts(_ s: String) -> [(text: String, number: Bool)] {
        var out: [(text: String, number: Bool)] = []
        for ch in s {
            let number = ch.isNumber || ((ch == "," || ch == ".") && out.last?.number == true)
            if let last = out.last, last.number == number { out[out.count - 1].text.append(ch) } else { out.append((String(ch), number)) }
        }
        return out
    }
}

/// The bar under the map. Tap it or swipe it up for the other screens.
struct BottomBar: View {
    @EnvironmentObject var model: WatchModel
    @Binding var target: Target?
    @Binding var path: [Screen]
    let now: Date
    let wide: Bool
    let locked: Bool

    var body: some View {
        if let target { finding(target) } else { opens(menu) }
    }

    private func opens(_ content: some View) -> some View {
        VStack(spacing: 2) {
            Capsule().fill(.white.opacity(0.55)).frame(width: 26, height: 3).padding(.top, 4)
            content.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .padding(.bottom, wide ? 5 : 7)
        .contentShape(Rectangle())
        .onTapGesture { open() }
        .gesture(DragGesture(minimumDistance: 8).onEnded { if $0.translation.height < -10 { open() } })
        .accessibilityElement(children: .contain)
        .accessibilityAction(named: tr("More screens")) { open() }
    }

    private func open() {
        guard !locked else { return }
        path = model.snap?.nav != nil ? [.directions] : [.menu]
    }

    @ViewBuilder private var menu: some View {
        if let s = model.snap {
            if let nav = s.nav, nav.problem == nil {
                HStack(spacing: 8) {
                    TurnArrow(nav: nav, size: 26)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(nav.left ?? nav.next).font(.system(size: 17, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(nav.onto?.name ?? tr("To {0}", nav.to)).font(.system(size: 12)).foregroundStyle(Color(white: 0.8)).lineLimit(1)
                    }
                }
                .padding(.horizontal, 16)
            } else if wide {
                Text(s.resort ?? "").font(.system(size: 13, weight: .bold)).lineLimit(1).padding(.horizontal, 24)
            } else if !s.tracking {
                VStack(spacing: 3) {
                    title(s)
                    if s.resort != nil {
                        Button { model.start() } label: { Pill(text: tr("Start tracking"), color: .ski) }.buttonStyle(.plain)
                    }
                }
            } else if let here = s.here, here.kind == "lift" {
                HStack(spacing: 8) {
                    RatingChip(here: here)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(here.name).font(.system(size: 16, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                        if let m = here.mins {
                            Text(here.down == true ? tr("{0} min to the bottom", "\(m)") : tr("{0} min to the top", "\(m)"))
                                .font(.system(size: 12)).foregroundStyle(Color(white: 0.8))
                        }
                    }
                }
                .padding(.horizontal, 11)
                .accessibilityElement(children: .combine)
            } else {
                VStack(spacing: 2) {
                    title(s)
                    if let st = s.stats {
                        // all three the same size, the largest that fits
                        ViewThatFits(in: .horizontal) {
                            numbers(st, 13)
                            numbers(st, 12)
                            numbers(st, 11)
                            numbers(st, 10).minimumScaleFactor(0.7)
                        }
                        .padding(.horizontal, 10)
                        .accessibilityElement(children: .combine)
                    }
                }
            }
        }
    }

    private func numbers(_ st: DayStats, _ size: CGFloat) -> some View {
        HStack(spacing: 0) {
            NumberText(text: runsText(st.runs), size: size)
            Spacer(minLength: 5)
            NumberText(text: st.vert, size: size)
            Spacer(minLength: 5)
            NumberText(text: st.dist, size: size)
        }
    }

    private func title(_ s: Snapshot) -> some View {
        HStack(spacing: 6) {
            if let here = s.here { RatingChip(here: here, size: 18) }
            Text(s.here?.name ?? s.resort ?? "SkiWithMe").font(.system(size: 15, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.65)
        }
        .padding(.horizontal, 12)
        .accessibilityElement(children: .combine)
    }

    // MARK: finding a friend or the meeting point

    private func finding(_ target: Target) -> some View {
        VStack(spacing: 5) {
            Text(place(target)).font(.system(size: 15, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6).padding(.horizontal, 10)
            HStack(spacing: 6) {
                Button { self.target = nil } label: {
                    Image(systemName: "xmark").font(.system(size: 12, weight: .bold)).frame(width: 28, height: 28)
                        .background(Circle().fill(Color(white: 0.25)))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(tr("Close"))
                Button {
                    switch target {
                    case .friend(let id): if let f = model.snap?.group?.friends.first(where: { $0.id == id }) { model.goTo(f) }
                    case .meet: model.goToMeetingPoint()
                    }
                    self.target = nil
                } label: { Pill(text: tr("Take me there"), color: .ski) }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 12)
        }
        .padding(.top, 6)
        .padding(.bottom, 8)
    }

    private func place(_ target: Target) -> String {
        let s = model.snap
        switch target {
        case .friend(let id):
            guard let f = s?.group?.friends.first(where: { $0.id == id }) else { return tr("No position") }
            guard let d = f.dist else { return f.what ?? tr("No position") }
            guard f.stale != true else { return [d, f.age.map { tr("Last seen {0}", $0) }].compactMap { $0 }.joined(separator: " · ") }
            if let me = s?.pos, let x = f.x, let y = f.y { return whereabouts(d, from: me, x: x, y: y) }
            return d
        case .meet:
            guard let m = s?.group?.meet, let d = m.dist else { return tr("No position") }
            if let me = s?.pos, let x = m.x, let y = m.y { return whereabouts(d, from: me, x: x, y: y) }
            return d
        }
    }
}

/// A wide rounded button's face.
struct Pill: View {
    let text: String
    let color: Color
    var body: some View {
        Text(text).font(.system(size: 13.5, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.7)
            .foregroundStyle(color == .ski ? Color(red: 0.01, green: 0.13, blue: 0.12) : .white)
            .padding(.horizontal, 8).frame(maxWidth: 150).frame(height: 28)
            .background(Capsule().fill(color))
    }
}

// The drawn map with you and your friends on it. Everything that moves between two messages from the phone (the view, the
// direction, you) is animated, so the map glides instead of jumping every two seconds.
import SwiftUI

/// Something shown as a round bubble: a friend, several friends in the same direction, or the meeting point.
struct MapBubble: Identifiable {
    var id: String
    var friends: [Friend]
    var at: CGPoint
    /// Out of view: the bubble sits at the edge and points this way (radians, 0 = right, clockwise).
    var toward: Double?
    var isMeetingPoint: Bool { friends.isEmpty }
}

enum Bubbles {
    /// Names above a bubble: the whole name for one, initials for more ("A, C, D", with four or more "A, C, D +2"). Two
    /// people with the same initial get two letters ("An, Al").
    static func label(_ friends: [Friend]) -> String {
        if friends.count == 1 { return friends[0].name }
        let names = friends.map { $0.name.trimmingCharacters(in: .whitespaces) }
        let firsts = names.map { $0.prefix(1).uppercased() }
        let short = zip(names, firsts).map { name, first in
            firsts.filter { $0 == first }.count > 1 ? first + name.dropFirst().prefix(1).lowercased() : first
        }
        return short.count <= 4 ? short.joined(separator: ", ") : short.prefix(3).joined(separator: ", ") + " +\(short.count - 3)"
    }

    /// The colour of whoever "find a friend" looks for: the ring around them and the dotted line.
    static let found = Color(red: 1, green: 0.55, blue: 0.15)

    /// Places the friends: on the map where they are, or at the edge of `free` with an arrow. Those who would cover each
    /// other share one bubble of the same size, except `alone`, the one being looked for.
    static func place(_ friends: [Friend], transform: CGAffineTransform, free: CGRect, me: CGPoint?, radius: CGFloat, alone: String?) -> [MapBubble] {
        let edge = CGRect(x: free.minX + radius + 9, y: free.minY + radius + 17,
                          width: max(1, free.width - 2 * radius - 18), height: max(1, free.height - 2 * radius - 27))
        let middle = me.map { CGPoint(x: min(max($0.x, edge.minX), edge.maxX), y: min(max($0.y, edge.minY), edge.maxY)) }
            ?? CGPoint(x: edge.midX, y: edge.midY)
        var out: [MapBubble] = []
        for f in friends.sorted(by: { a, b in a.id == alone && b.id != alone }) {
            guard let x = f.x, let y = f.y else { continue }
            var at = CGPoint(x: x, y: y).applying(transform), toward: Double?
            if !free.insetBy(dx: 4, dy: 6).contains(at) {
                let dx = Double(at.x - middle.x), dy = Double(at.y - middle.y)
                var k = Double.infinity
                if dx != 0 { k = min(k, Double((dx > 0 ? edge.maxX : edge.minX) - middle.x) / dx) }
                if dy != 0 { k = min(k, Double((dy > 0 ? edge.maxY : edge.minY) - middle.y) / dy) }
                k = k.isFinite ? max(0, k) : 0
                toward = atan2(dy, dx)
                at = CGPoint(x: middle.x + CGFloat(dx * k), y: middle.y + CGFloat(dy * k))
            }
            // nobody covers you: a friend beside you stands just outside your circle
            if let me {
                let dx = at.x - me.x, dy = at.y - me.y, d = hypot(dx, dy), clear = radius * 2.1
                if d < clear { at = d < 1 ? CGPoint(x: me.x + clear, y: me.y) : CGPoint(x: me.x + dx / d * clear, y: me.y + dy / d * clear) }
            }
            let near = toward == nil ? radius * 1.1 : radius * 2.2
            if f.id != alone, let i = out.firstIndex(where: { $0.id != alone && ($0.toward == nil) == (toward == nil) && hypot($0.at.x - at.x, $0.at.y - at.y) < near }) {
                out[i].friends.append(f)
                out[i].id += "," + f.id
            } else {
                out.append(MapBubble(id: f.id, friends: [f], at: at, toward: toward))
            }
        }
        for i in out.indices { out[i].friends.sort { $0.name < $1.name } }   // the initials and the list in the same order every time
        return out
    }
}

/// What the map shows, apart from the view itself.
struct MapContent {
    var map: MountainMap
    var run: Int?
    var lift: Int?
    var friends: [Friend] = []
    var meet: CGPoint?
    /// A dotted line from you to this point ("find a friend").
    var link: CGPoint?
    /// The friend being looked for: their ring has another colour.
    var found: String?
    /// The way the directions go, in the colour of the phone's route line.
    var route: Path?
    /// The next turn of the directions: a dot in the colour of the run it leads to.
    var turn: CGPoint?
    var turnColor = Color.ski
    /// The phone has been silent for a while: your arrow turns grey.
    var old = false
}

struct MapCanvas: View, Animatable {
    let content: MapContent
    var camera: MapCamera
    /// You, in map metres.
    var me: CGPoint?
    /// 0 close, 1 the whole mountain: lines and bubbles get smaller with it.
    var zoom: Double
    /// The part of the screen not under the clock or the bar.
    let free: CGRect
    let tap: (MapBubble) -> Void

    typealias Two = AnimatablePair<Double, Double>
    var animatableData: AnimatablePair<Two, AnimatablePair<Two, Two>> {
        get { .init(.init(camera.x, camera.y), .init(.init(camera.heading, camera.scale), .init(Double(me?.x ?? 0), Double(me?.y ?? 0)))) }
        set {
            camera = MapCamera(x: newValue.first.first, y: newValue.first.second, heading: newValue.second.first.first, scale: max(0.1, newValue.second.first.second))
            if me != nil { me = CGPoint(x: newValue.second.second.first, y: newValue.second.second.second) }
        }
    }

    var body: some View {
        let t = camera.transform(CGPoint(x: free.midX, y: free.midY))
        let size = 1 - 0.25 * zoom, radius = 11.5 * size
        let here = me?.applying(t)
        // at your feet the dot would only hide you: the bar says the turn
        let turn = content.turn?.applying(t).inside(free.insetBy(dx: 6, dy: 6), clearOf: here, by: 15)
        ZStack {
            Canvas(rendersAsynchronously: false) { context, _ in draw(&context, t, here, size) }
                .accessibilityHidden(true)
            // the clock is read against this; the names lie over it
            LinearGradient(stops: [.init(color: .black.opacity(0.8), location: 0), .init(color: .black.opacity(0.72), location: 0.6), .init(color: .clear, location: 1)],
                           startPoint: .top, endPoint: .bottom)
                .frame(height: free.minY + 12).frame(maxHeight: .infinity, alignment: .top).allowsHitTesting(false)
            if let route = content.route {
                // over the shade, so the way ahead stays bright up to the top
                Canvas { context, _ in
                    var c = context
                    c.concatenate(t)
                    for (color, points) in [(Color(red: 0.02, green: 0.19, blue: 0.29), 7.0), (Color(red: 0, green: 0.84, blue: 1), 4.0)] {
                        c.stroke(route, with: .color(color), style: StrokeStyle(lineWidth: points * (1 - 0.58 * zoom) * camera.scale, lineCap: .round, lineJoin: .round))
                    }
                }
                .allowsHitTesting(false).accessibilityHidden(true)
                // but never through the clock
                Capsule().fill(.black.opacity(0.9)).frame(width: 50, height: 20).blur(radius: 3)
                    .position(x: free.maxX - 31, y: free.minY - 17).allowsHitTesting(false)
            }
            if let turn {
                // the next turn of the directions
                Circle().fill(content.turnColor).overlay(Circle().stroke(.white, lineWidth: 2.5))
                    .frame(width: 12, height: 12).background(Circle().fill(.black.opacity(0.6)).padding(-2.5))
                    .position(turn).allowsHitTesting(false).accessibilityHidden(true)
            }
            if let meet = content.meet {
                let at = meet.applying(t)
                if free.contains(at) { MeetingPin().position(x: at.x, y: at.y - 8) }
            }
            ForEach(Bubbles.place(content.friends, transform: t, free: free, me: here, radius: radius, alone: content.found)) { b in
                FriendBubble(bubble: b, radius: radius, found: b.id == content.found, below: nameBelow(b, radius, here, turn))
                    .zIndex(b.id == content.found ? 1 : 0)
                    .position(b.at)
                    .onTapGesture { tap(b) }
            }
            Canvas { context, _ in if let here { drawYou(context, t, here, size) } }   // you are never covered
                .allowsHitTesting(false).accessibilityHidden(true).zIndex(2)
        }
    }

    /// A name that would lie over you or the next turn goes under the bubble, where there is room.
    private func nameBelow(_ b: MapBubble, _ radius: CGFloat, _ here: CGPoint?, _ turn: CGPoint?) -> Bool {
        let half = CGFloat(Bubbles.label(b.friends).count) * 3.6 + 3
        let name = CGRect(x: b.at.x - half, y: b.at.y - radius - 16, width: 2 * half, height: 15)
        func hits(_ p: CGPoint?, _ r: CGFloat) -> Bool { p.map { name.insetBy(dx: -r, dy: -r).contains($0) } ?? false }
        return b.toward == nil && b.at.y + radius + 17 < free.maxY && (hits(here, radius) || hits(turn, 8))
    }

    private func draw(_ context: inout GraphicsContext, _ t: CGAffineTransform, _ here: CGPoint?, _ size: Double) {
        var c = context
        c.concatenate(t)
        if let hills = content.map.hills(heading: camera.heading) {
            c.draw(Image(decorative: hills, scale: 1).interpolation(.high), in: content.map.ground)
        }
        let w = (1 - 0.58 * zoom) * camera.scale   // line widths in points, drawn in map metres
        func line(_ path: Path, _ color: Color, _ points: Double) {
            c.stroke(path, with: .color(color), style: StrokeStyle(lineWidth: points * w, lineCap: .round, lineJoin: .round))
        }
        let snow = Color(red: 0.9, green: 0.93, blue: 0.96)
        line(content.map.allRuns, snow, 6.5)
        for (color, path) in content.map.runsByColor { line(path, color, 2.5) }
        if let run = content.map.run(content.run) {
            line(run.path, snow, 7.5)
            line(run.path, run.color, 4.5)
        }
        line(content.map.allLifts, .white, 2.5)
        line(content.map.allLifts, content.map.liftColor, 1.3)
        if let lift = content.map.lift(content.lift) {
            line(lift, .white, 4.5)
            line(lift, content.map.liftColor, 2.8)
        }
    }

    private func drawYou(_ context: GraphicsContext, _ t: CGAffineTransform, _ here: CGPoint, _ size: Double) {
        let r = 11.5 * size, color = content.old ? Color.gray : Color(red: 0.07, green: 0.7, blue: 0.63)
        context.fill(Path(ellipseIn: CGRect(x: here.x - r, y: here.y - r, width: 2 * r, height: 2 * r)), with: .color(color.opacity(0.35)))
        // only to someone in view: out of view, the ring and the arrow at the edge say it
        if let link = content.link?.applying(t), free.insetBy(dx: 4, dy: 6).contains(link) {
            // from the arrow's side to the ring around them, in whole dots
            let dx = link.x - here.x, dy = link.y - here.y, d = hypot(dx, dy), step = 5.2
            var at = 10.0 * size
            while at < d - r - 4.5 {   // clear of the orange ring
                let p = CGPoint(x: here.x + dx / d * at, y: here.y + dy / d * at)
                let dot = Path(ellipseIn: CGRect(x: p.x - 1.6, y: p.y - 1.6, width: 3.2, height: 3.2))
                context.stroke(dot, with: .color(.black.opacity(0.55)), lineWidth: 1)
                context.fill(dot, with: .color(Bubbles.found))
                at += step
            }
        }
        var arrow = Path()
        for (i, p) in [(0.0, -9.5), (7.2, 7.5), (0.0, 3.8), (-7.2, 7.5)].enumerated() {
            let at = CGPoint(x: here.x + p.0 * size, y: here.y + p.1 * size)
            if i == 0 { arrow.move(to: at) } else { arrow.addLine(to: at) }
        }
        arrow.closeSubpath()
        context.stroke(arrow, with: .color(.white), style: StrokeStyle(lineWidth: 3.2 * size, lineJoin: .round))
        context.fill(arrow, with: .color(color))
    }
}

private extension CGPoint {
    /// This point when it lies in `box` and far enough from `other`.
    func inside(_ box: CGRect, clearOf other: CGPoint?, by gap: CGFloat) -> CGPoint? {
        guard box.contains(self) else { return nil }
        if let other, hypot(x - other.x, y - other.y) < gap { return nil }
        return self
    }
}

/// The group's meeting point.
struct MeetingPin: View {
    var body: some View {
        Image(systemName: "mappin.circle.fill")
            .font(.system(size: 20, weight: .bold))
            .symbolRenderingMode(.palette)
            .foregroundStyle(.black, .orange)
            .overlay(Circle().stroke(.white, lineWidth: 1.5).padding(1.5))
            .shadow(color: .black.opacity(0.6), radius: 1.5)
            .accessibilityLabel(tr("Meeting point"))
    }
}

struct FriendBubble: View {
    let bubble: MapBubble
    let radius: CGFloat
    var found = false
    /// The name under the bubble, not over it.
    var below = false
    var body: some View {
        ZStack {
            if let a = bubble.toward {
                Pointer()
                    .fill(bubble.friends.count == 1 ? (Color(hex: bubble.friends[0].color) ?? .blue) : Color(red: 0.29, green: 0.64, blue: 1))
                    .overlay(Pointer().stroke(.white, lineWidth: 1))
                    .frame(width: 9, height: 13)
                    .offset(x: radius + 4)
                    .rotationEffect(.radians(a))
            }
            Group {
                if bubble.friends.count == 1 {
                    FriendFace(friend: bubble.friends[0], size: 2 * radius, ring: found ? Bubbles.found : .white, width: found ? 3 : 1.5)
                } else {
                    Circle().fill(Color(red: 0.08, green: 0.19, blue: 0.23))
                        .overlay {
                            ForEach(Array(bubble.friends.prefix(4).enumerated()), id: \.element.id) { i, f in
                                let p = spot(i, min(4, bubble.friends.count))
                                FriendFace(friend: f, size: radius * 0.86, width: 0.5).offset(x: p.x * radius, y: p.y * radius)
                            }
                        }
                        .overlay(Circle().stroke(.white, lineWidth: 1.5))
                        .frame(width: 2 * radius, height: 2 * radius)
                }
            }
            OutlinedName(text: Bubbles.label(bubble.friends)).offset(y: below ? radius + 9 : -radius - 8)
        }
        .frame(width: max(30, 2 * radius), height: max(30, 2 * radius))
        .contentShape(Circle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(bubble.friends.map(\.name).joined(separator: ", "))
        .accessibilityAddTraits(found ? [.isButton, .isSelected] : .isButton)
    }

    private func spot(_ i: Int, _ n: Int) -> CGPoint {
        switch n {
        case 2: return [CGPoint(x: -0.46, y: 0), CGPoint(x: 0.46, y: 0)][i]
        case 3: return [CGPoint(x: 0, y: -0.48), CGPoint(x: -0.46, y: 0.34), CGPoint(x: 0.46, y: 0.34)][i]
        default: return [CGPoint(x: -0.44, y: -0.42), CGPoint(x: 0.44, y: -0.42), CGPoint(x: -0.44, y: 0.44), CGPoint(x: 0.44, y: 0.44)][i]
        }
    }
}

/// A friend's own rider, head and shoulders, on a light tint of their jacket's colour.
struct FriendFace: View {
    @EnvironmentObject var model: WatchModel
    let friend: Friend
    let size: CGFloat
    var ring = Color.white
    var width: CGFloat = 1.5
    var body: some View {
        let jacket = Color(hex: friend.color) ?? .ski
        ZStack {
            Circle().fill(.white)
            Circle().fill(jacket.opacity(0.45))
            if let face = model.face(friend.pic) {
                Image(uiImage: face).resizable().scaledToFill().scaleEffect(1.15).offset(y: size * 0.04)
            } else {
                let who = friend.who ?? "boy-ski"
                ZStack {
                    Image(who).resizable()
                    Image(who + "-jacket").renderingMode(.template).resizable().foregroundStyle(jacket)
                }
                .frame(width: size * 1.9, height: size * 1.9)
                .offset(y: size * 0.33)
            }
        }
        .frame(width: size, height: size)
        .clipShape(Circle())
        .overlay(Circle().stroke(ring, lineWidth: width))
        .opacity(friend.stale == true ? 0.55 : 1)
        .accessibilityHidden(true)
    }
}

/// A small name readable on any part of the map.
struct OutlinedName: View {
    let text: String
    var body: some View {
        let dark = Color(red: 0.01, green: 0.07, blue: 0.06)
        Text(text).font(.system(size: 11.5, weight: .heavy)).foregroundStyle(.white).lineLimit(1).fixedSize()
            .shadow(color: dark, radius: 0.6).shadow(color: dark, radius: 0.6).shadow(color: dark, radius: 0.8).shadow(color: dark, radius: 1.2)
    }
}

/// The small arrowhead at the side of a bubble, pointing right.
struct Pointer: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: r.maxX, y: r.midY))
        p.addLine(to: CGPoint(x: r.minX, y: r.minY))
        p.addLine(to: CGPoint(x: r.minX, y: r.maxY))
        p.closeSubpath()
        return p
    }
}

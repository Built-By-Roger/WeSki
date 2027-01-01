// Filled-in screens for the pictures CI takes (.github/workflows/watch-build.yml): WatchConnectivity does not work in the
// simulator, so the app is started with `-demo <folder> -shot <name>` and reads what the phone would have sent from that
// folder on the Mac. tools/dev/watch_demo.mjs makes it with the phone's own code. Only in the simulator.
import Foundation
import UIKit

enum DemoData {
    struct Shot: Decodable {
        var snap: Snapshot
        var screen: String?
        var find: String?
        var who: [String]?
        var zoom: Double?
        var slide: [Double]?
    }

    #if targetEnvironment(simulator)
    private static func argument(_ name: String) -> String? {
        let args = ProcessInfo.processInfo.arguments
        guard let i = args.firstIndex(of: name), i + 1 < args.count else { return nil }
        return args[i + 1]
    }
    private static let folder = argument("-demo").map { URL(fileURLWithPath: $0) }
    static func file(_ name: String) -> Data? { folder.flatMap { try? Data(contentsOf: $0.appendingPathComponent(name)) } }
    #else
    private static func argument(_ name: String) -> String? { nil }
    static func file(_ name: String) -> Data? { nil }
    #endif

    private static let shot: Shot? = argument("-shot").flatMap { file($0 + ".json") }.flatMap { (data: Data) -> Shot? in
        do { return try JSONDecoder().decode(Shot.self, from: data) } catch { fatalError("demo: \(error)") }
    }

    static func fromLaunchArguments() -> Snapshot? {
        guard var s = shot?.snap else { return nil }
        s.at = Date().timeIntervalSince1970 * 1000
        return s
    }
    static let zoom = shot?.zoom ?? 0
    static let slide = shot?.slide.map { CGSize(width: $0[0], height: $0[1]) }
    static let target: Target? = shot?.find.map { $0 == "meet" ? .meet : .friend($0) }
    static let picking = shot?.who
    static let path: [Screen] = {
        switch shot?.screen {
        case "menu": return [.menu]
        case "friends": return [.friends]
        case "today": return [.today]
        case "directions": return [.directions]
        case "sos": return [.sos]
        default: return []
        }
    }()
}

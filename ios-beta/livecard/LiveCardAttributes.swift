import ActivityKit
import Foundation

/// What the card on the lock screen says (#1083). src/livecard.js makes it, already translated; ios-beta/LiveCardPlugin.swift
/// hands it over. Part of both the app and the card's own small extension, which must agree on it.
@available(iOS 16.2, *)
struct LiveCardAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        struct Place: Codable, Hashable { var name: String; var sym: String; var color: String }
        /// from, to: when the ride began and will end, in seconds since 1970; the phone moves the bar by itself in between
        struct Lift: Codable, Hashable { var name: String; var left: String; var from: Double?; var to: Double? }
        struct Stat: Codable, Hashable { var v: String; var u: String; var l: String }
        struct Friend: Codable, Hashable { var name: String; var color: String; var pic: String; var line1: String; var line2: String; var old: Bool }
        struct More: Codable, Hashable { var n: String; var l: String; var s: String }
        struct Meet: Codable, Hashable { var by: String; var name: String; var away: String; var there: String }

        var mountain: String
        var start: Double
        var kind: String
        var pill: String?
        var label: String?
        var place: Place?
        var lift: Lift?
        var stats: [Stat]
        var runs: String
        var friends: [Friend]
        var more: More?
        var meet: Meet?
        var sos: String
        var sosSay: String
        var old: String
        var left: String
        var right: String
    }
}

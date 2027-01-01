import Foundation
import CoreLocation
import HealthKit
import Capacitor

/// Saves one ski day to Apple Health as a workout (#1056), for ios-beta/native.js and src/sendday.js, when the skier taps.
/// Write only: it asks for permission to add workouts, distance and routes, and never asks to read anything.
/// ios-beta/configure.py adds this file, the HealthKit entitlement and the permission text only when the build switch
/// APPLE_HEALTH is "on" (docs/STRAVA_AND_HEALTH.md). No calories: we do not know them.
@objc(HealthPlugin)
public class HealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HealthPlugin"
    public let jsName = "SkiHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
    ]

    private let store = HKHealthStore()

    /// {id, sport: "ski" | "board", start, end: milliseconds, distance: downhill metres, route: [[milliseconds, lat, lon, height]]}
    @objc func save(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let meters = HKObjectType.quantityType(forIdentifier: .distanceDownhillSnowSports) else {
            call.reject("Apple Health is not on this device", "UNAVAILABLE")
            return
        }
        guard let id = call.getString("id"), let from = call.getDouble("start"), let to = call.getDouble("end"), to > from else {
            call.reject("A day needs an id, a start and an end", "BAD_DAY")
            return
        }
        let start = Date(timeIntervalSince1970: from / 1000), end = Date(timeIntervalSince1970: to / 1000)
        let distance = call.getDouble("distance") ?? 0
        let route = (call.getArray("route") ?? []).compactMap { HealthPlugin.location($0) }
        let configuration = HKWorkoutConfiguration()
        configuration.activityType = call.getString("sport") == "board" ? .snowboarding : .downhillSkiing
        configuration.locationType = .outdoor

        store.requestAuthorization(toShare: [HKObjectType.workoutType(), HKSeriesType.workoutRoute(), meters], read: nil) { _, error in
            // the skier may allow some and refuse others: only the workout itself is needed
            guard self.store.authorizationStatus(for: HKObjectType.workoutType()) == .sharingAuthorized else {
                call.reject("Not allowed to save workouts", error == nil ? "DENIED" : "FAILED", error)
                return
            }
            let builder = HKWorkoutBuilder(healthStore: self.store, configuration: configuration, device: nil)
            let failed: (Error?) -> Void = { error in
                builder.discardWorkout()
                call.reject("The workout could not be saved", "FAILED", error)
            }
            var samples: [HKSample] = []
            if distance > 0, self.store.authorizationStatus(for: meters) == .sharingAuthorized {
                samples.append(HKQuantitySample(type: meters, quantity: HKQuantity(unit: .meter(), doubleValue: distance), start: start, end: end))
            }
            builder.beginCollection(withStart: start) { ok, error in
                guard ok else { failed(error); return }
                self.add(samples, to: builder) { ok, error in
                    guard ok else { failed(error); return }
                    // the same day saved again replaces itself instead of standing there twice
                    builder.addMetadata([HKMetadataKeySyncIdentifier: "skiwithme-" + id, HKMetadataKeySyncVersion: 1]) { ok, error in
                        guard ok else { failed(error); return }
                        builder.endCollection(withEnd: end) { ok, error in
                            guard ok else { failed(error); return }
                            builder.finishWorkout { workout, error in
                                if let error = error { call.reject("The workout could not be saved", "FAILED", error); return }
                                self.add(route, to: workout) { call.resolve() }
                            }
                        }
                    }
                }
            }
        }
    }

    private func add(_ samples: [HKSample], to builder: HKWorkoutBuilder, done: @escaping (Bool, Error?) -> Void) {
        if samples.isEmpty { done(true, nil) } else { builder.add(samples, completion: done) }
    }

    /// The route is an extra: a workout without one is still saved.
    private func add(_ route: [CLLocation], to workout: HKWorkout?, done: @escaping () -> Void) {
        guard let workout = workout, route.count > 1, store.authorizationStatus(for: HKSeriesType.workoutRoute()) == .sharingAuthorized else {
            done()
            return
        }
        let builder = HKWorkoutRouteBuilder(healthStore: store, device: nil)
        builder.insertRouteData(route) { ok, _ in
            guard ok else { done(); return }
            builder.finishRoute(with: workout, metadata: nil) { _, _ in done() }
        }
    }

    /// Our saved points do not keep how exact each fix was; 10 m is what the tracker expects of a good one.
    private static func location(_ point: Any) -> CLLocation? {
        guard let p = (point as? [Any])?.compactMap({ ($0 as? NSNumber)?.doubleValue }), p.count == 4 else { return nil }
        return CLLocation(coordinate: CLLocationCoordinate2D(latitude: p[1], longitude: p[2]), altitude: p[3],
                          horizontalAccuracy: 10, verticalAccuracy: 10, timestamp: Date(timeIntervalSince1970: p[0] / 1000))
    }
}

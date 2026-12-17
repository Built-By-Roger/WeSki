import Foundation
import UIKit
import CoreLocation
import CoreMotion
import Capacitor

/// SkiWithMe's phone sensors (#552), for ios-beta/native.js: the barometric altimeter (height changes), Core Motion
/// activity (standing still, walking, in a car), the compass heading and the battery. Readings go to the app's own code
/// on the phone only. ios-beta/configure.py adds this file to the Xcode project and registers the plugin below.
/// Motion activity and the altimeter need the skier's yes to "Motion & Fitness" (NSMotionUsageDescription), asked by
/// askMotion only when they switch motion sensors on.
@objc(PhoneSensorsPlugin)
public class PhoneSensorsPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "PhoneSensorsPlugin"
    public let jsName = "PhoneSensors"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "askMotion", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startBaro", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopBaro", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startActivity", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopActivity", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startHeading", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopHeading", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startBattery", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopBattery", returnType: CAPPluginReturnPromise),
    ]

    private let altimeter = CMAltimeter()
    private let motion = CMMotionActivityManager()
    private var compass: CLLocationManager?
    private var batteryOn = false

    private func now() -> Double { Date().timeIntervalSince1970 * 1000 }

    @objc func available(_ call: CAPPluginCall) {
        call.resolve([
            "baro": CMAltimeter.isRelativeAltitudeAvailable(),
            "activity": CMMotionActivityManager.isActivityAvailable(),
            "heading": CLLocationManager.headingAvailable(),
            "battery": true,
        ])
    }

    /// Brings up iOS's Motion & Fitness question the first time (a short query of the last minute's activity), then
    /// answers whether it was allowed.
    @objc func askMotion(_ call: CAPPluginCall) {
        let status = CMMotionActivityManager.authorizationStatus()
        if status == .authorized { call.resolve(["granted": true]); return }
        if status != .notDetermined || !CMMotionActivityManager.isActivityAvailable() { call.resolve(["granted": false]); return }
        motion.queryActivityStarting(from: Date().addingTimeInterval(-60), to: Date(), to: OperationQueue.main) { _, _ in
            call.resolve(["granted": CMMotionActivityManager.authorizationStatus() == .authorized])
        }
    }

    @objc func startBaro(_ call: CAPPluginCall) {
        guard CMAltimeter.isRelativeAltitudeAvailable() else { call.reject("This phone has no barometer"); return }
        guard CMAltimeter.authorizationStatus() == .authorized else { call.reject("Motion & Fitness is not allowed"); return }
        altimeter.stopRelativeAltitudeUpdates()
        altimeter.startRelativeAltitudeUpdates(to: OperationQueue.main) { [weak self] data, error in
            guard let self = self, let data = data, error == nil else { return }
            self.notifyListeners("baro", data: ["t": self.now(), "rel": data.relativeAltitude.doubleValue, "hpa": data.pressure.doubleValue * 10])
        }
        call.resolve()
    }

    @objc func stopBaro(_ call: CAPPluginCall) {
        altimeter.stopRelativeAltitudeUpdates()
        call.resolve()
    }

    @objc func startActivity(_ call: CAPPluginCall) {
        guard CMMotionActivityManager.isActivityAvailable() else { call.reject("This phone has no motion activity"); return }
        guard CMMotionActivityManager.authorizationStatus() == .authorized else { call.reject("Motion & Fitness is not allowed"); return }
        motion.stopActivityUpdates()
        motion.startActivityUpdates(to: OperationQueue.main) { [weak self] a in
            guard let self = self, let a = a else { return }
            let kind = a.automotive ? "car" : a.cycling ? "bike" : a.running ? "run" : a.walking ? "walk" : a.stationary ? "still" : "unknown"
            let conf = a.confidence == .high ? 0.9 : a.confidence == .medium ? 0.6 : 0.3
            self.notifyListeners("activity", data: ["t": self.now(), "kind": kind, "conf": conf])
        }
        call.resolve()
    }

    @objc func stopActivity(_ call: CAPPluginCall) {
        motion.stopActivityUpdates()
        call.resolve()
    }

    /// The heading while the map is open. True north needs a position on the same manager, so a coarse one runs too
    /// when location is already allowed; otherwise the magnetic heading is sent.
    @objc func startHeading(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard CLLocationManager.headingAvailable() else { call.reject("This phone has no compass"); return }
            let manager = self.compass ?? CLLocationManager()
            manager.delegate = self
            manager.headingFilter = 2
            manager.headingOrientation = .portrait
            self.compass = manager
            if [.authorizedWhenInUse, .authorizedAlways].contains(manager.authorizationStatus) {
                manager.desiredAccuracy = kCLLocationAccuracyKilometer
                manager.startUpdatingLocation()
            }
            manager.startUpdatingHeading()
            call.resolve()
        }
    }

    @objc func stopHeading(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.compass?.stopUpdatingHeading()
            self.compass?.stopUpdatingLocation()
            call.resolve()
        }
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateHeading heading: CLHeading) {
        let isTrue = heading.trueHeading >= 0
        notifyListeners("heading", data: ["t": now(), "deg": isTrue ? heading.trueHeading : heading.magneticHeading,
                                          "acc": heading.headingAccuracy, "true": isTrue])
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {}

    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {}

    public func locationManagerShouldDisplayHeadingCalibration(_ manager: CLLocationManager) -> Bool { false }

    @objc func startBattery(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            UIDevice.current.isBatteryMonitoringEnabled = true
            if !self.batteryOn {
                self.batteryOn = true
                let center = NotificationCenter.default
                center.addObserver(self, selector: #selector(self.batteryChanged), name: UIDevice.batteryLevelDidChangeNotification, object: nil)
                center.addObserver(self, selector: #selector(self.batteryChanged), name: UIDevice.batteryStateDidChangeNotification, object: nil)
                center.addObserver(self, selector: #selector(self.batteryChanged), name: Notification.Name.NSProcessInfoPowerStateDidChange, object: nil)
            }
            self.batteryChanged()
            call.resolve()
        }
    }

    @objc func stopBattery(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.batteryOn {
                self.batteryOn = false
                let center = NotificationCenter.default
                center.removeObserver(self, name: UIDevice.batteryLevelDidChangeNotification, object: nil)
                center.removeObserver(self, name: UIDevice.batteryStateDidChangeNotification, object: nil)
                center.removeObserver(self, name: Notification.Name.NSProcessInfoPowerStateDidChange, object: nil)
            }
            UIDevice.current.isBatteryMonitoringEnabled = false
            call.resolve()
        }
    }

    @objc private func batteryChanged() {
        DispatchQueue.main.async {
            let device = UIDevice.current
            var data: [String: Any] = [
                "charging": device.batteryState == .charging || device.batteryState == .full,
                "lowPower": ProcessInfo.processInfo.isLowPowerModeEnabled,
            ]
            if device.batteryLevel >= 0 { data["level"] = Double(device.batteryLevel) }
            self.notifyListeners("battery", data: data)
        }
    }
}

/// The app's web view, with the plugin above registered (ios-beta/configure.py points CapacitorView.swift here).
class SkiWithMeBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(PhoneSensorsPlugin())
    }
}

package app.builtbyroger.skiwithme;

import android.Manifest;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.PowerManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.location.ActivityRecognition;
import com.google.android.gms.location.ActivityRecognitionResult;
import com.google.android.gms.location.DetectedActivity;

/**
 * SkiWithMe's phone sensors (#552), for ios-beta/native.js: the pressure sensor (height changes), Google's Activity
 * Recognition (standing still, walking, in a car), the compass heading and the battery. Readings go to the app's own
 * code on the phone only. ios-beta/configure_android.py copies this file into the app and registers it. Activity
 * Recognition needs the "Physical activity" permission from Android 10, asked by askMotion the first time the map tracks
 * the skier (motion sensors are on by default; the switch in More turns them off).
 */
@CapacitorPlugin(name = "PhoneSensors", permissions = {
    @Permission(alias = "activity", strings = { Manifest.permission.ACTIVITY_RECOGNITION })
})
public class PhoneSensorsPlugin extends Plugin {
    private static final String ACTIVITY_ACTION = "app.builtbyroger.skiwithme.ACTIVITY";
    private SensorManager sensors;
    private SensorEventListener baroListener, headingListener;
    private BroadcastReceiver activityReceiver, batteryReceiver;
    private PendingIntent activityIntent;
    private float pressure0 = Float.NaN, pressureSum = 0;
    private int pressureN = 0;
    private long pressureAt = 0, headingAt = 0;
    private float declination = 0;

    @Override
    public void load() {
        sensors = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    }

    private Sensor sensor(int type) {
        return sensors == null ? null : sensors.getDefaultSensor(type);
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("baro", sensor(Sensor.TYPE_PRESSURE) != null);
        r.put("activity", true);
        r.put("heading", sensor(Sensor.TYPE_ROTATION_VECTOR) != null);
        r.put("battery", true);
        call.resolve(r);
    }

    private boolean activityAllowed() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activity") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void askMotion(PluginCall call) {
        if (activityAllowed()) {
            motionAnswer(call);
        } else {
            requestPermissionForAlias("activity", call, "motionAnswered");
        }
    }

    @PermissionCallback
    private void motionAnswered(PluginCall call) {
        motionAnswer(call);
    }

    private void motionAnswer(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", activityAllowed());
        r.put("baro", sensor(Sensor.TYPE_PRESSURE) != null);
        call.resolve(r);
    }

    // ---- barometer: the height change since it started, from the air pressure, sent about once a second
    @PluginMethod
    public void startBaro(PluginCall call) {
        Sensor s = sensor(Sensor.TYPE_PRESSURE);
        if (s == null) { call.reject("This phone has no barometer"); return; }
        stopBaroNow();
        pressure0 = Float.NaN;
        baroListener = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent e) {
                pressureSum += e.values[0];
                pressureN++;
                long now = System.currentTimeMillis();
                if (now - pressureAt < 1000) return;
                float hpa = pressureSum / pressureN;
                pressureSum = 0; pressureN = 0; pressureAt = now;
                if (Float.isNaN(pressure0)) pressure0 = hpa;
                float rel = SensorManager.getAltitude(SensorManager.PRESSURE_STANDARD_ATMOSPHERE, hpa)
                    - SensorManager.getAltitude(SensorManager.PRESSURE_STANDARD_ATMOSPHERE, pressure0);
                JSObject r = new JSObject();
                r.put("t", now);
                r.put("rel", rel);
                r.put("hpa", hpa);
                notifyListeners("baro", r);
            }

            @Override
            public void onAccuracyChanged(Sensor sensor, int accuracy) {}
        };
        sensors.registerListener(baroListener, s, SensorManager.SENSOR_DELAY_NORMAL);
        call.resolve();
    }

    private void stopBaroNow() {
        if (baroListener != null) sensors.unregisterListener(baroListener);
        baroListener = null;
        pressureSum = 0; pressureN = 0;
    }

    @PluginMethod
    public void stopBaro(PluginCall call) {
        stopBaroNow();
        call.resolve();
    }

    // ---- motion activity (Google Play services)
    @PluginMethod
    public void startActivity(PluginCall call) {
        if (!activityAllowed()) { call.reject("Physical activity is not allowed"); return; }
        stopActivityNow();
        Context ctx = getContext();
        activityReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (!ActivityRecognitionResult.hasResult(intent)) return;
                DetectedActivity a = ActivityRecognitionResult.extractResult(intent).getMostProbableActivity();
                String kind;
                switch (a.getType()) {
                    case DetectedActivity.STILL: kind = "still"; break;
                    case DetectedActivity.WALKING: kind = "walk"; break;
                    case DetectedActivity.RUNNING: kind = "run"; break;
                    case DetectedActivity.IN_VEHICLE: kind = "car"; break;
                    case DetectedActivity.ON_BICYCLE: kind = "bike"; break;
                    default: kind = "unknown";
                }
                JSObject r = new JSObject();
                r.put("t", System.currentTimeMillis());
                r.put("kind", kind);
                r.put("conf", a.getConfidence() / 100.0);
                notifyListeners("activity", r);
            }
        };
        ContextCompat.registerReceiver(ctx, activityReceiver, new IntentFilter(ACTIVITY_ACTION), ContextCompat.RECEIVER_NOT_EXPORTED);
        Intent intent = new Intent(ACTIVITY_ACTION).setPackage(ctx.getPackageName());
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        activityIntent = PendingIntent.getBroadcast(ctx, 552, intent, flags);
        try {
            ActivityRecognition.getClient(ctx).requestActivityUpdates(5000, activityIntent)
                .addOnSuccessListener(v -> call.resolve())
                .addOnFailureListener(e -> { stopActivityNow(); call.reject(e.getMessage()); });
        } catch (SecurityException e) {
            stopActivityNow();
            call.reject("Physical activity is not allowed");
        }
    }

    private void stopActivityNow() {
        Context ctx = getContext();
        if (activityIntent != null) {
            try { ActivityRecognition.getClient(ctx).removeActivityUpdates(activityIntent); } catch (SecurityException e) { /* permission withdrawn */ }
            activityIntent.cancel();
            activityIntent = null;
        }
        if (activityReceiver != null) {
            try { ctx.unregisterReceiver(activityReceiver); } catch (IllegalArgumentException e) { /* already gone */ }
            activityReceiver = null;
        }
    }

    @PluginMethod
    public void stopActivity(PluginCall call) {
        stopActivityNow();
        call.resolve();
    }

    // ---- compass: the way the top of the phone points when it lies flat, or its back when it is held up, from north
    @PluginMethod
    public void startHeading(PluginCall call) {
        Sensor s = sensor(Sensor.TYPE_ROTATION_VECTOR);
        if (s == null) { call.reject("This phone has no compass"); return; }
        stopHeadingNow();
        Double lat = call.getDouble("lat"), lon = call.getDouble("lon");
        declination = lat != null && lon != null
            ? new GeomagneticField(lat.floatValue(), lon.floatValue(), 0, System.currentTimeMillis()).getDeclination() : 0;
        final float[] m = new float[9];
        headingListener = new SensorEventListener() {
            private int accuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;

            @Override
            public void onSensorChanged(SensorEvent e) {
                long now = System.currentTimeMillis();
                if (now - headingAt < 150) return;
                headingAt = now;
                SensorManager.getRotationMatrixFromVector(m, e.values);
                // m maps the phone's axes to east, north, up: column 1 is the top of the phone, column 2 its face
                double topE = m[1], topN = m[4], backE = -m[2], backN = -m[5];
                boolean flat = Math.hypot(topE, topN) >= Math.hypot(backE, backN);
                double deg = Math.toDegrees(flat ? Math.atan2(topE, topN) : Math.atan2(backE, backN)) + declination;
                deg = ((deg % 360) + 360) % 360;
                JSObject r = new JSObject();
                r.put("t", now);
                r.put("deg", deg);
                r.put("acc", accuracy >= SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM ? 15 : accuracy == SensorManager.SENSOR_STATUS_ACCURACY_LOW ? 40 : 90);
                notifyListeners("heading", r);
            }

            @Override
            public void onAccuracyChanged(Sensor sensor, int a) {
                accuracy = a;
            }
        };
        sensors.registerListener(headingListener, s, SensorManager.SENSOR_DELAY_UI);
        call.resolve();
    }

    private void stopHeadingNow() {
        if (headingListener != null) sensors.unregisterListener(headingListener);
        headingListener = null;
    }

    @PluginMethod
    public void stopHeading(PluginCall call) {
        stopHeadingNow();
        call.resolve();
    }

    // ---- battery: level, charging and Battery Saver
    @PluginMethod
    public void startBattery(PluginCall call) {
        stopBatteryNow();
        batteryReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                sendBattery();
            }
        };
        IntentFilter f = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
        f.addAction(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED);
        ContextCompat.registerReceiver(getContext(), batteryReceiver, f, ContextCompat.RECEIVER_NOT_EXPORTED);
        sendBattery();
        call.resolve();
    }

    private void sendBattery() {
        Context ctx = getContext();
        Intent b = ctx.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        JSObject r = new JSObject();
        if (b != null) {
            int level = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), scale = b.getIntExtra(BatteryManager.EXTRA_SCALE, -1);
            int status = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            if (level >= 0 && scale > 0) r.put("level", level / (double) scale);
            r.put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL);
        }
        r.put("lowPower", pm != null && pm.isPowerSaveMode());
        notifyListeners("battery", r);
    }

    private void stopBatteryNow() {
        if (batteryReceiver != null) {
            try { getContext().unregisterReceiver(batteryReceiver); } catch (IllegalArgumentException e) { /* already gone */ }
            batteryReceiver = null;
        }
    }

    @PluginMethod
    public void stopBattery(PluginCall call) {
        stopBatteryNow();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        stopBaroNow();
        stopActivityNow();
        stopHeadingNow();
        stopBatteryNow();
    }
}

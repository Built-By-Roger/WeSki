package app.builtbyroger.skiwithme;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Color;
import android.service.notification.StatusBarNotification;
import androidx.core.app.NotificationCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The day on the lock screen (#1083), for ios-beta/native.js and src/livecard.js. Android already shows a notification
 * while the app records in the background, from the tracking plugin's service: this writes the day into that one, under the
 * same number, so there is never a second one and it goes away with the recording. Newer Android versions (16 and later)
 * may also show it at the top of the screen.
 */
@CapacitorPlugin(name = "LiveCard")
public class LiveCardPlugin extends Plugin {
    // both from @capacitor-community/background-geolocation, BackgroundGeolocationService.java
    private static final int TRACKING = 28351;
    private static final String CHANNEL = "com.equimaps.capacitor_background_geolocation";
    private static final String OPEN = "card";

    @Override
    public void load() {
        tell(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        tell(intent);
    }

    /** The whole card (src/livecard.js, cardContent). shown: false while the app does not record in the background yet. */
    @PluginMethod
    public void update(PluginCall call) {
        JSObject card = call.getData();
        boolean on = recording();
        if (on) manager().notify(TRACKING, build(card));
        JSObject result = new JSObject();
        result.put("shown", on);
        call.resolve(result);
    }

    /** The day is over. When the app goes on using the location (a shared position, directions), its notification stays, without the day. */
    @PluginMethod
    public void end(PluginCall call) {
        if (recording()) manager().notify(TRACKING, base().setContentTitle(getContext().getApplicationInfo().loadLabel(getContext().getPackageManager())).build());
        call.resolve();
    }

    private NotificationManager manager() {
        return getContext().getSystemService(NotificationManager.class);
    }

    private boolean recording() {
        for (StatusBarNotification shown : manager().getActiveNotifications()) if (shown.getId() == TRACKING) return true;
        return false;
    }

    private NotificationCompat.Builder base() {
        return new NotificationCompat.Builder(getContext(), CHANNEL).setSmallIcon(R.drawable.ic_card).setColor(Color.parseColor("#14365f"))
            .setOngoing(true).setOnlyAlertOnce(true).setSilent(true).setContentIntent(open("map", 1));
    }

    private Notification build(JSONObject card) {
        JSONObject lift = card.optJSONObject("lift"), place = card.optJSONObject("place"), meet = card.optJSONObject("meet");
        String now = lift != null ? join(" · ", lift.optString("name"), lift.optString("left"))
            : place != null ? place.optString("sym") + " " + place.optString("name") : card.optString("label");
        StringBuilder stats = new StringBuilder(card.optString("runs"));
        JSONArray numbers = card.optJSONArray("stats");
        for (int i = 1; numbers != null && i < numbers.length(); i++) {
            JSONObject n = numbers.optJSONObject(i);
            stats.append(" · ").append(n.optString("v")).append(" ").append(n.optString("u"));
        }
        String title = meet != null ? join(" · ", meet.optString("name"), meet.optString("away")) : now;

        // unfolded: who is where, then the day
        StringBuilder all = new StringBuilder();
        if (meet != null) all.append(join(" · ", meet.optString("by"), meet.optString("there"))).append("\n").append(now).append("\n");
        JSONArray friends = card.optJSONArray("friends");
        for (int i = 0; meet == null && friends != null && i < friends.length(); i++) {
            JSONObject f = friends.optJSONObject(i);
            all.append(join(" · ", f.optString("name"), f.optString("line1"), f.optString("line2"))).append("\n");
        }
        all.append(stats);

        NotificationCompat.Builder builder = day(card, title, stats.toString(), lift)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(all))
            // a phone set to hide private notifications on its lock screen shows this one there: no friends, no meeting point
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE).setPublicVersion(day(card, now, stats.toString(), lift).build());
        return builder.build();
    }

    private NotificationCompat.Builder day(JSONObject card, String title, String text, JSONObject lift) {
        NotificationCompat.Builder builder = base().setContentTitle(title).setContentText(text)
            .setSubText(join(" · ", card.optString("mountain"), card.isNull("pill") ? "" : card.optString("pill")))
            .setWhen((long) (card.optDouble("start") * 1000)).setShowWhen(true).setUsesChronometer(true)
            .setRequestPromotedOngoing(true)
            .addAction(0, card.optString("sos"), open("sos", 2)).addAction(0, card.optString("open"), open("map", 1));
        if (lift != null && !lift.isNull("from") && !lift.isNull("to")) {
            double from = lift.optDouble("from"), to = lift.optDouble("to");
            int done = (int) Math.round(1000 * (System.currentTimeMillis() / 1000.0 - from) / Math.max(1, to - from));
            builder.setProgress(1000, Math.max(0, Math.min(1000, done)), false).setShortCriticalText(lift.optString("short"));
        }
        return builder;
    }

    private static String join(String between, String... parts) {
        StringBuilder out = new StringBuilder();
        for (String part : parts) if (!part.isEmpty()) out.append(out.length() > 0 ? between : "").append(part);
        return out.toString();
    }

    /** Opens the app; native.js hears which button it was. */
    private PendingIntent open(String what, int number) {
        Intent intent = new Intent(getContext(), MainActivity.class).setAction("app.builtbyroger.skiwithme.CARD_" + what)
            .putExtra(OPEN, what).addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        return PendingIntent.getActivity(getContext(), number, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private void tell(Intent intent) {
        String what = intent == null ? null : intent.getStringExtra(OPEN);
        if (what == null) return;
        intent.removeExtra(OPEN);   // once, also when Android builds the screen again from the same intent
        JSObject data = new JSObject();
        data.put("what", what);
        notifyListeners("open", data, true);
    }
}

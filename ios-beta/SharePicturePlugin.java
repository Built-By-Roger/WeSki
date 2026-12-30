package app.builtbyroger.skiwithme;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

/**
 * Opens Android's share sheet with the picture (#1015) or the video (#1026) of a ski day, for ios-beta/native.js. It is made by
 * the app (src/daypic.js, src/dayvideo.js) and kept as one file in the app's cache, replaced by the next one; it goes only to the app the
 * skier picks. ios-beta/configure_android.py copies this file into the app and registers it.
 */
@CapacitorPlugin(name = "SharePicture")
public class SharePicturePlugin extends Plugin {
    private static boolean isVideo(PluginCall call) { return "video/mp4".equals(call.getString("type")); }

    private File fileFor(PluginCall call) {
        return new File(getContext().getCacheDir(), isVideo(call) ? "skiwithme-day.mp4" : "skiwithme-day.jpg");
    }

    /** Writes one piece of the file; the first one starts it afresh. */
    @PluginMethod
    public void add(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("No picture"); return; }
        try (FileOutputStream out = new FileOutputStream(fileFor(call), !call.getBoolean("first", false))) {
            out.write(Base64.decode(data, Base64.DEFAULT));
        } catch (Exception e) {
            call.reject("The picture could not be kept", e);
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void share(PluginCall call) {
        try {
            File file = fileFor(call);
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(isVideo(call) ? "video/mp4" : "image/jpeg");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.setClipData(ClipData.newRawUri("", uri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (Exception e) {
            call.reject("The picture could not be shared", e);
        }
    }
}

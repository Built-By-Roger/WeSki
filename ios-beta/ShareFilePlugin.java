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
 * Opens Android's share sheet with a file of ski days (#1024), for ios-beta/native.js: the web view has no share sheet
 * and cannot save a download. The file arrives in pieces (add) and waits in the app's cache, where the next export
 * replaces it; it goes only to the app or folder the skier picks. ios-beta/configure_android.py copies this file into the
 * app and registers it.
 */
@CapacitorPlugin(name = "ShareFile")
public class ShareFilePlugin extends Plugin {
    /** Only our own plain file names, so a name can never point outside the cache folder. */
    private File file(PluginCall call) {
        String name = call.getString("name", "");
        return name.matches("skiwithme-[a-z0-9-]+\\.gpx") ? new File(getContext().getCacheDir(), name) : null;
    }

    @PluginMethod
    public void add(PluginCall call) {
        File file = file(call);
        String data = call.getString("data");
        if (file == null || data == null) { call.reject("No file"); return; }
        try (FileOutputStream out = new FileOutputStream(file, !call.getBoolean("first", false))) {
            out.write(Base64.decode(data, Base64.DEFAULT));
            call.resolve();
        } catch (Exception e) {
            call.reject("The file could not be written", e);
        }
    }

    @PluginMethod
    public void share(PluginCall call) {
        File file = file(call);
        if (file == null || !file.exists()) { call.reject("No file"); return; }
        try {
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("application/gpx+xml");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.setClipData(ClipData.newRawUri("", uri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (Exception e) {
            call.reject("The file could not be shared", e);
        }
    }
}

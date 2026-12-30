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
 * Opens Android's share sheet with the picture of a ski day (#1015), for ios-beta/native.js. The picture is made by the
 * app (src/daypic.js) and kept as one file in the app's cache, replaced by the next one; it goes only to the app the
 * skier picks. ios-beta/configure_android.py copies this file into the app and registers it.
 */
@CapacitorPlugin(name = "SharePicture")
public class SharePicturePlugin extends Plugin {
    @PluginMethod
    public void share(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("No picture"); return; }
        try {
            File file = new File(getContext().getCacheDir(), "skiwithme-day.jpg");
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(Base64.decode(data, Base64.DEFAULT));
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("image/jpeg");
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

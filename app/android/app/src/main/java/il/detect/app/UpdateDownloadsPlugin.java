package il.detect.app;

import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.util.regex.Pattern;

@CapacitorPlugin(name = "UpdateDownloads")
public class UpdateDownloadsPlugin extends Plugin {
    private static final String REPOSITORY = "https://github.com/DenisUgarov/detect-il/releases/download/";
    private static final Pattern VERSION = Pattern.compile("[0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6}-beta");

    @PluginMethod
    public synchronized void start(PluginCall call) {
        String version = call.getString("version", "");
        String url = call.getString("url", "");
        if (!VERSION.matcher(version).matches()) {
            call.reject("Invalid update version");
            return;
        }
        String file = "DetectIsrael-" + version + ".apk";
        String release = REPOSITORY + "v" + version.replace("-beta", "") + "/";
        if (!url.equals(release + file) && !url.equals(release + "DetectIsrael.apk")) {
            call.reject("Invalid update URL");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.resolve(new JSObject().put("status", "unsupported"));
            return;
        }
        try {
            DownloadManager manager = getContext().getSystemService(DownloadManager.class);
            SharedPreferences downloads = getContext().getSharedPreferences("update-downloads", Context.MODE_PRIVATE);
            long id = downloads.getLong(version, -1);
            String status = readStatus(manager, id);
            if (status.equals("missing") || status.equals("failed")) {
                if (status.equals("failed")) manager.remove(id);
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url))
                    .setTitle(file)
                    .setMimeType("application/vnd.android.package-archive")
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, file);
                id = manager.enqueue(request);
                downloads.edit().putLong(version, id).apply();
                status = "downloading";
            }
            call.resolve(new JSObject().put("status", status));
        } catch (RuntimeException e) {
            call.reject("Could not queue the APK download", e);
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        String version = call.getString("version", "");
        try {
            long id = getContext().getSharedPreferences("update-downloads", Context.MODE_PRIVATE).getLong(version, -1);
            String status = readStatus(getContext().getSystemService(DownloadManager.class), id);
            call.resolve(new JSObject().put("status", status));
        } catch (RuntimeException e) {
            call.reject("Could not read APK download status", e);
        }
    }

    @PluginMethod
    public void openDownloads(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(DownloadManager.ACTION_VIEW_DOWNLOADS));
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("Downloads app is unavailable", e);
        }
    }

    private String readStatus(DownloadManager manager, long id) {
        if (id < 0) return "missing";
        try (Cursor cursor = manager.query(new DownloadManager.Query().setFilterById(id))) {
            if (cursor == null || !cursor.moveToFirst()) return "missing";
            int status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
            if (status == DownloadManager.STATUS_FAILED) return "failed";
            if (status != DownloadManager.STATUS_SUCCESSFUL) return "downloading";
        }
        try (ParcelFileDescriptor file = manager.openDownloadedFile(id)) {
            return "ready";
        } catch (IOException e) {
            return "missing";
        }
    }
}

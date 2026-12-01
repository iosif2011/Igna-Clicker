package com.igna.tsourekiclicker;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.ActivityCallback;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {
    @PluginMethod
    public void saveFile(PluginCall call) {
        String contents = call.getString("contents");
        if (contents == null) {
            call.reject("Save contents are missing.");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, "igna-tsoureki-save.json");
        startActivityForResult(call, intent, "saveFileResult");
    }

    @ActivityCallback
    public void saveFileResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject response = new JSObject();
            response.put("cancelled", true);
            call.resolve(response);
            return;
        }

        Uri destination = result.getData().getData();
        String contents = call.getString("contents");
        if (destination == null || contents == null) {
            call.reject("Could not access the selected save location.");
            return;
        }
        try (ParcelFileDescriptor descriptor = getContext().getContentResolver().openFileDescriptor(destination, "w")) {
            if (descriptor == null) throw new IOException("No file descriptor was returned.");
            try (FileOutputStream stream = new FileOutputStream(descriptor.getFileDescriptor())) {
                stream.write(contents.getBytes(StandardCharsets.UTF_8));
                stream.flush();
            }
            JSObject response = new JSObject();
            response.put("cancelled", false);
            response.put("uri", destination.toString());
            call.resolve(response);
        } catch (Exception error) {
            call.reject("Could not write the save file.", error);
        }
    }
}

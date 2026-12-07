const fs = require('fs');
const path = require('path');

const javaRoot = path.join('android', 'app', 'src', 'main', 'java', 'ar', 'com', 'aplifans', 'miauto');
fs.mkdirSync(javaRoot, { recursive: true });

const plugin = `package ar.com.aplifans.miauto;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SaveFilePlugin")
public class SaveFilePlugin extends Plugin {
    @PluginMethod
    public void exportText(PluginCall call) {
        String content = call.getString("content");
        String fileName = call.getString("fileName", "mi-auto-respaldo.txt");
        if (content == null) {
            call.reject("No hay datos para exportar.");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        startActivityForResult(call, intent, "saveResult");
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.reject("Guardado cancelado.");
            return;
        }
        String content = call.getString("content");
        Uri uri = result.getData().getData();
        try (OutputStream output = getContext().getContentResolver().openOutputStream(uri)) {
            if (output == null) throw new Exception("No se pudo abrir el archivo.");
            output.write(content.getBytes(StandardCharsets.UTF_8));
            output.flush();
            call.resolve();
        } catch (Exception e) {
            call.reject("No se pudo guardar el TXT: " + e.getMessage());
        }
    }

    @PluginMethod
    public void importText(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/plain");
        startActivityForResult(call, intent, "openResult");
    }

    @ActivityCallback
    private void openResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.reject("Selección cancelada.");
            return;
        }
        Uri uri = result.getData().getData();
        try (InputStream input = getContext().getContentResolver().openInputStream(uri)) {
            if (input == null) throw new Exception("No se pudo abrir el archivo.");
            byte[] bytes = new byte[8192];
            StringBuilder content = new StringBuilder();
            int count;
            while ((count = input.read(bytes)) != -1) {
                content.append(new String(bytes, 0, count, StandardCharsets.UTF_8));
            }
            JSObject ret = new JSObject();
            ret.put("content", content.toString());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("No se pudo leer el TXT: " + e.getMessage());
        }
    }
}
`;

fs.writeFileSync(path.join(javaRoot, 'SaveFilePlugin.java'), plugin);

const mainActivity = path.join(javaRoot, 'MainActivity.java');
const activity = `package ar.com.aplifans.miauto;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SaveFilePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(mainActivity, activity);
console.log('Plugin nativo de archivos instalado.');


async function installLauncherIcon() {
  const sharp = require('sharp');
  const svgPath = path.join('assets', 'app-icon.svg');
  const iconBuffer = await sharp(svgPath).resize(512, 512).png().toBuffer();
  const resRoot = path.join('android', 'app', 'src', 'main', 'res');
  const entries = fs.readdirSync(resRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory() || !entry.name.startsWith('mipmap-')) continue;
    const dir = path.join(resRoot, entry.name);
    for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
      fs.writeFileSync(path.join(dir, name), iconBuffer);
    }
    for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
      const file = path.join(dir, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  }
  console.log('Icono de Mi Auto instalado en los recursos de Android.');
}

installLauncherIcon().catch(error => {
  console.error('No se pudo instalar el icono de Mi Auto:', error);
  process.exit(1);
});

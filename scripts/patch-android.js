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
  const resRoot = path.join('android', 'app', 'src', 'main', 'res');

  // Primer plano transparente con el arte centrado dentro de la zona segura.
  let foregroundSvg = fs.readFileSync(svgPath, 'utf8')
    .replace(/<rect\b[^>]*\/>/g, '')
    .replace('</defs>', '</defs><g transform="translate(76 76) scale(0.70)">')
    .replace('</svg>', '</g></svg>');

  const legacySizes = { 'mipmap-mdpi': 48, 'mipmap-hdpi': 72, 'mipmap-xhdpi': 96, 'mipmap-xxhdpi': 144, 'mipmap-xxxhdpi': 192 };
  const foregroundSizes = { 'mipmap-mdpi': 108, 'mipmap-hdpi': 162, 'mipmap-xhdpi': 216, 'mipmap-xxhdpi': 324, 'mipmap-xxxhdpi': 432 };

  for (const [folder, size] of Object.entries(legacySizes)) {
    const dir = path.join(resRoot, folder);
    fs.mkdirSync(dir, { recursive: true });
    const legacy = await sharp(svgPath).resize(size, size).png().toBuffer();
    await sharp(legacy).png().toFile(path.join(dir, 'ic_launcher.png'));
    await sharp(legacy).png().toFile(path.join(dir, 'ic_launcher_round.png'));
    const foreground = await sharp(Buffer.from(foregroundSvg)).resize(foregroundSizes[folder], foregroundSizes[folder]).png().toBuffer();
    await sharp(foreground).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  const anydpi = path.join(resRoot, 'mipmap-anydpi-v26');
  fs.mkdirSync(anydpi, { recursive: true });
  const adaptive = '<?xml version="1.0" encoding="utf-8"?>\n' +
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n' +
    '    <background android:drawable="@color/ic_launcher_background" />\n' +
    '    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n' +
    '</adaptive-icon>\n';
  fs.writeFileSync(path.join(anydpi, 'ic_launcher.xml'), adaptive);
  fs.writeFileSync(path.join(anydpi, 'ic_launcher_round.xml'), adaptive);

  const values = path.join(resRoot, 'values');
  fs.mkdirSync(values, { recursive: true });
  fs.writeFileSync(path.join(values, 'ic_launcher_background.xml'),
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#05080E</color>\n</resources>\n');
  console.log('Iconos Android adaptativos y versiones anteriores instalados.');
}

installLauncherIcon().catch(error => {
  console.error('No se pudo instalar el icono de Mi Auto:', error);
  process.exit(1);
});

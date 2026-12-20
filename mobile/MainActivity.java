package app.emberwallet.finance;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Build;
import android.widget.FrameLayout;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import android.util.Base64;
import java.io.*;

public final class MainActivity extends Activity {
    private WebView view;
    private byte[] report;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.setBackgroundColor(0xff103f44);
        // WebView can draw through its own padding. Inset its parent instead.
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff103f44);
        frame.addView(view);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets safe = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                    | WindowInsets.Type.ime());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        } else {
            frame.setFitsSystemWindows(true);
        }
        setContentView(frame);
        frame.requestApplyInsets();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        view.setWebChromeClient(new WebChromeClient());
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }
        });
        view.addJavascriptInterface(new Export(), "YourCA");
        try (InputStream in = getAssets().open("index.html");
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[16384];
            int length;
            while ((length = in.read(buffer)) != -1) out.write(buffer, 0, length);
            view.loadDataWithBaseURL("https://appassets.androidplatform.net/",
                out.toString("UTF-8"), "text/html", "UTF-8", null);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @Override public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        view.evaluateJavascript("window.yourCABack && window.yourCABack()", handled -> {
            if ("false".equals(handled) && !isFinishing() && !isDestroyed()) {
                moveTaskToBack(true);
            }
        });
    }

    @Override protected void onPause() {
        view.evaluateJavascript("window.lockVault?.()", null);
        super.onPause();
    }

    public final class Export {
        @JavascriptInterface public void privateScreen(boolean enabled) {
            runOnUiThread(() -> {
                int flag = android.view.WindowManager.LayoutParams.FLAG_SECURE;
                if (enabled) getWindow().addFlags(flag);
                else getWindow().clearFlags(flag);
            });
        }

        @JavascriptInterface public boolean systemSplash() { return Build.VERSION.SDK_INT >= 31; }

        // Bind the PIN-derived encryption key to this app installation.
        @JavascriptInterface public synchronized String deviceKey(String input) {
            try {
                String alias = "myca.networth";
                java.security.KeyStore store = java.security.KeyStore.getInstance("AndroidKeyStore");
                store.load(null);
                if (!store.containsAlias(alias)) {
                    javax.crypto.KeyGenerator gen = javax.crypto.KeyGenerator.getInstance("HmacSHA256", "AndroidKeyStore");
                    gen.init(new android.security.keystore.KeyGenParameterSpec.Builder(alias,
                        android.security.keystore.KeyProperties.PURPOSE_SIGN).build());
                    gen.generateKey();
                }
                javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
                mac.init(store.getKey(alias, null));
                return Base64.encodeToString(mac.doFinal(input.getBytes("UTF-8")), Base64.NO_WRAP);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface public void saveExcel(String filename, String content) {
            byte[] bytes = Base64.decode(content, Base64.DEFAULT);
            runOnUiThread(() -> {
                if (report != null) return;
                report = bytes;
                Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                    .putExtra(Intent.EXTRA_TITLE, filename);
                try { startActivityForResult(save, 1); }
                catch (android.content.ActivityNotFoundException e) {
                    report = null;
                    message("No document picker installed");
                }
            });
        }
    }

    private void message(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != 1) return;
        byte[] bytes = report;
        report = null;
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        if (bytes == null) { message("Please export again"); return; }
        new Thread(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (out == null) throw new IOException();
                out.write(bytes);
            } catch (IOException | SecurityException e) {
                message("Could not save workbook");
                return;
            }
            message("Workbook saved");
        }).start();
    }
}

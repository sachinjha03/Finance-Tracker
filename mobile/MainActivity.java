package app.emberwallet.finance;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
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
        view.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(view);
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

    public final class Export {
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

package uz.urganch.hayot;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** O'yin sahifasini ilova ichidagi fayllardan to'liq ekranda ochadi. Internet kerak emas. */
public class MainActivity extends Activity {
    static final String HOST = "oyin.local";
    WebView web;

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".glb")) return "model/gltf-binary";
        return "application/octet-stream";
    }

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams a = getWindow().getAttributes();
            a.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(a);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFF8EC3D6);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                Map<String, String> h = new HashMap<>();
                h.put("Cache-Control", "no-store");
                if (HOST.equals(u.getHost())) try {
                    String p = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
                    InputStream in = getAssets().open("www" + p);
                    String m = mime(p);
                    return new WebResourceResponse(m, m.startsWith("text") || m.endsWith("json") ? "utf-8" : null, 200, "OK", h, in);
                } catch (Exception e) { /* pastda 404 */ }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new java.io.ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // xotira tugasa qayta ochamiz: o'yin saqlangan
                finish(); startActivity(new Intent(MainActivity.this, MainActivity.class)); return true;
            }
        });
        setContentView(web);
        full();
        web.loadUrl("https://" + HOST + "/");
    }

    @SuppressWarnings("deprecation") void full() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
    @Override protected void onPause() { web.evaluateJavascript("dispatchEvent(new Event('pagehide'))", null); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); full(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Orqaga: panel ochiq bo'lsa yopadi, bo'lmasa menyuni ochadi, menyuda yana bosilsa chiqadi. */
    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        web.evaluateJavascript("window.orqaga ? orqaga() : 'chiq'", v -> { if (v != null && v.contains("chiq")) moveTaskToBack(true); });
    }
}

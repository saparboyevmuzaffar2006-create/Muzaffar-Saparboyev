package uz.urganch.hayot;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.*;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** O'yin sahifasini ilova ichidagi fayllardan to'liq ekranda ochadi. Internet faqat onlayn shahar uchun kerak. */
public class MainActivity extends Activity {
    static final String HOST = "oyin.local";
    static final int MIK = 7;
    WebView web;
    PermissionRequest sorov;
    int klav = 0;

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript"; if (p.endsWith(".txt")) return "text/plain";
        if (p.endsWith(".webp")) return "image/webp"; if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".woff2")) return "font/woff2"; if (p.endsWith(".mp3")) return "audio/mpeg";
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
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { // Google orqali kirish telefon brauzerida ochiladi
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme()) && "/auth/start".equals(u.getPath())) try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (Exception e) { /* brauzer yo'q */ }
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // xotira tugasa qayta ochamiz: o'yin saqlangan
                finish(); startActivity(new Intent(MainActivity.this, MainActivity.class)); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { runOnUiThread(() -> mikrofon(r)); }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (sorov == r) sorov = null; }
        });
        setContentView(web);
        full();
        klaviatura();
        String k = b == null ? kod(getIntent()) : null;
        web.loadUrl("https://" + HOST + "/" + (k == null ? "" : "#k=" + k));
    }

    /** Ovozli chat: faqat o'yin sahifasiga va faqat mikrofonga ruxsat. O'yinchi mikrofon tugmasini bosgandagina so'raladi. */
    void mikrofon(PermissionRequest r) {
        String[] q = r.getResources();
        if (!HOST.equals(r.getOrigin().getHost()) || q.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(q[0])) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(q); return; }
        if (sorov != null) sorov.deny();
        sorov = r;
        requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, MIK);
    }

    @Override public void onRequestPermissionsResult(int c, String[] p, int[] g) {
        if (c != MIK || sorov == null) return;
        PermissionRequest r = sorov; sorov = null;
        if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) r.grant(r.getResources()); else r.deny();
    }

    /** Klaviatura balandligini sahifaga aytadi: chat va yozish maydoni uning tepasida turadi (to'liq ekranda oyna o'zi kichraymaydi). */
    @SuppressWarnings("deprecation") void klaviatura() {
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            web.setOnApplyWindowInsetsListener((v, i) -> { klavBer(i.getInsets(WindowInsets.Type.ime()).bottom); return v.onApplyWindowInsets(i); });
        } else {
            View d = getWindow().getDecorView();
            d.getViewTreeObserver().addOnGlobalLayoutListener(() -> { Rect r = new Rect(); d.getWindowVisibleDisplayFrame(r); int h = d.getHeight(), k = h - r.bottom; klavBer(k > h * .15 ? k : 0); });
        }
    }

    void klavBer(int px) {
        if (px == klav) return;
        klav = px;
        web.evaluateJavascript("window.klav && klav(" + Math.round(px / getResources().getDisplayMetrics().density) + ")", null);
    }

    /** Brauzerdan qaytgan bir martalik kirish kodi. Uni faqat kirishni boshlagan telefon ishlata oladi. */
    static String kod(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null || !"uz.urganch.hayot".equals(u.getScheme()) || !u.isHierarchical()) return null;
        String k = u.getQueryParameter("k");
        return k != null && k.matches("[A-Za-z0-9._-]{20,900}") ? k : null;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String k = kod(i);
        if (k != null) web.evaluateJavascript("window.kirish ? kirish('" + k + "') : (location.hash = 'k=" + k + "')", null);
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

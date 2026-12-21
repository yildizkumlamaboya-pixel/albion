package com.yildiz.kervan;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
  static final String HOST = ".albion-online-data.com";
  static final java.util.List<String> OYUN = java.util.Arrays.asList("gameinfo.albiononline.com", "gameinfo-ams.albiononline.com", "gameinfo-sgp.albiononline.com");
  private WebView web;
  private String pending = "", git = "";
  private boolean asked;
  private final ExecutorService pool = Executors.newFixedThreadPool(3);

  @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Guncelle.act = new java.lang.ref.WeakReference<>(this);
    Guncelle.planla(getApplicationContext());
    FiyatAlarm.planla(getApplicationContext());
    if (getIntent() != null && getIntent().getStringExtra("git") != null) git = getIntent().getStringExtra("git");
    getSystemService(android.app.NotificationManager.class).cancel(78);
    FrameLayout root = new FrameLayout(this);
    root.setBackgroundColor(0xff1b110a);
    web = new WebView(this);
    web.setBackgroundColor(0xff1b110a);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    if (Build.VERSION.SDK_INT >= 30) root.setOnApplyWindowInsetsListener((v, in) -> {
      Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
      v.setPadding(i.left, i.top, i.right, i.bottom);
      return WindowInsets.CONSUMED;
    });
    setContentView(root);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setTextZoom(100);
    s.setAllowContentAccess(false);
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        android.util.Log.i("Kervan", m.messageLevel() + " " + m.message() + " @" + m.lineNumber()); return true; }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
    });
    if (BuildConfig.VERSION_CODE > 0) web.addJavascriptInterface(new Bridge(), "Native");
    web.loadUrl("file:///android_asset/index.html");
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i);
    if (i.getStringExtra("git") != null) js("window.__git&&__git(" + JSONObject.quote(i.getStringExtra("git")) + ")"); }

  void js(String c) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(c, null); }); }

  @Override protected void onResume() { super.onResume(); onde = true; js("window.__resume&&__resume()");
    if (Guncelle.izinBekliyor && getPackageManager().canRequestPackageInstalls()) Guncelle.kur(this); else Guncelle.izinBekliyor = false; }
  void arka(Runnable r) { pool.execute(r); }
  boolean onde;
  @Override protected void onPause() { onde = false; super.onPause(); }
  @Override protected void onDestroy() { pool.shutdownNow(); WebView w = web; web = null; if (w != null) w.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() {
    web.evaluateJavascript("!!(window.__back&&__back())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) { js("window.__resume&&__resume()"); }

  static String read(InputStream in) throws IOException {
    try (InputStream i = in) {
      ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] k = new byte[16384]; int n;
      while ((n = i.read(k)) > 0) o.write(k, 0, n);
      return new String(o.toByteArray(), StandardCharsets.UTF_8);
    }
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d);
    if (r != RESULT_OK || d == null || d.getData() == null) return;
    Uri u = d.getData();
    if (q == 1) {
      boolean ok = false;
      try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(pending.getBytes(StandardCharsets.UTF_8)); ok = true; } catch (Exception e) { android.util.Log.e("Kervan", "yedek", e); }
      js("__saved(" + ok + ")");
    } else if (q == 2) {
      String t = "";
      try { t = read(getContentResolver().openInputStream(u)); } catch (Exception e) { android.util.Log.e("Kervan", "yukle", e); }
      js("__file(" + JSONObject.quote(t) + ")");
    }
  }

  class Bridge {
    @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME + "." + BuildConfig.VERSION_CODE; }

    @JavascriptInterface public void httpGet(int id, String url) {
      pool.execute(() -> {
        int st = 0; String body = ""; HttpURLConnection c = null;
        try {
          URL u = new URL(url);
          if (!"https".equals(u.getProtocol()) || !(u.getHost().endsWith(HOST) || OYUN.contains(u.getHost()))) throw new IOException("izin yok");
          c = (HttpURLConnection) u.openConnection();
          c.setConnectTimeout(15000); c.setReadTimeout(40000);
          c.setRequestProperty("User-Agent", "Kervan/" + BuildConfig.VERSION_NAME);
          int code = c.getResponseCode();
          if (code == 200) body = read(c.getInputStream());
          st = code;
        } catch (Exception e) { android.util.Log.w("Kervan", "ag: " + e); st = 0; body = ""; }
        finally { if (c != null) c.disconnect(); }
        js("__http(" + id + "," + st + "," + JSONObject.quote(body) + ")");
      });
    }

    @JavascriptInterface public void checkUpdate() { pool.execute(() -> Guncelle.denetle(getApplicationContext())); }
    @JavascriptInterface public boolean canInstall() { return getPackageManager().canRequestPackageInstalls(); }
    @JavascriptInterface public void setAuto(boolean b) { getSharedPreferences("gun", 0).edit().putBoolean("oto", b).apply(); }
    @JavascriptInterface public void installUpdate() { runOnUiThread(() -> Guncelle.kur(MainActivity.this)); }

    @JavascriptInterface public void schedule(String json) { Alarm.set(getApplicationContext(), json); }
    @JavascriptInterface public boolean browse(String url) {
      Uri u = Uri.parse(url); if (!Gozat.izinli(u)) return false;
      runOnUiThread(() -> startActivity(new Intent(MainActivity.this, Gozat.class).setData(u))); return true; }
    @JavascriptInterface public String takeGo() { String g = git; git = ""; return g; }
    @JavascriptInterface public void setPriceAlarms(String json) { FiyatAlarm.kaydet(getApplicationContext(), json); }
    @JavascriptInterface public void checkPriceAlarms() { pool.execute(() -> FiyatAlarm.bak(getApplicationContext())); }

    @JavascriptInterface public boolean canNotify() { return getSystemService(NotificationManager.class).areNotificationsEnabled(); }

    @JavascriptInterface public void askNotify() {
      runOnUiThread(() -> {
        if (Build.VERSION.SDK_INT >= 33 && (!asked || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
          asked = true; requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 5);
        } else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
      });
    }

    @JavascriptInterface public void save(String name, String text) {
      pending = text;
      pickFile(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 1);
    }
    @JavascriptInterface public void open() { pickFile(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 2); }
    private void pickFile(Intent i, int q) { runOnUiThread(() -> { try { startActivityForResult(i, q); } catch (Exception e) { js("toast('Dosya seçici açılamadı')"); } }); }

    @JavascriptInterface public void share(String t) {
      runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "Paylaş")));
    }
  }
}

package com.yildiz.kervan;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.*;

/** Uygulama icinde acilan tarayici. Yalnizca izin verilen topluluk sitelerini acar; baska adreslere gitmez. */
public class Gozat extends Activity {
  static final String[] IZINLI = {"albionfreemarket.com", "guildorder.com"};
  private WebView web; private TextView baslik; private ProgressBar bar;

  static boolean izinli(Uri u) {
    if (u == null || !"https".equals(u.getScheme()) || u.getHost() == null) return false;
    String h = u.getHost();
    for (String d : IZINLI) if (h.equals(d) || h.endsWith("." + d)) return true;
    return false;
  }

  @SuppressLint("SetJavaScriptEnabled")
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Uri ilk = getIntent().getData();
    if (!izinli(ilk)) { finish(); return; }
    LinearLayout kok = new LinearLayout(this); kok.setOrientation(LinearLayout.VERTICAL); kok.setBackgroundColor(0xff1b110a);
    LinearLayout ust = new LinearLayout(this); ust.setGravity(Gravity.CENTER_VERTICAL); ust.setBackgroundColor(0xff2e1b10);
    float dp = getResources().getDisplayMetrics().density;
    ust.setPadding((int) (14 * dp), 0, 0, 0);
    baslik = new TextView(this); baslik.setTextColor(0xffffe2a0); baslik.setTextSize(16); baslik.setTypeface(Typeface.DEFAULT_BOLD);
    baslik.setSingleLine(true); baslik.setEllipsize(android.text.TextUtils.TruncateAt.END); baslik.setText(ilk.getHost());
    ust.addView(baslik, new LinearLayout.LayoutParams(0, -2, 1));
    Button kapat = new Button(this, null, android.R.attr.borderlessButtonStyle);
    kapat.setText("Kapat"); kapat.setAllCaps(false); kapat.setTextColor(0xffffe2a0); kapat.setTextSize(15); kapat.setContentDescription("Kapat");
    kapat.setOnClickListener(v -> finish());
    ust.addView(kapat, new LinearLayout.LayoutParams(-2, (int) (52 * dp)));
    kok.addView(ust, new LinearLayout.LayoutParams(-1, -2));
    bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal); bar.setMax(100);
    kok.addView(bar, new LinearLayout.LayoutParams(-1, (int) (3 * dp)));
    web = new WebView(this);
    kok.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
    if (Build.VERSION.SDK_INT >= 30) kok.setOnApplyWindowInsetsListener((v, in) -> {
      Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
      v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED; });
    setContentView(kok);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    s.setSupportZoom(true); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false);
    s.setLoadWithOverviewMode(true); s.setUseWideViewPort(true);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame()) return false;
        if (izinli(r.getUrl())) return false;
        Toast.makeText(Gozat.this, "Bu bağlantı uygulamada açılmaz", Toast.LENGTH_SHORT).show();
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onProgressChanged(WebView v, int p) { bar.setProgress(p); bar.setVisibility(p >= 100 ? View.INVISIBLE : View.VISIBLE); }
      @Override public void onReceivedTitle(WebView v, String t) { if (t != null && !t.isEmpty()) baslik.setText(t); }
    });
    web.loadUrl(ilk.toString());
  }

  @Override public void onBackPressed() { if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}

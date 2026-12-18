package com.yildiz.kervan;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import org.json.JSONObject;
import java.io.*;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Uygulama ici guncelleme: deponun "yayin" dalindaki surum.json okunur, yeni surum indirilir, ozeti dogrulanir, kurulum baslatilir. */
public class Guncelle extends BroadcastReceiver {
  static final String KOK = "https://raw.githubusercontent.com/yildizkumlamaboya-pixel/albion/" + BuildConfig.KAYNAK + "/";
  static WeakReference<MainActivity> act = new WeakReference<>(null);
  static boolean izinBekliyor;

  static void haber(String durum, JSONObject s) {
    MainActivity a = act.get(); if (a == null) return;
    try {
      JSONObject o = new JSONObject().put("d", durum);
      if (s != null) o.put("ad", s.optString("ad")).put("kod", s.optInt("kod")).put("not", s.optString("not"));
      a.js("window.__guncel&&__guncel(" + o + ")");
    } catch (Exception e) { Log.e("Kervan", "haber", e); }
  }

  static File dosya(Context c) { return new File(c.getCacheDir(), "yeni.apk"); }

  static HttpURLConnection ac(String u) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
    c.setConnectTimeout(15000); c.setReadTimeout(60000);
    if (c.getResponseCode() != 200) throw new IOException("cevap " + c.getResponseCode());
    return c;
  }

  static String ozet(File f) throws Exception {
    MessageDigest m = MessageDigest.getInstance("SHA-256");
    try (InputStream i = new FileInputStream(f)) { byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) m.update(b, 0, n); }
    StringBuilder s = new StringBuilder(); for (byte x : m.digest()) s.append(String.format("%02x", x)); return s.toString();
  }

  static final String DENETLE = "kervan.denetle", KANAL = "guncelleme";

  /** Uygulama kapaliyken de gunde iki kez yeni surume bakar. */
  static void planla(Context c) {
    AlarmManager am = c.getSystemService(AlarmManager.class);
    PendingIntent p = PendingIntent.getBroadcast(c, 77, new Intent(c, Guncelle.class).setAction(DENETLE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, android.os.SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_HOUR, AlarmManager.INTERVAL_HALF_DAY, p);
  }
  static boolean oto(Context c) { return c.getSharedPreferences("gun", 0).getBoolean("oto", true); }

  static void bildir(Context c, int id, String baslik, String metin, PendingIntent dokun) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(KANAL, "Güncellemeler", NotificationManager.IMPORTANCE_DEFAULT));
    if (dokun == null) dokun = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
    nm.notify(id, new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.ic_stat).setColor(0xff86251a).setContentTitle(baslik).setContentText(metin).setContentIntent(dokun).setAutoCancel(true).build());
  }

  /** Yeni surum indirildiyse true. Arka planda calisir. */
  static synchronized boolean denetle(Context c) {
    try {
      JSONObject s = new JSONObject(MainActivity.read(ac(KOK + "surum.json").getInputStream()));
      int kod = s.getInt("kod");
      if (kod <= BuildConfig.VERSION_CODE) { dosya(c).delete(); haber("guncel", null); return false; }
      File f = dosya(c); String oz = s.getString("sha256");
      if (!f.exists() || !ozet(f).equals(oz)) {
        File g = new File(c.getCacheDir(), "yeni.tmp");
        try (InputStream i = ac(KOK + "Kervan-" + kod + ".apk").getInputStream(); OutputStream o = new FileOutputStream(g)) {
          byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n);
        }
        if (!ozet(g).equals(oz)) { g.delete(); throw new IOException("dosya ozeti tutmadi"); }
        PackageInfo p = c.getPackageManager().getPackageArchiveInfo(g.getPath(), 0);
        if (p == null || !c.getPackageName().equals(p.packageName) || !g.renameTo(f)) { g.delete(); throw new IOException("paket okunamadi"); }
      }
      haber("hazir", s); return true;
    } catch (Exception e) { Log.w("Kervan", "guncelleme: " + e); haber("hata", null); return false; }
  }

  static void kur(MainActivity a) {
    if (!a.getPackageManager().canRequestPackageInstalls()) {
      izinBekliyor = true; haber("izin", null);
      a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName())));
      return;
    }
    izinBekliyor = false;
    a.arka(() -> oturum(a));
  }

  /** Arka planda kurulum: izin yoksa bildirimle haber verir. */
  static void kurArka(Context c) {
    if (!c.getPackageManager().canRequestPackageInstalls()) { bildir(c, 78, "Kervan güncellemesi hazır", "Kurmak için dokun", null); return; }
    oturum(c);
  }

  static void oturum(Context a) {
      try {
        File f = dosya(a);
        PackageInstaller pi = a.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(a.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
          try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("kervan", 0, f.length())) {
            byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); s.fsync(o);
          }
          int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
          s.commit(PendingIntent.getBroadcast(a, id, new Intent(a, Guncelle.class), fl).getIntentSender());
        }
      } catch (Exception e) { Log.e("Kervan", "kurulum", e); haber("kurhata", null); }
  }

  @Override public void onReceive(Context c, Intent i) {
    if (DENETLE.equals(i.getAction())) {
      if (!oto(c)) return;
      PendingResult r = goAsync(); Context ap = c.getApplicationContext();
      new Thread(() -> { try { if (denetle(ap) && act.get() == null) kurArka(ap); } finally { r.finish(); } }).start();
      return;
    }
    int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
    if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
      Intent onay = i.getParcelableExtra(Intent.EXTRA_INTENT); MainActivity a = act.get();
      if (onay != null) { if (a != null && a.onde) a.startActivity(onay); else bildir(c, 78, "Kervan güncellemesi hazır", "Kurmak için dokun", PendingIntent.getActivity(c, 79, onay.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)); }
    } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) haber("vazgec", null);
    else if (st != PackageInstaller.STATUS_SUCCESS) { Log.e("Kervan", "kurulum " + st + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)); haber("kurhata", null); }
  }
}

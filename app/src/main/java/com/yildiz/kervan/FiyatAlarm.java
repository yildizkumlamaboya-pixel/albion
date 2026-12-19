package com.yildiz.kervan;

import android.app.*;
import android.content.*;
import android.util.Log;
import org.json.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;

/** Fiyat alarmlari: uygulama kapaliyken de yarim saatte bir fiyatlara bakar, sinir asilinca bildirim gonderir. */
public class FiyatAlarm extends BroadcastReceiver {
  static final String KANAL = "fiyat", BAK = "kervan.fiyat";
  static final long ARA = 3 * 3600_000L, TAZE = 6 * 3600_000L;

  static SharedPreferences sp(Context c) { return c.getSharedPreferences("fiyat", 0); }

  static PendingIntent pi(Context c) {
    return PendingIntent.getBroadcast(c, 91, new Intent(c, FiyatAlarm.class).setAction(BAK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /** json: {"srv":"europe","l":[{"id":1,"u":"T4_BAG","n":"Ehil Çantası","c":"Martlock","tip":"alti","p":5000}]} */
  static void kaydet(Context c, String json) { sp(c).edit().putString("j", json).apply(); planla(c); }

  static void planla(Context c) {
    AlarmManager am = c.getSystemService(AlarmManager.class);
    am.cancel(pi(c));
    if (liste(c).length() == 0) return;
    am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME_WAKEUP, android.os.SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_FIFTEEN_MINUTES,
        AlarmManager.INTERVAL_HALF_HOUR, pi(c));
  }

  static JSONArray liste(Context c) {
    try { return new JSONObject(sp(c).getString("j", "{}")).optJSONArray("l") == null ? new JSONArray() : new JSONObject(sp(c).getString("j", "{}")).getJSONArray("l"); }
    catch (JSONException e) { return new JSONArray(); }
  }

  static long zaman(String s) {
    try { return LocalDateTime.parse(s).toInstant(ZoneOffset.UTC).toEpochMilli(); } catch (Exception e) { return 0; }
  }

  static void bak(Context c) {
    try {
      JSONObject j = new JSONObject(sp(c).getString("j", "{}"));
      JSONArray l = j.optJSONArray("l"); if (l == null || l.length() == 0) return;
      Set<String> ids = new LinkedHashSet<>();
      for (int i = 0; i < l.length(); i++) ids.add(l.getJSONObject(i).getString("u"));
      String url = "https://" + j.optString("srv", "europe") + ".albion-online-data.com/api/v2/stats/prices/" + URLEncoder.encode(String.join(",", ids), "UTF-8").replace("%2C", ",") + ".json?qualities=1";
      HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
      h.setConnectTimeout(15000); h.setReadTimeout(40000); h.setRequestProperty("User-Agent", "Kervan/" + BuildConfig.VERSION_NAME);
      if (h.getResponseCode() != 200) return;
      JSONArray r = new JSONArray(MainActivity.read(h.getInputStream())); h.disconnect();
      long simdi = System.currentTimeMillis();
      NumberFormat nf = NumberFormat.getIntegerInstance(new Locale("tr", "TR"));
      SharedPreferences.Editor ed = sp(c).edit();
      for (int i = 0; i < l.length(); i++) {
        JSONObject a = l.getJSONObject(i);
        boolean alti = "alti".equals(a.optString("tip"));
        long sinir = a.getLong("p"), en = 0; String yer = "";
        for (int k = 0; k < r.length(); k++) {
          JSONObject x = r.getJSONObject(k);
          if (!x.optString("item_id").equals(a.getString("u"))) continue;
          String city = x.optString("city");
          if (!a.optString("c").isEmpty() && !a.optString("c").equals(city)) continue;
          long p = alti ? x.optLong("sell_price_min") : x.optLong("buy_price_max");
          long t = zaman(alti ? x.optString("sell_price_min_date") : x.optString("buy_price_max_date"));
          if (p <= 0 || simdi - t > TAZE) continue;
          if (alti ? p <= sinir && (en == 0 || p < en) : p >= sinir && p > en) { en = p; yer = city; }
        }
        String anahtar = "son" + a.getLong("id");
        if (en > 0 && simdi - sp(c).getLong(anahtar, 0) > ARA) {
          ed.putLong(anahtar, simdi);
          String sehir = "Black Market".equals(yer) ? "Karaborsa" : yer;
          bildir(c, (int) (2000 + a.getLong("id") % 100000), "Fiyat alarmı: " + a.optString("n"),
              alti ? sehir + "'da " + nf.format(en) + " gümüşe satılıyor (sınırın " + nf.format(sinir) + ")"
                   : sehir + "'da alım emri " + nf.format(en) + " gümüşe çıktı (sınırın " + nf.format(sinir) + ")");
        }
      }
      ed.apply();
    } catch (Exception e) { Log.w("Kervan", "fiyat alarmi: " + e); }
  }

  static void bildir(Context c, int id, String baslik, String metin) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(KANAL, "Fiyat alarmları", NotificationManager.IMPORTANCE_HIGH));
    PendingIntent ac = PendingIntent.getActivity(c, 3, new Intent(c, MainActivity.class).putExtra("git", "alarm").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    nm.notify(id, new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.ic_stat).setColor(0xff86251a).setContentTitle(baslik)
        .setContentText(metin).setStyle(new Notification.BigTextStyle().bigText(metin)).setContentIntent(ac).setAutoCancel(true).build());
  }

  @Override public void onReceive(Context c, Intent i) {
    PendingResult r = goAsync(); Context ap = c.getApplicationContext();
    new Thread(() -> { try { bak(ap); } finally { r.finish(); } }).start();
  }
}

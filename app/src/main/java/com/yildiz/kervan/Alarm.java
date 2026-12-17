package com.yildiz.kervan;

import android.app.*;
import android.content.*;
import org.json.*;

/** Ada islerinin hazir olma bildirimi. Liste ayarlarda durur, telefon yeniden acilinca Boot tekrar kurar. */
public class Alarm extends BroadcastReceiver {
  static final String CH = "ada";

  static PendingIntent pi(Context c, int id, String t, String x) {
    return PendingIntent.getBroadcast(c, id, new Intent(c, Alarm.class).setAction("ada." + id).putExtra("id", id).putExtra("t", t).putExtra("x", x),
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static synchronized void set(Context c, String json) {
    SharedPreferences p = c.getSharedPreferences("ada", 0);
    AlarmManager am = c.getSystemService(AlarmManager.class);
    try {
      JSONArray old = new JSONArray(p.getString("l", "[]")), now = new JSONArray(json);
      for (int i = 0; i < old.length(); i++) am.cancel(pi(c, old.getJSONObject(i).getInt("id"), "", ""));
      p.edit().putString("l", json).apply();
      for (int i = 0; i < now.length(); i++) {
        JSONObject o = now.getJSONObject(i);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.getLong("at"), pi(c, o.getInt("id"), o.getString("title"), o.optString("text")));
      }
    } catch (JSONException e) { android.util.Log.e("Kervan", "alarm", e); }
  }

  @Override public void onReceive(Context c, Intent i) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(CH, "Ada işleri", NotificationManager.IMPORTANCE_HIGH));
    PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
    nm.notify(i.getIntExtra("id", 1), new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_stat).setColor(0xff86251a)
        .setContentTitle(i.getStringExtra("t")).setContentText(i.getStringExtra("x")).setContentIntent(open).setAutoCancel(true).build());
  }
}

package com.yildiz.kervan;

import android.content.*;

public class Boot extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    Alarm.set(c, c.getSharedPreferences("ada", 0).getString("l", "[]"));
    Guncelle.planla(c);
    FiyatAlarm.planla(c);
    if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction()))
      Guncelle.bildir(c, 78, "Kervan güncellendi: " + BuildConfig.VERSION_NAME, "Açmak için dokun", null);
  }
}

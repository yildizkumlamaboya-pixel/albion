package com.yildiz.kervan;

import android.content.*;

public class Boot extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { Alarm.set(c, c.getSharedPreferences("ada", 0).getString("l", "[]")); }
}

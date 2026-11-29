package com.aquabest.fairview;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {
    public static final String PREFS_NAME = "aquabest_widget_prefs";

    @PluginMethod
    public void updateWidget(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor ed = prefs.edit();

        if (call.hasOption("pendingRefills")) {
            ed.putInt("pendingRefills", call.getInt("pendingRefills", 0));
        }
        if (call.hasOption("readyDelivery")) {
            ed.putInt("readyDelivery", call.getInt("readyDelivery", 0));
        }
        if (call.hasOption("todaySales")) {
            ed.putString("todaySales", call.getString("todaySales", "₱0"));
        }
        if (call.hasOption("activeOrderTitle")) {
            ed.putString("activeOrderTitle", call.getString("activeOrderTitle", "No active order"));
        }
        if (call.hasOption("activeOrderStatus")) {
            ed.putString("activeOrderStatus", call.getString("activeOrderStatus", "Tap to order fresh water"));
        }
        ed.apply();

        // Broadcast update to any registered AppWidgetProvider in this flavor
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        String[] receiverClasses = new String[] {
            "com.aquabest.fairview.BusinessStationWidgetProvider",
            "com.aquabest.fairview.CustomerOrderWidgetProvider"
        };
        for (String clsName : receiverClasses) {
            try {
                Class<?> cls = Class.forName(clsName);
                int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, cls));
                if (ids != null && ids.length > 0) {
                    Intent intent = new Intent(ctx, cls);
                    intent.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
                    intent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
                    ctx.sendBroadcast(intent);
                }
            } catch (ClassNotFoundException ignored) {
                // Other flavor's widget class is intentionally absent in this flavor APK
            }
        }

        JSObject ret = new JSObject();
        ret.put("updated", true);
        call.resolve(ret);
    }
}

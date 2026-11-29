package com.aquabest.fairview;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class BusinessStationWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences(WidgetBridgePlugin.PREFS_NAME, Context.MODE_PRIVATE);
        int refills = prefs.getInt("pendingRefills", 0);
        int ready = prefs.getInt("readyDelivery", 0);
        String sales = prefs.getString("todaySales", "₱0");

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_business_station);
            views.setTextViewText(R.id.widget_refills, String.valueOf(refills));
            views.setTextViewText(R.id.widget_delivery, String.valueOf(ready));
            views.setTextViewText(R.id.widget_sales, sales);

            Intent openApp = new Intent(context, MainActivity.class);
            openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent openPending = PendingIntent.getActivity(
                context, 101, openApp, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_root, openPending);

            Intent openPos = new Intent(context, MainActivity.class);
            openPos.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            openPos.putExtra("aquabest_target_page", "pos");
            PendingIntent posPending = PendingIntent.getActivity(
                context, 102, openPos, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_pos_btn, posPending);

            appWidgetManager.updateAppWidget(widgetId, views);
        }
    }
}

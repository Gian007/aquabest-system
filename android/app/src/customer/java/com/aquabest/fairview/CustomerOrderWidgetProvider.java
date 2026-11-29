package com.aquabest.fairview;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class CustomerOrderWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences(WidgetBridgePlugin.PREFS_NAME, Context.MODE_PRIVATE);
        String title = prefs.getString("activeOrderTitle", "AquaBest Water");
        String status = prefs.getString("activeOrderStatus", "Tap to order fresh water");

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_customer_order);
            views.setTextViewText(R.id.widget_order_title, title);
            views.setTextViewText(R.id.widget_order_status, status);

            Intent openOrders = new Intent(context, MainActivity.class);
            openOrders.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            openOrders.putExtra("aquabest_target_action", "orders");
            PendingIntent ordersPending = PendingIntent.getActivity(
                context, 201, openOrders, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_customer_root, ordersPending);

            Intent reorder = new Intent(context, MainActivity.class);
            reorder.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            reorder.putExtra("aquabest_target_action", "reorder");
            PendingIntent reorderPending = PendingIntent.getActivity(
                context, 202, reorder, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_reorder_btn, reorderPending);

            appWidgetManager.updateAppWidget(widgetId, views);
        }
    }
}

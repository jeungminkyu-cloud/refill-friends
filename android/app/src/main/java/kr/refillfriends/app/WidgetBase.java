package kr.refillfriends.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;

/** 두 크기의 위젯이 함께 쓰는 동작. 무엇이 와도 전부 다시 그리면 된다 */
public abstract class WidgetBase extends AppWidgetProvider {

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (WidgetView.TICK.equals(action) || Intent.ACTION_TIME_CHANGED.equals(action) || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
            WidgetView.refresh(context);
        } else {
            super.onReceive(context, intent);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        WidgetView.refresh(context);
    }

    @Override
    public void onDisabled(Context context) {
        WidgetView.refresh(context);
    }
}

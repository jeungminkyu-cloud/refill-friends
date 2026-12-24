package kr.refillfriends.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * 위젯에 그릴 내용을 저장하고 그린다.
 * 교체일 계산은 앱 화면(web/app.js)이 하고, 여기서는 오늘 날짜와 견주기만 한다.
 * 그래서 앱을 열지 않아도 남은 날짜와 표정이 매일 바뀐다.
 */
final class WidgetView {

    static final String EXTRA = "kr.refillfriends.app.WIDGET_ITEM";
    static final String TICK = "kr.refillfriends.app.WIDGET_TICK";
    private static final String PREFS = "widget";
    private static final String ITEMS = "items";
    private static final int[] CELL = { R.id.cell0, R.id.cell1, R.id.cell2 };
    private static final int[] LABEL = { R.id.label0, R.id.label1, R.id.label2 };
    private static final int[] PIC = { R.id.pic0, R.id.pic1, R.id.pic2 };
    private static final int[] NAME = { R.id.name0, R.id.name1, R.id.name2 };
    private static final int[] WHEN = { R.id.when0, R.id.when1, R.id.when2 };
    private static final int[] LATE = { R.id.late0, R.id.late1, R.id.late2 };

    private WidgetView() {}

    static synchronized void store(Context context, JSONArray items, JSONArray pics) throws IOException, JSONException {
        File dir = new File(context.getFilesDir(), "widget");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("폴더를 만들 수 없음");
        for (int i = 0; i < pics.length(); i++) {
            byte[] png = Base64.decode(pics.getString(i), Base64.DEFAULT);
            File part = new File(dir, "part");
            try (FileOutputStream out = new FileOutputStream(part)) {
                out.write(png);
            }
            if (!part.renameTo(file(context, i / 3, i % 3))) throw new IOException("그림을 저장할 수 없음");
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(ITEMS, items.toString()).commit();
    }

    private static File file(Context context, int item, int mood) {
        return new File(new File(context.getFilesDir(), "widget"), item + "_" + mood + ".png");
    }

    static synchronized void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] small = manager.getAppWidgetIds(new ComponentName(context, WidgetSmall.class));
        int[] wide = manager.getAppWidgetIds(new ComponentName(context, WidgetWide.class));
        PendingIntent tick = PendingIntent.getBroadcast(
            context,
            0,
            new Intent(context, WidgetSmall.class).setAction(TICK),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (small.length + wide.length == 0) {
            if (alarm != null) alarm.cancel(tick);
            return;
        }
        // 자정이 지나면 날짜를 바꾼다. 잠든 폰을 깨우지 않고, 폰이 켜질 때 맞춰진다
        Calendar next = Calendar.getInstance();
        next.add(Calendar.DATE, 1);
        next.set(Calendar.HOUR_OF_DAY, 0);
        next.set(Calendar.MINUTE, 0);
        next.set(Calendar.SECOND, 5);
        if (alarm != null) alarm.set(AlarmManager.RTC, next.getTimeInMillis(), tick);

        JSONArray items;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            items = new JSONArray(prefs.getString(ITEMS, "[]"));
        } catch (JSONException e) {
            items = new JSONArray();
        }
        if (small.length > 0) manager.updateAppWidget(small, draw(context, items, false));
        if (wide.length > 0) manager.updateAppWidget(wide, draw(context, items, true));
    }

    private static RemoteViews draw(Context context, JSONArray items, boolean wide) {
        RemoteViews views = new RemoteViews(context.getPackageName(), wide ? R.layout.widget_wide : R.layout.widget_small);
        int slots = wide ? 3 : 1;
        int shown = 0;
        for (int i = 0; i < slots; i++) {
            JSONObject item = items.optJSONObject(i);
            Bitmap pic = null;
            int left = 0;
            if (item != null) {
                left = daysLeft(item.optString("due"));
                int mood = left < 0 ? 2 : daysLeft(item.optString("tired")) <= 0 ? 1 : 0;
                pic = BitmapFactory.decodeFile(file(context, i, mood).getPath());
            }
            boolean on = pic != null;
            views.setViewVisibility(CELL[i], on ? View.VISIBLE : View.GONE);
            views.setViewVisibility(LABEL[i], on ? View.VISIBLE : View.GONE);
            if (!on) continue;
            shown++;
            String name = item.optString("label");
            String when = left == 0 ? "오늘" : left < 0 ? -left + "일 지남" : left + "일 남음";
            views.setImageViewBitmap(PIC[i], pic);
            views.setTextViewText(NAME[i], name);
            // 빨간 글씨는 따로 둔다. 색을 코드로 넣으면 밝기를 바꿔도 그대로 남는다
            views.setTextViewText(WHEN[i], when);
            views.setTextViewText(LATE[i], when);
            views.setViewVisibility(WHEN[i], left < 0 ? View.GONE : View.VISIBLE);
            views.setViewVisibility(LATE[i], left < 0 ? View.VISIBLE : View.GONE);
            PendingIntent open = open(context, i + 1, item.optString("n"));
            views.setOnClickPendingIntent(CELL[i], open);
            views.setOnClickPendingIntent(LABEL[i], open);
        }
        if (shown == 0) {
            views.setViewVisibility(CELL[0], View.VISIBLE);
            views.setViewVisibility(LABEL[0], View.VISIBLE);
            views.setImageViewResource(PIC[0], R.drawable.widget_empty);
            views.setTextViewText(NAME[0], "아직 비었어요");
            views.setTextViewText(WHEN[0], "눌러서 담기");
            views.setViewVisibility(WHEN[0], View.VISIBLE);
            views.setViewVisibility(LATE[0], View.GONE);
            views.setOnClickPendingIntent(CELL[0], open(context, 0, ""));
            views.setOnClickPendingIntent(LABEL[0], open(context, 0, ""));
        }
        views.setOnClickPendingIntent(R.id.shelf, open(context, 0, ""));
        return views;
    }

    private static PendingIntent open(Context context, int code, String name) {
        Intent intent = new Intent(context, MainActivity.class)
            .setAction(EXTRA)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            .putExtra(EXTRA, name);
        return PendingIntent.getActivity(context, code, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** 2026-12-31 같은 날짜까지 남은 날. 지났으면 음수 */
    static int daysLeft(String iso) {
        try {
            String[] p = iso.split("-");
            Calendar to = Calendar.getInstance();
            to.clear();
            to.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]), 12, 0, 0);
            Calendar now = Calendar.getInstance();
            now.set(Calendar.HOUR_OF_DAY, 12);
            now.set(Calendar.MINUTE, 0);
            now.set(Calendar.SECOND, 0);
            now.set(Calendar.MILLISECOND, 0);
            return (int) Math.round((to.getTimeInMillis() - now.getTimeInMillis()) / 86400000.0);
        } catch (RuntimeException e) {
            Log.w("Widget", "날짜를 읽을 수 없음");
            return 0;
        }
    }
}

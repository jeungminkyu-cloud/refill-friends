package kr.refillfriends.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** 앱 화면(src/native.js)과 홈 화면 위젯을 잇는다 */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {

    @Override
    public void load() {
        opened(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        opened(intent);
    }

    /** 위젯에서 누른 물건 이름을 화면에 알린다. 화면이 아직 안 떴으면 뜰 때까지 들고 있는다 */
    private void opened(Intent intent) {
        if (intent == null || !intent.hasExtra(WidgetView.EXTRA)) return;
        String name = intent.getStringExtra(WidgetView.EXTRA);
        intent.removeExtra(WidgetView.EXTRA);
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        JSObject data = new JSObject();
        data.put("n", name == null ? "" : name);
        notifyListeners("open", data, true);
    }

    /** items: 물건 목록(JSON), pics: 물건마다 표정 3개씩 PNG(base64) */
    @PluginMethod
    public void set(PluginCall call) {
        try {
            JSArray items = call.getArray("items", new JSArray());
            JSArray pics = call.getArray("pics", new JSArray());
            WidgetView.store(getContext(), items, pics);
            WidgetView.refresh(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("위젯 저장 실패", e);
        }
    }

    /** 홈 화면에 위젯을 놓을지 묻는 폰의 창을 띄운다. 지원하지 않는 폰이면 ok=false */
    @PluginMethod
    public void pin(PluginCall call) {
        boolean ok = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
            Class<?> kind = Boolean.TRUE.equals(call.getBoolean("wide", false)) ? WidgetWide.class : WidgetSmall.class;
            ok = manager != null && manager.isRequestPinAppWidgetSupported() && manager.requestPinAppWidget(new ComponentName(getContext(), kind), null, null);
        }
        JSObject result = new JSObject();
        result.put("ok", ok);
        call.resolve(result);
    }
}

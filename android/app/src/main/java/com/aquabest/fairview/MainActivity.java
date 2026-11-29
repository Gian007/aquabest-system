package com.aquabest.fairview;

import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private int lastTopDp = 0;
    private int lastBottomDp = 0;
    private String pendingLaunchTarget = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        super.onCreate(savedInstanceState);
        captureLaunchTarget(getIntent());

        // True full-screen edge-to-edge behind camera cutout & status/navigation bars
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(true);
            controller.setAppearanceLightNavigationBars(true);
        }

        // Inject real status-bar / cutout & nav-bar safe-area insets into CSS
        // WITHOUT shrinking the WebView below the camera notch.
        View decorView = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decorView, (v, insets) -> {
            Insets bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            boolean imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime());

            // Never pad top/left/right; only pad bottom when software keyboard is open
            v.setPadding(0, 0, 0, imeVisible ? ime.bottom : 0);

            float density = getResources().getDisplayMetrics().density;
            lastTopDp = Math.round(bars.top / density);
            lastBottomDp = Math.round(bars.bottom / density);
            injectSafeAreaCss();
            return insets;
        });
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureLaunchTarget(intent);
        dispatchLaunchTarget();
    }

    @Override
    public void onResume() {
        super.onResume();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().postDelayed(() -> {
                injectSafeAreaCss();
                dispatchLaunchTarget();
            }, 400);
        }
    }

    private void captureLaunchTarget(Intent intent) {
        if (intent == null) return;
        String page = intent.getStringExtra("aquabest_target_page");
        String action = intent.getStringExtra("aquabest_target_action");
        if (page != null && !page.isEmpty()) {
            pendingLaunchTarget = "page:" + page;
        } else if (action != null && !action.isEmpty()) {
            pendingLaunchTarget = "action:" + action;
        }
    }

    private void dispatchLaunchTarget() {
        if (pendingLaunchTarget == null || getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        final String target = pendingLaunchTarget.replace("'", "");
        pendingLaunchTarget = null;
        final String js =
            "(function(){try{sessionStorage.setItem('aquabest_launch_target','" + target +
            "');window.dispatchEvent(new CustomEvent('aquabest:launchTarget',{detail:'" + target +
            "'}));}catch(e){}})();";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private void injectSafeAreaCss() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        final String js = String.format(
            Locale.US,
            "(function(){var r=document.documentElement;if(!r)return;r.style.setProperty('--safe-area-inset-top','%dpx');r.style.setProperty('--safe-area-inset-bottom','%dpx');})();",
            lastTopDp,
            lastBottomDp
        );
        webView.post(() -> webView.evaluateJavascript(js, null));
    }
}

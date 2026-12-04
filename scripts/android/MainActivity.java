package com.liturgia_osm.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import java.util.regex.Pattern;

public class MainActivity extends BridgeActivity {
    private static final Pattern CELEBRATION_PATH = Pattern.compile("/(?:0|[1-9][0-9]{0,8})");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LocalPdfPlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent == null || getBridge() == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        Uri target = intent.getData();
        if (target == null || !"liturgia-osm".equals(target.getScheme())
                || !"celebracao".equals(target.getEncodedAuthority())
                || target.getEncodedQuery() != null || target.getEncodedFragment() != null) return;
        String path = target.getEncodedPath();
        if (path == null || !CELEBRATION_PATH.matcher(path).matches()) return;
        String home = getBridge().getLocalUrl();
        if (!home.endsWith("/")) home += "/";
        getBridge().getWebView().loadUrl(home + "?celebracao=" + path.substring(1));
    }
}

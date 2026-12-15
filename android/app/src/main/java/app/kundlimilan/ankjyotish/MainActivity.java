package app.kundlimilan.ankjyotish;

import android.content.Context;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

/**
 * Android WebView ignores window.print(), so the web app calls AndroidPrint.print()
 * instead. That opens the system print dialog, where "Save as PDF" is available.
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView web = getBridge().getWebView();
        web.addJavascriptInterface(new PrintBridge(), "AndroidPrint");
        // Keep the layout the same on every phone, whatever the system font size is set to.
        web.getSettings().setTextZoom(100);
    }

    private class PrintBridge {
        @JavascriptInterface
        public void print() {
            runOnUiThread(() -> {
                WebView web = getBridge().getWebView();
                PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                String job = "Kundli Milan Report";
                manager.print(job, web.createPrintDocumentAdapter(job), new PrintAttributes.Builder().build());
            });
        }
    }
}

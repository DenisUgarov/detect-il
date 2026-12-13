package il.detect.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(UpdateDownloadsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

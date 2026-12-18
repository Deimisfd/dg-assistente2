package com.dg.assistente;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DgAssistPlugin.class);
        registerPlugin(DgDevicePlugin.class);
        super.onCreate(savedInstanceState);
    }
}

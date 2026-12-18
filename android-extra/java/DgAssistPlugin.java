package com.dg.assistente;

import android.app.Activity;
import android.app.role.RoleManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DgAssist")
public class DgAssistPlugin extends Plugin {
    private boolean assistLaunch = false;

    @Override
    public void load() {
        Intent i = getActivity() != null ? getActivity().getIntent() : null;
        if (i != null && i.getBooleanExtra("dg_listen", false)) assistLaunch = true;
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (intent != null && intent.getBooleanExtra("dg_listen", false)) assistLaunch = true;
    }

    private RoleManager roleManager() {
        if (Build.VERSION.SDK_INT < 29) return null;
        return (RoleManager) getContext().getSystemService(Context.ROLE_SERVICE);
    }

    /** Estado atual: se o Android oferece o papel de assistente e se o DG já o tem. */
    @PluginMethod
    public void status(PluginCall call) {
        JSObject o = new JSObject();
        boolean available = false, held = false;
        RoleManager rm = roleManager();
        if (rm != null) {
            available = rm.isRoleAvailable(RoleManager.ROLE_ASSISTANT);
            held = available && rm.isRoleHeld(RoleManager.ROLE_ASSISTANT);
        }
        o.put("sdk", Build.VERSION.SDK_INT);
        o.put("roleAvailable", available);
        o.put("held", held);
        call.resolve(o);
    }

    /** Abre a tela oficial do Android para o usuário confirmar o DG como assistente. */
    @PluginMethod
    public void requestRole(PluginCall call) {
        try {
            RoleManager rm = roleManager();
            if (rm != null && rm.isRoleAvailable(RoleManager.ROLE_ASSISTANT)) {
                if (rm.isRoleHeld(RoleManager.ROLE_ASSISTANT)) {
                    JSObject o = new JSObject();
                    o.put("granted", true);
                    o.put("already", true);
                    call.resolve(o);
                    return;
                }
                Intent i = rm.createRequestRoleIntent(RoleManager.ROLE_ASSISTANT);
                startActivityForResult(call, i, "roleResult");
                return;
            }
            openVoiceSettings();
            JSObject o = new JSObject();
            o.put("granted", false);
            o.put("settings", true);
            call.resolve(o);
        } catch (Exception e) {
            call.reject("Não consegui abrir a tela do Android.");
        }
    }

    @ActivityCallback
    private void roleResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject o = new JSObject();
        o.put("granted", result.getResultCode() == Activity.RESULT_OK);
        call.resolve(o);
    }

    /** Abre as configurações de assistente e voz (para trocar ou remover o DG). */
    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            openVoiceSettings();
            call.resolve();
        } catch (Exception e) {
            call.reject("Não consegui abrir as configurações do Android.");
        }
    }

    private void openVoiceSettings() {
        Intent i = new Intent(Settings.ACTION_VOICE_INPUT_SETTINGS);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
    }

    /** Diz se o DG foi aberto pelo gesto/botão de assistente e zera o aviso. */
    @PluginMethod
    public void consumeAssistLaunch(PluginCall call) {
        JSObject o = new JSObject();
        o.put("assist", assistLaunch);
        assistLaunch = false;
        call.resolve(o);
    }
}

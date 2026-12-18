package com.dg.assistente;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DgDevice")
public class DgDevicePlugin extends Plugin {
    private static final Map<String, String[]> PACKAGES = new HashMap<>();
    static {
        PACKAGES.put("youtube", new String[]{"com.google.android.youtube"});
        PACKAGES.put("youtube_music", new String[]{"com.google.android.apps.youtube.music"});
        PACKAGES.put("spotify", new String[]{"com.spotify.music"});
        PACKAGES.put("whatsapp", new String[]{"com.whatsapp"});
        PACKAGES.put("instagram", new String[]{"com.instagram.android"});
        PACKAGES.put("tiktok", new String[]{"com.zhiliaoapp.musically"});
        PACKAGES.put("chrome", new String[]{"com.android.chrome"});
        PACKAGES.put("edge", new String[]{"com.microsoft.emmx"});
        PACKAGES.put("discord", new String[]{"com.discord"});
        PACKAGES.put("steam", new String[]{"com.valvesoftware.android.steam.community"});
        PACKAGES.put("gmail", new String[]{"com.google.android.gm"});
        PACKAGES.put("maps", new String[]{"com.google.android.apps.maps"});
        PACKAGES.put("netflix", new String[]{"com.netflix.mediaclient"});
        PACKAGES.put("calculator", new String[]{"com.google.android.calculator", "com.android.calculator2"});
        PACKAGES.put("explorer", new String[]{"com.google.android.documentsui"});
    }
    private static final Map<String, String> MUSIC = new HashMap<>();
    static {
        MUSIC.put("spotify", "https://open.spotify.com/search/");
        MUSIC.put("youtube_music", "https://music.youtube.com/search?q=");
        MUSIC.put("youtube", "https://www.youtube.com/results?search_query=");
        MUSIC.put("apple_music", "https://music.apple.com/search?term=");
        MUSIC.put("deezer", "https://www.deezer.com/search/");
    }
    @PluginMethod
    public void openApp(PluginCall call) {
        String key=call.getString("name","").toLowerCase(Locale.ROOT);
        String[] candidates=PACKAGES.get(key);
        if(candidates==null){call.reject("Aplicativo não compatível.");return;}
        PackageManager pm=getContext().getPackageManager();
        for(String pkg:candidates) try {
            Intent launch=pm.getLaunchIntentForPackage(pkg);
            if(launch!=null){
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(launch);
                JSObject out=new JSObject();out.put("ok",true);out.put("app",key);call.resolve(out);return;
            }
        } catch(Exception ignored) {}
        call.reject("Não encontrei esse aplicativo instalado neste Android.");
    }
    @PluginMethod
    public void playMusic(PluginCall call) {
        String query=call.getString("query","").trim(),provider=call.getString("provider","spotify");
        String base=MUSIC.get(provider);
        if(query.isEmpty()||base==null){call.reject("Streaming ou música inválida.");return;}
        try {
            Intent intent=new Intent(Intent.ACTION_VIEW,Uri.parse(base+Uri.encode(query)));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            JSObject out=new JSObject();out.put("ok",true);out.put("provider",provider);out.put("mode","search");call.resolve(out);
        } catch(Exception e){call.reject("Não consegui abrir o streaming escolhido.");}
    }
}

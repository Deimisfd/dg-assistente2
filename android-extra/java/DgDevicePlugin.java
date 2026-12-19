package com.dg.assistente;

import android.content.Intent;
import android.content.ComponentName;
import android.content.Context;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import android.net.Uri;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Collections;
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
        PACKAGES.put("files", new String[]{"com.google.android.documentsui"});
        PACKAGES.put("facebook", new String[]{"com.facebook.katana"});
        PACKAGES.put("messenger", new String[]{"com.facebook.orca"});
        PACKAGES.put("telegram", new String[]{"org.telegram.messenger"});
        PACKAGES.put("x", new String[]{"com.twitter.android"});
        PACKAGES.put("pinterest", new String[]{"com.pinterest"});
        PACKAGES.put("reddit", new String[]{"com.reddit.frontpage"});
        PACKAGES.put("photos", new String[]{"com.google.android.apps.photos"});
        PACKAGES.put("drive", new String[]{"com.google.android.apps.docs"});
        PACKAGES.put("calendar", new String[]{"com.google.android.calendar"});
        PACKAGES.put("keep", new String[]{"com.google.android.keep"});
        PACKAGES.put("play_store", new String[]{"com.android.vending"});
        PACKAGES.put("clock", new String[]{"com.google.android.deskclock"});
        PACKAGES.put("camera", new String[]{"com.android.camera2"});
        PACKAGES.put("phone", new String[]{"com.google.android.dialer"});
        PACKAGES.put("messages", new String[]{"com.google.android.apps.messaging"});
        PACKAGES.put("settings", new String[]{"com.android.settings"});
        PACKAGES.put("roblox", new String[]{"com.roblox.client"});
        PACKAGES.put("apple_music", new String[]{"com.apple.android.music"});
        PACKAGES.put("deezer", new String[]{"deezer.android.app"});
        PACKAGES.put("tidal", new String[]{"com.aspiro.tidal"});
        PACKAGES.put("soundcloud", new String[]{"com.soundcloud.android"});
        PACKAGES.put("amazon_music", new String[]{"com.amazon.mp3"});
    }
    private static final Map<String, String> MUSIC = new HashMap<>();
    static {
        MUSIC.put("spotify", "https://open.spotify.com/search/");
        MUSIC.put("youtube_music", "https://music.youtube.com/search?q=");
        MUSIC.put("youtube", "https://www.youtube.com/results?search_query=");
        MUSIC.put("apple_music", "https://music.apple.com/search?term=");
        MUSIC.put("deezer", "https://www.deezer.com/search/");
        MUSIC.put("tidal", "https://tidal.com/search?q=");
        MUSIC.put("soundcloud", "https://soundcloud.com/search?q=");
        MUSIC.put("amazon_music", "https://music.amazon.com/search/");
    }
    private String normalizeAppName(String value) {
        return Normalizer.normalize(String.valueOf(value), Normalizer.Form.NFD)
            .replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT).trim();
    }

    @PluginMethod
    public void openApp(PluginCall call) {
        String key=call.getString("name","").trim();
        if(key.isEmpty() || key.length()>80){call.reject("Informe o nome do aplicativo.");return;}
        PackageManager pm=getContext().getPackageManager();
        String[] candidates=PACKAGES.get(key.toLowerCase(Locale.ROOT).replace(' ', '_'));
        if(candidates!=null) {
            for(String pkg:candidates) try {
                Intent launch=pm.getLaunchIntentForPackage(pkg);
                if(launch!=null){
                    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(launch);
                    JSObject out=new JSObject();out.put("ok",true);out.put("app",key);call.resolve(out);return;
                }
            } catch(Exception ignored) {}
        }

        // Descobre somente apps que aparecem no lançador do Android; não solicita QUERY_ALL_PACKAGES.
        Intent launcherQuery=new Intent(Intent.ACTION_MAIN);
        launcherQuery.addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> visible=pm.queryIntentActivities(launcherQuery,0);
        String wanted=normalizeAppName(key);
        List<ResolveInfo> exact=new ArrayList<>(), partial=new ArrayList<>();
        for(ResolveInfo info:visible) {
            if(info.activityInfo==null) continue;
            String label=normalizeAppName(info.loadLabel(pm).toString());
            if(label.equals(wanted)) exact.add(info);
            else if(label.startsWith(wanted) || wanted.startsWith(label)) partial.add(info);
        }
        List<ResolveInfo> matches=!exact.isEmpty()?exact:partial;
        if(matches.size()==1) {
            ResolveInfo info=matches.get(0);
            try {
                Intent launch=new Intent(Intent.ACTION_MAIN);
                launch.addCategory(Intent.CATEGORY_LAUNCHER);
                launch.setClassName(info.activityInfo.packageName,info.activityInfo.name);
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(launch);
                JSObject out=new JSObject();out.put("ok",true);out.put("app",info.loadLabel(pm).toString());call.resolve(out);return;
            } catch(Exception ignored) {}
        }
        if(matches.size()>1){call.reject("Encontrei mais de um aplicativo parecido com esse nome. Diga o nome completo.");return;}
        call.reject("Não encontrei um aplicativo com esse nome na lista de apps que o Android permite consultar.");
    }
    private ComponentName spotifyListenerComponent() {
        return new ComponentName(getContext(), DgMediaNotificationListener.class);
    }

    private boolean hasMediaControlAccess() {
        String enabled = Settings.Secure.getString(
            getContext().getContentResolver(),
            "enabled_notification_listeners"
        );
        if (enabled == null || enabled.trim().isEmpty()) return false;

        ComponentName expected = spotifyListenerComponent();
        for (String entry : enabled.split(":")) {
            ComponentName granted = ComponentName.unflattenFromString(entry);
            if (granted != null && expected.equals(granted)) return true;
        }
        return false;
    }

    @PluginMethod
    public void requestSpotifyAccess(PluginCall call) {
        if (hasMediaControlAccess()) {
            JSObject out = new JSObject();
            out.put("ok", true);
            out.put("granted", true);
            call.resolve(out);
            return;
        }

        try {
            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);

            JSObject out = new JSObject();
            out.put("ok", true);
            out.put("granted", false);
            out.put("permissionRequired", true);
            out.put("settingsOpened", true);
            out.put("message", "Ative “DG IA - Controle de mídia” na lista de acesso às notificações e volte ao aplicativo.");
            call.resolve(out);
        } catch (Exception e) {
            call.reject("Não consegui abrir a tela de autorização de controle de mídia do Android.", e);
        }
    }

    @PluginMethod
    public void playMusic(PluginCall call) {
        String query = call.getString("query", "").trim();
        String provider = call.getString("provider", "spotify").trim().toLowerCase(Locale.ROOT);
        String base = MUSIC.get(provider);
        if (query.isEmpty()) {
            call.reject("Informe o nome da música ou artista.");
            return;
        }
        if (base == null) {
            call.reject("Serviço de música não reconhecido.");
            return;
        }

        Uri uri = Uri.parse(base + Uri.encode(query));
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        if ("spotify".equals(provider)) intent.setPackage("com.spotify.music");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
            JSObject out = new JSObject();
            out.put("ok", true);
            out.put("provider", provider);
            out.put("mode", "app");
            out.put("query", query);
            call.resolve(out);
        } catch (Exception appError) {
            // Se o app específico não puder abrir o link, tenta o navegador/handler padrão.
            try {
                Intent browserIntent = new Intent(Intent.ACTION_VIEW, uri);
                browserIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(browserIntent);
                JSObject out = new JSObject();
                out.put("ok", true);
                out.put("provider", provider);
                out.put("mode", "web");
                out.put("query", query);
                call.resolve(out);
            } catch (Exception webError) {
                call.reject("Não foi possível abrir a pesquisa de música. Verifique se o Spotify ou um navegador está disponível.", webError);
            }
        }
    }

    @PluginMethod
    public void spotifyControl(PluginCall call) {
        final String action = call.getString("action", "play");
        if (!"play".equals(action) && !"next".equals(action)) {
            call.reject("Comando de Spotify inválido.");
            return;
        }

        final Context context = getContext();
        final PackageManager pm = context.getPackageManager();
        final Intent spotifyLaunch = pm.getLaunchIntentForPackage("com.spotify.music");
        if (spotifyLaunch == null) {
            call.reject("O Spotify não está instalado ou não está visível para este aplicativo.");
            return;
        }

        if (!hasMediaControlAccess()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("needsPermission", true);
            out.put("permissionRequired", true);
            out.put("message", "Autorize “DG IA - Controle de mídia” nas configurações de acesso às notificações.");
            call.resolve(out);
            return;
        }

        if ("play".equals(action)) {
            try {
                spotifyLaunch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(spotifyLaunch);
            } catch (Exception e) {
                call.reject("Não consegui abrir o Spotify.", e);
                return;
            }
        }

        final Handler handler = new Handler(Looper.getMainLooper());
        final int maxAttempts = "play".equals(action) ? 40 : 16;
        final String[] originalTrack = { null };
        final boolean[] commandSent = { false };
        final int[] attempts = { 0 };

        Runnable control = new Runnable() {
            @Override public void run() {
                attempts[0]++;
                try {
                    MediaSessionManager manager = (MediaSessionManager)
                        context.getSystemService(Context.MEDIA_SESSION_SERVICE);
                    List<MediaController> sessions = manager == null
                        ? Collections.emptyList()
                        : manager.getActiveSessions(spotifyListenerComponent());

                    MediaController spotify = null;
                    for (MediaController controller : sessions) {
                        if ("com.spotify.music".equals(controller.getPackageName())) {
                            spotify = controller;
                            break;
                        }
                    }

                    if (spotify != null) {
                        if ("play".equals(action)) {
                            if (!commandSent[0]) {
                                spotify.getTransportControls().play();
                                commandSent[0] = true;
                            }
                            android.media.session.PlaybackState state = spotify.getPlaybackState();
                            if (state != null &&
                                state.getState() == android.media.session.PlaybackState.STATE_PLAYING) {
                                JSObject out = new JSObject();
                                out.put("ok", true);
                                out.put("action", action);
                                out.put("confirmed", true);
                                call.resolve(out);
                                return;
                            }
                        } else {
                            android.media.MediaMetadata metadata = spotify.getMetadata();
                            String currentTrack = metadata == null || metadata.getDescription() == null
                                ? ""
                                : String.valueOf(metadata.getDescription().getTitle()) + " - " +
                                  String.valueOf(metadata.getDescription().getSubtitle());

                            if (!commandSent[0]) {
                                originalTrack[0] = currentTrack;
                                spotify.getTransportControls().skipToNext();
                                commandSent[0] = true;
                            } else if (!currentTrack.isEmpty() &&
                                       !currentTrack.equals(originalTrack[0])) {
                                JSObject out = new JSObject();
                                out.put("ok", true);
                                out.put("action", action);
                                out.put("confirmed", true);
                                out.put("trackChanged", true);
                                call.resolve(out);
                                return;
                            }
                        }
                    }
                } catch (SecurityException e) {
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("needsPermission", true);
                    out.put("permissionRequired", true);
                    out.put("message", "O Android negou o acesso à sessão de mídia. Confira a autorização “DG IA - Controle de mídia”.");
                    call.resolve(out);
                    return;
                } catch (Exception ignored) {
                    // A sessão pode ainda não estar disponível; tenta novamente até o limite.
                }

                if (attempts[0] < maxAttempts) {
                    handler.postDelayed(this, 500);
                    return;
                }

                JSObject out = new JSObject();
                out.put("ok", false);
                if ("play".equals(action)) {
                    out.put("error", "O Spotify abriu, mas não confirmou a reprodução. Abra o Spotify, inicie uma música e tente novamente.");
                } else {
                    out.put("error", commandSent[0]
                        ? "O comando de próxima música foi enviado, mas a faixa não mudou. Verifique se há outra música na fila."
                        : "Não encontrei uma sessão ativa do Spotify. Abra o Spotify e inicie uma música antes de pedir a próxima faixa.");
                }
                call.resolve(out);
            }
        };
        handler.post(control);
    }
}

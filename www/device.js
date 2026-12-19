(function () {
  "use strict";
  const apps = {
    youtube:{url:"https://www.youtube.com"}, youtube_music:{url:"https://music.youtube.com"},
    spotify:{url:"https://open.spotify.com"}, whatsapp:{url:"https://web.whatsapp.com"},
    instagram:{url:"https://www.instagram.com"}, tiktok:{url:"https://www.tiktok.com"},
    chrome:{url:"https://www.google.com/chrome"}, edge:{url:"https://www.microsoft.com/edge"},
    discord:{url:"https://discord.com/app"}, steam:{url:"https://store.steampowered.com"},
    gmail:{url:"https://mail.google.com"}, maps:{url:"https://maps.google.com"},
    netflix:{url:"https://www.netflix.com"}, calculator:{url:null}, notepad:{url:null}, explorer:{url:null}, terminal:{url:null},
    facebook:{url:"https://www.facebook.com"}, messenger:{url:"https://www.messenger.com"}, telegram:{url:"https://web.telegram.org"},
    x:{url:"https://x.com"}, pinterest:{url:"https://www.pinterest.com"}, reddit:{url:"https://www.reddit.com"},
    photos:{url:"https://photos.google.com"}, drive:{url:"https://drive.google.com"}, calendar:{url:"https://calendar.google.com"},
    keep:{url:"https://keep.google.com"}, play_store:{url:"https://play.google.com/store"}, clock:{url:null},
    camera:{url:null}, phone:{url:null}, messages:{url:"https://messages.google.com/web"}, files:{url:null}, settings:{url:null},
    roblox:{url:"https://www.roblox.com"}, apple_music:{url:"https://music.apple.com"}, deezer:{url:"https://www.deezer.com"}, tidal:{url:"https://tidal.com"}, soundcloud:{url:"https://soundcloud.com"}, amazon_music:{url:"https://music.amazon.com"}
  };
  const musicUrls = {
    spotify:q=>"https://open.spotify.com/search/"+encodeURIComponent(q),
    youtube_music:q=>"https://music.youtube.com/search?q="+encodeURIComponent(q),
    youtube:q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q),
    apple_music:q=>"https://music.apple.com/search?term="+encodeURIComponent(q),
    deezer:q=>"https://www.deezer.com/search/"+encodeURIComponent(q),
    tidal:q=>"https://tidal.com/search?q="+encodeURIComponent(q),
    soundcloud:q=>"https://soundcloud.com/search?q="+encodeURIComponent(q),
    amazon_music:q=>"https://music.amazon.com/search/"+encodeURIComponent(q)
  };
  function record(action, target, detail) {
    const item = { action, target, detail: String(detail || "").slice(0, 160), at: Date.now() };
    try {
      const old = JSON.parse(localStorage.getItem("dg:navigation-history") || "[]");
      const next = [item].concat(Array.isArray(old) ? old : []).slice(0, 100);
      localStorage.setItem("dg:navigation-history", JSON.stringify(next));
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("dg:navigation", { detail: item })); } catch (e) {}
  }
  async function nativeCall(method,...args) {
    if (window.dgNative && typeof window.dgNative[method] === "function") {
      return window.dgNative[method](...args);
    }

    /* Não chame capacitor.registerPlugin() no objeto global: em várias builds
       Capacitor esse método não existe no runtime global e causava exatamente
       "cap.registerPlugin is not a function". O plugin Java já registrado pelo
       MainActivity deve estar exposto em Capacitor.Plugins / cap.Plugins. */
    const registries = [
      window.Capacitor && window.Capacitor.Plugins,
      window.cap && window.cap.Plugins
    ];
    let devicePlugin = null;
    for (const registry of registries) {
      if (registry && registry.DgDevice) {
        devicePlugin = registry.DgDevice;
        break;
      }
    }
    if (!devicePlugin) return null;

    const calls = {
      openApp: () => devicePlugin.openApp({ name: args[0] }),
      playMusic: () => devicePlugin.playMusic({ query: args[0], provider: args[1] }),
      spotifyControl: () => devicePlugin.spotifyControl({ action: args[0] }),
      requestSpotifyAccess: () => devicePlugin.requestSpotifyAccess()
    };
    const invoke = calls[method];
    if (typeof invoke !== "function") return null;
    try { return await invoke(); }
    catch (error) {
      return { ok: false, error: String(error && error.message || error || "Falha ao chamar o plugin DgDevice.") };
    }
  }
  window.DG_DEVICE={
    recordNavigation(action, target, detail) { record(String(action || "link"), String(target || ""), detail); },
    async openApp(name) {
      const key=String(name||"").trim().toLowerCase();
      if(!key || key.length>80 || (!apps[key] && !/^[\\p{L}\\p{N} ._-]+$/u.test(key))) return {ok:false,error:"Nome de aplicativo inválido."};
      let result = null;
      try { result = await nativeCall("openApp",key); } catch (e) {
        if (!apps[key].url) return {ok:false,error:(e && e.message) || "O aplicativo não está instalado ou não pôde ser aberto."};
      }
      if(result && result.ok) { record("app", key, "Aplicativo aberto"); return result; }
      if(result && !result.ok && !apps[key].url) return result;
      if(apps[key].url) { window.open(apps[key].url,"_blank","noopener"); record("site", key, "Atalho web aberto"); return {ok:true,app:key,mode:"web"}; }
      return {ok:false,error:"Este aplicativo não está disponível nesta plataforma."};
    },
    async playMusic(query,provider) {
      const q=String(query||"").trim().slice(0,180), p=musicUrls[provider]?provider:"spotify";
      if(!q) return {ok:false,error:"Informe o nome da música ou artista."};
      const result=await nativeCall("playMusic",q,p);
      if(result && result.ok) { record("music-search", p, q); return result; }
      if(result && !result.ok) return result;
      window.open(musicUrls[p](q),"_blank","noopener");
      record("music-search", p, q);
      return {ok:true,provider:p,query:q,mode:"search"};
    },
    async spotifyControl(action) {
      const a=action==="next"?"next":"play";
      const result=await nativeCall("spotifyControl",a);
      if(!result) return {ok:false,error:"O controle direto do Spotify não está disponível nesta plataforma. No Android, instale a versão nativa; no computador, abra o aplicativo DG IA."};
      if(result.ok) record("spotify-control",a,a==="next"?"Próxima faixa":"Reprodução solicitada");
      return result;
    },
    async requestSpotifyAccess() {
      const result=await nativeCall("requestSpotifyAccess");
      if (result) return result;
      if (window.dgNative) return {ok:true,granted:true,mode:"desktop"};
      return {ok:false,error:"A autorização de controle de mídia só está disponível no aplicativo Android."};
    }
  };
})();

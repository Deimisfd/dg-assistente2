(function () {
  "use strict";
  const apps = {
    youtube:{url:"https://www.youtube.com"}, youtube_music:{url:"https://music.youtube.com"},
    spotify:{url:"https://open.spotify.com"}, whatsapp:{url:"https://web.whatsapp.com"},
    instagram:{url:"https://www.instagram.com"}, tiktok:{url:"https://www.tiktok.com"},
    chrome:{url:"https://www.google.com/chrome"}, edge:{url:"https://www.microsoft.com/edge"},
    discord:{url:"https://discord.com/app"}, steam:{url:"https://store.steampowered.com"},
    gmail:{url:"https://mail.google.com"}, maps:{url:"https://maps.google.com"},
    netflix:{url:"https://www.netflix.com"}, calculator:{url:null}, notepad:{url:null}, explorer:{url:null}, terminal:{url:null}
  };
  const musicUrls = {
    spotify:q=>"https://open.spotify.com/search/"+encodeURIComponent(q),
    youtube_music:q=>"https://music.youtube.com/search?q="+encodeURIComponent(q),
    youtube:q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q),
    apple_music:q=>"https://music.apple.com/search?term="+encodeURIComponent(q),
    deezer:q=>"https://www.deezer.com/search/"+encodeURIComponent(q)
  };
  async function nativeCall(method,...args) {
    if(window.dgNative&&typeof window.dgNative[method]==="function") return window.dgNative[method](...args);
    const cap=window.Capacitor;
    if(cap&&cap.isNativePlatform&&cap.isNativePlatform()) { const plugin=cap.registerPlugin("DgDevice"); return method==="openApp" ? plugin.openApp({name:args[0]}) : plugin.playMusic({query:args[0],provider:args[1]}); }
    return null;
  }
  window.DG_DEVICE={
    async openApp(name) {
      const key=String(name||"").toLowerCase();
      if(!apps[key]) return {ok:false,error:"Aplicativo não compatível."};
      const result=await nativeCall("openApp",key);
      if(result) return result;
      if(apps[key].url) { window.open(apps[key].url,"_blank","noopener"); return {ok:true,app:key,mode:"web"}; }
      return {ok:false,error:"Este aplicativo não está disponível nesta plataforma."};
    },
    async playMusic(query,provider) {
      const q=String(query||"").trim().slice(0,180), p=musicUrls[provider]?provider:"spotify";
      if(!q) return {ok:false,error:"Informe o nome da música ou artista."};
      const result=await nativeCall("playMusic",q,p);
      if(result) return result;
      window.open(musicUrls[p](q),"_blank","noopener");
      return {ok:true,provider:p,query:q,mode:"search"};
    }
  };
})();

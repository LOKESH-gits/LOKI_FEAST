# Joins src/* into index.html.  python3 build.py        -> plain page
#                                  python3 build.py pwa    -> installable/offline version (manifest + service worker)
head=open('src/head.html').read();extra=open('src/extra.html').read();body=open('src/body.html').read().replace('<div>SPLASHLOGO<div class="wm">','<div>SPLASHLOGO<div class="wm">')
logic=open('src/logic.js').read();u1=open('src/ui-core.js').read();u2=open('src/ui-views.js').read();integration=open('src/integration.js').read()
boot='''
(function(){
  try{
    var sp=Object.keys(ICON).map(function(k){return '<symbol id="i-'+k+'" viewBox="0 0 24 24">'+ICON[k]+'</symbol>'}).join('');
    var d=document.getElementById('sprite');d.outerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+sp+'</defs></svg>';
    var s=document.getElementById('splash');if(s)s.innerHTML=s.innerHTML.replace('SPLASHLOGO',logo('lg',true));
    LF.boot();
    if(window.LOKIFEAST_AUTH)window.LOKIFEAST_AUTH.init();
  }catch(e){console.error(e);document.getElementById('app').innerHTML='<p class="noscript">Something went wrong starting LOKI_FEAST. Reload the page to try again.</p>'}
})();
'''
import sys
PWA='pwa' in sys.argv
pwa_head='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#263B2E"><link rel="icon" href="icons/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icons/icon-192.png">\n' if PWA else ''
pwa_js='''<script>if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}</script>\n''' if PWA else ''
open('index.html','w').write(pwa_head+head+extra+body+'<script>\n'+logic+'\n'+u1+'\n'+u2+'\n'+integration+'\n'+boot+'</script>\n'+pwa_js)


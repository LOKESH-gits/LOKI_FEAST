/* Serves the folder on localhost, installs the service worker, goes offline and reloads. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(b)})});
srv.listen(0,async()=>{const port=srv.address().port,u='http://localhost:'+port+'/index.html';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',m)};
 const b=await chromium.launch(),ctx=await b.newContext(),p=await ctx.newPage();await p.goto(u);await p.waitForTimeout(2200);
 const reg=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active});ok(reg,'service worker active');
 const man=await p.evaluate(()=>fetch('manifest.webmanifest').then(r=>r.json()).then(j=>j.name));ok(man==='LOKI_FEAST','manifest served');
 for(const i of ['icons/icon-192.png','icons/icon-512.png','icons/icon.svg'])ok(await p.evaluate(i=>fetch(i).then(r=>r.ok),i),i+' served');
 await p.reload();await p.waitForTimeout(800);await ctx.setOffline(true);await p.reload();await p.waitForTimeout(2200);
 ok(await p.locator('.hero h1').count()===1,'opens offline after first visit');
 await p.evaluate(()=>{location.hash='#recipes'});await p.waitForTimeout(900);ok(await p.locator('#rgrid .rc').count()===16,'recipes browse offline');
 await b.close();srv.close();console.log(fails?fails+' FAILED':'PWA OK');process.exit(fails?1:0)});

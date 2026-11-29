const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'');await p.waitForTimeout(2200);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
ok(await p.locator('.hero h1').innerText().then(t=>/Good Food/.test(t)),'hero renders');
ok(await p.locator('#splash').count()===0,'splash removed');
ok(await p.locator('.stat b').count()===4,'stats');
await p.screenshot({path:'/tmp/lf-home.png'});
// nav
await p.click('.nav a[href="#recipes"]');await p.waitForTimeout(900);
ok(await p.locator('#rgrid .rc').count()===16,'16 cards in grid');
await p.fill('#q','dosa');await p.waitForTimeout(100);ok(await p.locator('#rgrid .rc').count()===1,'search dosa');
await p.fill('#q','');await p.click('[data-act="cat"][data-cat="Desserts"]');ok(await p.locator('#rgrid .rc').count()===3,'dessert filter '+await p.locator('#rgrid .rc').count());
await p.selectOption('#ftime','30');ok(await p.locator('#rgrid .rc').count()>=1,'combined filter');
await p.fill('#fing','zzzz');ok(await p.locator('.empty').count()===1,'empty state');
await p.click('[data-act="clear-filters"]');ok(await p.locator('#rgrid .rc').count()===16,'clear filters');
await p.fill('#fing','curd, onion');ok(await p.locator('#rgrid .rc').count()>0,'ingredient search');
await p.click('[data-act="clear-filters"]');
// favourite
const before=await p.evaluate(()=>LF.S.favs.length);
await p.click('[data-act="fav"][data-id="pancakes"]');ok(await p.evaluate(()=>LF.S.favs.length)===before+1,'favourite adds');
// detail + scaling
await p.click('.rc-t [data-id="lemon-rice"]');await p.waitForTimeout(500);
ok(await p.locator('.sheet .ings li').count()===10,'detail ingredients');
const t0=await p.locator('.ings .q').first().innerText();await p.click('[data-act="sv-inc"]');await p.click('[data-act="sv-inc"]');
const t1=await p.locator('.ings .q').first().innerText();ok(t0.startsWith('200')&&t1.startsWith('400'),'scaling 2->4: '+t0+' -> '+t1);
await p.screenshot({path:'/tmp/lf-shot.png'});
// add to shopping
await p.click('[data-act="to-list"][data-mode="all"]');ok(await p.evaluate(()=>LF.S.shopping.length)>5,'to list');
// cooking mode
await p.click('[data-act="cook"]');await p.waitForTimeout(400);
ok(await p.locator('.cook').count()===1,'cook mode opens');
ok(/step 1 of/i.test(await p.locator('.cstep .lbl').innerText()),'step 1');
await p.click('[data-act="cook-next"]');ok(/step 2/i.test(await p.locator('.cstep .lbl').innerText()),'next');
await p.click('[data-act="cook-prev"]');ok(/step 1/i.test(await p.locator('.cstep .lbl').innerText()),'prev');
// timer
await p.fill('#tcustom','1');await p.click('[data-act="t-set"]');await p.click('[data-act="t-start"]');await p.waitForTimeout(1600);
const clk=await p.locator('#tdisp').innerText();ok(/00:5\d/.test(clk),'timer counts down '+clk);
await p.click('[data-act="t-pause"]');const c1=await p.locator('#tdisp').innerText();await p.waitForTimeout(800);ok(c1===await p.locator('#tdisp').innerText(),'timer pauses');
await p.click('[data-act="t-reset"]');ok(/01:00/.test(await p.locator('#tdisp').innerText()),'timer reset');
// timer completion: force short
await p.evaluate(()=>{CK.t={total:2,left:2,run:false,end:0,fin:false}});await p.evaluate(()=>A['t-start']());await p.waitForTimeout(2700);
ok(await p.locator('#alert .abox').count()===1,'timer alert fires');
await p.screenshot({path:'/tmp/lf-shot.png'});
for(let i=0;i<10;i++){if(await p.locator('[data-act="cook-next"]').count())await p.click('[data-act="cook-next"]')}
ok(await p.locator('.done-s').count()===1,'completion screen');ok(await p.evaluate(()=>LF.S.cooked['lemon-rice']===1),'cook counted');
await p.click('.done-s [data-act="cook-exit"]');await p.waitForTimeout(300);
// add recipe w/ validation
await p.click('[data-act="new-recipe"]');await p.waitForTimeout(300);await p.click('.sh-f button[type=submit]');
ok(await p.locator('.err:not([hidden])').count()>=4,'validation errors');
await p.fill('#f-title','Test Kheer');await p.click('#f-cats [data-cat="Desserts"]');await p.fill('#f-desc','Creamy rice pudding for tests.');await p.fill('#f-prep','10');await p.fill('#f-cook','30');
await p.fill('[data-in="rf-iq"] >> nth=0','100');await p.fill('[data-in="rf-in"] >> nth=0','rice');await p.fill('[data-in="rf-st"] >> nth=0','Cook the rice in milk.');
await p.click('.sh-f button[type=submit]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>LF.S.recipes.some(r=>r.title==='Test Kheer')),'recipe created');
ok(await p.evaluate(()=>LF.S.recipes[0].title==='Test Kheer'),'newest first');
// edit
await p.evaluate(()=>A.open({dataset:{id:LF.S.recipes[0].id}}));await p.waitForTimeout(300);await p.click('[data-act="edit-recipe"]');await p.waitForTimeout(300);
await p.fill('#f-title','Test Kheer Edited');await p.click('.sh-f button[type=submit]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>LF.S.recipes[0].title==='Test Kheer Edited'),'recipe edited');
// delete with confirm
await p.evaluate(()=>A.open({dataset:{id:LF.S.recipes[0].id}}));await p.waitForTimeout(300);await p.click('[data-act="del-recipe"]');await p.waitForTimeout(300);
ok(await p.locator('[data-act="confirm-yes"]').count()===1,'confirm shown');await p.click('[data-act="confirm-yes"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!LF.S.recipes.some(r=>/Test Kheer/.test(r.title))),'recipe deleted');
// shopping
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#shopping');await p.waitForTimeout(2000);
ok(await p.locator('.it').count()>5,'shopping list items');
await p.fill('#sa-n','banana');await p.fill('#sa-q','6');await p.click('#sa-n ~ *',{trial:true}).catch(()=>{});await p.press('#sa-q','Enter');await p.waitForTimeout(200);
ok(await p.evaluate(()=>LF.S.shopping.some(s=>s.name==='banana'&&s.qty===6)),'manual add');
await p.click('.tick >> nth=0');ok(await p.evaluate(()=>LF.S.shopping.some(s=>s.done)),'mark bought');
await p.click('[data-act="shop-clear"]');ok(await p.evaluate(()=>!LF.S.shopping.some(s=>s.done)),'clear completed');
await p.screenshot({path:'/tmp/lf-shot.png'});
// planner
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#planner');await p.waitForTimeout(2000);
ok(await p.locator('.slot.full').count()===6,'sample plan 6 slots');
await p.click('[data-act="slot-add"][data-d="3"][data-s="0"]');await p.waitForTimeout(300);await p.click('.pk >> nth=1');await p.click('[data-act="ps-ok"]');await p.waitForTimeout(300);
ok(await p.locator('.slot.full').count()===7,'slot assigned');
await p.dragAndDrop('.tchip >> nth=0','[data-act="slot-add"][data-d="4"][data-s="1"]',{}).catch(e=>console.log('dnd err',e.message));
await p.waitForTimeout(300);ok(await p.locator('.slot.full').count()>=8,'drag-drop assigns '+await p.locator('.slot.full').count());
await p.click('[data-act="slot-rm"] >> nth=0');ok(await p.locator('.slot.full').count()>=7,'remove slot');
const sh0=await p.evaluate(()=>LF.S.shopping.length);
await p.click('[data-act="plan-shop"]');await p.waitForTimeout(300);await p.click('[data-act="plan-shop-go"][data-mode="all"]');await p.waitForTimeout(500);
ok(await p.evaluate(()=>LF.S.shopping.length)>sh0+10,'plan -> shopping '+await p.evaluate(()=>LF.S.shopping.length));
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#planner');await p.waitForTimeout(1500);
await p.click('[data-act="wk"][data-d="1"]');ok(await p.locator('.slot.full').count()===0,'next week empty');
await p.screenshot({path:'/tmp/lf-shot.png'});
// pantry
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#pantry');await p.waitForTimeout(1800);
ok(await p.locator('.pitem').count()===12,'pantry items');
await p.fill('#pa-n','paneer');await p.fill('#pa-q','250');await p.selectOption('#pa-u','g');await p.press('#pa-q','Enter');await p.waitForTimeout(200);
ok(await p.evaluate(()=>LF.S.pantry.some(x=>x.name==='paneer')),'pantry add');
ok(await p.locator('text=Use these up first').count()===1,'waste assistant');
await p.screenshot({path:'/tmp/lf-shot.png'});
// theme + persistence
await p.click('[data-act="theme"]');await p.waitForTimeout(300);
const th=await p.evaluate(()=>document.documentElement.dataset.theme);ok(th==='dark'||th==='light','theme set '+th);
await p.reload();await p.waitForTimeout(2200);
ok(await p.evaluate(()=>document.documentElement.dataset.theme)===th,'theme persists');
ok(await p.evaluate(()=>LF.S.pantry.some(x=>x.name==='paneer')&&LF.S.favs.includes('pancakes')),'data survives refresh');
// about edit
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#about');await p.waitForTimeout(1500);await p.click('[data-act="ab-edit"]');await p.fill('#ab-n','LOKESH B');await p.fill('#ab-i','New intro text here.');await p.click('button[type=submit]');
ok(await p.locator('text=New intro text here.').count()===1,'about editable');
// collections
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#collections');await p.waitForTimeout(1500);
await p.click('[data-act="col-new"]');await p.fill('#c-n','My Test Shelf');await p.click('.chk-list label >> nth=0');await p.click('button[type=submit]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>LF.S.collections.some(c=>c.name==='My Test Shelf'&&c.ids.length===1)),'collection created');
// stories
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#stories');await p.waitForTimeout(1500);ok(await p.locator('.mem').count()===5,'5 story cards');
await p.screenshot({path:'/tmp/lf-shot.png',fullPage:true});
// surprise
await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#home');await p.waitForTimeout(1800);await p.click('[data-act="surprise"]');await p.waitForTimeout(400);ok(await p.locator('.sheet .tag.must').count()===1,'surprise opens recipe');
await p.keyboard.press('Escape');await p.waitForTimeout(400);ok(await p.locator('.layer').count()===0,'escape closes modal');
// responsive
for(const w of [360,390,768,1024,1440]){await p.setViewportSize({width:w,height:800});
  for(const h of ['home','recipes','planner','shopping','pantry','stories','collections','about']){await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#'+h);await p.waitForTimeout(700);
   const sw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(sw>1){fails++;console.log('FAIL overflow',w,h,sw)}}}
console.log('responsive checked');
await p.setViewportSize({width:390,height:844});await p.goto((process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href)+'#home');await p.waitForTimeout(1800);await p.screenshot({path:'/tmp/lf-shot.png'});
console.log('ERRORS',errs.length?errs:'none');console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();})();

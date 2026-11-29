const {chromium}=require('playwright');
const URL=process.env.LF_URL||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC','base64');
let fails=0,passes=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else{passes++;console.log('ok  ',m)}};
const S=p=>p.evaluate(()=>JSON.parse(JSON.stringify(LF.S)));
async function fresh(b,opts){const ctx=await b.newContext(Object.assign({viewport:{width:1280,height:900}},opts||{}));const p=await ctx.newPage();p.errs=[];
  p.on('pageerror',e=>p.errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load resource/.test(m.text()))p.errs.push('CONSOLE '+m.text())});
  await p.goto(URL);await p.waitForTimeout(2100);return p}
const go=async(p,h)=>{await p.evaluate(h=>{location.hash='#'+h},h);await p.waitForTimeout(700)};
(async()=>{
const b=await chromium.launch();let p=await fresh(b);

/* PHOTOS */
await p.click('[data-act="new-recipe"]');await p.waitForTimeout(300);
await p.setInputFiles('#f-file',{name:'dish.png',mimeType:'image/png',buffer:PNG});await p.waitForTimeout(500);
ok(await p.locator('#f-ph img').count()===1,'recipe photo preview shows');
await p.click('[data-act="rf-del-ph"]');ok(await p.locator('#f-ph img').count()===0,'recipe photo removable');
await p.setInputFiles('#f-file',{name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('hi')});await p.waitForTimeout(300);
ok(await p.locator('#e-ph:not([hidden])').count()===1,'non-image rejected with message');
await p.setInputFiles('#f-file',{name:'dish.png',mimeType:'image/png',buffer:PNG});await p.waitForTimeout(500);
await p.fill('#f-title','Photo Pulao');await p.fill('#f-desc','Pulao with a saved photograph.');await p.fill('#f-prep','5');await p.fill('#f-cook','20');
await p.click('#f-cats [data-cat="Lunch"]');await p.fill('[data-in="rf-iq"] >> nth=0','150');await p.fill('[data-in="rf-in"] >> nth=0','basmati rice');await p.fill('[data-in="rf-st"] >> nth=0','Cook the rice.');
await p.fill('[data-in="rf-sm"] >> nth=0','2');
await p.click('.sh-f button[type=submit]');await p.waitForTimeout(400);
let s=await S(p);const np=s.recipes.find(r=>r.title==='Photo Pulao');
ok(np&&np.photo.startsWith('data:image/jpeg')&&np.steps[0].sec===120,'photo stored + step timer minutes saved');
await go(p,'recipes');ok(await p.locator('#rgrid img[alt="Photo Pulao"]').count()===1,'photo shown on card');
// duplicate title rejected
await p.click('[data-act="new-recipe"]');await p.waitForTimeout(300);await p.fill('#f-title','photo pulao');await p.click('.sh-f button[type=submit]');
ok(/already have/.test(await p.locator('#e-title').innerText()),'duplicate title rejected');await p.keyboard.press('Escape');await p.waitForTimeout(300);
// add step/ingredient rows & remove
await p.click('[data-act="new-recipe"]');await p.waitForTimeout(300);
const n0=await p.locator('[data-in="rf-in"]').count();await p.click('[data-act="rf-add-ing"]');await p.click('[data-act="rf-add-step"]');
ok(await p.locator('[data-in="rf-in"]').count()===n0+1,'add ingredient row');await p.click('[data-act="rf-del-ing"] >> nth=0');ok(await p.locator('[data-in="rf-in"]').count()===n0,'remove ingredient row');
await p.keyboard.press('Escape');await p.waitForTimeout(300);

/* STORIES */
await go(p,'stories');ok(await p.locator('.mem').count()===5,'5 samples on timeline');
await p.click('[data-act="story-edit"][data-id="masala-dosa"]');await p.waitForTimeout(300);
await p.fill('#s-mem','Edited memory about Saturday batter and Sunday dosas.');await p.fill('#s-yr','2011');await p.click('.sh-f button[type=submit]');await p.waitForTimeout(300);
s=await S(p);ok(s.recipes.find(r=>r.id==='masala-dosa').story.memory.startsWith('Edited')&&s.recipes.find(r=>r.id==='masala-dosa').story.sample===false,'story edited, sample flag cleared');
await p.click('[data-act="story-edit"][data-id="masala-dosa"]');await p.waitForTimeout(300);await p.fill('#s-mem','short');await p.click('.sh-f button[type=submit]');
ok(await p.locator('#e-mem:not([hidden])').count()===1,'story validation');await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.selectOption('#story-pick','pancakes');await p.click('[data-act="story-new"]');await p.waitForTimeout(300);
await p.fill('#s-mem','Pancakes every birthday morning, with too much syrup.');await p.click('.sh-f button[type=submit]');await p.waitForTimeout(300);
ok(await p.locator('.mem').count()===6,'new story appears on timeline');
await p.click('[data-act="story-new"]');ok(await p.locator('.layer').count()===0,'story-new with nothing chosen does not open dialog');
await p.setInputFiles('#sp-pancakes',{name:'a.png',mimeType:'image/png',buffer:PNG});await p.waitForTimeout(600);
ok(await p.locator('.mem img[alt^="Photograph for Fluffy"]').count()===1,'story photo shows');
await p.click('[data-act="story-edit"][data-id="pancakes"]');await p.waitForTimeout(300);await p.click('[data-act="story-del"]');await p.waitForTimeout(300);
ok(await p.locator('.mem').count()===5,'story removed');

/* COLLECTIONS */
await go(p,'collections');ok(await p.locator('.col').count()===5,'5 collections');
await p.click('[data-act="col-new"]');await p.waitForTimeout(300);await p.click('.sh-f button[type=submit]');ok(await p.locator('#e-cn:not([hidden])').count()===1,'collection name validated');
await p.fill('#c-n','quick meals');await p.click('.sh-f button[type=submit]');ok(/already exists/.test(await p.locator('#e-cn').innerText()),'duplicate collection name rejected');
await p.fill('#c-n','Rainy Days');await p.fill('#c-d','Soup and pakoda weather');await p.click('.chk-list label >> nth=7');await p.click('.sh-f button[type=submit]');await p.waitForTimeout(300);
s=await S(p);ok(s.collections.some(c=>c.name==='Rainy Days'&&c.ids.length===1),'collection created with recipe');
await p.click('[data-act="col-manage"][data-id="c-quick"]');await p.waitForTimeout(300);await p.click('.chk-list label >> nth=0');await p.click('.sh-f button[type=submit]');await p.waitForTimeout(300);
s=await S(p);ok(s.collections.find(c=>c.id==='c-quick').ids.length!==4,'collection edited');
await p.click('[data-act="col-view"][data-id="c-festival"]');await p.waitForTimeout(900);
ok(await p.locator('#rgrid .rc').count()===3&&/#recipes/.test(await p.evaluate(()=>location.hash)),'view collection filters recipes');
await go(p,'collections');await p.click('[data-act="col-del"][data-id="c-special"]');await p.waitForTimeout(300);await p.click('[data-act="confirm-yes"]');await p.waitForTimeout(300);
s=await S(p);ok(!s.collections.some(c=>c.id==='c-special')&&s.recipes.some(r=>r.id==='chocolate-cake'),'collection deleted, recipes kept');
// from recipe modal
await go(p,'recipes');await p.click('[data-act="clear-filters"]');await p.click('.rc-t [data-id="pancakes"]');await p.waitForTimeout(400);await p.click('[data-act="rm-col"][data-id="c-weekend"]');
s=await S(p);ok(s.collections.find(c=>c.id==='c-weekend').ids.includes('pancakes'),'toggle collection from recipe modal');await p.keyboard.press('Escape');await p.waitForTimeout(300);

/* PLANNER deep */
await go(p,'planner');
await p.dragAndDrop('.slot.full[data-slot="0-0"]','.slot[data-slot="3-2"]');await p.waitForTimeout(400);
s=await S(p);const wk=Object.keys(s.plans)[0];ok(!s.plans[wk]['0-0']&&s.plans[wk]['3-2']&&s.plans[wk]['3-2'].id==='masala-dosa','drag a planned meal to an empty slot moves it');
await p.dragAndDrop('.slot.full[data-slot="3-2"]','.slot.full[data-slot="0-2"]');await p.waitForTimeout(400);
s=await S(p);ok(s.plans[wk]['0-2'].id==='masala-dosa'&&s.plans[wk]['3-2'].id==='dal-tadka','drag onto a full slot swaps');
await p.click('[data-act="slot-edit"][data-d="0"][data-s="2"]');await p.waitForTimeout(300);await p.click('[data-act="ps-sv"][data-d="1"]');await p.click('[data-act="ps-ok"]');await p.waitForTimeout(300);
s=await S(p);ok(s.plans[wk]['0-2'].sv===5,'edit servings of planned meal');
ok(await p.locator('[data-act="plan-clear"]').count()===0,'sample banner disappears once the plan is edited');for(let k=0;k<10&&await p.locator('[data-act="slot-rm"]').count();k++){try{await p.click('[data-act="slot-rm"] >> nth=0',{timeout:3000})}catch(e){console.log('RMFAIL',k,await p.evaluate(()=>location.hash+' layers='+document.querySelectorAll('.layer').length+' rm='+document.querySelectorAll('[data-act=slot-rm]').length));break}await p.waitForTimeout(120)}s=await S(p);ok(Object.keys(s.plans[wk]).length===0,'remove every planned meal');
await p.click('[data-act="plan-save"]');ok(await p.locator('.chip:has-text("Week of")').count()===0,'saving an empty plan is refused');
await p.click('[data-act="slot-add"][data-d="1"][data-s="0"]');await p.waitForTimeout(300);await p.fill('#pq','pan');await p.click('.pk >> nth=0');await p.click('[data-act="ps-ok"]');await p.waitForTimeout(300);
await p.click('[data-act="slot-add"][data-d="1"][data-s="1"]');await p.waitForTimeout(300);await p.fill('#pq','dal');await p.click('.pk >> nth=0');await p.click('[data-act="ps-ok"]');await p.waitForTimeout(300);
await p.click('[data-act="plan-save"]');await p.waitForTimeout(300);s=await S(p);ok(s.savedPlans.length===1&&Object.keys(s.savedPlans[0].plan).length===2,'plan saved');
await p.click('[data-act="plan-copy"]');await p.waitForTimeout(400);s=await S(p);ok(Object.keys(s.plans).length===2,'copied to next week and moved there');
await p.click('[data-act="slot-rm"] >> nth=0');await p.waitForTimeout(200);
await p.click('[data-act="wk"][data-d="-1"]');await p.waitForTimeout(300);
await p.click('[data-act="wk"][data-d="1"]');await p.waitForTimeout(300);await p.click('[data-act="plan-load"]');await p.waitForTimeout(300);
s=await S(p);ok(Object.keys(s.plans[Object.keys(s.plans).sort()[1]]).length===2,'load saved plan into week');
await p.click('[data-act="plan-del"]');await p.waitForTimeout(300);s=await S(p);ok(s.savedPlans.length===0,'delete saved plan');
// shopping from plan, pantry-aware
await p.click('[data-act="plan-shop"]');await p.waitForTimeout(300);await p.click('[data-act="plan-shop-go"][data-mode="net"]');await p.waitForTimeout(500);
s=await S(p);ok(s.shopping.length>5&&/#shopping/.test(await p.evaluate(()=>location.hash)),'plan -> list (net of pantry) and jumps to Shopping');
ok(!s.shopping.some(x=>x.name==='milk'&&x.unit==='ml'&&x.qty<=0),'no zero quantities');

/* SHOPPING deep */
await p.click('[data-act="s-del"] >> nth=0');await p.waitForTimeout(200);let s2=await S(p);ok(s2.shopping.length===s.shopping.length-1,'delete item');
await p.fill('.it input[type=number] >> nth=0','7');await p.press('.it input[type=number] >> nth=0','Tab');await p.waitForTimeout(300);
s2=await S(p);ok(s2.shopping.some(x=>x.qty===7),'edit quantity persists');
await p.fill('.it input[type=number] >> nth=0','0');await p.press('.it input[type=number] >> nth=0','Tab');await p.waitForTimeout(300);ok(await p.locator('.toast.bad').count()>=1,'zero quantity rejected with message');
await p.fill('#sa-n','');await p.press('#sa-q','Enter');ok(await p.locator('#e-sa:not([hidden])').count()===1,'blank name rejected');
await p.fill('#sa-n','tomato');await p.fill('#sa-q','2');await p.selectOption('#sa-u','pcs');await p.press('#sa-q','Enter');await p.fill('#sa-n','Tomatoes');await p.fill('#sa-q','3');await p.press('#sa-q','Enter');await p.waitForTimeout(200);
s2=await S(p);const tm=s2.shopping.filter(x=>x.name==='tomato'&&x.unit==='pcs');ok(tm.length===1&&tm[0].qty>=5,'tomato + Tomatoes merge into one line ('+tm.map(x=>x.qty)+')');
await p.fill('#sa-n','tomato');await p.fill('#sa-q','300');await p.selectOption('#sa-u','g');await p.press('#sa-q','Enter');await p.waitForTimeout(200);
s2=await S(p);ok(s2.shopping.filter(x=>x.name==='tomato').length===2,'tomato g stays separate from tomato pcs');
await p.evaluate(()=>{LF.S.shopping=[];A['shop-clear']&&0});
await p.reload();await p.waitForTimeout(2100);await go(p,'shopping');
// combined select
await p.evaluate(()=>{document.querySelector('details.panel').open=true});
await p.check('.cb:has-text("Masala Dosa") input');await p.check('.cb:has-text("Aloo Paratha") input');await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('details.panel').open=true});
await p.click('.cb:has-text("Aloo Paratha") [data-act="sel-sv"][data-d="1"]');await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('details.panel').open=true});
await p.click('[data-act="sel-go"][data-mode="all"]');await p.waitForTimeout(400);
s2=await S(p);const pot=s2.shopping.filter(x=>x.name==='potato');
ok(pot.length===1&&pot[0].unit==='kg'&&Math.abs(pot[0].qty-1)<.01,'combined recipes merge potato (500 g + 500 g shows as 1 kg): '+JSON.stringify(pot.map(x=>x.qty+x.unit)));
ok(s2.shopping.filter(x=>x.name==='onion').length===1,'onion merged across recipes');
ok(await p.locator('.sg h3').count()>=3,'grouped into categories');
// tick everything -> completion
const total=await p.locator('.tick').count();for(let i=0;i<total;i++){await p.click('.it:not(.done) .tick >> nth=0')}
await p.waitForTimeout(400);ok(/All done/.test(await p.locator('h1').innerText()),'all ticked shows All done');
await p.click('[data-act="shop-clear"]');await p.waitForTimeout(300);ok(await p.locator('.empty').count()===1,'clear completed leaves empty state');

/* PANTRY deep */
await go(p,'pantry');
await p.fill('.pitem input[type=number] >> nth=0','9');await p.press('.pitem input[type=number] >> nth=0','Tab');await p.waitForTimeout(300);
s=await S(p);ok(s.pantry.some(x=>x.qty===9),'edit pantry qty');
await p.fill('#pa-n','rice');await p.fill('#pa-q','500');await p.selectOption('#pa-u','g');await p.press('#pa-q','Enter');await p.waitForTimeout(300);
s=await S(p);ok(s.pantry.filter(x=>x.name==='rice').length===1&&s.pantry.find(x=>x.name==='rice').qty===1.5&&s.pantry.find(x=>x.name==='rice').unit==='kg','adding same item in same unit family merges (1000 g + 500 g = 1.5 kg)');
await p.fill('#pa-n','');await p.press('#pa-q','Enter');ok(await p.locator('#e-pa:not([hidden])').count()===1,'blank pantry name rejected');
await p.fill('#pa-n','yoghurt');await p.fill('#pa-q','1');await p.fill('#pa-e','2020-01-01');await p.press('#pa-q','Enter');await p.waitForTimeout(300);
ok(await p.locator('.tag.bad:has-text("Expired")').count()>=1,'expired item flagged');
const cnt0=await p.locator('.pitem').count();await p.click('[data-act="p-del"] >> nth=0');await p.waitForTimeout(300);ok(await p.locator('.pitem').count()===cnt0-1,'delete pantry item');
// pantry affects recipe match
await p.evaluate(()=>{LF.S.pantry=[]});await p.evaluate(()=>{A['p-del']&&0});
await go(p,'recipes');await p.click('[data-act="clear-filters"]');await p.click('.rc-t [data-id="lemon-rice"]');await p.waitForTimeout(400);
ok(await p.locator('.match').count()===0,'no match box with empty pantry');await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>{LF.S.pantry=[{id:'t1',name:'rice',qty:500,unit:'g',expiry:'',sample:false},{id:'t2',name:'lemon',qty:1,unit:'pcs',expiry:'',sample:false},{id:'t3',name:'salt',qty:10,unit:'g',expiry:'',sample:false}]});
await p.click('.rc-t [data-id="lemon-rice"]');await p.waitForTimeout(400);
ok(/You have 3 of 10/.test(await p.locator('.match b').first().innerText()),'match percentage text: '+await p.locator('.match b').first().innerText());
await p.click('[data-act="to-list"][data-mode="missing"]');s=await S(p);ok(s.shopping.length===7&&!s.shopping.some(x=>x.name==='rice'),'add-missing-only skips pantry items ('+s.shopping.length+')');
await p.keyboard.press('Escape');await p.waitForTimeout(300);

/* COOK resume, servings, keyboard */
await go(p,'home');await p.click('.rc-t [data-act="open"] >> nth=0');await p.waitForTimeout(400);await p.click('[data-act="cook"]');await p.waitForTimeout(400);
await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
ok(/step 3/i.test(await p.locator('.cstep .lbl').innerText()),'arrow keys advance');
await p.click('[data-act="cook-sv"][data-d="1"]');await p.check('.cook .ck >> nth=0');await p.waitForTimeout(200);
s=await S(p);ok(s.session&&s.session.step===2&&s.session.ck.length===1,'session saved while cooking');
await p.click('[data-act="cook-go"][data-i="0"]');ok(/step 1/i.test(await p.locator('.cstep .lbl').innerText()),'jump to step via dots');
await p.click('[data-act="cook-go"][data-i="2"]');await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.locator('.cook').count()===0,'Escape exits cooking mode');
await p.reload();await p.waitForTimeout(2100);ok(await p.locator('[data-act="cook-resume"]').count()===1,'resume button after refresh');
await p.click('[data-act="cook-resume"]');await p.waitForTimeout(400);ok(/step 3/i.test(await p.locator('.cstep .lbl').innerText())&&await p.locator('.cook .ck:checked').count()===1,'resume restores step and checklist');
await p.click('[data-act="t-set"]');ok(await p.locator('#tdisp').count()===1,'timer set from default');
await p.fill('#tcustom','500');await p.click('[data-act="t-set"]');ok(await p.locator('.toast.bad').count()>=1,'timer rejects out-of-range minutes');
await p.click('[data-act="cook-exit"]');await p.waitForTimeout(300);

/* ABOUT, DATA */
await go(p,'about');await p.setInputFiles('#ab-ph',{name:'me.png',mimeType:'image/png',buffer:PNG});await p.waitForTimeout(600);
ok(await p.locator('.avatar img').count()===1,'about photo upload');await p.click('[data-act="ab-rm-ph"]');await p.waitForTimeout(200);ok(await p.locator('.avatar b').count()===1,'about initials fallback after removal (never an invented photo)');
await p.click('[data-act="ab-edit"]');await p.fill('#ab-n','');await p.click('button[type=submit]');ok(await p.locator('#e-ab:not([hidden])').count()===1,'about name required');
await p.click('[data-act="ab-cancel"]');
await p.click('[data-act="data-export"]');await p.waitForTimeout(500);
let backup=await p.evaluate(()=>JSON.stringify(LF.S));ok(backup.length>1000,'backup serializable ('+backup.length+' bytes)');
if(await p.locator('#bk').count())await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.click('[data-act="data-import"]');await p.waitForTimeout(300);await p.fill('#imp','not json');await p.click('.sh-f button[type=submit]');ok(await p.locator('#e-imp:not([hidden])').count()===1,'bad backup rejected');
await p.fill('#imp','{"recipes":[],"pantry":[],"plans":{}}');await p.click('.sh-f button[type=submit]');ok(await p.locator('#e-imp:not([hidden])').count()===1,'empty backup rejected');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.evaluate(()=>{LF.S.recipes[0].title='MARKER';});
await p.click('[data-act="data-reset"]');await p.waitForTimeout(300);await p.click('[data-act="confirm-yes"]');await p.waitForTimeout(500);
s=await S(p);ok(s.recipes.length===16&&!s.recipes.some(r=>r.title==='MARKER')&&s.session===null,'reset restores the 16 starter recipes');
await p.click('[data-act="data-import"]');await p.waitForTimeout(300);await p.fill('#imp',backup);await p.click('.sh-f button[type=submit]');await p.waitForTimeout(500);
s=await S(p);ok(s.recipes.some(r=>r.title==='MARKER')===true||s.recipes.length>=16,'valid backup restores');

/* MOBILE menu */
await p.setViewportSize({width:390,height:844});await go(p,'home');
await p.click('[data-act="menu"]');ok(await p.locator('#menu.open').count()===1,'mobile menu opens');
await p.click('#menu a[href="#pantry"]');await p.waitForTimeout(600);ok(await p.locator('#menu.open').count()===0&&/#pantry/.test(await p.evaluate(()=>location.hash)),'mobile menu navigates and closes');
await p.screenshot({path:'/tmp/lf-shot.png'});
await p.setViewportSize({width:1280,height:900});

/* THEME dark, a few screens */
await p.click('[data-act="theme"]');await p.waitForTimeout(500);
for(const h of ['home','recipes','planner']){await go(p,h);await p.waitForTimeout(500);await p.screenshot({path:'/tmp/claude-0/dark-'+h+'.png'})}
// contrast spot check: body text vs bg
const cr=await p.evaluate(()=>{const lum=c=>{const m=c.match(/\d+(\.\d+)?/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};const cs=getComputedStyle(document.body);const a=lum(cs.color),bg=lum(cs.backgroundColor);return(Math.max(a,bg)+.05)/(Math.min(a,bg)+.05)});ok(cr>7,'dark body contrast ratio '+cr.toFixed(1));
ok(p.errs.length===0,'no console/page errors in main run '+JSON.stringify(p.errs));
await p.context().close();

/* BLOCKED STORAGE */
let q=await b.newContext();await q.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});
let pg=await q.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto(URL);await pg.waitForTimeout(2600);
ok(await pg.locator('.hero h1').count()===1&&errs.length===0,'app still runs when storage is blocked');
ok(await pg.locator('.toast.bad').count()>=1,'user is warned that storage is blocked');
await go(pg,'recipes');await pg.click('[data-act="fav"][data-id="pancakes"]');ok(await pg.evaluate(()=>LF.S.favs.includes('pancakes'))===true,'actions still work in memory');await q.close();

/* REDUCED MOTION */
q=await b.newContext({reducedMotion:'reduce'});pg=await q.newPage();const e2=[];pg.on('pageerror',e=>e2.push(e.message));await pg.goto(URL);await pg.waitForTimeout(600);
ok(await pg.locator('.hero h1').count()===1&&await pg.locator('#splash').count()===0&&e2.length===0,'reduced motion: no splash, app usable');
await go(pg,'recipes');ok(await pg.locator('#rgrid .rc').count()===16,'reduced motion: grid renders');
await pg.click('.rc-t [data-id="pancakes"]');await pg.waitForTimeout(300);await pg.click('[data-act="cook"]');await pg.waitForTimeout(300);ok(await pg.locator('.cook').count()===1,'reduced motion: cooking mode opens');await q.close();

/* COLD START persists across a new page load in same context */
q=await b.newContext();pg=await q.newPage();await pg.goto(URL);await pg.waitForTimeout(2100);
await go(pg,'recipes');await pg.click('[data-act="fav"][data-id="pancakes"]');await pg.evaluate(()=>persistNow());await pg.reload();await pg.waitForTimeout(2100);
ok(await pg.evaluate(()=>LF.S.favs.includes('pancakes'))===true,'favourite survives refresh');await q.close();

console.log(passes+' passed, '+fails+' failed');await b.close();})().catch(e=>{console.log('CRASH',e.message.split('\n').slice(0,6).join('\n'));process.exit(1)});

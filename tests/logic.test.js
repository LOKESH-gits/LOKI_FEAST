const fs=require('fs'),vm=require('vm');
const code=fs.readFileSync(require('path').join(__dirname,'../src/logic.js'),'utf8')+`
;globalThis.T={S:()=>S,mergeLines,fmtQty,amount,scaledIngs,pantryStatus,subtractPantry,addShoppingLines,recommend,nutrition,filterRecipes,stats,wasteRecipes,removeRecipe,planLines,mondayOf,recipeById,fromBase,expiringItems,seedState,Store};`;
const ctx={console,Date,Math,JSON,localStorage:{_d:{},getItem(k){return this._d[k]||null},setItem(k,v){this._d[k]=v},removeItem(k){delete this._d[k]}},setTimeout,clearTimeout};
vm.createContext(ctx);vm.runInContext(code,ctx);const T=ctx.T;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
const S=T.S();
ok(S.recipes.length===16,'16 recipes');
// scaling 2->4 doubles
const r=T.recipeById('lemon-rice');const sc=T.scaledIngs(r,4);
ok(sc[0].qty===400&&sc[0].unit==='g','scaling doubles rice 200g->400g');
ok(T.amount(0.5*3,'tsp')==='1½ tsp','fractions 1.5 tsp -> 1½ tsp: '+T.amount(1.5,'tsp'));
ok(T.amount(0.25*2,'tsp')==='½ tsp','½ tsp');
// merge compat
let m=T.mergeLines([{name:'tomato',qty:2,unit:'pcs'},{name:'Tomatoes',qty:1,unit:'pcs'},{name:'tomato',qty:200,unit:'g'},{name:'milk',qty:500,unit:'ml'},{name:'milk',qty:1,unit:'l'},{name:'salt',qty:1,unit:'tsp'},{name:'salt',qty:2,unit:'tbsp'}]);
console.log(JSON.stringify(m));
ok(m.filter(x=>x.name==='tomato').length===2,'tomato pcs and g stay separate');
ok(m.find(x=>x.name==='tomato'&&x.unit==='pcs').qty===3,'tomato pcs summed 3');
ok(m.find(x=>x.name==='milk').qty===1.5&&m.find(x=>x.name==='milk').unit==='l','500ml+1l=1.5 l');
const salt=m.find(x=>x.name==='salt');ok(salt.unit==='tbsp'&&Math.abs(salt.qty-2.333)<.01,'1tsp+2tbsp salt = 2⅓ tbsp '+JSON.stringify(salt));
// pantry
const ps=T.pantryStatus(T.recipeById('dal-tadka'));
console.log('dal',ps.have,ps.some,ps.missing,ps.total,ps.pct);
ok(ps.total===11&&ps.have+ps.some+ps.missing===11,'pantry status totals');
// subtract
const sub=T.subtractPantry([{name:'onion',qty:6,unit:'pcs'},{name:'onion',qty:1,unit:'pcs'}]);
ok(sub.length===1&&sub[0].qty===3,'duplicate onion lines merge, then pantry (4) is subtracted: '+JSON.stringify(sub));
const sub2=T.subtractPantry(T.mergeLines([{name:'onion',qty:6,unit:'pcs'}]));
ok(sub2[0].qty===2,'6 onions - 4 in pantry = 2');
const sub3=T.subtractPantry([{name:'rice',qty:500,unit:'g'}]);ok(sub3.length===0,'rice covered by 1kg pantry');
// shopping add merges
T.addShoppingLines([{name:'tomato',qty:2,unit:'pcs'}],'A');T.addShoppingLines([{name:'tomato',qty:3,unit:'pcs'}],'B');
ok(S.shopping.length===1&&S.shopping[0].qty===5&&S.shopping[0].src.length===2,'shopping merge on add');
// nutrition
const n=T.nutrition(T.recipeById('chocolate-cake'));console.log(n);ok(n.kcal>250&&n.kcal<700,'cake kcal plausible per slice');
const n2=T.nutrition(T.recipeById('spaghetti-pomodoro'));console.log(n2);ok(n2.kcal>400&&n2.kcal<900,'pasta kcal plausible');
// recommend
const rec=T.recommend(30);ok(rec.length===16&&rec[0].score>=rec[1].score,'recommend sorted');console.log(rec.slice(0,3).map(x=>x.r.id+':'+x.score.toFixed(2)));
// filter
ok(T.filterRecipes({q:'dosa'}).length===1,'search dosa');
ok(T.filterRecipes({cat:'Desserts',time:30,sort:'new'}).every(r=>r.cats.includes('Desserts')&&r.prep+r.cook<=30),'combined filters');
ok(T.filterRecipes({ing:'curd, onion'}).length>0&&T.filterRecipes({ing:'zzz'}).length===0,'ingredient search');
ok(T.filterRecipes({fav:true}).length===3,'fav filter');
ok(T.filterRecipes({col:'c-quick'}).length===4,'collection filter');
console.log(T.stats());ok(T.stats().cats===10,'10 categories populated');
ok(T.wasteRecipes().length>0,'waste recipes found: '+T.wasteRecipes().slice(0,3).map(x=>x.r.id+'('+x.used.map(u=>u.p.name+u.left)+')'));
// plan lines
const wk=T.mondayOf(new Date());const pl=T.planLines(wk);ok(pl.lines.length>20,'plan lines '+pl.lines.length+' titles '+pl.titles.length);
// delete cleanup
T.removeRecipe('masala-dosa');ok(!S.favs.includes('masala-dosa')&&!Object.values(S.plans[wk]).some(x=>x.id==='masala-dosa')&&S.collections.every(c=>!c.ids.includes('masala-dosa')),'delete cleans everywhere');
ok(T.Store.save(S)&&T.Store.load().recipes.length===15,'persist roundtrip');
console.log(fails?fails+' FAILED':'ALL PASSED');

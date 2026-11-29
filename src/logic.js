'use strict';
/* =====================================================================
   LOKI_FEAST  ·  Created by LOKESH B
   Section 1 of 2: data, storage service and pure logic (no DOM here).
   The Store service is the only place that touches storage, so it can be
   swapped for Supabase later without touching the rest of the app.
   ===================================================================== */
const CATS=['Breakfast','Lunch','Dinner','Snacks','Desserts','Traditional','Vegetarian','Non-Vegetarian','Healthy Food','Family Specials'];
const SLOTS=['Breakfast','Lunch','Dinner','Snack'];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const SHOP_CATS=['Produce','Dairy & Eggs','Grains & Lentils','Spices','Meat & Fish','Pantry','Sweet & Baking','Other'];
const UNITS={g:{f:'mass',b:1},kg:{f:'mass',b:1000},ml:{f:'vol',b:1},l:{f:'vol',b:1000},tsp:{f:'vol',b:5},tbsp:{f:'vol',b:15},cup:{f:'vol',b:240},pcs:{f:'cnt',b:1},pinch:{f:'pinch',b:1}};
const WEIGHTS={pantry:.30,taste:.25,history:.15,time:.15,expiry:.15};
const DAY=864e5;

/* ---------- storage service ---------- */
const Store=(()=>{
  const KEY='loki_feast_v1';let mem=null;
  const ok=(()=>{try{localStorage.setItem('__t','1');localStorage.removeItem('__t');return true}catch(e){return false}})();
  return{
    persistent:ok,
    load(){try{const raw=ok?localStorage.getItem(KEY):mem;return raw?JSON.parse(raw):null}catch(e){return null}},
    save(o){const raw=JSON.stringify(o);try{if(ok)localStorage.setItem(KEY,raw);else mem=raw;return true}catch(e){mem=raw;return false}}
  };
})();

/* ---------- ingredient database (nutrition per 100 g / ml, estimates) ---------- */
const ING={};
[ // name, shop category, kcal, protein, carbs, fat, grams per piece, density g/ml
['onion','Produce',40,1.1,9,.1,110],['tomato','Produce',18,.9,3.9,.2,120],['potato','Produce',77,2,17,.1,150],
['green chilli','Produce',40,2,9,.2,8],['ginger','Produce',80,1.8,18,.8,25],['garlic','Produce',149,6.4,33,.5,4],
['carrot','Produce',41,.9,10,.2,70],['green beans','Produce',31,1.8,7,.2,0],['peas','Produce',81,5,14,.4,0],
['capsicum','Produce',20,.9,4.6,.2,120],['cabbage','Produce',25,1.3,6,.1,0],['lemon','Produce',29,1.1,9,.3,60],
['coriander leaves','Produce',23,2.1,3.7,.5,0,.25],['curry leaves','Produce',108,6,19,1,.4],['mint leaves','Produce',44,3.3,8.4,.7,.5,.2],
['basil','Produce',23,3.2,2.7,.6,.5],['banana','Produce',89,1.1,23,.3,120],
['paneer','Dairy & Eggs',296,18,1.2,23,0],['milk','Dairy & Eggs',61,3.2,4.8,3.3,0,1.03],['curd','Dairy & Eggs',61,3.5,4.7,3.3,0,1.03],
['butter','Dairy & Eggs',717,.9,.1,81,0,.91],['ghee','Dairy & Eggs',900,0,0,100,0,.91],['cream','Dairy & Eggs',340,2.1,2.8,36,0,1],
['egg','Dairy & Eggs',143,13,1.1,9.5,50],['parmesan','Dairy & Eggs',431,38,4,29,0],
['basmati rice','Grains & Lentils',350,7,78,.6,0,.8],['idli rice','Grains & Lentils',350,7,78,.6,0,.8],['rice','Grains & Lentils',350,7,78,.6,0,.8],
['urad dal','Grains & Lentils',341,25,59,1.6,0,.8],['toor dal','Grains & Lentils',343,22,63,1.5,0,.8],['moong dal','Grains & Lentils',347,24,63,1.2,0,.8],
['chana dal','Grains & Lentils',364,22,61,5,0,.8],['all-purpose flour','Grains & Lentils',364,10,76,1,0,.53],['wheat flour','Grains & Lentils',340,12,72,1.7,0,.53],
['spaghetti','Grains & Lentils',371,13,75,1.5,0],['rava','Grains & Lentils',360,12,73,1.1,0,.7],
['turmeric','Spices',312,10,67,3.3,0,.6],['red chilli powder','Spices',282,13,50,14,0,.55],['coriander powder','Spices',298,12,55,18,0,.5],
['cumin seeds','Spices',375,18,44,22,0,.5],['garam masala','Spices',379,15,45,15,0,.55],['mustard seeds','Spices',508,26,28,36,0,.7],
['black pepper','Spices',251,10,64,3.3,0,.5],['cardamom','Spices',311,11,68,7,0,.5],['sambar powder','Spices',300,12,50,12,0,.55],
['biryani masala','Spices',350,14,48,14,0,.55],['tandoori masala','Spices',340,13,50,12,0,.55],['kasuri methi','Spices',323,23,58,6,0,.2],
['salt','Spices',0,0,0,0,0,1.2],['bay leaf','Spices',313,7.6,75,8.4,.2],['cinnamon','Spices',247,4,81,1.2,3],['cloves','Spices',274,6,66,13,.2],
['chicken','Meat & Fish',190,27,0,8,0],
['cooking oil','Pantry',884,0,0,100,0,.92],['olive oil','Pantry',884,0,0,100,0,.92],['tamarind','Pantry',239,2.8,63,.6,0],
['cashews','Pantry',553,18,30,44,0,.55],['peanuts','Pantry',567,26,16,49,0,.6],
['sugar','Sweet & Baking',387,0,100,0,0,.85],['cocoa powder','Sweet & Baking',228,20,58,14,0,.45],['baking powder','Sweet & Baking',53,0,28,0,0,.9],
['baking soda','Sweet & Baking',0,0,0,0,0,.9],['vanilla extract','Sweet & Baking',288,.1,13,.1,0,.9],['dark chocolate','Sweet & Baking',546,5,61,31,0],
['maple syrup','Sweet & Baking',260,0,67,0,0,1.3],['raisins','Sweet & Baking',299,3,79,.5,0,.65]
].forEach(a=>{ING[a[0]]={cat:a[1],k:a[2],p:a[3],c:a[4],f:a[5],pc:a[6]||0,d:a[7]||1}});

/* ---------- small helpers ---------- */
const uid=p=>(p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ALIAS={tomatoes:'tomato',potatoes:'potato',onions:'onion',chillies:'green chilli','green chillies':'green chilli',chilli:'green chilli',eggs:'egg',lemons:'lemon',carrots:'carrot',garlics:'garlic'};
function norm(n){n=String(n||'').toLowerCase().trim().replace(/\s+/g,' ');if(ALIAS[n])return ALIAS[n];if(!ING[n]&&n.length>3&&n.endsWith('s')&&!n.endsWith('ss')&&ING[n.slice(0,-1)])return n.slice(0,-1);return n}
const catOf=n=>(ING[norm(n)]||{}).cat||'Other';
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parseYmd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const startOfDay=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const daysLeft=s=>Math.round((parseYmd(s)-startOfDay(new Date()))/DAY);
const mondayOf=d=>{const x=startOfDay(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return ymd(x)};
const addDaysYmd=(s,n)=>{const d=parseYmd(s);d.setDate(d.getDate()+n);return ymd(d)};
const fam=u=>(UNITS[u]||UNITS.pcs).f;

/* ---------- quantity engine: scaling, formatting, merging ---------- */
function fracs(q){
  const whole=Math.floor(q+1e-9),f=q-whole;
  const T=[[0,''],[1/8,'⅛'],[1/4,'¼'],[1/3,'⅓'],[3/8,'⅜'],[1/2,'½'],[5/8,'⅝'],[2/3,'⅔'],[3/4,'¾'],[7/8,'⅞'],[1,'']];
  let best=T[0],bd=9;for(const t of T){const d=Math.abs(f-t[0]);if(d<bd){bd=d;best=t}}
  const w=whole+(best[0]===1?1:0);const s=(w?String(w):'')+(best[1]||'');return s||'⅛';
}
function fmtQty(q,u){
  if(u==='g'||u==='ml')return q>=10?String(Math.round(q)):String(Math.round(q*10)/10);
  if(u==='kg'||u==='l')return String(Math.round(q*100)/100);
  return fracs(q);
}
const amount=(q,u)=>u==='pcs'?fmtQty(q,u):fmtQty(q,u)+' '+u;
function fromBase(family,base,pref){
  if(family==='mass')return base>=1000?{qty:base/1000,unit:'kg'}:{qty:base,unit:'g'};
  if(family==='vol'){
    if(pref==='tsp'||pref==='tbsp'||pref==='cup'){
      if(base<15)return{qty:base/5,unit:'tsp'};
      if(base<120)return{qty:base/15,unit:'tbsp'};
      if(base<1000)return{qty:base/240,unit:'cup'};
      return{qty:base/1000,unit:'l'};
    }
    return base>=1000?{qty:base/1000,unit:'l'}:{qty:base,unit:'ml'};
  }
  return{qty:base,unit:pref};
}
const lineKey=(n,u)=>norm(n)+'|'+fam(u);
const lineBase=l=>l.qty*(UNITS[l.unit]||UNITS.pcs).b;
/* combine only compatible units: mass with mass, volume with volume, pieces with pieces */
function mergeLines(lines){
  const m=new Map();
  for(const l of lines){
    const u=UNITS[l.unit]?l.unit:'pcs',k=lineKey(l.name,u);
    if(m.has(k))m.get(k).base+=lineBase({qty:l.qty,unit:u});
    else m.set(k,{name:norm(l.name),fam:fam(u),base:lineBase({qty:l.qty,unit:u}),pref:u,cat:l.cat||catOf(l.name)});
  }
  return[...m.values()].map(x=>{const o=fromBase(x.fam,x.base,x.pref);return{name:x.name,qty:o.qty,unit:o.unit,cat:x.cat}})
    .sort((a,b)=>SHOP_CATS.indexOf(a.cat)-SHOP_CATS.indexOf(b.cat)||a.name.localeCompare(b.name));
}
function scaledIngs(r,sv){const k=sv/r.servings;return r.ings.map(i=>({name:i.name,qty:i.qty*k,unit:i.unit}))}

/* ---------- parsing the starter recipe text ---------- */
function parseIngs(s){return s.split(';').map(x=>x.trim()).filter(Boolean).map(x=>{
  const m=x.match(/^([\d.]+)\s+(g|kg|ml|l|tsp|tbsp|cup|pcs|pinch)\s+(.+)$/);
  if(!m)throw new Error('Bad ingredient: '+x);return{qty:parseFloat(m[1]),unit:m[2],name:m[3].toLowerCase()}})}
function parseSteps(s){return s.split('|').map(x=>{x=x.trim();const m=x.match(/^(.*?)@(\d+)$/);return m?{t:m[1].trim(),sec:+m[2]}:{t:x}})}

/* ---------- starter data ---------- */
function seedRecipes(){
  const R=(id,title,desc,cats,cuisine,prep,cook,sv,diff,kind,cols,ings,steps,pop,off)=>({
    id,title,desc,cats,cuisine,prep,cook,servings:sv,diff,art:{kind,cols},ings:parseIngs(ings),steps:parseSteps(steps),
    pop,by:'Family kitchen',created:Date.now()-off*DAY,note:'',photo:'',story:null});
  return[
  R('masala-dosa','Masala Dosa','Crisp fermented rice and lentil crepes folded around a spiced potato filling.',['Breakfast','Traditional','Vegetarian','Family Specials'],'South Indian',30,40,4,'Medium','dosa',['#D9A15B','#B5742F','#6C8A4B'],
   '300 g idli rice; 100 g urad dal; 1.5 tsp salt; 4 tbsp cooking oil; 500 g potato; 2 pcs onion; 2 pcs green chilli; 1 pcs ginger; 1 tsp mustard seeds; 10 pcs curry leaves; 0.5 tsp turmeric',
   'Rinse the rice and urad dal separately, then soak both in plenty of water for 4 to 5 hours.|Grind the dal to a fluffy paste and the rice to a slightly coarse one. Mix with salt and ferment overnight in a warm spot until risen and bubbly.|Boil the potatoes until tender, peel and roughly mash them.@900|Heat 2 tbsp oil and crackle the mustard seeds. Add curry leaves, chopped chilli, ginger and sliced onion and cook until golden.@240|Stir in turmeric and the mashed potato with a splash of water. Check the salt and set the filling aside.|Heat a flat griddle until a drop of water sizzles. Pour a ladle of batter and spread it thin in a circle.|Drizzle a little oil around the edge and cook until the underside is deep golden and crisp.@120|Spoon filling in the centre, fold the dosa over and serve hot with chutney and sambar.',90,120),
  R('idli-sambar','Idli Sambar','Soft steamed rice cakes with a tangy, vegetable-rich lentil stew.',['Breakfast','Traditional','Vegetarian','Healthy Food'],'South Indian',20,45,4,'Medium','idli',['#F2EAD3','#C9772F','#7A9A55'],
   '300 g idli rice; 100 g urad dal; 1.5 tsp salt; 150 g toor dal; 20 g tamarind; 2 tbsp sambar powder; 1 pcs onion; 1 pcs tomato; 1 pcs carrot; 100 g green beans; 1 tsp mustard seeds; 8 pcs curry leaves; 0.5 tsp turmeric; 1 tbsp cooking oil',
   'Soak the idli rice and urad dal for 4 hours, grind to a smooth batter, add salt and ferment overnight.|Pressure cook the toor dal with turmeric and water until completely soft, then mash it.@900|Soak the tamarind in warm water for 10 minutes and squeeze out the pulp.@600|Heat oil, add mustard seeds and curry leaves, then onion, tomato, carrot and beans. Cook for 5 minutes.@300|Add sambar powder, tamarind water and the mashed dal. Simmer until the vegetables are tender and the sambar thickens.@600|Grease the idli moulds, fill with batter and steam on high heat until a skewer comes out clean.@720|Serve the hot idlis with a generous ladle of sambar.',70,118),
  R('veg-biryani','Vegetable Biryani','Fragrant basmati layered with spiced vegetables, mint and golden onions.',['Lunch','Dinner','Vegetarian','Family Specials'],'Hyderabadi',30,45,4,'Medium','rice',['#E3B25A','#B5532F','#5F8F4E'],
   '300 g basmati rice; 2 pcs onion; 1 pcs carrot; 100 g green beans; 100 g peas; 150 g curd; 2 pcs tomato; 2 pcs green chilli; 1 pcs ginger; 4 pcs garlic; 2 tbsp biryani masala; 0.5 tsp turmeric; 3 tbsp ghee; 1 pcs bay leaf; 1 pcs cinnamon; 4 pcs cloves; 2 tbsp mint leaves; 2 tbsp coriander leaves; 1.5 tsp salt',
   'Rinse the basmati until the water runs clear and soak it for 30 minutes.@1800|Slice the onions and fry them in ghee until deep golden, then lift out half for garnish.|In the same pan add the whole spices, ginger, garlic and green chilli. Cook until fragrant.@120|Add tomato, biryani masala and turmeric and cook until the oil separates.@300|Stir in the vegetables, curd and salt. Cook for 5 minutes and spread it as the base layer.@300|Boil the soaked rice in salted water until 70 percent cooked, drain, and layer over the vegetables with mint, coriander and fried onion.@420|Cover tightly and cook on the lowest heat so the rice steams through.@1200|Rest for 10 minutes, fluff gently and serve with raita.',95,100),
  R('paneer-butter-masala','Paneer Butter Masala','Soft paneer in a silky tomato and cashew gravy finished with butter and cream.',['Dinner','Vegetarian','Family Specials'],'North Indian',15,30,4,'Medium','bowl',['#D9682F','#F2D6A0','#6F9A4C'],
   '250 g paneer; 4 pcs tomato; 1 pcs onion; 2 tbsp cashews; 3 tbsp butter; 50 ml cream; 1 pcs ginger; 3 pcs garlic; 1 tsp red chilli powder; 1 tsp garam masala; 1 tsp kasuri methi; 1 tsp salt; 1 tsp sugar',
   'Boil the tomatoes, onion and cashews in water for 10 minutes until soft, then blend into a smooth puree.@600|Melt the butter in a pan and cook ginger and garlic for a minute.@60|Pour in the puree, add chilli powder and salt, and simmer until it thickens and darkens.@600|Stir in the sugar, garam masala and crushed kasuri methi.|Add the paneer cubes and warm through for 3 minutes without boiling hard.@180|Finish with a swirl of cream and serve with naan or jeera rice.',88,90),
  R('lemon-rice','Lemon Rice','Bright, tangy rice tossed with peanuts, curry leaves and a mustard tempering.',['Lunch','Traditional','Vegetarian','Healthy Food'],'South Indian',10,15,2,'Easy','mound',['#F0D24A','#8C5B2A','#6C9A4F'],
   '200 g rice; 1 pcs lemon; 1 tbsp cooking oil; 1 tsp mustard seeds; 1 tbsp chana dal; 2 tbsp peanuts; 2 pcs green chilli; 8 pcs curry leaves; 0.5 tsp turmeric; 1 tsp salt',
   'Cook the rice until every grain is separate, spread it on a plate and let it cool.@600|Heat oil and crackle the mustard seeds, then fry the chana dal and peanuts until golden.@120|Add chilli, curry leaves and turmeric and stir for 20 seconds.|Fold the tempering through the rice with the salt.|Squeeze the lemon over the rice, toss gently and serve with papad.',40,80),
  R('chicken-curry','Chicken Curry','A home-style curry with browned onions, tomato and a handful of ground spices.',['Lunch','Dinner','Non-Vegetarian','Family Specials'],'South Indian',20,40,4,'Medium','bowl',['#B8431F','#E8B26A','#6C9A4F'],
   '700 g chicken; 3 pcs onion; 3 pcs tomato; 1 pcs ginger; 6 pcs garlic; 2 pcs green chilli; 1 tsp turmeric; 2 tsp red chilli powder; 2 tbsp coriander powder; 1 tsp garam masala; 4 tbsp cooking oil; 2 tsp salt; 2 tbsp coriander leaves',
   'Marinate the chicken with turmeric, half the chilli powder and salt for 20 minutes.@1200|Heat the oil and fry the sliced onions until golden brown.@480|Add the ginger, garlic and green chilli paste and cook until the raw smell goes.@120|Stir in the tomatoes, remaining chilli powder and coriander powder. Cook until soft and the oil rises.@420|Add the chicken and fry on high heat for 5 minutes to seal in the juices.@300|Pour in a cup of hot water, cover and simmer until the chicken is cooked through.@1200|Stir in garam masala, garnish with coriander leaves and serve with rice or chapati.',85,75),
  R('spaghetti-pomodoro','Spaghetti Pomodoro','Simple Italian pasta with fresh tomato, garlic, basil and parmesan.',['Lunch','Dinner','Vegetarian'],'Italian',10,20,2,'Easy','pasta',['#E5B04A','#C4432B','#4F8A3F'],
   '200 g spaghetti; 400 g tomato; 3 tbsp olive oil; 3 pcs garlic; 10 pcs basil; 20 g parmesan; 1 tsp salt; 1 pinch sugar',
   'Boil the spaghetti in well salted water until al dente, saving a cup of the pasta water.@540|Warm the olive oil and gently cook sliced garlic without letting it brown.@60|Add chopped tomatoes, salt and a pinch of sugar and cook until they break into a sauce.@600|Toss the drained pasta in the sauce with a splash of pasta water until glossy.|Tear in the basil, grate over the parmesan and serve immediately.',60,60),
  R('pancakes','Fluffy Pancakes','Thick, soft American-style pancakes with melted butter and maple syrup.',['Breakfast','Desserts','Vegetarian'],'American',10,15,2,'Easy','pancake',['#D79A4A','#7B3F1B','#B03A4A'],
   '150 g all-purpose flour; 1 tbsp sugar; 2 tsp baking powder; 0.25 tsp salt; 200 ml milk; 1 pcs egg; 2 tbsp butter; 3 tbsp maple syrup',
   'Whisk the flour, sugar, baking powder and salt in a large bowl.|Beat the egg with the milk and half the melted butter in another bowl.|Pour the wet mixture into the dry and stir until just combined. A few lumps are fine.|Rest the batter for 5 minutes.@300|Heat a non-stick pan on medium and brush with butter. Pour in a quarter cup of batter per pancake.|Cook until bubbles form and the edges look set, then flip and cook the other side.@120|Stack and serve warm with butter and maple syrup.',65,50),
  R('vegetable-soup','Vegetable Soup','A light, comforting soup packed with carrot, potato, beans and cabbage.',['Lunch','Dinner','Healthy Food','Vegetarian'],'International',15,25,4,'Easy','bowl',['#E58A3A','#6FA24A','#F2E3B8'],
   '2 pcs carrot; 2 pcs potato; 100 g cabbage; 100 g green beans; 50 g peas; 1 pcs onion; 3 pcs garlic; 1 pcs tomato; 1 tbsp cooking oil; 0.5 tsp black pepper; 1 tsp salt',
   'Chop all the vegetables into small, even pieces.|Warm the oil and cook onion and garlic until soft.@180|Add carrot, potato, beans, cabbage and tomato and stir for 3 minutes.@180|Pour in four cups of water, add salt and bring to a boil.|Lower the heat, add the peas and simmer until all the vegetables are tender.@900|Season with black pepper, mash a few pieces against the pot to thicken and serve hot.',35,45),
  R('chocolate-cake','Chocolate Cake','A tall, moist chocolate layer cake with a glossy dark chocolate ganache.',['Desserts','Family Specials','Vegetarian'],'International',20,35,8,'Medium','cake',['#5A3420','#7A4A2E','#B0283A'],
   '200 g all-purpose flour; 200 g sugar; 60 g cocoa powder; 2 tsp baking powder; 0.5 tsp baking soda; 0.5 tsp salt; 2 pcs egg; 240 ml milk; 120 ml cooking oil; 2 tsp vanilla extract; 150 g dark chocolate; 100 ml cream',
   'Heat the oven to 180 C and line two 8 inch tins.|Sift together the flour, cocoa, baking powder, baking soda and salt.|Whisk the eggs, sugar, milk, oil and vanilla until smooth.|Fold the dry mix into the wet until no streaks remain.|Divide the batter between the tins and bake until a skewer comes out clean.@2100|Cool in the tins for 10 minutes, then turn out onto a rack.@600|Warm the cream and pour it over the chopped chocolate. Stir into a glossy ganache and let it thicken.@600|Sandwich the layers and cover the cake with ganache.',80,40),
  R('dal-tadka','Dal Tadka','Creamy yellow dal finished with a sizzling garlic, cumin and chilli tempering.',['Lunch','Dinner','Healthy Food','Traditional','Vegetarian'],'North Indian',10,35,4,'Easy','bowl',['#E2B13C','#B5532F','#6C9A4F'],
   '200 g toor dal; 0.5 tsp turmeric; 1 tsp salt; 1 pcs tomato; 1 pcs onion; 3 pcs garlic; 2 pcs green chilli; 1 tsp cumin seeds; 2 tbsp ghee; 1 tsp red chilli powder; 2 tbsp coriander leaves',
   'Rinse the dal and pressure cook it with turmeric, salt and water until soft.@1200|Whisk the cooked dal and thin it with hot water to a pourable consistency.|Add chopped tomato and onion to the dal and simmer for 8 minutes.@480|Heat the ghee in a small pan and crackle the cumin seeds.|Add sliced garlic and green chilli and fry until the garlic turns golden.|Stir in the chilli powder and immediately pour the sizzling tadka over the dal.@30|Garnish with coriander and serve with rice.',55,36),
  R('aloo-paratha','Aloo Paratha','Whole wheat flatbreads stuffed with a spiced potato filling and cooked in ghee.',['Breakfast','Traditional','Vegetarian'],'Punjabi',25,25,4,'Medium','paratha',['#D9A05A','#8A5A2B','#F2EBDD'],
   '300 g wheat flour; 0.5 tsp salt; 400 g potato; 2 pcs green chilli; 1 tsp cumin seeds; 1 tsp coriander powder; 0.5 tsp red chilli powder; 2 tbsp coriander leaves; 3 tbsp ghee; 150 g curd',
   'Knead the flour with salt and warm water into a soft dough and rest it.@900|Boil, peel and mash the potatoes until smooth.|Mix the potato with chilli, cumin, coriander powder, chilli powder and coriander leaves. Check the salt.|Roll a dough ball into a small disc, place a spoon of filling in the centre and seal it like a pouch.|Gently roll it out into a round paratha, dusting with flour as needed.|Cook on a hot tawa, brushing with ghee, until golden spots appear on both sides.@180|Serve hot with curd.',62,20),
  R('ven-pongal','Ven Pongal','Soft rice and moong dal tempered with pepper, cumin, ginger and ghee-fried cashews.',['Breakfast','Traditional','Vegetarian'],'Tamil',10,25,2,'Easy','mound',['#EEDDB0','#3B2F22','#D9A441'],
   '100 g rice; 50 g moong dal; 2 tbsp ghee; 1 tsp black pepper; 1 tsp cumin seeds; 1 pcs ginger; 10 pcs curry leaves; 2 tbsp cashews; 1 tsp salt',
   'Dry roast the moong dal until lightly aromatic, then rinse it with the rice.@180|Pressure cook the rice and dal with plenty of water until very soft and mushy.@900|Heat the ghee and fry the cashews until golden, then add pepper, cumin, ginger and curry leaves.@120|Pour the tempering over the pongal, add salt and mix well.|Loosen with a little hot water if needed and serve with sambar and coconut chutney.',45,9),
  R('chicken-tikka','Chicken Tikka','Yoghurt-marinated chicken skewers charred until smoky at the edges.',['Snacks','Non-Vegetarian'],'North Indian',20,20,4,'Medium','tikka',['#D2562B','#4A2A1C','#8FB05B'],
   '600 g chicken; 150 g curd; 2 tbsp tandoori masala; 1 pcs lemon; 1 pcs ginger; 4 pcs garlic; 1 tsp salt; 2 tbsp cooking oil; 1 pcs onion; 1 pcs capsicum',
   'Cut the chicken into bite sized cubes.|Whisk the curd with tandoori masala, lemon juice, ginger and garlic paste, oil and salt.|Coat the chicken, cover and marinate in the fridge for at least 2 hours.@7200|Thread the chicken with onion and capsicum onto skewers.|Cook in a 220 C oven or a hot grill pan, turning once, until charred at the edges and cooked through.@1080|Rest for 3 minutes, squeeze over lemon and serve with mint chutney.',72,6),
  R('curd-rice','Curd Rice','Cooling, creamy rice with a mustard and curry leaf tempering.',['Lunch','Traditional','Vegetarian','Healthy Food'],'South Indian',10,15,2,'Easy','mound',['#F7F2E6','#7C5A2A','#6C9A4F'],
   '150 g rice; 250 g curd; 100 ml milk; 1 tsp mustard seeds; 1 tbsp cooking oil; 2 pcs green chilli; 8 pcs curry leaves; 1 tsp salt; 2 tbsp coriander leaves',
   'Cook the rice until very soft and mash it lightly while still warm.@900|Let it cool, then stir in the milk, curd and salt until creamy.|Heat oil, crackle the mustard seeds and add chilli and curry leaves.@90|Pour the tempering over the curd rice and mix.|Garnish with coriander and chill briefly before serving.',38,3),
  R('rava-kesari','Rava Kesari','A golden semolina sweet roasted in ghee with cashews, raisins and cardamom.',['Desserts','Traditional','Vegetarian'],'South Indian',10,20,4,'Easy','mound',['#F0A12E','#B8742A','#D9A441'],
   '100 g rava; 100 g sugar; 4 tbsp ghee; 2 tbsp cashews; 1 tbsp raisins; 0.25 tsp cardamom; 250 ml milk',
   'Heat one spoon of ghee and fry the cashews and raisins until golden. Set aside.@90|In the same pan roast the rava in ghee on low heat until fragrant.@240|Pour in the hot milk carefully while stirring to avoid lumps and cook until thick.@300|Add the sugar and cook, stirring, until the mixture leaves the sides of the pan.@240|Mix in the cardamom, remaining ghee, cashews and raisins.|Serve warm in small bowls.',50,1)
  ];
}
function seedState(){
  const recipes=seedRecipes();const st=(id,s)=>{recipes.find(r=>r.id===id).story=Object.assign({sample:true,photo:''},s)};
  st('masala-dosa',{by:'Amma',year:2009,occasion:'Sunday mornings',memory:'The batter bowl sat by the window every Saturday night. By morning the whole kitchen smelled sour and sweet, and we knew breakfast would be a good one.',tip:'A pinch of fenugreek seeds in the soak gives the dosa a better colour.',note:''});
  st('chicken-curry',{by:'Appa',year:2014,occasion:'Sunday lunch',memory:'He never measured anything. The onions had to be the colour of tea before the rest went in, and nobody was allowed to rush that part.',tip:'Brown the onions slowly. That is where the flavour comes from.',note:''});
  st('chocolate-cake',{by:'Grandma',year:2003,occasion:'Birthdays',memory:'Every birthday cake came out of the same dented tin. The ganache was always a little too thick and nobody ever complained.',tip:'Let the ganache cool until it holds a ribbon before spreading.',note:''});
  st('ven-pongal',{by:'Paati',year:1998,occasion:'Pongal festival',memory:'The pot went on the stove at sunrise and everyone waited for it to boil over. That was the sign to shout.',tip:'Fry the cashews in ghee until they smell nutty, then pour it all over at once.',note:''});
  st('rava-kesari',{by:'Aunt',year:2016,occasion:'Diwali evenings',memory:'A steel plate of kesari went around the room before the fireworks started. It was always gone before it reached the last chair.',tip:'Add the milk slowly while stirring to keep it free of lumps.',note:''});
  const now=new Date();const ex=n=>ymd(new Date(now.getFullYear(),now.getMonth(),now.getDate()+n));
  const P=(name,qty,unit,exp)=>({id:uid('p'),name,qty,unit,expiry:exp||'',sample:true});
  const wk=mondayOf(now);
  return{v:1,recipes,favs:['masala-dosa','chicken-curry','chocolate-cake'],history:[],cooked:{},views:{},shopping:[],
    pantry:[P('onion',4,'pcs'),P('tomato',3,'pcs',ex(2)),P('potato',6,'pcs'),P('rice',1000,'g'),P('milk',500,'ml',ex(2)),P('curd',300,'g',ex(3)),P('ghee',200,'g',ex(60)),P('turmeric',50,'g'),P('green chilli',6,'pcs',ex(4)),P('coriander leaves',30,'g',ex(1)),P('cooking oil',500,'ml'),P('garlic',8,'pcs')],
    plans:{[wk]:{'0-0':{id:'masala-dosa',sv:4},'0-2':{id:'dal-tadka',sv:4},'1-1':{id:'lemon-rice',sv:2},'2-2':{id:'chicken-curry',sv:4},'5-1':{id:'veg-biryani',sv:4},'6-3':{id:'chocolate-cake',sv:8}}},
    planSample:true,savedPlans:[],
    collections:[
      {id:'c-grandma',name:"Grandma's Specials",desc:'Recipes that carry her handwriting.',ids:['chocolate-cake','ven-pongal','rava-kesari']},
      {id:'c-weekend',name:'Weekend Favourites',desc:'Worth the slow morning.',ids:['masala-dosa','veg-biryani','chicken-curry','paneer-butter-masala']},
      {id:'c-festival',name:'Festival Recipes',desc:'For Pongal, Diwali and long tables.',ids:['ven-pongal','rava-kesari','veg-biryani']},
      {id:'c-quick',name:'Quick Meals',desc:'On the table in about half an hour.',ids:['lemon-rice','spaghetti-pomodoro','pancakes','curd-rice']},
      {id:'c-special',name:'Special Occasions',desc:'When the day deserves a showpiece.',ids:['chocolate-cake','chicken-tikka','paneer-butter-masala']}],
    profile:{name:'LOKESH B',role:'Developer, designer and the cook behind LOKI_FEAST',photo:'',
      intro:'I build software and I love food that comes with a story. LOKI_FEAST started as a place to keep the recipes my family cooks, and grew into a kitchen companion that plans, shops and cooks alongside you.',
      philosophy:'Good food is patient. Measure what matters, taste as you go, and cook for the people at the table.',
      why:'Recipes get lost when they only live in someone’s head. I made LOKI_FEAST so every dish can keep its story, its tips and its people.'},
    theme:null,session:null,prefs:{maxTime:45},seededAt:Date.now()};
}

/* ---------- state ---------- */
let S=Store.load();
if(!S||!Array.isArray(S.recipes))S=seedState();
let saveTimer=null,lastSaveOk=true;
function persist(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{lastSaveOk=Store.save(S);if(!lastSaveOk&&typeof onSaveFail==='function')onSaveFail()},120)}
function persistNow(){clearTimeout(saveTimer);lastSaveOk=Store.save(S);return lastSaveOk}

/* ---------- queries ---------- */
const recipeById=id=>S.recipes.find(r=>r.id===id);
const totalTime=r=>r.prep+r.cook;
const popularity=r=>(r.pop||0)+(S.views[r.id]||0)+(S.favs.includes(r.id)?5:0)+(S.cooked[r.id]||0)*4;
function filterRecipes(f){
  let a=S.recipes.slice();const q=(f.q||'').trim().toLowerCase();
  if(q)a=a.filter(r=>(r.title+' '+r.desc+' '+r.cuisine+' '+r.cats.join(' ')).toLowerCase().includes(q));
  if(f.cat&&f.cat!=='All')a=a.filter(r=>r.cats.includes(f.cat));
  const terms=(f.ing||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(terms.length)a=a.filter(r=>terms.every(t=>r.ings.some(i=>i.name.includes(t))));
  if(f.time)a=a.filter(r=>totalTime(r)<=f.time);
  if(f.diff)a=a.filter(r=>r.diff===f.diff);
  if(f.fav)a=a.filter(r=>S.favs.includes(r.id));
  if(f.col){const c=S.collections.find(c=>c.id===f.col);a=a.filter(r=>c&&c.ids.includes(r.id))}
  const s=f.sort||'new';
  if(s==='new')a.sort((x,y)=>y.created-x.created);
  else if(s==='pop')a.sort((x,y)=>popularity(y)-popularity(x));
  else if(s==='quick')a.sort((x,y)=>totalTime(x)-totalTime(y));
  else a.sort((x,y)=>x.title.localeCompare(y.title));
  return a;
}
function stats(){
  const now=new Date();
  return{total:S.recipes.length,favs:S.favs.filter(id=>recipeById(id)).length,
    cats:CATS.filter(c=>S.recipes.some(r=>r.cats.includes(c))).length,
    month:S.recipes.filter(r=>{const d=new Date(r.created);return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()}).length};
}

/* ---------- pantry matching ---------- */
const pantryFind=n=>{const k=norm(n);return S.pantry.find(p=>norm(p.name)===k)};
function pantryStatus(r,sv){
  const k=sv?sv/r.servings:1;const items=r.ings.map(i=>{
    const need={qty:i.qty*k,unit:i.unit},p=pantryFind(i.name);let st='missing';
    if(p&&(+p.qty>0)){
      if(fam(p.unit)===fam(i.unit))st=lineBase(p)+1e-9>=lineBase(need)?'have':'some';else st='have';
    }
    return{ing:i,need,st};
  });
  const have=items.filter(x=>x.st==='have').length,some=items.filter(x=>x.st==='some').length;
  return{items,have,some,missing:items.length-have-some,total:items.length,pct:items.length?Math.round(have/items.length*100):0};
}
function missingLines(r,sv){return pantryStatus(r,sv).items.filter(x=>x.st!=='have').map(x=>({name:x.ing.name,qty:x.need.qty,unit:x.need.unit}))}
/* remove what the pantry already covers (same unit family only) */
function subtractPantry(lines){
  const out=[];
  for(const l of mergeLines(lines)){
    const p=pantryFind(l.name);
    if(!p||!(+p.qty>0)||fam(p.unit)!==fam(l.unit)){out.push(l);continue}
    const need=lineBase(l)-lineBase(p);if(need<=1e-9)continue;
    const o=fromBase(fam(l.unit),need,l.unit);out.push({name:l.name,qty:o.qty,unit:o.unit,cat:l.cat});
  }
  return out;
}
function expiringItems(days=5){
  return S.pantry.filter(p=>p.expiry&&daysLeft(p.expiry)<=days).map(p=>({p,left:daysLeft(p.expiry)})).sort((a,b)=>a.left-b.left);
}
function wasteRecipes(days=5){
  const exp=expiringItems(days).filter(x=>x.left>=-2);if(!exp.length)return[];
  return S.recipes.map(r=>{
    const used=exp.filter(e=>r.ings.some(i=>norm(i.name)===norm(e.p.name)));
    const urg=used.reduce((s,e)=>s+1/(Math.max(e.left,0)+1),0);
    return{r,used,urg};
  }).filter(x=>x.used.length).sort((a,b)=>b.urg-a.urg||b.used.length-a.used.length);
}

/* ---------- recommendation engine (transparent weighted scoring) ---------- */
const traits=r=>new Set(r.cats.concat([r.cuisine,r.diff]));
function jaccard(a,b){let i=0;a.forEach(x=>{if(b.has(x))i++});const u=a.size+b.size-i;return u?i/u:0}
function recommend(maxTime){
  maxTime=maxTime||S.prefs.maxTime||45;
  const favs=S.recipes.filter(r=>S.favs.includes(r.id)),hist=S.history.map(recipeById).filter(Boolean).slice(0,10);
  const exp=expiringItems(5).filter(x=>x.left>=-2);
  return S.recipes.map(r=>{
    const t=traits(r),ps=pantryStatus(r);
    const sims=favs.filter(f=>f.id!==r.id).map(f=>jaccard(t,traits(f))).sort((a,b)=>b-a).slice(0,3);
    const hs=hist.filter(h=>h.id!==r.id).map(h=>jaccard(t,traits(h)));
    const used=exp.filter(e=>r.ings.some(i=>norm(i.name)===norm(e.p.name)));
    const tt=totalTime(r);
    const parts={
      pantry:ps.total?(ps.have+ps.some*.5)/ps.total:0,
      taste:sims.length?sims.reduce((a,b)=>a+b,0)/sims.length:0,
      history:hs.length?hs.reduce((a,b)=>a+b,0)/hs.length:0,
      time:tt<=maxTime?1:Math.max(0,1-(tt-maxTime)/maxTime),
      expiry:Math.min(1,used.reduce((s,e)=>s+1/(Math.max(e.left,0)+1),0)/1.5)};
    let score=0;for(const k in WEIGHTS)score+=WEIGHTS[k]*parts[k];
    return{r,score,parts,ps,used};
  }).sort((a,b)=>b.score-a.score);
}

/* ---------- nutrition estimate ---------- */
function gramsOf(i){
  const d=ING[i.name];if(!d)return null;const q=i.qty;
  switch(i.unit){case'g':return q;case'kg':return q*1000;case'ml':return q*d.d;case'l':return q*1000*d.d;
    case'tsp':return q*5*d.d;case'tbsp':return q*15*d.d;case'cup':return q*240*d.d;case'pcs':return d.pc?q*d.pc:null;case'pinch':return q*.3}
  return null;
}
function nutrition(r){
  let k=0,p=0,c=0,f=0,cov=0;
  for(const i of r.ings){const g=gramsOf(i);if(g==null)continue;const d=ING[i.name];cov++;k+=d.k*g/100;p+=d.p*g/100;c+=d.c*g/100;f+=d.f*g/100}
  const n=r.servings||1;
  return{kcal:Math.round(k/n),protein:Math.round(p/n),carbs:Math.round(c/n),fat:Math.round(f/n),covered:cov,total:r.ings.length};
}

/* ---------- shopping list ---------- */
function addShoppingLines(lines,src){
  let added=0;
  for(const l of mergeLines(lines)){
    const ex=S.shopping.find(s=>!s.done&&lineKey(s.name,s.unit)===lineKey(l.name,l.unit));
    if(ex){
      const o=fromBase(fam(ex.unit),lineBase(ex)+lineBase(l),ex.unit);ex.qty=o.qty;ex.unit=o.unit;
      if(src&&!ex.src.includes(src))ex.src.push(src);
    }else{S.shopping.push({id:uid('s'),name:l.name,qty:l.qty,unit:l.unit,cat:l.cat,done:false,src:src?[src]:[]})}
    added++;
  }
  return added;
}
const shopStats=()=>{const t=S.shopping.length,d=S.shopping.filter(s=>s.done).length;return{total:t,done:d,left:t-d,pct:t?Math.round(d/t*100):0}};

/* ---------- planner ---------- */
const planFor=wk=>S.plans[wk]||(S.plans[wk]={});
function planLines(wk){
  const out=[],titles=[];
  Object.values(S.plans[wk]||{}).forEach(m=>{const r=recipeById(m.id);if(r){scaledIngs(r,m.sv).forEach(l=>out.push(l));if(!titles.includes(r.title))titles.push(r.title)}});
  return{lines:out,titles};
}

/* ---------- cleanup when a recipe is deleted ---------- */
function removeRecipe(id){
  S.recipes=S.recipes.filter(r=>r.id!==id);
  S.favs=S.favs.filter(x=>x!==id);S.history=S.history.filter(x=>x!==id);
  delete S.cooked[id];delete S.views[id];
  S.collections.forEach(c=>{c.ids=c.ids.filter(x=>x!==id)});
  const clean=pl=>{for(const k in pl)if(pl[k].id===id)delete pl[k]};
  Object.values(S.plans).forEach(clean);S.savedPlans.forEach(sp=>clean(sp.plan||{}));
  if(S.session&&S.session.rid===id)S.session=null;
}

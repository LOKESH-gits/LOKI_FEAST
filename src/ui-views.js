/* ---------- COOKING MODE ---------- */
let CK=null,tickId=null;
const SAVE_EVERY=5;
function cookStart(id,resume){
  const r=recipeById(id);if(!r)return;
  let sess=resume&&S.session&&S.session.rid===id?S.session:null;
  CK={rid:id,sv:sess?sess.sv:(RM&&RM.id===id?RM.sv:r.servings),step:sess?sess.step:0,ck:new Set(sess?sess.ck:[]),done:false,
      t:{total:0,left:0,run:false,end:0,fin:false},el:null,dir:1};
  if(RM)closeLayer(RM.el);
  const el=document.createElement('div');el.className='cook';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Cooking mode: '+r.title);
  document.body.appendChild(el);document.body.classList.add('lock');CK.el=el;setStepTimer();paintCook(true);
  $('#cstep',el)&&$('#cstep',el).focus();
  tickId=setInterval(tick,250);wakeLock();
}
let WL=null;async function wakeLock(){try{if(navigator.wakeLock)WL=await navigator.wakeLock.request('screen')}catch(e){}}
function setStepTimer(){const r=recipeById(CK.rid),s=r.steps[CK.step];const sec=s&&s.sec||0;CK.t={total:sec,left:sec,run:false,end:0,fin:false}}
function saveSess(){if(!CK)return;S.session=CK.done?null:{rid:CK.rid,sv:CK.sv,step:CK.step,ck:[...CK.ck]};persist()}
function tick(){
  if(!CK||!CK.t.run)return;
  CK.t.left=Math.max(0,(CK.t.end-Date.now())/1000);
  if(CK.t.left<=0){CK.t.run=false;CK.t.fin=true;timerDone()}
  const d=$('#tdisp');if(d){d.textContent=fmtClock(CK.t.left);d.classList.toggle('fin',CK.t.fin)}
  const b=$('#tbar u');if(b&&CK.t.total)b.style.transform='scaleX('+(CK.t.left/CK.t.total)+')';
  if(CK&&CK.t.run===false)paintTimerControls();
}
let actx=null;
function beep(){
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const seq=[880,880,1175];let t=actx.currentTime;
    seq.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.0001,t+i*.32);g.gain.exponentialRampToValueAtTime(.35,t+i*.32+.02);g.gain.exponentialRampToValueAtTime(.0001,t+i*.32+.26);o.connect(g).connect(actx.destination);o.start(t+i*.32);o.stop(t+i*.32+.3)})}catch(e){}
  try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
}
function timerDone(){
  beep();const r=recipeById(CK.rid),s=CK.step+1;
  const a=$('#alert');a.innerHTML='<div class="abox" role="alert"><div><b>Timer finished</b><div style="font-size:.92rem;margin-top:3px">Step '+s+' of '+r.title+' is ready.</div></div><button type="button" class="btn btn-s" data-act="alert-x">Dismiss</button></div>';
  clearTimeout(timerDone.t);timerDone.t=setTimeout(()=>{a.innerHTML=''},12000);
  if(!REDUCE&&CK.el)burst(innerWidth/2,innerHeight*.35,40);
}
A['alert-x']=()=>{$('#alert').innerHTML=''};
function paintCook(anim){
  if(!CK)return;const r=recipeById(CK.rid);if(!r){cookClose(true);return}
  const n=r.steps.length,last=CK.step>=n-1,ing=scaledIngs(r,CK.sv),s=r.steps[CK.step];
  const pct=CK.done?100:Math.round(CK.step/n*100);
  let body;
  if(CK.done){
    body='<div class="done-s"><svg viewBox="0 0 120 120" width="110" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="#D9A441" stroke-width="6" stroke-dasharray="340" stroke-dashoffset="340"><animate attributeName="stroke-dashoffset" to="0" dur=".8s" fill="freeze"/></circle><path d="M36 62l16 16 32-34" fill="none" stroke="#D9A441" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="90" stroke-dashoffset="90"><animate attributeName="stroke-dashoffset" to="0" dur=".5s" begin=".6s" fill="freeze"/></path></svg><h2 class="disp">Bon appétit!</h2><p style="color:var(--herosoft);max-width:44ch;margin:0">'+esc(r.title)+' is ready. This has been counted in your cooking history, so recommendations will improve.</p><div class="acts" style="justify-content:center"><button type="button" class="btn btn-a" data-act="cook-exit">Back to recipes</button><button type="button" class="btn btn-g" data-act="cook-again" style="color:var(--herofg)">Cook it again</button></div></div>';
  }else{
    body='<div class="cstep'+(anim?' anim':'')+'"><span class="lbl">Step '+(CK.step+1)+' of '+n+'</span><p id="cstep" tabindex="-1">'+esc(s.t)+'</p><div class="dots" role="group" aria-label="Jump to step">'+r.steps.map((x,i)=>'<button type="button" class="dot'+(i===CK.step?' cur':i<CK.step?' dn':'')+'" data-act="cook-go" data-i="'+i+'" aria-label="Step '+(i+1)+(i<CK.step?', done':'')+'"'+(i===CK.step?' aria-current="step"':'')+'>'+(i<CK.step?'✓':i+1)+'</button>').join('')+'</div></div>'
    +'<div class="cside"><div class="cbox"><span class="lbl" style="color:var(--must)">Timer</span><div class="tdisp'+(CK.t.fin?' fin':'')+'" id="tdisp" role="timer" aria-live="off">'+fmtClock(CK.t.left)+'</div><div class="tbar" id="tbar"><u style="transform:scaleX('+(CK.t.total?CK.t.left/CK.t.total:0)+')"></u></div><div id="tctl"></div>'
    +'<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap"><label for="tcustom" class="lbl" style="color:var(--herosoft)">Minutes</label><input id="tcustom" type="number" min="1" max="240" value="'+Math.max(1,Math.round((s.sec||300)/60))+'" inputmode="numeric"><button type="button" class="btn btn-g btn-s" data-act="t-set">Set</button></div></div>'
    +'<div class="cbox"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="lbl" style="color:var(--must)">Ingredients</span><div class="stepper" role="group" aria-label="Servings"><button type="button" data-act="cook-sv" data-d="-1" aria-label="Fewer servings">'+ic('minus')+'</button><b aria-live="polite">'+CK.sv+'</b><button type="button" data-act="cook-sv" data-d="1" aria-label="More servings">'+ic('plus')+'</button></div></div><ul class="ings">'+ing.map((x,i)=>'<li class="'+(CK.ck.has(i)?'done':'')+'"><label><input class="ck" type="checkbox" data-ch="cook-ck" data-i="'+i+'"'+(CK.ck.has(i)?' checked':'')+'><span class="q">'+amount(x.qty,x.unit)+'</span><span class="nm cap">'+esc(x.name)+'</span></label></li>').join('')+'</ul></div></div>';
  }
  CK.el.innerHTML='<div class="hd"><h2>'+esc(r.title)+'</h2><span class="mono" style="font-size:.8rem;color:var(--herosoft)">'+pct+'%</span><button type="button" class="ibtn" data-act="cook-exit" aria-label="Exit cooking mode">'+ic('x')+'</button></div><div class="cprog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="Cooking progress"><u style="width:'+pct+'%"></u></div><div class="cbody">'+body+'</div>'
   +(CK.done?'':'<div class="cft"><button type="button" class="btn btn-g" data-act="cook-prev"'+(CK.step===0?' disabled':'')+'>'+ic('left')+'Previous</button><button type="button" class="btn btn-a" data-act="cook-next">'+(last?'Finish':'Next')+ic(last?'check':'right')+'</button></div>');
  paintTimerControls();
  if(CK.dir&&!CK.done&&anim){const c=$('#cstep',CK.el);if(c)c.focus({preventScroll:true})}
}
function paintTimerControls(){
  const c=$('#tctl');if(!c||!CK)return;const t=CK.t,hasT=t.total>0;
  c.innerHTML='<div class="acts">'+(t.run?'<button type="button" class="btn btn-a btn-s" data-act="t-pause">'+ic('pause')+'Pause</button>':'<button type="button" class="btn btn-a btn-s" data-act="t-start"'+(hasT?'':' disabled')+'>'+ic('play')+(t.fin?'Restart':t.left<t.total&&t.left>0?'Resume':'Start')+'</button>')+'<button type="button" class="btn btn-g btn-s" data-act="t-reset"'+(hasT?'':' disabled')+'>'+ic('reset')+'Reset</button></div>'+(hasT?'':'<p style="margin:10px 0 0;font-size:.88rem;color:var(--herosoft)">This step has no timer. Set minutes below if you need one.</p>');
}
A.cook=el=>cookStart(el.dataset.id,false);
A['cook-resume']=()=>{if(S.session&&recipeById(S.session.rid))cookStart(S.session.rid,true)};
A['cook-next']=()=>{const r=recipeById(CK.rid);if(CK.step>=r.steps.length-1){CK.done=true;S.cooked[CK.rid]=(S.cooked[CK.rid]||0)+1;S.history=[CK.rid].concat(S.history.filter(x=>x!==CK.rid));S.session=null;persist();paintCook(true);const b=document.createElement('div');burst(innerWidth/2,innerHeight*.45,120);beep();return}
  CK.step++;CK.dir=1;setStepTimer();saveSess();paintCook(true)};
A['cook-prev']=()=>{if(CK.step>0){CK.step--;CK.dir=-1;setStepTimer();saveSess();paintCook(true)}};
A['cook-go']=el=>{CK.step=+el.dataset.i;setStepTimer();saveSess();paintCook(true)};
A['cook-again']=()=>{CK.done=false;CK.step=0;CK.ck=new Set();setStepTimer();paintCook(true)};
A['cook-sv']=el=>{const v=CK.sv+ +el.dataset.d;if(v>=1&&v<=48){CK.sv=v;saveSess();paintCook(false)}};
C['cook-ck']=el=>{const i=+el.dataset.i;el.checked?CK.ck.add(i):CK.ck.delete(i);el.closest('li').classList.toggle('done',el.checked);saveSess()};
A['t-start']=()=>{const t=CK.t;if(!t.total)return;if(t.fin||t.left<=0)t.left=t.total;t.fin=false;t.run=true;t.end=Date.now()+t.left*1000;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}paintTimerControls();const d=$('#tdisp');if(d)d.classList.remove('fin')};
A['t-pause']=()=>{const t=CK.t;t.left=Math.max(0,(t.end-Date.now())/1000);t.run=false;paintTimerControls()};
A['t-reset']=()=>{const t=CK.t;t.run=false;t.fin=false;t.left=t.total;const d=$('#tdisp');if(d){d.textContent=fmtClock(t.left);d.classList.remove('fin')}const b=$('#tbar u');if(b)b.style.transform='scaleX(1)';paintTimerControls()};
A['t-set']=()=>{const v=Math.round(+$('#tcustom').value);if(!(v>=1&&v<=240)){toast('Enter a timer between 1 and 240 minutes.','bad');return}CK.t={total:v*60,left:v*60,run:false,end:0,fin:false};paintCook(false)};
function cookClose(silent){
  clearInterval(tickId);if(WL){try{WL.release()}catch(e){}WL=null}
  const el=CK&&CK.el;if(CK&&!CK.done)saveSess();CK=null;
  if(el){el.classList.add('out');setTimeout(()=>el.remove(),REDUCE?0:200)}
  if(!Layers.length)document.body.classList.remove('lock');refresh();
}
A['cook-exit']=()=>cookClose();
document.addEventListener('visibilitychange',()=>{if(CK&&CK.t.run)tick();if(CK&&!document.hidden)wakeLock()});

/* ---------- RECIPE FORM (add / edit) ---------- */
let RF=null;
function openRecipeForm(id){
  const ex=id?recipeById(id):null;
  RF={id:id||null,photo:ex?ex.photo:'',cats:new Set(ex?ex.cats:[]),ings:ex?ex.ings.map(i=>({...i})):[{qty:'',unit:'g',name:''},{qty:'',unit:'g',name:''}],steps:ex?ex.steps.map(s=>({t:s.t,min:s.sec?Math.round(s.sec/60):''})):[{t:'',min:''},{t:'',min:''}]};
  const r=ex||{title:'',desc:'',cuisine:'',prep:'',cook:'',servings:4,diff:'Easy',by:'',note:''};
  const html='<form data-form="recipe" novalidate><div class="sh-h"><h2>'+(ex?'Edit recipe':'Add a family recipe')+'</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b" style="display:grid;gap:18px">'
  +'<div class="fld"><label for="f-title">Recipe title</label><input id="f-title" type="text" maxlength="80" value="'+esc(r.title)+'" required><p class="err" id="e-title" hidden></p></div>'
  +'<div class="fld"><label for="f-desc">Short description</label><textarea id="f-desc" maxlength="240" style="min-height:70px">'+esc(r.desc)+'</textarea><p class="err" id="e-desc" hidden></p></div>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px"><div class="fld"><label for="f-prep">Prep (min)</label><input id="f-prep" type="number" min="0" max="1440" value="'+esc(r.prep)+'" inputmode="numeric"><p class="err" id="e-prep" hidden></p></div><div class="fld"><label for="f-cook">Cook (min)</label><input id="f-cook" type="number" min="0" max="1440" value="'+esc(r.cook)+'" inputmode="numeric"><p class="err" id="e-cook" hidden></p></div><div class="fld"><label for="f-sv">Servings</label><input id="f-sv" type="number" min="1" max="48" value="'+esc(r.servings)+'" inputmode="numeric"><p class="err" id="e-sv" hidden></p></div><div class="fld"><label for="f-diff">Difficulty</label><select id="f-diff">'+['Easy','Medium','Hard'].map(d=>'<option'+(r.diff===d?' selected':'')+'>'+d+'</option>').join('')+'</select></div></div>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px"><div class="fld"><label for="f-cu">Cuisine</label><input id="f-cu" type="text" maxlength="40" value="'+esc(r.cuisine)+'" placeholder="e.g. South Indian"></div><div class="fld"><label for="f-by">Created by</label><input id="f-by" type="text" maxlength="40" value="'+esc(r.by)+'" placeholder="e.g. Grandma"></div></div>'
  +'<fieldset style="border:0;padding:0;margin:0"><legend class="lbl" style="margin-bottom:8px">Categories (choose at least one)</legend><div class="chips" id="f-cats">'+CATS.map(c=>'<button type="button" class="chip" data-act="rf-cat" data-cat="'+esc(c)+'" aria-pressed="'+RF.cats.has(c)+'">'+esc(c)+'</button>').join('')+'</div><p class="err" id="e-cats" hidden></p></fieldset>'
  +'<div><p class="lbl" style="margin:0 0 8px">Photograph</p><div id="f-ph"></div></div>'
  +'<div><p class="lbl" style="margin:0 0 8px">Ingredients</p><div id="f-ings"></div><p class="err" id="e-ings" hidden></p><button type="button" class="btn btn-g btn-s" data-act="rf-add-ing" style="margin-top:10px">'+ic('plus')+'Add ingredient</button></div>'
  +'<div><p class="lbl" style="margin:0 0 8px">Cooking instructions</p><div id="f-steps"></div><p class="err" id="e-steps" hidden></p><button type="button" class="btn btn-g btn-s" data-act="rf-add-step" style="margin-top:10px">'+ic('plus')+'Add step</button></div>'
  +'<div class="fld"><label for="f-note">Family notes</label><textarea id="f-note" maxlength="800" placeholder="Little tricks, substitutions, who likes it spicy">'+esc(r.note||'')+'</textarea></div></div>'
  +'<div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button type="submit" class="btn btn-a">'+ic('check')+(ex?'Save changes':'Save recipe')+'</button></div></form>';
  RF.el=openLayer(html,{label:ex?'Edit recipe':'Add a family recipe',onclose:()=>{RF=null}});paintRF();
}
const UOPTS=Object.keys(UNITS).filter(u=>u!=='pinch').concat('pinch');
function paintRF(){
  const root=RF.el;
  $('#f-ph',root).innerHTML='<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+(RF.photo?'<img src="'+RF.photo+'" alt="Recipe photo preview" style="width:110px;height:84px;object-fit:cover;border-radius:14px">':'<div style="width:110px;height:84px;border-radius:14px;background:var(--surf2);display:grid;place-items:center;color:var(--ink2)">'+ic('camera')+'</div>')+'<div class="acts"><label class="btn btn-g btn-s" for="f-file" style="cursor:pointer">'+ic('camera')+(RF.photo?'Replace photo':'Upload photo')+'</label><input id="f-file" class="sr" type="file" accept="image/*" data-ch="rf-file">'+(RF.photo?'<button type="button" class="btn btn-g btn-s" data-act="rf-del-ph">Remove</button>':'')+'</div><span class="muted" style="font-size:.85rem">Without a photo, a drawn plate is used.</span></div><p class="err" id="e-ph" hidden></p>';
  $('#f-ings',root).innerHTML=RF.ings.map((x,i)=>'<div class="it" style="grid-template-columns:90px 100px minmax(0,1fr) 40px;padding:6px 0;border:0"><input type="number" step="any" min="0" aria-label="Quantity for ingredient '+(i+1)+'" value="'+esc(x.qty)+'" data-in="rf-iq" data-i="'+i+'" inputmode="decimal"><select aria-label="Unit for ingredient '+(i+1)+'" data-ch="rf-iu" data-i="'+i+'">'+UOPTS.map(u=>'<option'+(x.unit===u?' selected':'')+'>'+u+'</option>').join('')+'</select><input type="text" list="ingdl" aria-label="Name of ingredient '+(i+1)+'" placeholder="e.g. tomato" value="'+esc(x.name)+'" data-in="rf-in" data-i="'+i+'" autocomplete="off"><button type="button" class="ibtn sm" data-act="rf-del-ing" data-i="'+i+'" aria-label="Remove ingredient '+(i+1)+'">'+ic('x')+'</button></div>').join('');
  $('#f-steps',root).innerHTML=RF.steps.map((x,i)=>'<div style="display:grid;grid-template-columns:minmax(0,1fr) 84px 40px;gap:10px;align-items:start;padding:6px 0"><textarea aria-label="Step '+(i+1)+'" style="min-height:62px" placeholder="Step '+(i+1)+'" data-in="rf-st" data-i="'+i+'">'+esc(x.t)+'</textarea><input type="number" min="0" max="600" aria-label="Timer minutes for step '+(i+1)+'" placeholder="min" value="'+esc(x.min)+'" data-in="rf-sm" data-i="'+i+'" inputmode="numeric"><button type="button" class="ibtn sm" data-act="rf-del-step" data-i="'+i+'" aria-label="Remove step '+(i+1)+'">'+ic('x')+'</button></div>').join('');
}
A['rf-cat']=el=>{const c=el.dataset.cat;RF.cats.has(c)?RF.cats.delete(c):RF.cats.add(c);el.setAttribute('aria-pressed',String(RF.cats.has(c)))};
A['rf-add-ing']=()=>{RF.ings.push({qty:'',unit:'g',name:''});paintRF();const l=$$('[data-in="rf-in"]',RF.el);l[l.length-1].focus()};
A['rf-del-ing']=el=>{RF.ings.splice(+el.dataset.i,1);if(!RF.ings.length)RF.ings.push({qty:'',unit:'g',name:''});paintRF()};
A['rf-add-step']=()=>{RF.steps.push({t:'',min:''});paintRF();const l=$$('[data-in="rf-st"]',RF.el);l[l.length-1].focus()};
A['rf-del-step']=el=>{RF.steps.splice(+el.dataset.i,1);if(!RF.steps.length)RF.steps.push({t:'',min:''});paintRF()};
A['rf-del-ph']=()=>{RF.photo='';paintRF()};
I['rf-iq']=el=>{RF.ings[+el.dataset.i].qty=el.value};I['rf-in']=el=>{RF.ings[+el.dataset.i].name=el.value};I['rf-st']=el=>{RF.steps[+el.dataset.i].t=el.value};I['rf-sm']=el=>{RF.steps[+el.dataset.i].min=el.value};
C['rf-iu']=el=>{RF.ings[+el.dataset.i].unit=el.value};
C['rf-file']=async el=>{const e=$('#e-ph',RF.el);try{RF.photo=await readPhoto(el.files[0]);paintRF()}catch(err){e.hidden=false;e.textContent=err.message}};
Fm.recipe=f=>{
  const g=id=>$('#'+id,f),errs={};const set=(k,m)=>{errs[k]=m};
  const title=g('f-title').value.trim(),desc=g('f-desc').value.trim(),prep=g('f-prep').value,cook=g('f-cook').value,sv=g('f-sv').value;
  if(title.length<2)set('title','Give the recipe a title of at least 2 characters.');
  else if(S.recipes.some(r=>r.id!==RF.id&&r.title.toLowerCase()===title.toLowerCase()))set('title','You already have a recipe with this title. Choose a different one.');
  if(desc.length<10)set('desc','Describe the dish in at least 10 characters.');
  if(prep===''||!(+prep>=0&&+prep<=1440))set('prep','Enter prep time in minutes.');
  if(cook===''||!(+cook>=0&&+cook<=1440))set('cook','Enter cook time in minutes.');
  else if(+prep+ +cook<=0)set('cook','Prep and cook time cannot both be zero.');
  if(!(Math.round(+sv)>=1&&+sv<=48))set('sv','Servings must be 1 to 48.');
  if(!RF.cats.size)set('cats','Choose at least one category.');
  const ings=RF.ings.filter(i=>i.name.trim()||i.qty!=='');
  if(!ings.length)set('ings','Add at least one ingredient.');
  else if(ings.some(i=>!i.name.trim()||!(+i.qty>0)))set('ings','Each ingredient needs a name and a quantity above zero.');
  const steps=RF.steps.filter(s=>s.t.trim());
  if(!steps.length)set('steps','Add at least one instruction step.');
  ['title','desc','prep','cook','sv','cats','ings','steps'].forEach(k=>{const e=$('#e-'+k,f);if(!e)return;e.hidden=!errs[k];e.textContent=errs[k]||'';const inp=k==='sv'?g('f-sv'):g('f-'+k);if(inp&&inp.setAttribute)inp.setAttribute('aria-invalid',errs[k]?'true':'false')});
  const first=Object.keys(errs)[0];
  if(first){const e=$('#e-'+first,f);e.scrollIntoView({block:'center',behavior:REDUCE?'auto':'smooth'});const inp=first==='cats'||first==='ings'||first==='steps'?null:g('f-'+first);if(inp)inp.focus({preventScroll:true});toast('Please fix the highlighted fields.','bad');return}
  const rec={title,desc,cuisine:g('f-cu').value.trim()||'Home style',prep:Math.round(+prep),cook:Math.round(+cook),servings:Math.round(+sv),diff:g('f-diff').value,by:g('f-by').value.trim()||'Family kitchen',note:g('f-note').value.trim(),photo:RF.photo,cats:CATS.filter(c=>RF.cats.has(c)),
    ings:ings.map(i=>({qty:+i.qty,unit:i.unit,name:norm(i.name)})),steps:steps.map(s=>{const m=Math.round(+s.min);return m>0?{t:s.t.trim(),sec:m*60}:{t:s.t.trim()}})};
  let msg;
  if(RF.id){const r=recipeById(RF.id);Object.assign(r,rec);msg='Recipe updated'}
  else{const kinds=['bowl','mound','rice'],pal=[['#D9A15B','#B5742F','#6C8A4B'],['#C66B45','#E8C98F','#4C7A39'],['#A8B49A','#344735','#D9A441']],k=S.recipes.length%3;
    S.recipes.unshift(Object.assign({id:uid('r-'),art:{kind:kinds[k],cols:pal[k]},pop:0,created:Date.now(),story:null},rec));msg='Recipe saved. Find it in the recipe box.'}
  const el=RF.el,rid=RF.id;closeLayer(el);skelDone=true;commit();toast(msg);
  if(RM&&RM.id===rid)paintRM();
};

/* ---------- STORY EDITOR ---------- */
let SF=null;
A['story-edit']=el=>{
  const r=recipeById(el.dataset.id),s=r.story||{by:r.by||'',year:'',occasion:'',memory:'',tip:''};SF={id:r.id,el:null};
  SF.el=openLayer('<form data-form="story" novalidate><div class="sh-h"><h2>Story for '+esc(r.title)+'</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b" style="display:grid;gap:14px"><div class="fld"><label for="s-by">Who made this dish famous?</label><input id="s-by" type="text" maxlength="40" value="'+esc(s.by)+'" placeholder="Amma, Appa, Paati"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="fld"><label for="s-yr">Year (optional)</label><input id="s-yr" type="number" min="1900" max="2100" value="'+esc(s.year)+'" inputmode="numeric"></div><div class="fld"><label for="s-oc">Occasion</label><input id="s-oc" type="text" maxlength="50" value="'+esc(s.occasion)+'" placeholder="Pongal, birthdays"></div></div><div class="fld"><label for="s-mem">The memory</label><textarea id="s-mem" maxlength="700" required placeholder="What do you remember about this dish and who was there?">'+esc(s.memory)+'</textarea><p class="err" id="e-mem" hidden></p></div><div class="fld"><label for="s-tip">Traditional cooking tip</label><input id="s-tip" type="text" maxlength="200" value="'+esc(s.tip)+'"></div></div><div class="sh-f">'+(r.story?'<button type="button" class="btn btn-g" data-act="story-del" style="margin-right:auto;color:var(--bad)">Remove story</button>':'')+'<button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button class="btn btn-a" type="submit">Save story</button></div></form>',{cls:'md',label:'Edit story'});
};
Fm.story=f=>{
  const m=$('#s-mem',f).value.trim(),e=$('#e-mem',f);if(m.length<10){e.hidden=false;e.textContent='Write at least a sentence so the story means something.';$('#s-mem',f).setAttribute('aria-invalid','true');$('#s-mem',f).focus();return}
  const r=recipeById(SF.id);r.story={sample:false,by:$('#s-by',f).value.trim(),year:+$('#s-yr',f).value||'',occasion:$('#s-oc',f).value.trim(),memory:m,tip:$('#s-tip',f).value.trim(),photo:(r.story&&r.story.photo)||''};
  closeLayer(SF.el);commit();if(RM&&RM.id===r.id)paintRM();toast('Story saved');
};
A['story-del']=()=>{const r=recipeById(SF.id);r.story=null;closeLayer(SF.el);commit();if(RM&&RM.id===r.id)paintRM();toast('Story removed')};

/* ---------- STORIES view ---------- */
VIEWS.stories=function(){
  const list=S.recipes.filter(r=>r.story).sort((a,b)=>(a.story.year||9999)-(b.story.year||9999));
  const without=S.recipes.filter(r=>!r.story);
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">Family memories</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">Every Recipe Has a Story</h1><p class="lead" style="margin-top:16px">Who cooked it, when, and why it still matters. Sample stories are included so you can see the layout. Edit them or add your own.</p></div></div>'
  +'<div class="panel" style="margin-bottom:34px;display:flex;flex-wrap:wrap;gap:12px;align-items:end"><div class="fld" style="flex:1 1 260px"><label for="story-pick">Add a story to a recipe</label><select id="story-pick"><option value="">Choose a recipe</option>'+without.map(r=>'<option value="'+r.id+'">'+esc(r.title)+'</option>').join('')+'</select></div><button type="button" class="btn btn-a" data-act="story-new">'+ic('plus')+'Write story</button></div>'
  +(list.length?'<div class="tl">'+list.map((r,i)=>'<article class="mem hov" data-rv style="--i:'+Math.min(i,4)+'"><div class="art" style="'+artBG(r)+'">'+(r.story.photo?'<img src="'+r.story.photo+'" alt="Photograph for '+esc(r.title)+'" loading="lazy">':artInner(r))+'</div><div class="mem-b"><span class="yr">'+(r.story.year||'Undated')+'</span><h2 class="disp" style="font-size:1.7rem">'+esc(r.title)+'</h2><blockquote class="quote">'+esc(r.story.memory)+'<cite>'+esc(r.story.by||'Family')+(r.story.occasion?' · '+esc(r.story.occasion):'')+(r.story.sample?' · sample':'')+'</cite></blockquote>'+(r.story.tip?'<p style="margin:0"><b>Tip:</b> '+esc(r.story.tip)+'</p>':'')+'<div class="acts"><button type="button" class="btn btn-s" data-act="open" data-id="'+r.id+'">Open recipe</button><button type="button" class="btn btn-g btn-s" data-act="story-edit" data-id="'+r.id+'">'+ic('edit')+'Edit</button><label class="btn btn-g btn-s" for="sp-'+r.id+'" style="cursor:pointer">'+ic('camera')+'Photo</label><input id="sp-'+r.id+'" class="sr" type="file" accept="image/*" data-ch="story-photo" data-id="'+r.id+'"></div></div></article>').join('')+'</div>':emptyState('No stories yet','Pick a recipe above and write down the memory that goes with it.'))+'</div></section>';
};
A['story-new']=()=>{const v=$('#story-pick').value;if(!v){toast('Choose a recipe first.');return}A['story-edit']({dataset:{id:v}})};
C['story-photo']=async el=>{try{const r=recipeById(el.dataset.id);r.story.photo=await readPhoto(el.files[0]);commit();toast('Photo added to the story')}catch(e){toast(e.message,'bad')}};

/* ---------- PLANNER ---------- */
let PW=mondayOf(new Date()),DRAG=null,PS=null;
VIEWS.planner=function(){
  const plan=S.plans[PW]||{},cur=PW===mondayOf(new Date()),today=(new Date().getDay()+6)%7;
  const cnt=Object.keys(plan).filter(k=>recipeById(plan[k].id)).length;
  const days=DAYS.map((d,di)=>'<div class="pday'+(cur&&di===today?' today':'')+'"><h3><span>'+d.slice(0,3)+'</span><span>'+fmtDay(addDaysYmd(PW,di))+'</span></h3>'+SLOTS.map((sl,si)=>{
    const m=plan[di+'-'+si],r=m&&recipeById(m.id);
    return r?'<div class="slot full" draggable="true" data-slot="'+di+'-'+si+'" data-drag="'+di+'-'+si+'"><span class="sl">'+sl+'</span><div style="display:flex;gap:6px;align-items:center;min-width:0"><button type="button" class="sm" data-act="slot-edit" data-d="'+di+'" data-s="'+si+'" data-fk="sl-'+di+'-'+si+'" aria-label="Edit '+sl+' on '+d+': '+esc(r.title)+'"><span class="pl">'+thumb(r)+'</span><span style="min-width:0"><b>'+esc(r.title)+'</b><small>'+m.sv+' servings</small></span></button></div><button type="button" class="x" data-act="slot-rm" data-d="'+di+'" data-s="'+si+'" aria-label="Remove '+esc(r.title)+' from '+d+' '+sl+'">'+ic('x')+'</button></div>'
    :'<div class="slot" data-slot="'+di+'-'+si+'"><span class="sl">'+sl+'</span><button type="button" class="add" data-act="slot-add" data-d="'+di+'" data-s="'+si+'" aria-label="Plan '+sl+' for '+d+'">'+ic('plus')+'</button></div>'}).join('')+'</div>').join('');
  const tray=S.recipes.slice().sort((a,b)=>popularity(b)-popularity(a)).slice(0,12).map(r=>'<div class="tchip" draggable="true" data-drag="r:'+r.id+'"><span class="pl">'+thumb(r)+'</span>'+esc(r.title)+'</div>').join('');
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">Weekly meal planner</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">Plan the week</h1></div><div class="acts"><button type="button" class="btn btn-g" data-act="plan-copy">'+ic('copy')+'Copy to next week</button><button type="button" class="btn btn-g" data-act="plan-save">Save plan</button><button type="button" class="btn btn-a" data-act="plan-shop"'+(cnt?'':' disabled')+'>'+ic('cart')+'Build shopping list</button></div></div>'
  +(S.planSample&&cur?'<div class="note" style="margin-bottom:16px"><span>This week holds a sample plan so you can try the planner. Clear it when you want a fresh start.</span><button type="button" class="btn btn-s" data-act="plan-clear">Clear sample plan</button></div>':'')
  +'<div class="pbar"><div class="wk"><button type="button" class="ibtn" data-act="wk" data-d="-1" aria-label="Previous week">'+ic('chevl')+'</button><b>'+fmtDay(PW)+' to '+fmtDay(addDaysYmd(PW,6))+'</b><button type="button" class="ibtn" data-act="wk" data-d="1" aria-label="Next week">'+ic('chevr')+'</button>'+(cur?'':'<button type="button" class="btn btn-g btn-s" data-act="wk" data-d="0">This week</button>')+'</div><span class="muted mono" style="font-size:.8rem;letter-spacing:.06em;text-transform:uppercase">'+cnt+' of 28 meals planned</span></div>'
  +'<p class="muted" style="margin:0 0 8px;font-size:.9rem">Drag a recipe onto a slot, drag planned meals between slots, or use the plus buttons on touch screens.</p><div class="tray" aria-label="Recipes to drag">'+tray+'</div><div class="pgrid">'+days+'</div>'
  +(S.savedPlans.length?'<h3 class="disp" style="margin:36px 0 14px">Saved plans</h3><div class="chips">'+S.savedPlans.map(p=>'<span class="chip" style="padding:0 4px 0 14px">'+esc(p.name)+' · '+Object.keys(p.plan).length+' meals<button type="button" class="btn btn-s" data-act="plan-load" data-id="'+p.id+'" style="margin-left:6px;min-height:30px">Load</button><button type="button" class="ibtn sm" data-act="plan-del" data-id="'+p.id+'" aria-label="Delete saved plan '+esc(p.name)+'" style="border:0">'+ic('x')+'</button></span>').join('')+'</div>':'')+'</div></section>';
};
function placeMeal(key,rid,sv){const r=recipeById(rid);if(!r)return;planFor(PW)[key]={id:rid,sv:sv||r.servings};S.planSample=false;commit()}
document.addEventListener('dragstart',e=>{const d=e.target.closest&&e.target.closest('[data-drag]');if(!d)return;DRAG=d.dataset.drag;try{e.dataTransfer.setData('text/plain',DRAG);e.dataTransfer.effectAllowed='copyMove'}catch(x){}});
document.addEventListener('dragover',e=>{const s=e.target.closest&&e.target.closest('.slot');if(s&&DRAG){e.preventDefault();$$('.slot.over').forEach(x=>x!==s&&x.classList.remove('over'));s.classList.add('over')}});
document.addEventListener('dragleave',e=>{const s=e.target.closest&&e.target.closest('.slot');if(s&&!s.contains(e.relatedTarget))s.classList.remove('over')});
document.addEventListener('dragend',()=>{DRAG=null;$$('.slot.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('drop',e=>{
  const s=e.target.closest&&e.target.closest('.slot');if(!s||!DRAG)return;e.preventDefault();s.classList.remove('over');const to=s.dataset.slot,pl=planFor(PW);
  if(DRAG.startsWith('r:'))placeMeal(to,DRAG.slice(2));
  else if(DRAG!==to){const a=pl[DRAG],b=pl[to];if(a){if(b)pl[DRAG]=b;else delete pl[DRAG];pl[to]=a;S.planSample=false;commit()}}
  DRAG=null;
});
A.wk=el=>{const d=+el.dataset.d;PW=d===0?mondayOf(new Date()):addDaysYmd(PW,d*7);renderView(false)};
A['slot-rm']=el=>{delete planFor(PW)[el.dataset.d+'-'+el.dataset.s];commit();toast('Meal removed')};
function slotPicker(d,s,existing){
  PS={key:d+'-'+s,rid:existing?existing.id:null,sv:existing?existing.sv:4,q:'',el:null};
  const r0=existing&&recipeById(existing.id);if(r0&&!existing.sv)PS.sv=r0.servings;
  PS.el=openLayer('<div class="sh-h"><h2>'+DAYS[d]+' '+SLOTS[s].toLowerCase()+'</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b"><div class="fld"><label for="pq">Search recipes</label><div class="sw">'+ic('search')+'<input id="pq" type="search" data-in="pq" autocomplete="off"></div></div><div class="pick" id="pick" role="group" aria-label="Recipes"></div><div style="display:flex;align-items:center;gap:14px;margin-top:16px;flex-wrap:wrap"><span class="lbl">Servings</span><div class="stepper"><button type="button" data-act="ps-sv" data-d="-1" aria-label="Fewer servings">'+ic('minus')+'</button><b id="psv" aria-live="polite">'+PS.sv+'</b><button type="button" data-act="ps-sv" data-d="1" aria-label="More servings">'+ic('plus')+'</button></div></div></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button type="button" class="btn btn-a" data-act="ps-ok">Save to plan</button></div>',{cls:'md',label:'Choose a recipe'});paintPick();
}
function paintPick(){
  const q=PS.q.toLowerCase(),list=S.recipes.filter(r=>!q||r.title.toLowerCase().includes(q)||r.cats.join(' ').toLowerCase().includes(q));
  $('#pick').innerHTML=list.length?list.map(r=>'<button type="button" class="pk" data-act="ps-pick" data-id="'+r.id+'" aria-pressed="'+(PS.rid===r.id)+'"><span class="pl">'+thumb(r)+'</span><span><b>'+esc(r.title)+'</b><small>'+totalTime(r)+' min · '+r.servings+' servings</small></span></button>').join(''):'<p class="muted">No recipe matches that search.</p>';
}
I.pq=el=>{PS.q=el.value;paintPick()};
A['slot-add']=el=>slotPicker(+el.dataset.d,+el.dataset.s,null);
A['slot-edit']=el=>{const d=+el.dataset.d,s=+el.dataset.s;slotPicker(d,s,planFor(PW)[d+'-'+s])};
A['ps-pick']=el=>{PS.rid=el.dataset.id;const r=recipeById(PS.rid);PS.sv=r.servings;$('#psv').textContent=PS.sv;paintPick()};
A['ps-sv']=el=>{const v=PS.sv+ +el.dataset.d;if(v>=1&&v<=48){PS.sv=v;$('#psv').textContent=v}};
A['ps-ok']=()=>{if(!PS.rid){toast('Choose a recipe for this slot.');return}const el=PS.el;placeMeal(PS.key,PS.rid,PS.sv);closeLayer(el);toast('Meal planned')};
A['plan-clear']=()=>{S.plans[PW]={};S.planSample=false;commit();toast('Plan cleared')};
A['plan-shop']=()=>{
  const {lines,titles}=planLines(PW);if(!lines.length){toast('Plan at least one meal first.');return}
  const merged=mergeLines(lines),net=subtractPantry(lines);
  const covered=merged.length-mergeLines(net).length;
  PS={mode:'shop',lines,net,titles};
  openLayer('<div class="sh-h"><h2>Build shopping list</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b" style="display:grid;gap:12px"><p style="margin:0">This week uses <b>'+titles.length+' recipes</b> and <b>'+merged.length+' different ingredients</b>.'+(S.pantry.length?' Your pantry already covers about <b>'+covered+'</b> of them in full.':'')+'</p><p class="muted" style="margin:0;font-size:.92rem">'+titles.map(esc).join(', ')+'</p></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="plan-shop-go" data-mode="all">Add everything ('+merged.length+')</button><button type="button" class="btn btn-a" data-act="plan-shop-go" data-mode="net">Only what I need ('+mergeLines(net).length+')</button></div>',{cls:'sm',label:'Build shopping list'});
};
A['plan-shop-go']=el=>{const n=addShoppingLines(el.dataset.mode==='net'?PS.net:PS.lines,'Week of '+fmtDay(PW));closeTop();persist();paintHeader();toast(n+' item'+(n===1?'':'s')+' added to your shopping list');location.hash='#shopping'};
A['plan-save']=()=>{const pl=S.plans[PW]||{};if(!Object.keys(pl).length){toast('Plan at least one meal before saving.');return}S.savedPlans.unshift({id:uid('pl'),name:'Week of '+fmtDay(PW),plan:JSON.parse(JSON.stringify(pl))});commit();toast('Plan saved')};
A['plan-load']=el=>{const p=S.savedPlans.find(x=>x.id===el.dataset.id);if(!p)return;S.plans[PW]=JSON.parse(JSON.stringify(p.plan));Object.keys(S.plans[PW]).forEach(k=>{if(!recipeById(S.plans[PW][k].id))delete S.plans[PW][k]});S.planSample=false;commit();toast('Plan loaded into this week')};
A['plan-del']=el=>{S.savedPlans=S.savedPlans.filter(x=>x.id!==el.dataset.id);commit();toast('Saved plan deleted')};
A['plan-copy']=()=>{const pl=S.plans[PW]||{};if(!Object.keys(pl).length){toast('Nothing to copy. Plan some meals first.');return}const nx=addDaysYmd(PW,7);if(Object.keys(S.plans[nx]||{}).length){confirmBox({title:'Replace next week’s plan?',msg:'Next week already has meals planned. Copying will replace them.',label:'Replace',yes:()=>{S.plans[nx]=JSON.parse(JSON.stringify(pl));PW=nx;commit();toast('Copied to next week')}});return}S.plans[nx]=JSON.parse(JSON.stringify(pl));PW=nx;S.planSample=false;commit();toast('Copied to next week')};

/* ---------- SHOPPING ---------- */
let SHOPSEL=new Map();
VIEWS.shopping=function(){
  const st=shopStats(),groups=SHOP_CATS.map(c=>({c,items:S.shopping.filter(s=>s.cat===c)})).filter(g=>g.items.length);
  const sel=S.recipes.map(r=>{const on=SHOPSEL.has(r.id),sv=SHOPSEL.get(r.id)||r.servings;return'<div class="cb'+(on?' on':'')+'"><label><input class="ck" type="checkbox" data-ch="sel-r" data-id="'+r.id+'"'+(on?' checked':'')+'><span>'+esc(r.title)+'</span></label>'+(on?'<div class="stepper"><button type="button" data-act="sel-sv" data-id="'+r.id+'" data-d="-1" aria-label="Fewer servings of '+esc(r.title)+'">'+ic('minus')+'</button><b>'+sv+'</b><button type="button" data-act="sel-sv" data-id="'+r.id+'" data-d="1" aria-label="More servings of '+esc(r.title)+'">'+ic('plus')+'</button></div>':'')+'</div>'}).join('');
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">Shopping list</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">'+(st.total?(st.left?st.left+' item'+(st.left===1?'':'s')+' to buy':'All done'):'Nothing to buy yet')+'</h1></div><div class="acts"><button type="button" class="btn btn-g" data-act="shop-clear"'+(st.done?'':' disabled')+'>'+ic('check')+'Clear completed ('+st.done+')</button></div></div>'
  +'<div class="panel" style="margin-bottom:22px"><div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap"><b>Shopping progress</b><span class="mono" style="font-size:.85rem">'+st.done+' of '+st.total+' · '+st.pct+'%</span></div><div class="prog2" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+st.pct+'" aria-label="Shopping progress"><u style="width:'+st.pct+'%"></u></div></div>'
  +'<form class="panel" data-form="shop-add" style="margin-bottom:22px" novalidate><h2 class="disp" style="font-size:1.5rem;margin-bottom:14px">Add an item</h2><div class="addrow"><div class="fld"><label for="sa-n">Ingredient</label><input id="sa-n" type="text" list="ingdl" placeholder="e.g. tomato" autocomplete="off"></div><div class="fld"><label for="sa-q">Quantity</label><input id="sa-q" type="number" step="any" min="0" value="1" inputmode="decimal"></div><div class="fld"><label for="sa-u">Unit</label><select id="sa-u">'+UOPTS.map(u=>'<option'+(u==='pcs'?' selected':'')+'>'+u+'</option>').join('')+'</select></div><div class="fld"><label for="sa-c">Category</label><select id="sa-c"><option value="">Auto</option>'+SHOP_CATS.map(c=>'<option>'+c+'</option>').join('')+'</select></div><button class="btn btn-a" type="submit">'+ic('plus')+'Add</button></div><p class="err" id="e-sa" hidden></p></form>'
  +'<details class="panel" style="margin-bottom:22px"'+(SHOPSEL.size?' open':'')+'><summary class="disp" style="font-size:1.5rem;cursor:pointer">Combine ingredients from several recipes</summary><p class="muted">Tick recipes and set servings. Matching ingredients are merged, and incompatible units such as grams and pieces stay separate.</p><div class="combo">'+sel+'</div><div class="acts" style="margin-top:16px"><button type="button" class="btn btn-a" data-act="sel-go" data-mode="all"'+(SHOPSEL.size?'':' disabled')+'>'+ic('cart')+'Add combined ('+SHOPSEL.size+' recipes)</button>'+(S.pantry.length?'<button type="button" class="btn btn-g" data-act="sel-go" data-mode="net"'+(SHOPSEL.size?'':' disabled')+'>Only what my pantry lacks</button>':'')+'</div></details>'
  +(groups.length?groups.map(g=>'<div class="sg"><h3><span>'+g.c+'</span><span>'+g.items.filter(x=>!x.done).length+' left</span></h3>'+g.items.map(s=>'<div class="it'+(s.done?' done':'')+'" data-fk="it-'+s.id+'"><button type="button" class="tick" data-act="s-done" data-id="'+s.id+'" aria-pressed="'+s.done+'" aria-label="'+(s.done?'Mark '+esc(s.name)+' as not bought':'Mark '+esc(s.name)+' as bought')+'">'+ic('check')+'</button><div class="nm cap">'+esc(s.name)+(s.src&&s.src.length?'<small>'+esc(s.src.slice(0,2).join(', '))+(s.src.length>2?' +'+(s.src.length-2):'')+'</small>':'')+'</div><div class="qw"><input type="number" step="any" min="0" value="'+(Math.round(s.qty*100)/100)+'" aria-label="Quantity of '+esc(s.name)+'" data-ch="s-qty" data-id="'+s.id+'" inputmode="decimal"><select aria-label="Unit of '+esc(s.name)+'" data-ch="s-unit" data-id="'+s.id+'">'+UOPTS.map(u=>'<option'+(s.unit===u?' selected':'')+'>'+u+'</option>').join('')+'</select></div><button type="button" class="ibtn sm x2" data-act="s-del" data-id="'+s.id+'" aria-label="Delete '+esc(s.name)+'">'+ic('trash')+'</button></div>').join('')+'</div>').join(''):emptyState('Your list is empty','Add items above, open any recipe and choose Add all to list, or build a list from your weekly plan.','<div class="acts" style="justify-content:center"><a class="btn" href="#recipes">Browse recipes</a><a class="btn btn-g" href="#planner">Open planner</a></div>'))+'</div></section>';
};
Fm['shop-add']=f=>{
  const n=$('#sa-n',f).value.trim(),q=+$('#sa-q',f).value,u=$('#sa-u',f).value,c=$('#sa-c',f).value,e=$('#e-sa',f);
  if(!n){e.hidden=false;e.textContent='Enter an ingredient name.';$('#sa-n',f).setAttribute('aria-invalid','true');$('#sa-n',f).focus();return}
  if(!(q>0)){e.hidden=false;e.textContent='Quantity must be above zero.';$('#sa-q',f).setAttribute('aria-invalid','true');$('#sa-q',f).focus();return}
  addShoppingLines([{name:n,qty:q,unit:u,cat:c||undefined}],'');if(c){const it=S.shopping.find(s=>!s.done&&lineKey(s.name,s.unit)===lineKey(n,u));if(it)it.cat=c}
  commit();toast(cap(n)+' added');const i=$('#sa-n');if(i)i.focus();
};
A['s-done']=el=>{const s=S.shopping.find(x=>x.id===el.dataset.id);s.done=!s.done;const was=shopStats();persist();refresh();if(s.done&&was.total&&was.done===was.total){toast('Everything is bought. Nice work!');const b=$('.prog2');if(b){const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top,80)}}};
A['s-del']=el=>{S.shopping=S.shopping.filter(x=>x.id!==el.dataset.id);commit();toast('Item removed')};
C['s-qty']=el=>{const s=S.shopping.find(x=>x.id===el.dataset.id);const v=+el.value;if(!(v>0)){toast('Quantity must be above zero.','bad');el.value=s.qty;return}s.qty=v;commit()};
C['s-unit']=el=>{const s=S.shopping.find(x=>x.id===el.dataset.id);s.unit=el.value;commit()};
A['shop-clear']=()=>{const n=S.shopping.filter(s=>s.done).length;S.shopping=S.shopping.filter(s=>!s.done);commit();toast(n+' completed item'+(n===1?'':'s')+' cleared')};
C['sel-r']=el=>{const id=el.dataset.id;if(el.checked)SHOPSEL.set(id,recipeById(id).servings);else SHOPSEL.delete(id);renderView(false);const d=$('details.panel');if(d)d.open=true};
A['sel-sv']=el=>{const v=(SHOPSEL.get(el.dataset.id)||1)+ +el.dataset.d;if(v>=1&&v<=48){SHOPSEL.set(el.dataset.id,v);renderView(false);const d=$('details.panel');if(d)d.open=true}};
A['sel-go']=el=>{
  let lines=[];const titles=[];SHOPSEL.forEach((sv,id)=>{const r=recipeById(id);if(r){scaledIngs(r,sv).forEach(l=>lines.push(l));titles.push(r.title)}});
  if(el.dataset.mode==='net')lines=subtractPantry(lines);
  if(!lines.length){toast('Your pantry already covers these recipes.');return}
  const n=addShoppingLines(lines,titles.length>1?titles.length+' recipes':titles[0]);SHOPSEL.clear();commit();toast(n+' combined item'+(n===1?'':'s')+' added');
};

/* ---------- PANTRY ---------- */
VIEWS.pantry=function(){
  const exp=expiringItems(5),waste=wasteRecipes(5).slice(0,4),items=S.pantry.slice().sort((a,b)=>(a.expiry||'9999').localeCompare(b.expiry||'9999')||a.name.localeCompare(b.name));
  const best=S.recipes.map(r=>({r,ps:pantryStatus(r)})).sort((a,b)=>b.ps.pct-a.ps.pct).slice(0,3);
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">Pantry and waste</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">What is in the kitchen</h1><p class="lead" style="margin-top:14px">Pantry items feed recipe matching, recommendations and your shopping list.'+(S.pantry.some(p=>p.sample)?' The starter items are examples. Edit or remove them.':'')+'</p></div></div>'
  +(exp.length?'<div class="panel" style="margin-bottom:22px;border-color:var(--warn)"><h2 class="disp" style="font-size:1.6rem;margin-bottom:12px">Use these up first</h2><div class="chips">'+exp.map(x=>'<span class="tag '+(x.left<0?'bad':x.left<=2?'warn':'')+'">'+esc(cap(x.p.name))+' · '+(x.left<0?'expired '+(-x.left)+'d ago':x.left===0?'expires today':x.left+'d left')+'</span>').join('')+'</div>'
   +(waste.length?'<p class="lbl" style="margin:18px 0 10px">Recipes that use them</p><div class="chips">'+waste.map(w=>'<button type="button" class="chip" data-act="open" data-id="'+w.r.id+'">'+esc(w.r.title)+' <span class="muted">uses '+w.used.map(u=>esc(u.p.name)).join(', ')+'</span></button>').join('')+'</div>':'')+'</div>':'')
  +'<div class="split"><div><form class="panel" data-form="pantry-add" novalidate><h2 class="disp" style="font-size:1.5rem;margin-bottom:14px">Add to pantry</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="fld" style="grid-column:1/-1"><label for="pa-n">Ingredient</label><input id="pa-n" type="text" list="ingdl" placeholder="e.g. onion" autocomplete="off"></div><div class="fld"><label for="pa-q">Quantity</label><input id="pa-q" type="number" step="any" min="0" value="1" inputmode="decimal"></div><div class="fld"><label for="pa-u">Unit</label><select id="pa-u">'+UOPTS.map(u=>'<option'+(u==='pcs'?' selected':'')+'>'+u+'</option>').join('')+'</select></div><div class="fld" style="grid-column:1/-1"><label for="pa-e">Expiry date (optional)</label><input id="pa-e" type="date"></div></div><p class="err" id="e-pa" hidden style="margin-top:10px"></p><button class="btn btn-a" type="submit" style="margin-top:14px">'+ic('plus')+'Add to pantry</button></form>'
  +'<div class="panel" style="margin-top:22px"><h2 class="disp" style="font-size:1.5rem;margin-bottom:12px">Best matches right now</h2>'+best.map(b=>'<button type="button" class="pk" data-act="open" data-id="'+b.r.id+'" style="margin-bottom:8px"><span class="pl">'+thumb(b.r)+'</span><span style="flex:1"><b>'+esc(b.r.title)+'</b><small>You have '+b.ps.have+' of '+b.ps.total+' ingredients</small></span><span class="tag '+(b.ps.pct>=70?'ok':'')+'">'+b.ps.pct+'%</span></button>').join('')+'</div></div>'
  +'<div class="panel"><h2 class="disp" style="font-size:1.5rem;margin-bottom:6px">Pantry items ('+items.length+')</h2>'+(items.length?items.map(p=>{const dl=p.expiry?daysLeft(p.expiry):null;return'<div class="pitem" data-fk="pi-'+p.id+'"><div class="nm cap" style="font-weight:500">'+esc(p.name)+'</div><input type="number" step="any" min="0" value="'+(Math.round(p.qty*100)/100)+'" aria-label="Quantity of '+esc(p.name)+'" data-ch="p-qty" data-id="'+p.id+'" inputmode="decimal"><select aria-label="Unit of '+esc(p.name)+'" data-ch="p-unit" data-id="'+p.id+'">'+UOPTS.map(u=>'<option'+(p.unit===u?' selected':'')+'>'+u+'</option>').join('')+'</select><input type="date" aria-label="Expiry of '+esc(p.name)+'" value="'+esc(p.expiry)+'" data-ch="p-exp" data-id="'+p.id+'">'+(dl===null?'<span></span>':'<span class="tag '+(dl<0?'bad':dl<=3?'warn':'ok')+'">'+(dl<0?'Expired':dl===0?'Today':dl+'d')+'</span>')+'<button type="button" class="ibtn sm" data-act="p-del" data-id="'+p.id+'" aria-label="Remove '+esc(p.name)+'">'+ic('trash')+'</button></div>'}).join(''):emptyState('The pantry is empty','Add what you have at home and recipes will show how much you already own.'))+'</div></div></div></section>';
};
Fm['pantry-add']=f=>{
  const n=$('#pa-n',f).value.trim(),q=+$('#pa-q',f).value,u=$('#pa-u',f).value,ex=$('#pa-e',f).value,e=$('#e-pa',f);let m='';
  if(!n)m='Enter an ingredient name.';else if(!(q>0))m='Quantity must be above zero.';
  if(m){e.hidden=false;e.textContent=m;return}
  const p=pantryFind(n);
  if(p&&fam(p.unit)===fam(u)){const o=fromBase(fam(u),lineBase(p)+lineBase({qty:q,unit:u}),p.unit);p.qty=o.qty;p.unit=o.unit;p.sample=false;if(ex)p.expiry=ex;toast('Updated '+cap(norm(n))+' in the pantry')}
  else{S.pantry.push({id:uid('p'),name:norm(n),qty:q,unit:u,expiry:ex,sample:false});toast(cap(norm(n))+' added to the pantry')}
  commit();
};
C['p-qty']=el=>{const p=S.pantry.find(x=>x.id===el.dataset.id);const v=+el.value;if(!(v>=0)){el.value=p.qty;return}p.qty=v;p.sample=false;commit()};
C['p-unit']=el=>{const p=S.pantry.find(x=>x.id===el.dataset.id);p.unit=el.value;commit()};
C['p-exp']=el=>{const p=S.pantry.find(x=>x.id===el.dataset.id);p.expiry=el.value;commit()};
A['p-del']=el=>{S.pantry=S.pantry.filter(x=>x.id!==el.dataset.id);commit();toast('Removed from the pantry')};

/* ---------- COLLECTIONS ---------- */
VIEWS.collections=function(){
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">Family collections</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">Shelves for the recipe box</h1></div><button type="button" class="btn btn-a" data-act="col-new">'+ic('plus')+'New collection</button></div>'
  +(S.collections.length?'<div class="cols">'+S.collections.map(c=>{const rs=c.ids.map(recipeById).filter(Boolean);return'<article class="col" data-rv><div class="stack" aria-hidden="true">'+(rs.slice(0,4).map(r=>'<span class="pl">'+thumb(r)+'</span>').join('')||'<span class="pl"></span>')+'</div><div><h2 class="disp" style="font-size:1.6rem">'+esc(c.name)+'</h2><p class="muted" style="margin:6px 0 0">'+esc(c.desc||'')+'</p></div><span class="mono muted" style="font-size:.78rem;letter-spacing:.06em;text-transform:uppercase">'+rs.length+' recipe'+(rs.length===1?'':'s')+'</span><div class="acts" style="margin-top:auto"><button type="button" class="btn btn-s" data-act="col-view" data-id="'+c.id+'">View</button><button type="button" class="btn btn-g btn-s" data-act="col-manage" data-id="'+c.id+'">'+ic('edit')+'Manage</button><button type="button" class="ibtn sm" data-act="col-del" data-id="'+c.id+'" aria-label="Delete collection '+esc(c.name)+'">'+ic('trash')+'</button></div></article>'}).join('')+'</div>':emptyState('No collections','Create one for Grandma’s Specials, festival dishes or anything you like.','<button type="button" class="btn" data-act="col-new">Create a collection</button>'))+'</div></section>';
};
A['col-view']=el=>{resetF();F.col=el.dataset.id;location.hash='#recipes';if(route()==='recipes')renderView(true)};
let CF=null;
function colForm(id){
  const c=id?S.collections.find(x=>x.id===id):null;CF={id,ids:new Set(c?c.ids:[])};
  CF.el=openLayer('<form data-form="col" novalidate><div class="sh-h"><h2>'+(c?'Manage collection':'New collection')+'</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b" style="display:grid;gap:14px"><div class="fld"><label for="c-n">Name</label><input id="c-n" type="text" maxlength="40" value="'+esc(c?c.name:'')+'"><p class="err" id="e-cn" hidden></p></div><div class="fld"><label for="c-d">Description</label><input id="c-d" type="text" maxlength="100" value="'+esc(c?c.desc:'')+'"></div><div><p class="lbl">Recipes in this collection</p><div class="chk-list">'+S.recipes.map(r=>'<label><input class="ck" type="checkbox" data-ch="col-ck" data-id="'+r.id+'"'+(CF.ids.has(r.id)?' checked':'')+'><span class="pl" style="width:34px;height:34px;border-radius:50%;overflow:hidden;flex:none;display:block">'+thumb(r)+'</span><span>'+esc(r.title)+'</span></label>').join('')+'</div></div></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button class="btn btn-a" type="submit">Save collection</button></div></form>',{cls:'md',label:'Collection'});
}
A['col-new']=()=>colForm(null);A['col-manage']=el=>colForm(el.dataset.id);
C['col-ck']=el=>{el.checked?CF.ids.add(el.dataset.id):CF.ids.delete(el.dataset.id)};
Fm.col=f=>{
  const n=$('#c-n',f).value.trim(),e=$('#e-cn',f);
  if(n.length<2){e.hidden=false;e.textContent='Name the collection (at least 2 characters).';$('#c-n',f).focus();return}
  if(S.collections.some(c=>c.id!==CF.id&&c.name.toLowerCase()===n.toLowerCase())){e.hidden=false;e.textContent='A collection with this name already exists.';return}
  const ids=S.recipes.map(r=>r.id).filter(i=>CF.ids.has(i)),d=$('#c-d',f).value.trim();
  if(CF.id){const c=S.collections.find(x=>x.id===CF.id);c.name=n;c.desc=d;c.ids=ids}else S.collections.push({id:uid('c-'),name:n,desc:d,ids});
  closeLayer(CF.el);commit();toast('Collection saved');
};
A['col-del']=el=>{const c=S.collections.find(x=>x.id===el.dataset.id);confirmBox({title:'Delete “'+c.name+'”?',msg:'The recipes stay in your recipe box. Only this collection is removed.',yes:()=>{S.collections=S.collections.filter(x=>x.id!==c.id);if(F.col===c.id)F.col='';commit();toast('Collection deleted')}})};

/* ---------- ABOUT (everything editable) ---------- */
let editAbout=false;
VIEWS.about=function(){
  const p=S.profile;
  return'<section class="sec"><div class="wrap"><div class="ab"><div><div class="avatar">'+(p.photo?'<img src="'+p.photo+'" alt="Photo of '+esc(p.name)+'">':'<b aria-hidden="true">'+esc(initials(p.name))+'</b>')+'</div><div class="acts" style="margin-top:16px"><label class="btn btn-g btn-s" for="ab-ph" style="cursor:pointer">'+ic('camera')+(p.photo?'Replace photo':'Upload photo')+'</label><input id="ab-ph" class="sr" type="file" accept="image/*" data-ch="ab-photo">'+(p.photo?'<button type="button" class="btn btn-g btn-s" data-act="ab-rm-ph">Remove</button>':'')+'</div></div>'
  +'<div><p class="eyebrow">About the creator</p>'+(editAbout?'<form data-form="about" novalidate style="display:grid;gap:14px"><div class="fld"><label for="ab-n">Name</label><input id="ab-n" type="text" maxlength="40" value="'+esc(p.name)+'"></div><div class="fld"><label for="ab-r">Role</label><input id="ab-r" type="text" maxlength="100" value="'+esc(p.role)+'"></div><div class="fld"><label for="ab-i">Introduction</label><textarea id="ab-i" maxlength="600">'+esc(p.intro)+'</textarea></div><div class="fld"><label for="ab-p">Cooking philosophy</label><textarea id="ab-p" maxlength="400">'+esc(p.philosophy)+'</textarea></div><div class="fld"><label for="ab-w">Why LOKI_FEAST exists</label><textarea id="ab-w" maxlength="600">'+esc(p.why)+'</textarea></div><p class="err" id="e-ab" hidden></p><div class="acts"><button class="btn btn-a" type="submit">Save</button><button type="button" class="btn btn-g" data-act="ab-cancel">Cancel</button></div></form>'
  :'<h1 class="disp" style="font-size:clamp(2.6rem,6vw,5rem)">'+esc(p.name)+'</h1><p class="lead" style="margin:10px 0 24px">'+esc(p.role)+'</p><p style="font-size:1.1rem;max-width:60ch">'+esc(p.intro)+'</p><h2 class="disp" style="font-size:1.6rem;margin:30px 0 8px">Cooking philosophy</h2><blockquote class="quote">'+esc(p.philosophy)+'</blockquote><h2 class="disp" style="font-size:1.6rem;margin:30px 0 8px">Why I built this</h2><p style="max-width:60ch">'+esc(p.why)+'</p><div class="acts" style="margin-top:20px"><button type="button" class="btn" data-act="ab-edit">'+ic('edit')+'Edit this page</button></div>')
  +'<div class="brandcard" style="margin-top:34px">'+logo('lg')+'<div>'+wordmark+'<p style="margin:10px 0 0;font:500 .9rem var(--f-m);color:var(--must)">Created by LOKESH B · &lt;LB/&gt;</p></div></div>'
  +'<div class="panel" style="margin-top:22px"><h2 class="disp" style="font-size:1.4rem;margin-bottom:10px">Your data</h2><p class="muted" style="margin:0 0 14px;font-size:.92rem">'+(Store.persistent?'Everything is saved in this browser and works offline.':'Browser storage is unavailable here, so changes last only until you close this page.')+' Export a backup file or reset to the starter recipes.</p><div class="acts"><button type="button" class="btn btn-g btn-s" data-act="data-export">Copy backup</button><button type="button" class="btn btn-g btn-s" data-act="data-import">Restore from backup</button><button type="button" class="btn btn-g btn-s" data-act="data-reset" style="color:var(--bad)">Reset everything</button></div></div></div></div></div></section>';
};
A['ab-edit']=()=>{editAbout=true;renderView(false)};A['ab-cancel']=()=>{editAbout=false;renderView(false)};
Fm.about=f=>{const n=$('#ab-n',f).value.trim(),e=$('#e-ab',f);if(!n){e.hidden=false;e.textContent='Your name cannot be empty.';return}
  Object.assign(S.profile,{name:n,role:$('#ab-r',f).value.trim(),intro:$('#ab-i',f).value.trim(),philosophy:$('#ab-p',f).value.trim(),why:$('#ab-w',f).value.trim()});editAbout=false;commit();toast('About page updated')};
C['ab-photo']=async el=>{try{S.profile.photo=await readPhoto(el.files[0]);commit();toast('Photo updated')}catch(e){toast(e.message,'bad')}};
A['ab-rm-ph']=()=>{S.profile.photo='';commit()};
A['data-export']=async()=>{const txt=JSON.stringify(S);try{await navigator.clipboard.writeText(txt);toast('Backup copied. Paste it somewhere safe.')}catch(e){openLayer('<div class="sh-h"><h2>Backup</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b"><label class="lbl" for="bk">Select all and copy</label><textarea id="bk" readonly style="min-height:200px">'+esc(txt)+'</textarea></div>',{cls:'md',label:'Backup'});setTimeout(()=>{const t=$('#bk');if(t){t.focus();t.select()}},50)}};
A['data-import']=()=>{openLayer('<form data-form="import"><div class="sh-h"><h2>Restore backup</h2><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">'+ic('x')+'</button></div><div class="sh-b" style="display:grid;gap:10px"><label class="lbl" for="imp">Paste a backup</label><textarea id="imp" style="min-height:180px"></textarea><p class="err" id="e-imp" hidden></p></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button class="btn btn-a" type="submit">Restore</button></div></form>',{cls:'md',label:'Restore backup'})};
Fm.import=f=>{try{const o=JSON.parse($('#imp',f).value);if(!o||!Array.isArray(o.recipes)||!o.recipes.length||!Array.isArray(o.pantry)||!o.plans)throw 0;S=o;persistNow();closeTop();applyTheme();commit();toast('Backup restored')}catch(e){const m=$('#e-imp',f);m.hidden=false;m.textContent='That does not look like a LOKI_FEAST backup.'}};
A['data-reset']=()=>confirmBox({title:'Reset everything?',msg:'This deletes all your recipes, stories, plans, pantry and shopping list and restores the starter recipes.',label:'Reset',yes:()=>{const th=S.theme;S=seedState();S.theme=th;resetF();persistNow();commit();toast('Back to the starter recipes')}});
A.theme=()=>{const d=!isDark();S.theme=d?'dark':'light';document.documentElement.classList.add('tt');applyTheme();persist();paintHeader();setTimeout(()=>document.documentElement.classList.remove('tt'),500)};
A.menu=()=>{const m=$('#menu');m.classList.toggle('open');paintHeader()};
A['new-recipe']=()=>openRecipeForm();

/* ---------- global events and boot ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const fn=A[t.dataset.act];if(!fn)return;
  if(t.tagName==='A'&&t.getAttribute('href')&&t.dataset.act==='goto-fav'){fn(t);return}
  if(t.tagName==='BUTTON'||t.tagName==='DIV'||t.tagName==='SPAN')e.preventDefault();
  try{fn(t,e)}catch(err){console.error(err);toast('Something went wrong. Please try again.','bad')}
});
document.addEventListener('click',e=>{const m=$('#menu');if(m&&m.classList.contains('open')&&e.target.closest('#menu a'))setTimeout(()=>{m.classList.remove('open');paintHeader()},0)});
document.addEventListener('input',e=>{const t=e.target.closest('[data-in]');if(t&&I[t.dataset.in])I[t.dataset.in](t)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-ch]');if(t&&C[t.dataset.ch])C[t.dataset.ch](t)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();try{Fm[f.dataset.form](f)}catch(err){console.error(err);toast('Something went wrong. Please try again.','bad')}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(CK){cookClose();return}if(Layers.length){closeTop();return}const m=$('#menu');if(m&&m.classList.contains('open')){m.classList.remove('open');paintHeader()}}
  if(CK&&!CK.done&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){if(e.key==='ArrowRight'){A['cook-next']()}else if(e.key==='ArrowLeft'){A['cook-prev']()}}
  if(e.key==='Tab'){const top=CK?CK.el:Layers.length?$('.sheet',Layers[Layers.length-1].el):null;if(top){const f=$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]',top).filter(x=>x.offsetParent!==null||x.type==='file'===false&&x.getClientRects().length);if(!f.length)return;const a=f[0],z=f[f.length-1];if(!top.contains(document.activeElement)){a.focus();e.preventDefault()}else if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}}
});
addEventListener('hashchange',()=>{if(CK)cookClose(true);Layers.slice().forEach(l=>closeLayer(l.el));const m=$('#menu');if(m)m.classList.remove('open');if(route()==='recipes')skelDone=true;renderView(true);paintHeader()});
addEventListener('scroll',()=>{const h=document.documentElement,m=h.scrollHeight-innerHeight;$('#prog').style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'},{passive:true});
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!S.theme)paintHeader()});
addEventListener('beforeunload',()=>{persistNow()});
addEventListener('pagehide',()=>{persistNow()});
function boot(){
  applyTheme();
  $('#ingdl').innerHTML=Object.keys(ING).sort().map(n=>'<option value="'+n+'">').join('');
  paintHeader();paintFooter();renderView(false);
  setTimeout(()=>{const s=$('#splash');if(s)s.remove()},REDUCE?0:1900);
  if(!Store.persistent)setTimeout(()=>toast('Browser storage is blocked here, so changes will not survive a refresh.','bad'),2300);
}
window.LF={get S(){return S},boot,save:persistNow};

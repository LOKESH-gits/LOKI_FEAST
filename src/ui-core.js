/* =====================================================================
   Section 2 of 2: interface layer. Helpers, art, layers, views.
   ===================================================================== */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const A={},I={},C={},Fm={};   // click, input, change and form handlers
const ICON={
home:'<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',check:'<path d="M20 6 9 17l-5-5"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
edit:'<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
jar:'<path d="M8 2h8M7 6h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM5 11h14"/>',
book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
folder:'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
play:'<path d="M6 3 20 12 6 21z"/>',pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
reset:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
left:'<path d="m12 19-7-7 7-7M19 12H5"/>',right:'<path d="M5 12h14m-7-7 7 7-7 7"/>',
chevl:'<path d="m15 18-6-6 6-6"/>',chevr:'<path d="m9 18 6-6-6-6"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
chef:'<path d="M6 13.87A4 4 0 0 1 7.5 6 5 5 0 0 1 12 3a5 5 0 0 1 4.5 3A4 4 0 0 1 18 13.87V21H6Z"/><path d="M6 17h12"/>',
timer:'<path d="M10 2h4"/><path d="M12 14v-4"/><circle cx="12" cy="14" r="8"/>'
};
const ic=(n,c)=>'<svg class="i '+(c||'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const logo=(cls,anim)=>'<svg class="'+(cls||'lg')+'" viewBox="0 0 48 48" role="img" aria-label="LOKI_FEAST logo"><path d="M13 27a7.5 7.5 0 0 1 1.6-14.8A8.5 8.5 0 0 1 24 7.5a8.5 8.5 0 0 1 9.4 4.7A7.5 7.5 0 0 1 35 27Z" fill="#C66B45"/><rect x="13" y="27" width="22" height="9" rx="3.5" fill="#D9A441"/><circle cx="24" cy="31.5" r="1.7" fill="#263B2E"/><path '+(anim?'class="lpath" ':'')+'d="M20.5 13.5v12h9" fill="none" stroke="#F7F3E9" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const wordmark='<span class="wm">LOKI<i>_</i>FEAST<small>BY LOKESH B</small></span>';
const cap=s=>String(s).replace(/\b\w/g,c=>c.toUpperCase());
const fmtDur=s=>s<60?s+' sec':s<3600?Math.round(s/60)+' min':Math.floor(s/3600)+' h'+(Math.round(s%3600/60)?' '+Math.round(s%3600/60)+' min':'');
const fmtClock=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');return(h?h+':':'')+p(m)+':'+p(x)};
const fmtDay=ds=>parseYmd(ds).toLocaleDateString('en-IN',{day:'numeric',month:'short'});

/* ---------- procedural food illustrations (no external images needed) ---------- */
function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%10000)/10000}}
function plateSVG(kind,cols,seed){
  const R=rng(seed),a=cols[0],b=cols[1],c=cols[2],rr=(lo,hi)=>lo+R()*(hi-lo);
  const pt=rad=>{const t=R()*6.283,d=Math.sqrt(R())*rad;return[100+Math.cos(t)*d,100+Math.sin(t)*d]};
  let g='<circle cx="100" cy="100" r="96" fill="#FBF8F0"/><circle cx="100" cy="100" r="96" fill="none" stroke="rgba(32,35,31,.16)" stroke-width="2"/><circle cx="100" cy="100" r="78" fill="#EFEADA"/>';
  const dots=(n,rad,col,r1,r2,op)=>{for(let i=0;i<n;i++){const p=pt(rad);g+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+rr(r1,r2).toFixed(1)+'" fill="'+col+'" opacity="'+(op||1)+'"/>'}};
  const leaves=(n,rad,col)=>{for(let i=0;i<n;i++){const p=pt(rad);g+='<ellipse cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" rx="5" ry="2.2" fill="'+col+'" transform="rotate('+Math.round(rr(0,180))+' '+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"/>'}};
  switch(kind){
  case'bowl':
    g+='<circle cx="100" cy="100" r="68" fill="'+b+'" opacity=".45"/><circle cx="100" cy="100" r="61" fill="'+a+'"/><path d="M50 98c14-14 30-14 44 0s30 14 56 0" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="5" stroke-linecap="round"/>';
    dots(9,46,b,5,9,.85);leaves(14,50,c);break;
  case'rice':
    g+='<circle cx="100" cy="102" r="60" fill="'+b+'" opacity=".3"/><circle cx="100" cy="100" r="58" fill="'+a+'"/>';
    for(let i=0;i<80;i++){const p=pt(56);g+='<ellipse cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" rx="5.5" ry="1.9" fill="'+(i%3?'#FFF4D6':a)+'" opacity=".8" transform="rotate('+Math.round(rr(0,180))+' '+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"/>'}
    dots(14,50,b,2.5,4.5,.9);leaves(10,48,c);break;
  case'mound':
    g+='<circle cx="100" cy="104" r="58" fill="'+b+'" opacity=".28"/><circle cx="100" cy="100" r="55" fill="'+a+'"/><ellipse cx="84" cy="80" rx="28" ry="14" fill="#fff" opacity=".24" transform="rotate(-22 84 80)"/>';
    dots(34,50,b,1.2,3,.7);dots(7,40,c,3.5,6,.95);break;
  case'dosa':
    g+='<g transform="rotate(-24 100 100)"><ellipse cx="100" cy="106" rx="86" ry="37" fill="'+b+'" opacity=".35"/><ellipse cx="100" cy="100" rx="84" ry="35" fill="'+a+'"/>';
    for(let i=0;i<30;i++){g+='<circle cx="'+rr(30,170).toFixed(1)+'" cy="'+rr(74,126).toFixed(1)+'" r="'+rr(1.4,3.6).toFixed(1)+'" fill="'+b+'" opacity=".7"/>'}
    g+='<ellipse cx="58" cy="100" rx="13" ry="31" fill="'+b+'" opacity=".55"/><ellipse cx="58" cy="100" rx="8" ry="24" fill="'+a+'"/></g>';
    g+='<circle cx="156" cy="152" r="20" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="156" cy="152" r="14" fill="'+c+'"/><circle cx="44" cy="48" r="20" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="44" cy="48" r="14" fill="#F3EBD6"/>';break;
  case'idli':
    [[78,90],[122,90],[100,128]].forEach(p=>{g+='<circle cx="'+p[0]+'" cy="'+(p[1]+3)+'" r="27" fill="'+b+'" opacity=".35"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="26" fill="#fff"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="20" fill="'+a+'" opacity=".22"/><path d="M'+(p[0]-14)+' '+(p[1]-8)+'a16 16 0 0 1 14-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'});
    g+='<circle cx="158" cy="154" r="20" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="158" cy="154" r="14" fill="'+b+'"/><circle cx="154" cy="150" r="2" fill="'+c+'"/><circle cx="162" cy="158" r="2" fill="'+c+'"/><circle cx="42" cy="46" r="18" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="42" cy="46" r="12" fill="#F3EBD6"/>';break;
  case'pancake':
    for(let i=0;i<3;i++){g+='<ellipse cx="100" cy="'+(124-i*16)+'" rx="58" ry="27" fill="'+b+'" opacity=".9"/><ellipse cx="100" cy="'+(120-i*16)+'" rx="58" ry="27" fill="'+a+'"/>'}
    g+='<path d="M58 80c20 20 64 20 84 0 8 16 3 32-6 38-15 10-58 10-72 0-9-6-14-22-6-38z" fill="'+b+'" opacity=".92"/><rect x="87" y="60" width="26" height="16" rx="3" fill="#FFE9A8" transform="rotate(-8 100 68)"/>';
    for(let i=0;i<6;i++){const t=i*1.05;g+='<circle cx="'+(100+Math.cos(t)*40).toFixed(1)+'" cy="'+(94+Math.sin(t)*16).toFixed(1)+'" r="6" fill="'+c+'"/>'}break;
  case'cake':
    g+='<ellipse cx="100" cy="116" rx="62" ry="28" fill="'+a+'"/><rect x="38" y="82" width="124" height="34" fill="'+a+'"/><ellipse cx="100" cy="82" rx="62" ry="28" fill="'+b+'"/><ellipse cx="100" cy="78" rx="50" ry="20" fill="'+a+'" opacity=".55"/>';
    for(let i=0;i<10;i++){const x=46+i*12.4;g+='<rect x="'+(x-5).toFixed(1)+'" y="84" width="10" height="'+rr(9,22).toFixed(1)+'" rx="5" fill="'+b+'"/>'}
    g+='<circle cx="100" cy="68" r="8" fill="'+c+'"/><circle cx="97" cy="65" r="2.4" fill="#fff" opacity=".6"/><path d="M100 60c2-8 8-12 14-12" stroke="#4C7A39" stroke-width="2.4" fill="none" stroke-linecap="round"/>';break;
  case'pasta':{
    let d='';for(let t=0;t<18.9;t+=.25){const r=6+t*2.7;d+=(t?'L':'M')+(100+Math.cos(t)*r).toFixed(1)+' '+(100+Math.sin(t)*r*.92).toFixed(1)}
    g+='<path d="'+d+'" fill="none" stroke="'+a+'" stroke-width="7" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>';
    dots(8,34,b,7,12,.85);leaves(4,22,c);dots(10,36,'#fff',1.6,2.6,.9);break}
  case'tikka':
    g+='<line x1="30" y1="150" x2="170" y2="50" stroke="#C9B28A" stroke-width="3" stroke-linecap="round"/>';
    for(let i=0;i<5;i++){const x=58+i*20,y=134-i*17;g+='<rect x="'+(x-17)+'" y="'+(y-13)+'" width="34" height="26" rx="10" fill="'+a+'" transform="rotate(-36 '+x+' '+y+')"/><circle cx="'+(x-4)+'" cy="'+(y-3)+'" r="3" fill="'+b+'" opacity=".8"/><circle cx="'+(x+6)+'" cy="'+(y+4)+'" r="2.2" fill="'+b+'" opacity=".8"/>'}
    g+='<circle cx="150" cy="150" r="13" fill="none" stroke="'+c+'" stroke-width="5"/><circle cx="52" cy="52" r="9" fill="none" stroke="'+c+'" stroke-width="4"/><path d="M130 62a24 24 0 0 1 24 24z" fill="#E6C13D"/>';break;
  case'paratha':
    g+='<path d="M100 38 164 150H36Z" fill="'+a+'" stroke="'+a+'" stroke-width="16" stroke-linejoin="round"/><path d="M100 38 164 150H36Z" fill="none" stroke="'+b+'" stroke-opacity=".35" stroke-width="2"/>';
    dots(26,48,b,2,5,.6);g+='<rect x="90" y="86" width="22" height="14" rx="3" fill="#FFE9A8"/><circle cx="154" cy="46" r="19" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="154" cy="46" r="13" fill="'+c+'"/>';break;
  default:g+='<circle cx="100" cy="100" r="50" fill="'+a+'"/>';
  }
  return'<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">'+g+'</svg>';
}
const artBG=r=>'background:linear-gradient(145deg,'+r.art.cols[0]+'66,'+r.art.cols[1]+'33)';
const DISH_PHOTOS={
  'masala-dosa':'assets/dishes/masala-dosa.webp','idli-sambar':'assets/dishes/idli-sambar.webp',
  'veg-biryani':'assets/dishes/veg-biryani.webp','paneer-butter-masala':'assets/dishes/paneer-butter-masala.webp',
  'lemon-rice':'assets/dishes/lemon-rice.webp','chicken-curry':'assets/dishes/chicken-curry.webp',
  'spaghetti-pomodoro':'assets/dishes/spaghetti-pomodoro.webp','pancakes':'assets/dishes/pancakes.webp',
  'vegetable-soup':'assets/dishes/vegetable-soup.webp','chocolate-cake':'assets/dishes/chocolate-cake.webp',
  'dal-tadka':'assets/dishes/dal-tadka.webp','aloo-paratha':'assets/dishes/aloo-paratha.webp',
  'ven-pongal':'assets/dishes/ven-pongal.webp','chicken-tikka':'assets/dishes/chicken-tikka.webp',
  'curd-rice':'assets/dishes/curd-rice.webp','rava-kesari':'assets/dishes/rava-kesari.webp'
};
const dishPhoto=r=>DISH_PHOTOS[r.id]||'';
const artInner=r=>r.photo?'<img src="'+r.photo+'" alt="'+esc(r.title)+'" loading="lazy">':dishPhoto(r)?'<img src="'+dishPhoto(r)+'" alt="'+esc(r.title)+'" loading="lazy">':plateSVG(r.art.kind,r.art.cols,r.id);
const thumb=r=>r.photo?'<img src="'+r.photo+'" alt="" loading="lazy">':dishPhoto(r)?'<img src="'+dishPhoto(r)+'" alt="" loading="lazy">':plateSVG(r.art.kind,r.art.cols,r.id);
const BITS=[
 '<svg viewBox="0 0 60 60" width="62" aria-hidden="true"><path d="M8 52C8 24 26 8 52 8c0 26-16 44-44 44z" fill="#6C9A4F"/><path d="M12 48 44 16" stroke="#3E6B2E" stroke-width="3" stroke-linecap="round"/></svg>',
 '<svg viewBox="0 0 60 60" width="60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#E6C13D"/><circle cx="30" cy="30" r="22" fill="#F7E58A"/>'+[0,1,2,3,4,5].map(i=>'<path d="M30 30L'+(30+21*Math.cos(i*1.047)).toFixed(1)+' '+(30+21*Math.sin(i*1.047)).toFixed(1)+'" stroke="#E6C13D" stroke-width="2"/>').join('')+'</svg>',
 '<svg viewBox="0 0 80 40" width="84" aria-hidden="true"><path d="M4 30C22 36 54 34 74 8c-4 22-24 36-56 32-8-1-14-5-14-10z" fill="#C4432B"/><path d="M74 8c3-3 5-4 4-7" stroke="#3E6B2E" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
 '<svg viewBox="0 0 50 50" width="46" aria-hidden="true"><circle cx="16" cy="16" r="7" fill="#2B2B26"/><circle cx="34" cy="22" r="7" fill="#2B2B26"/><circle cx="22" cy="36" r="7" fill="#2B2B26"/><circle cx="14" cy="13" r="2" fill="#fff" opacity=".4"/></svg>'];

/* ---------- toasts, alerts, confetti ---------- */
function toast(msg,kind){const box=$('#toasts'),t=document.createElement('div');t.className='toast'+(kind?' '+kind:'');t.textContent=msg;box.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300)},kind==='bad'?4500:2600);while(box.children.length>3)box.firstChild.remove()}
function onSaveFail(){toast('Storage is full, so the latest change may not be saved. Remove a few photos to free space.','bad')}
function burst(x,y,n){
  if(REDUCE)return;const cv=$('#fx'),cx=cv.getContext('2d');cv.width=innerWidth;cv.height=innerHeight;
  const cols=['#C66B45','#D9A441','#A8B49A','#344735','#F7F3E9'];
  const P=Array.from({length:n||70},()=>({x,y,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,r:Math.random()*4+3,c:cols[Math.random()*5|0],a:Math.random()*6,va:(Math.random()-.5)*.4,l:1}));
  let t0=performance.now();
  (function f(t){const dt=Math.min(32,t-t0)/16;t0=t;cx.clearRect(0,0,cv.width,cv.height);let alive=false;
    for(const p of P){p.vy+=.35*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;p.l-=.011*dt;
      if(p.l>0&&p.y<cv.height+20){alive=true;cx.save();cx.globalAlpha=Math.max(0,p.l);cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}}
    if(alive)requestAnimationFrame(f);else cx.clearRect(0,0,cv.width,cv.height)})(t0);
}

/* ---------- layers (modals) ---------- */
const Layers=[];
function openLayer(html,o){
  o=o||{};const el=document.createElement('div');el.className='layer '+(o.cls||'');
  el.innerHTML='<div class="scrim" data-act="layer-close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(o.label||'Dialog')+'" tabindex="-1">'+html+'</div>';
  $('#layers').appendChild(el);Layers.push({el,onclose:o.onclose,prev:document.activeElement});
  document.body.classList.add('lock');const sh=$('.sheet',el);sh.focus({preventScroll:true});return el;
}
function closeLayer(el){
  const i=Layers.findIndex(l=>l.el===el);if(i<0)return;const L=Layers.splice(i,1)[0];
  el.classList.add('out');setTimeout(()=>el.remove(),REDUCE?0:200);if(L.onclose)L.onclose();
  if(!Layers.length)document.body.classList.remove('lock');
  try{if(L.prev&&L.prev.focus&&document.contains(L.prev))L.prev.focus({preventScroll:true})}catch(e){}
}
const closeTop=()=>{const l=Layers[Layers.length-1];if(l)closeLayer(l.el)};
function confirmBox(o){
  Conf.cb=o.yes;
  openLayer('<div class="sh-b" style="display:grid;gap:14px"><h2 class="disp" style="font-size:1.6rem">'+esc(o.title)+'</h2><p class="muted" style="margin:0">'+esc(o.msg)+'</p><div class="acts" style="justify-content:flex-end"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button type="button" class="btn btn-d" data-act="confirm-yes">'+esc(o.label||'Delete')+'</button></div></div>',{cls:'sm',label:o.title});
}
const Conf={cb:null};

/* ---------- photos ---------- */
function readPhoto(file){
  return new Promise((res,rej)=>{
    if(!file||!/^image\//.test(file.type))return rej(new Error('Please choose an image file.'));
    if(file.size>15e6)return rej(new Error('That image is over 15 MB. Please pick a smaller one.'));
    const fr=new FileReader();fr.onerror=()=>rej(new Error('Could not read that file.'));
    fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('That image could not be opened.'));
      im.onload=()=>{const M=900,k=Math.min(1,M/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.78))};
      im.src=fr.result};
    fr.readAsDataURL(file);
  });
}

/* ---------- theme ---------- */
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
function applyTheme(){if(S.theme)document.documentElement.dataset.theme=S.theme}

/* ---------- header, footer, router ---------- */
const NAV=[['home','Home','home'],['recipes','Recipes','chef'],['planner','Planner','calendar'],['shopping','Shopping','cart'],['pantry','Pantry','jar'],['stories','Stories','book'],['collections','Collections','folder'],['about','About','user']];
const route=()=>{const h=location.hash.replace('#','');return NAV.some(n=>n[0]===h)?h:'home'};
function paintHeader(){
  const cur=route(),left=shopStats().left;
  const links=NAV.map(n=>'<a href="#'+n[0]+'"'+(n[0]===cur?' aria-current="page"':'')+'>'+ic(n[2])+'<span>'+n[1]+'</span>'+(n[0]==='shopping'&&left?'<span class="badge" aria-label="'+left+' items left">'+left+'</span>':'')+'</a>').join('');
  const menuOpen=$('#menu')&&$('#menu').classList.contains('open');
  $('#hdr').innerHTML='<div class="wrap"><a class="brand" href="#home" aria-label="LOKI_FEAST home">'+logo('lg')+wordmark+'</a><nav class="nav" aria-label="Main">'+links+'</nav><div class="hact"><button type="button" class="ibtn" data-act="theme" aria-label="Switch to '+(isDark()?'light':'dark')+' theme">'+ic(isDark()?'sun':'moon')+'</button><button type="button" class="btn btn-a btn-s" data-act="new-recipe">'+ic('plus')+'<span class="hide-s">Add recipe</span></button><button type="button" class="ibtn mbtn" data-act="menu" aria-expanded="'+!!menuOpen+'" aria-controls="menu" aria-label="Menu">'+ic(menuOpen?'x':'menu')+'</button></div></div><div class="menu'+(menuOpen?' open':'')+'" id="menu"><div class="wrap">'+links+'</div></div>';
}
function paintFooter(){
  $('#ftr').innerHTML='<div class="wrap"><div><a class="brand" href="#home" aria-label="LOKI_FEAST home">'+logo('lg')+wordmark+'</a><p class="disp" style="font-size:1.5rem;margin:18px 0 8px;color:var(--must)">Every Recipe Has a Story.</p><p style="margin:0;color:var(--herosoft);max-width:38ch">Crafted with love, creativity and a passion for food.</p></div><div><p class="eyebrow" style="color:var(--must)">Explore</p><ul>'+NAV.slice(0,4).map(n=>'<li><a href="#'+n[0]+'">'+n[1]+'</a></li>').join('')+'</ul></div><div><p class="eyebrow" style="color:var(--must)">Keep</p><ul>'+NAV.slice(4).map(n=>'<li><a href="#'+n[0]+'">'+n[1]+'</a></li>').join('')+'</ul></div></div><div class="by"><div class="wrap"><span>Created by LOKESH B</span><span class="lb">&lt;LB/&gt;</span><span>LOKI_FEAST · '+new Date().getFullYear()+'</span></div></div>';
}
const VIEWS={};
let skelDone=false,IO=null;
function focusKey(){const a=document.activeElement;if(!a||!a.closest||!a.closest('#app'))return null;if(a.id)return'#'+a.id;if(a.dataset&&a.dataset.fk)return'[data-fk="'+a.dataset.fk+'"]';return null}
function renderView(anim){
  const app=$('#app'),y=window.scrollY,fk=focusKey();
  app.innerHTML=VIEWS[route()]();
  if(anim){app.classList.remove('pt');void app.offsetWidth;app.classList.add('pt');window.scrollTo({top:0,left:0,behavior:'instant'})}
  else window.scrollTo({top:y,left:0,behavior:'instant'});
  if(fk){const el=$(fk);if(el)el.focus({preventScroll:true})}
  afterRender();
}
function countUp(el,to){if(REDUCE||!to){el.textContent=to;return}const t0=performance.now(),D=900;const f=t=>{const p=Math.min(1,(t-t0)/D);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function afterRender(){
  if(IO)IO.disconnect();
  IO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;IO.unobserve(t);if(t.dataset.count!==undefined)countUp(t,+t.dataset.count);else t.classList.add('rv-in')}),{threshold:.12});
  $$('[data-rv],[data-count]').forEach(el=>{
    const r=el.getBoundingClientRect(),inView=r.top<innerHeight&&r.bottom>0;
    if(el.dataset.count!==undefined){if(inView)countUp(el,+el.dataset.count);else IO.observe(el)}
    else if(!REDUCE&&!inView)IO.observe(el);
  });
  const ha=$('#heroart');
  if(ha&&!REDUCE&&matchMedia('(pointer:fine)').matches){
    ha.addEventListener('pointermove',e=>{const b=ha.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;$$('[data-d]',ha).forEach(l=>{const d=+l.dataset.d;l.style.translate=(x*d)+'px '+(y*d)+'px'})});
    ha.addEventListener('pointerleave',()=>$$('[data-d]',ha).forEach(l=>l.style.translate=''));
  }
  if(route()==='recipes'){if(skelDone)paintGrid(false);else setTimeout(()=>{skelDone=true;if(route()==='recipes')paintGrid(true)},REDUCE?0:380)}
}
function refresh(){renderView(false);paintHeader();if(RM&&RM.el)paintRM()}
function commit(){persist();refresh()}
const pop=key=>{const el=$('[data-fk="'+key+'"]');if(el){el.classList.add('pn');setTimeout(()=>el.classList.remove('pn'),500)}};

/* ---------- shared fragments ---------- */
function tagList(r,n){return r.cats.slice(0,n||2).map(c=>'<span class="tag">'+esc(c)+'</span>').join(' ')}
function card(r,i){
  const fav=S.favs.includes(r.id),ps=S.pantry.length?pantryStatus(r):null;
  return'<article class="rc" style="--i:'+Math.min(i||0,9)+'"><div class="art" style="'+artBG(r)+'">'+artInner(r)+'</div>'
   +'<button type="button" class="heart" data-act="fav" data-id="'+r.id+'" data-fk="fav-'+r.id+'" aria-pressed="'+fav+'" aria-label="'+(fav?'Remove '+esc(r.title)+' from favourites':'Add '+esc(r.title)+' to favourites')+'">'+ic('heart')+'</button>'
   +'<div class="rc-b"><div>'+tagList(r)+'</div><h3 class="rc-t"><button type="button" class="lnk" data-act="open" data-id="'+r.id+'">'+esc(r.title)+'</button></h3><p class="rc-d">'+esc(r.desc)+'</p>'
   +'<div class="meta"><span>'+ic('clock')+totalTime(r)+' min</span><span>'+ic('users')+r.servings+'</span><span>'+r.diff+'</span>'+(ps?'<span style="color:var(--'+(ps.pct>=70?'ok':'ink2')+')">'+ps.have+'/'+ps.total+' in pantry</span>':'')+'</div></div></article>';
}
const secHead=(eyebrow,title,right)=>'<div class="sec-h" data-rv><div><p class="eyebrow">'+eyebrow+'</p><h2 class="disp">'+title+'</h2></div>'+(right||'')+'</div>';
const emptyState=(title,msg,btn)=>'<div class="empty"><svg class="pl-e" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="3" stroke-dasharray="6 8"/><circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="3"/></svg><h3 class="disp">'+title+'</h3><p style="margin:0 auto 18px;max-width:46ch">'+msg+'</p>'+(btn||'')+'</div>';

/* ---------- HOME ---------- */
VIEWS.home=function(){
  const st=stats(),rec=recommend(S.prefs.maxTime),top=rec[0],ps=top?top.ps:null;
  const byPop=S.recipes.slice().sort((a,b)=>popularity(b)-popularity(a)).slice(0,3);
  const favs=S.recipes.filter(r=>S.favs.includes(r.id)).slice(0,6);
  const stories=S.recipes.filter(r=>r.story).sort((a,b)=>(a.story.year||9999)-(b.story.year||9999)).slice(0,3);
  const sess=S.session&&recipeById(S.session.rid);
  const plates=rec.slice(0,3).map(x=>x.r);
  const hero='<section class="hero"><div class="wrap hero-grid"><div>'
   +'<p class="eyebrow">LOKI_FEAST · family recipe studio</p>'
   +'<h1 class="disp">Good Food. <em>Great Memories.</em> Family Recipes.</h1>'
   +'<p class="lead">Keep the dishes your family cooks, the stories that come with them and the tips nobody wrote down. Then plan the week, shop smart and cook step by step.</p>'
   +'<div class="cta"><a class="btn btn-a" href="#recipes">'+ic('search')+'Explore Recipes</a><button type="button" class="btn btn-g" data-act="new-recipe">'+ic('plus')+'Add Family Recipe</button>'+(sess?'<button type="button" class="btn btn-g" data-act="cook-resume">'+ic('play')+'Resume '+esc(sess.title)+'</button>':'')+'</div>'
   +'<div class="hero-note"><span>'+S.recipes.length+' recipes</span><span>Works offline</span><span>Created by LOKESH B</span></div></div>'
   +'<div class="hero-art" id="heroart"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>'
   +(plates[0]?'<div class="layer-p f1" data-d="14"><div class="pl">'+thumb(plates[0])+'</div></div>':'')
   +(plates[1]?'<div class="layer-p f2" data-d="-22"><div class="pl">'+thumb(plates[1])+'</div></div>':'')
   +(plates[2]?'<div class="layer-p f3" data-d="26"><div class="pl">'+thumb(plates[2])+'</div></div>':'')
   +'<div class="bit" style="left:4%;top:4%;animation-delay:-1s">'+BITS[0]+'</div><div class="bit" style="right:12%;top:2%;animation-delay:-3s">'+BITS[1]+'</div><div class="bit" style="right:0;top:46%;animation-delay:-2s">'+BITS[2]+'</div><div class="bit" style="left:36%;bottom:-4%;animation-delay:-4s">'+BITS[3]+'</div>'
   +(top?'<button type="button" class="feat" data-act="open" data-id="'+top.r.id+'" aria-label="Open tonight’s pick, '+esc(top.r.title)+'"><span class="pl">'+thumb(top.r)+'</span><span style="min-width:0"><span>Tonight’s pick · '+Math.round(top.score*100)+'% fit</span><b>'+esc(top.r.title)+'</b><span>'+totalTime(top.r)+' min · '+(ps?ps.have+' of '+ps.total+' in pantry':top.r.cuisine)+'</span></span></button>':'')
   +'</div></div></section>';
  const stat='<section class="stats" aria-label="Kitchen statistics"><div class="wrap">'
   +[['Total recipes',st.total],['Family favourites',st.favs],['Categories',st.cats],['Added this month',st.month]].map(s=>'<div class="stat"><b data-count="'+s[1]+'">'+s[1]+'</b><span>'+s[0]+'</span></div>').join('')+'</div></section>';
  const feat='<section class="sec"><div class="wrap">'+secHead('Featured recipes','What the family keeps coming back to','<a class="btn btn-g btn-s" href="#recipes">All recipes '+ic('right')+'</a>')
   +'<div class="feat-grid" data-rv><div class="big">'+(byPop[0]?card(byPop[0],0):'')+'</div><div class="side">'+byPop.slice(1).map((r,i)=>card(r,i+1)).join('')+'</div></div></div></section>';
  const cats='<section class="sec band"><div class="wrap">'+secHead('Categories','Start from what you feel like eating')
   +'<div class="cats" data-rv>'+CATS.map(c=>'<button type="button" class="cat" data-act="goto-cat" data-cat="'+esc(c)+'"><b>'+esc(c)+'</b><span>'+S.recipes.filter(r=>r.cats.includes(c)).length+' recipes</span></button>').join('')+'</div></div></section>';
  const recHTML='<section class="sec"><div class="wrap">'+secHead('Cook tonight','Recommended for your kitchen','<div class="acts"><button type="button" class="btn btn-g" data-act="surprise">'+ic('shuffle')+'Surprise me</button></div>')
   +'<div class="panel" data-rv style="margin-bottom:22px"><div class="range"><label class="lbl" for="maxt">I have up to</label><input type="range" id="maxt" min="15" max="120" step="5" value="'+S.prefs.maxTime+'" data-in="maxt" aria-describedby="maxtv"><b id="maxtv" class="mono">'+S.prefs.maxTime+' min</b><span class="muted" style="font-size:.9rem">Scores update as you favourite, cook, stock the pantry or change this.</span></div></div>'
   +'<div class="rec" id="reclist">'+recCards(rec)+'</div>'
   +'<details class="how"><summary>How the score is worked out</summary><p>Each recipe gets five scores between 0 and 100 percent. The weights below are added up for the final fit. No hidden model, just this arithmetic.</p><table class="wt"><tbody>'
   +'<tr><td>Pantry match: ingredients you already have</td><td>'+WEIGHTS.pantry*100+'%</td></tr><tr><td>Taste: similarity to your favourites (categories, cuisine, difficulty)</td><td>'+WEIGHTS.taste*100+'%</td></tr><tr><td>History: similarity to what you opened or cooked recently</td><td>'+WEIGHTS.history*100+'%</td></tr><tr><td>Time: fits inside your time limit</td><td>'+WEIGHTS.time*100+'%</td></tr><tr><td>Use it up: uses pantry items close to expiry</td><td>'+WEIGHTS.expiry*100+'%</td></tr></tbody></table></details></div></section>';
  const disc='<section class="sec band"><div class="wrap"><div class="split" data-rv><div><p class="eyebrow">Recipe discovery</p><h2 class="disp">Search by dish, mood or what is in the fridge</h2></div><form data-form="home-find" class="panel" style="display:grid;gap:12px;align-content:start"><div class="fld"><label class="lbl" for="hq">Dish or keyword</label><div class="sw">'+ic('search')+'<input id="hq" type="search" placeholder="Try dosa, dessert or South Indian" autocomplete="off"></div></div><div class="fld"><label class="lbl" for="hi">Ingredients you have</label><input id="hi" type="text" list="ingdl" placeholder="onion, tomato, curd" autocomplete="off"></div><button class="btn btn-a" type="submit">Find recipes '+ic('right')+'</button></form></div></div></section>';
  const fav='<section class="sec"><div class="wrap">'+secHead('Family favourites','The ones with a heart on them','<a class="btn btn-g btn-s" href="#recipes" data-act="goto-fav">See all</a>')
   +(favs.length?'<div class="grid stg" data-rv>'+favs.map((r,i)=>card(r,i)).join('')+'</div>':emptyState('No favourites yet','Tap the heart on any recipe and it will live here.','<a class="btn" href="#recipes">Browse recipes</a>'))+'</div></section>';
  const mem='<section class="sec band"><div class="wrap">'+secHead('Family memories','Every recipe has a story','<a class="btn btn-g btn-s" href="#stories">Open the timeline '+ic('right')+'</a>')
   +(stories.length?'<div class="rec" data-rv>'+stories.map(r=>'<article class="panel hov" style="display:grid;gap:12px"><span class="yr">'+(r.story.year||'')+'</span><h3 class="disp">'+esc(r.title)+'</h3><p class="quote" style="font-size:1rem">'+esc(r.story.memory)+'<cite>'+esc(r.story.by||'Family')+(r.story.occasion?' · '+esc(r.story.occasion):'')+'</cite></p><button type="button" class="btn btn-g btn-s" data-act="open" data-id="'+r.id+'" style="justify-self:start">Open recipe</button></article>').join('')+'</div>':emptyState('No stories yet','Add who made a dish, when you ate it and what it meant.','<a class="btn" href="#stories">Write the first story</a>'))+'</div></section>';
  const p=S.profile;
  const about='<section class="sec"><div class="wrap"><div class="panel dark strip" data-rv><div class="avatar" style="width:104px;aspect-ratio:1;border-radius:50%">'+(p.photo?'<img src="'+p.photo+'" alt="Photo of '+esc(p.name)+'">':'<b style="font-size:3rem">'+esc(initials(p.name))+'</b>')+'</div><div><p class="eyebrow" style="color:var(--must)">Behind the kitchen</p><h2 class="disp" style="font-size:clamp(1.7rem,3.4vw,2.6rem)">'+esc(p.name)+'</h2><p style="margin:8px 0 0;color:var(--herosoft)">'+esc(p.role)+'</p></div><a class="btn btn-a" href="#about">Meet the creator</a></div></div></section>';
  return hero+stat+feat+cats+recHTML+disc+fav+mem+about;
};
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';
function recCards(rec){
  const lab={pantry:'Pantry',taste:'Taste',history:'History',time:'Time',expiry:'Use up'};
  return rec.slice(0,3).map((x,i)=>{
    const r=x.r,pct=Math.round(x.score*100);
    return'<article class="rc" style="--i:'+i+'"><div class="art" style="'+artBG(r)+'">'+artInner(r)+'</div><div class="rc-b"><div class="score"><div class="ring" style="--p:'+pct+'" role="img" aria-label="'+pct+' percent fit"><b>'+pct+'</b></div><div style="min-width:0"><h3 class="rc-t"><button type="button" class="lnk" data-act="open" data-id="'+r.id+'">'+esc(r.title)+'</button></h3><span class="meta" style="margin:4px 0 0"><span>'+totalTime(r)+' min</span><span>'+x.ps.have+'/'+x.ps.total+' in pantry</span></span></div></div>'
     +'<div class="bars">'+Object.keys(lab).map(k=>'<div class="bar"><span>'+lab[k]+'</span><i><u style="width:'+Math.round(x.parts[k]*100)+'%"></u></i><span>'+Math.round(x.parts[k]*100)+'</span></div>').join('')+'</div>'
     +(x.used.length?'<p class="muted" style="margin:0;font-size:.85rem">Uses up '+x.used.map(u=>esc(u.p.name)).join(', ')+' before it expires.</p>':'')+'</div></article>';
  }).join('');
}
I.maxt=el=>{S.prefs.maxTime=+el.value;$('#maxtv').textContent=el.value+' min';$('#reclist').innerHTML=recCards(recommend(S.prefs.maxTime));persist()};

/* ---------- RECIPES (discovery) ---------- */
let F={q:'',cat:'All',ing:'',time:0,diff:'',sort:'new',fav:false,col:''};
const resetF=()=>{F={q:'',cat:'All',ing:'',time:0,diff:'',sort:'new',fav:false,col:''}};
VIEWS.recipes=function(){
  const opt=(v,l,cur)=>'<option value="'+esc(v)+'"'+(String(cur)===String(v)?' selected':'')+'>'+esc(l)+'</option>';
  return'<section class="sec"><div class="wrap"><div class="sec-h"><div><p class="eyebrow">The recipe box</p><h1 class="disp" style="font-size:clamp(2.4rem,6vw,4.6rem)">Find something to cook</h1></div><div class="acts"><button type="button" class="btn btn-g" data-act="surprise">'+ic('shuffle')+'Surprise me</button><button type="button" class="btn" data-act="new-recipe">'+ic('plus')+'Add recipe</button></div></div>'
  +'<div class="panel ctrl"><div class="ctrl-row" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))"><div class="fld"><label class="lbl" for="q">Search</label><div class="sw">'+ic('search')+'<input id="q" type="search" value="'+esc(F.q)+'" placeholder="Dish, cuisine or category" data-in="q" autocomplete="off"></div></div>'
  +'<div class="fld"><label class="lbl" for="fing">I have these ingredients</label><input id="fing" type="text" list="ingdl" value="'+esc(F.ing)+'" placeholder="onion, tomato" data-in="fing" autocomplete="off"></div></div>'
  +'<div class="chips scroll" role="group" aria-label="Category">'+['All'].concat(CATS).map(c=>'<button type="button" class="chip" data-act="cat" data-cat="'+esc(c)+'" aria-pressed="'+(F.cat===c)+'">'+esc(c)+'</button>').join('')+'</div>'
  +'<div class="ctrl-row"><div class="fld"><label class="lbl" for="ftime">Total time</label><select id="ftime" data-ch="ftime">'+opt(0,'Any time',F.time)+opt(20,'Under 20 min',F.time)+opt(30,'Under 30 min',F.time)+opt(45,'Under 45 min',F.time)+opt(60,'Under 1 hour',F.time)+opt(90,'Under 1.5 hours',F.time)+'</select></div>'
  +'<div class="fld"><label class="lbl" for="fdiff">Difficulty</label><select id="fdiff" data-ch="fdiff">'+opt('','Any',F.diff)+opt('Easy','Easy',F.diff)+opt('Medium','Medium',F.diff)+opt('Hard','Hard',F.diff)+'</select></div>'
  +'<div class="fld"><label class="lbl" for="fsort">Sort by</label><select id="fsort" data-ch="fsort">'+opt('new','Newest first',F.sort)+opt('pop','Most popular',F.sort)+opt('quick','Quickest',F.sort)+opt('az','A to Z',F.sort)+'</select></div>'
  +'<div class="fld"><label class="lbl" for="fcol">Collection</label><select id="fcol" data-ch="fcol">'+opt('','All recipes',F.col)+S.collections.map(c=>opt(c.id,c.name,F.col)).join('')+'</select></div></div>'
  +'<div class="acts"><button type="button" class="chip" id="ffav" data-act="fav-filter" aria-pressed="'+F.fav+'">'+ic('heart')+' Favourites only</button><button type="button" class="chip" data-act="clear-filters">'+ic('x')+' Clear filters</button></div></div>'
  +'<p id="rcount" class="muted mono" aria-live="polite" style="margin:22px 0 14px;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase"></p><div id="rgrid" class="grid">'+(skelDone?'':'<div class="sk"></div>'.repeat(6))+'</div></div></section>';
};
function paintGrid(anim){
  const g=$('#rgrid');if(!g)return;const list=filterRecipes(F);
  g.className='grid'+(anim?' stg':'');
  g.innerHTML=list.length?list.map((r,i)=>card(r,i)).join(''):'<div style="grid-column:1/-1">'+emptyState('Nothing matches yet','Try fewer filters, a different spelling, or save this as a new family recipe.','<div class="acts" style="justify-content:center"><button type="button" class="btn" data-act="clear-filters">Clear filters</button><button type="button" class="btn btn-g" data-act="new-recipe">Add a recipe</button></div>')+'</div>';
  $('#rcount').textContent=list.length+' of '+S.recipes.length+' recipes';
  $$('[data-act="cat"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===F.cat)));
  const ff=$('#ffav');if(ff)ff.setAttribute('aria-pressed',String(F.fav));
}
I.q=el=>{F.q=el.value;paintGrid(false)};I.fing=el=>{F.ing=el.value;paintGrid(false)};
C.ftime=el=>{F.time=+el.value;paintGrid(true)};C.fdiff=el=>{F.diff=el.value;paintGrid(true)};C.fsort=el=>{F.sort=el.value;paintGrid(true)};C.fcol=el=>{F.col=el.value;paintGrid(true)};
A.cat=el=>{F.cat=el.dataset.cat;paintGrid(true)};
A['fav-filter']=()=>{F.fav=!F.fav;paintGrid(true)};
A['clear-filters']=()=>{resetF();renderView(false)};
A['goto-cat']=el=>{resetF();F.cat=el.dataset.cat;if(route()==='recipes')renderView(false);else location.hash='#recipes'};
A['goto-fav']=()=>{resetF();F.fav=true};
Fm['home-find']=f=>{resetF();F.q=$('#hq',f).value.trim();F.ing=$('#hi',f).value.trim();location.hash='#recipes';if(route()==='recipes')renderView(true)};
A.surprise=()=>{
  const list=route()==='recipes'?filterRecipes(F):S.recipes;
  if(!list.length){toast('No recipes match your filters. Clear a filter and try again.');return}
  const w=list.map(r=>1+3*pantryStatus(r).pct/100+(S.cooked[r.id]?0:.6)),tot=w.reduce((a,b)=>a+b,0);let x=Math.random()*tot,i=0;while(i<w.length-1&&x>w[i]){x-=w[i];i++}
  openRecipe(list[i].id,{surprise:true});
};
A.fav=el=>{
  const id=el.dataset.id,on=!S.favs.includes(id);S.favs=on?S.favs.concat(id):S.favs.filter(x=>x!==id);
  toast(on?'Added to favourites':'Removed from favourites');commit();if(on)pop('fav-'+id);
};

/* ---------- RECIPE DETAIL ---------- */
let RM=null;
function openRecipe(id,o){
  const r=recipeById(id);if(!r)return;o=o||{};
  if(RM&&RM.el)closeLayer(RM.el);
  S.views[id]=(S.views[id]||0)+1;S.history=[id].concat(S.history.filter(x=>x!==id)).slice(0,30);persist();
  RM={id,sv:r.servings,ck:new Set(),surprise:!!o.surprise,el:null};
  RM.el=openLayer(recipeHTML(r),{label:r.title,onclose:()=>{RM=null}});
}
function recipeHTML(r){
  const sv=RM.sv,fav=S.favs.includes(r.id),ps=pantryStatus(r,sv),nu=nutrition(r),k=sv/r.servings;
  const hasP=S.pantry.length>0;
  const miss=ps.items.filter(x=>x.st!=='have');
  const cols=S.collections.map(c=>'<button type="button" class="chip" data-act="rm-col" data-id="'+c.id+'" aria-pressed="'+c.ids.includes(r.id)+'">'+esc(c.name)+'</button>').join('');
  const stp=r.story;
  return'<div class="sh-h"><span class="tag '+(RM.surprise?'must':'')+'">'+(RM.surprise?'Surprise pick':esc(r.cuisine))+'</span><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close recipe">'+ic('x')+'</button></div>'
  +'<div class="rd-top"><div class="art" style="'+artBG(r)+'">'+artInner(r)+'</div><div class="rd-info"><div>'+r.cats.map(c=>'<span class="tag">'+esc(c)+'</span>').join(' ')+'</div><h2 class="disp" style="font-size:clamp(2rem,4vw,3.1rem)">'+esc(r.title)+'</h2><p class="muted" style="margin:0">'+esc(r.desc)+'</p>'
  +'<div class="facts"><div class="fact"><b>'+r.prep+' min</b><span>Prep</span></div><div class="fact"><b>'+r.cook+' min</b><span>Cook</span></div><div class="fact"><b>'+r.servings+'</b><span>Serves</span></div><div class="fact"><b>'+r.diff+'</b><span>Difficulty</span></div><div class="fact"><b>'+esc(r.cuisine)+'</b><span>Cuisine</span></div><div class="fact"><b>'+esc(r.by||'Family')+'</b><span>Contributor</span></div></div>'
  +'<div class="acts"><button type="button" class="btn btn-a" data-act="cook" data-id="'+r.id+'">'+ic('play')+'Start cooking</button><button type="button" class="btn btn-g" data-act="rm-fav" aria-pressed="'+fav+'">'+ic('heart',fav?'fill':'')+(fav?'Favourited':'Favourite')+'</button></div></div></div>'
  +'<div class="rd-cols"><div><div style="display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between"><h3 class="disp">Ingredients</h3><div class="stepper" role="group" aria-label="Servings"><button type="button" data-act="sv-dec" aria-label="Fewer servings">'+ic('minus')+'</button><b aria-live="polite">'+sv+'</b><span class="sr">servings</span><button type="button" data-act="sv-inc" aria-label="More servings">'+ic('plus')+'</button></div></div>'
  +(sv!==r.servings?'<p class="muted" style="margin:6px 0 0;font-size:.88rem">Scaled from '+r.servings+' servings (×'+(Math.round(k*100)/100)+').</p>':'')
  +(hasP?'<div class="match" style="margin-top:14px"><b>You have '+ps.have+' of '+ps.total+' ingredients'+(ps.some?' <span class="muted" style="font-weight:400">('+ps.some+' need topping up)</span>':'')+'</b><div class="mbar" role="img" aria-label="'+ps.pct+' percent match"><u style="width:'+ps.pct+'%"></u></div>'+(miss.length?'<span class="muted" style="font-size:.88rem">Missing: '+miss.map(x=>esc(cap(x.ing.name))).join(', ')+'</span>':'<span style="color:var(--ok);font-weight:600">Everything is in your pantry.</span>')+'</div>':'<p class="muted" style="margin:10px 0 0;font-size:.9rem">Add items to your <a href="#pantry" data-act="layer-close">pantry</a> to see how much of this you already have.</p>')
  +'<ul class="ings">'+ps.items.map((x,i)=>'<li class="'+(RM.ck.has(i)?'done':'')+'"><label><input class="ck" type="checkbox" data-ch="rm-ck" data-i="'+i+'"'+(RM.ck.has(i)?' checked':'')+'><span class="q">'+amount(x.need.qty,x.need.unit)+'</span><span class="nm cap">'+esc(x.ing.name)+'</span></label>'+(hasP?'<span class="tag '+(x.st==='have'?'ok':x.st==='some'?'warn':'bad')+'">'+(x.st==='have'?'In pantry':x.st==='some'?'Need more':'Missing')+'</span>':'')+'</li>').join('')+'</ul>'
  +'<div class="acts" style="margin-top:16px"><button type="button" class="btn btn-s" data-act="to-list" data-mode="all">'+ic('cart')+'Add all to list</button>'+(hasP?'<button type="button" class="btn btn-s btn-g" data-act="to-list" data-mode="missing">Add missing only</button>':'')+'</div></div>'
  +'<div><h3 class="disp">Method</h3><ol class="steps">'+r.steps.map(s=>'<li><div>'+esc(s.t)+(s.sec?'<div class="tag" style="margin-top:6px">'+ic('timer')+' '+fmtDur(s.sec)+'</div>':'')+'</div></li>').join('')+'</ol>'
  +'<h3 class="disp" style="margin-top:26px">Nutrition per serving</h3><div class="nut"><div><b>'+nu.kcal+'</b><span>kcal</span></div><div><b>'+nu.protein+' g</b><span>Protein</span></div><div><b>'+nu.carbs+' g</b><span>Carbs</span></div><div><b>'+nu.fat+' g</b><span>Fat</span></div></div><p class="muted" style="font-size:.8rem;margin:8px 0 0">Estimate from typical ingredient values, using '+nu.covered+' of '+nu.total+' ingredients. Not medical or dietary advice.</p></div></div>'
  +'<div class="sh-b" style="border-top:1px solid var(--line);display:grid;gap:18px">'
  +(stp?'<div><p class="eyebrow">Family story'+(stp.sample?' · sample, edit it to make it yours':'')+'</p><blockquote class="quote">'+esc(stp.memory)+'<cite>'+esc(stp.by||'Family')+(stp.year?' · '+stp.year:'')+(stp.occasion?' · '+esc(stp.occasion):'')+'</cite></blockquote>'+(stp.tip?'<p style="margin:12px 0 0"><b>Tip:</b> '+esc(stp.tip)+'</p>':'')+'</div>':'')
  +(r.note?'<div><p class="eyebrow">Family notes</p><p style="margin:0;white-space:pre-wrap">'+esc(r.note)+'</p></div>':'')
  +'<div><p class="lbl" style="margin-bottom:8px">Collections</p><div class="chips">'+(cols||'<span class="muted">No collections yet.</span>')+'</div></div>'
  +'<div class="acts"><button type="button" class="btn btn-g btn-s" data-act="story-edit" data-id="'+r.id+'">'+ic('book')+(stp?'Edit story':'Add a family story')+'</button><button type="button" class="btn btn-g btn-s" data-act="edit-recipe" data-id="'+r.id+'">'+ic('edit')+'Edit recipe</button><button type="button" class="btn btn-g btn-s" data-act="del-recipe" data-id="'+r.id+'" style="color:var(--bad)">'+ic('trash')+'Delete</button></div></div>';
}
function paintRM(){
  const r=recipeById(RM.id);if(!r){closeLayer(RM.el);return}
  const sh=$('.sheet',RM.el),st=sh.scrollTop;sh.innerHTML=recipeHTML(r);sh.scrollTop=st;
}
A.open=el=>openRecipe(el.dataset.id);
A['layer-close']=el=>{const l=el.closest('.layer');if(l)closeLayer(l);else closeTop()};
A['confirm-yes']=()=>{const cb=Conf.cb;Conf.cb=null;closeTop();if(cb)cb()};
A['sv-dec']=()=>{if(RM.sv>1){RM.sv--;paintRM()}};
A['sv-inc']=()=>{if(RM.sv<48){RM.sv++;paintRM()}};
A['rm-fav']=()=>{const id=RM.id,on=!S.favs.includes(id);S.favs=on?S.favs.concat(id):S.favs.filter(x=>x!==id);toast(on?'Added to favourites':'Removed from favourites');persist();refresh()};
A['rm-col']=el=>{const c=S.collections.find(c=>c.id===el.dataset.id);if(!c)return;const i=c.ids.indexOf(RM.id);if(i<0){c.ids.push(RM.id);toast('Added to '+c.name)}else{c.ids.splice(i,1);toast('Removed from '+c.name)}persist();paintRM()};
C['rm-ck']=el=>{const i=+el.dataset.i;el.checked?RM.ck.add(i):RM.ck.delete(i);el.closest('li').classList.toggle('done',el.checked)};
A['to-list']=el=>{
  const r=recipeById(RM.id),lines=el.dataset.mode==='missing'?missingLines(r,RM.sv):scaledIngs(r,RM.sv);
  if(!lines.length){toast('Your pantry already covers everything in this recipe.');return}
  const n=addShoppingLines(lines,r.title);persist();paintHeader();if(route()==='shopping')renderView(false);
  toast('Added '+n+' item'+(n===1?'':'s')+' to your shopping list');
};
A['del-recipe']=el=>{
  const r=recipeById(el.dataset.id);if(!r)return;
  confirmBox({title:'Delete “'+r.title+'”?',msg:'This removes the recipe, its story, and any places it appears in favourites, collections and meal plans. This cannot be undone.',label:'Delete recipe',yes:()=>{
    const rm=RM&&RM.el;removeRecipe(r.id);persist();if(rm)closeLayer(rm);refresh();toast('Recipe deleted');}});
};
A['edit-recipe']=el=>openRecipeForm(el.dataset.id);

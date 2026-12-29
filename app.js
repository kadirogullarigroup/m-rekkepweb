const $=id=>document.getElementById(id);
const paths={
 book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v13"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="#e8dfcd"/><circle cx="15" cy="17" r="2.5" fill="#e8dfcd"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="M4 17l5-5 3 3 3-4 6 6"/>'};
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>'}
$('brandSeal').innerHTML=icon('book');
$('shelfBtn').innerHTML=icon('book')+'<span>Defter rafı</span>';
$('settingsBtn').innerHTML=icon('settings')+'<span>Ayarlar</span>';
$('uploadIcon').innerHTML=icon('photo');
const styles=[{id:'baski',name:'Mürekkep baskı'},{id:'kalem',name:'Saha kalemi'},{id:'gogh',name:'Van Gogh'},{id:'sanguin',name:'Michelangelo'},{id:'suluboya',name:'Suluboya'},{id:'karakalem',name:'Karakalem'}];
function sample(id){
 const col={baski:['#e9dfc9','#34445d','#933b34'],kalem:['#eee7d6','#68786d','#82654c'],gogh:['#e0c891','#315d81','#b47e29'],sanguin:['#ead8b8','#9d5d42','#9d5d42'],suluboya:['#f3eee2','#4f8fa8','#c9705f'],karakalem:['#e8e5de','#3b3b3b','#1f1f1f']}[id]||['#e9dfc9','#34445d','#933b34'];
 let waves='',sky='';
 for(let i=0;i<8;i++)waves+='<path d="M0 '+(48+i*4)+' Q20 '+(43+i*4)+' 39 '+(48+i*4)+' T80 '+(48+i*4)+'" opacity=".65"/>';
 for(let i=0;i<5;i++)sky+='<path d="M'+(5+i*2)+' '+(12+i*5)+' q12 -8 23 0 t22 -2" opacity=".6"/>';
 return '<svg viewBox="0 0 80 82" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="80" height="82" fill="'+col[0]+'"/><g fill="none" stroke="'+col[1]+'" stroke-width="1">'+sky+'<circle cx="64" cy="17" r="7"/>'+waves+'</g><path d="M31 54l5-30h11l5 30z" fill="'+col[0]+'" stroke="'+col[2]+'" stroke-width="1.5"/><path d="M35 24h13v-9H35zM33 15l9-7 9 7z" fill="'+col[2]+'" stroke="'+col[2]+'"/><path d="M39 17v6m5-6v6M39 29l-3 20m9-20 3 20" fill="none" stroke="'+col[2]+'"/><path d="M0 65q22-13 41-8t39-4v29H0z" fill="'+col[1]+'" opacity=".42"/><g stroke="'+col[1]+'" stroke-width=".8">'+Array.from({length:12},(_,i)=>'<path d="M'+(i*7-3)+' 77l10-10"/>').join('')+'</g></svg>';
}
function strip(){return '<div class="style-strip">'+styles.map(s=>'<div class="sample">'+sample(s.id)+'<span>'+s.name+'</span></div>').join('')+'</div>'}
function emblem(){return '<svg class="cover-mark" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><circle cx="60" cy="60" r="49"/><circle cx="60" cy="60" r="44" stroke-dasharray="2 3"/><path d="M29 49q17-5 31 5 14-10 31-5v29q-17-4-31 6-14-10-31-6zM60 54v30M34 55q12-3 22 4m-22 3q12-3 22 4m-22 3q12-3 22 4m8-14q10-7 22-4m-22 11q10-7 22-4m-22 11q10-7 22-4"/><path d="M44 44l16-23 16 23M52 42l8-12 8 12M60 12v5M16 60h5m78 0h5M26 30l4 4m60 0 4-4M42 95l-3 5m39-5 3 5M51 93q9 5 18 0"/></svg>'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dateText=s=>new Date(s+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
const roman=y=>{let n=Number(y),out='';for(const [v,s] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){out+=s;n-=v}return out};
function get(k){try{return localStorage.getItem('murekkep-'+k)||''}catch{return ''}}
function put(k,v){try{localStorage.setItem('murekkep-'+k,v)}catch{}}
let db,entries=[],owner=get('owner'),stage=owner?'contents':'intro',year=today().slice(0,4),idx=0,chosen='baski',photo='',editing=null,coverDraft=owner;
let engine=get('engine')==='local'?'local':'flux',fluxStatus={available:false,remaining:0};
async function checkEngine(){
 try{
  if(location.protocol==='file:')throw new Error('Sunucu gerekli');
  const r=await fetch('/api/flux-status');if(!r.ok)throw new Error('Sunucu bulunamadı');
  fluxStatus=await r.json();
 }catch{fluxStatus={available:false,remaining:0}}
 updateEngineHint();
}
function updateEngineHint(){
 $('engineStatus').textContent=fluxStatus.available?'Bugün kalan deneme · 9B: '+fluxStatus.remaining9+' / 4B: '+fluxStatus.remaining4+' · Cloudflare kotası ayrıca geçerlidir.':'FLUX etkin değil veya günlük sınır doldu. Cloudflare ayarlarını kontrol et.';
 $('engineHint').textContent=engine==='flux'?'FLUX seçili. Önce 9B, yerel sınırı dolunca 4B kullanılır. Fotoğraf Cloudflare’e gönderilir.':'Yerel filtre seçili. Fotoğrafın cihazında işlenir.';
}
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
function store(mode){return db.transaction('s',mode).objectStore('s')}
async function refresh(){entries=(await req(store('readonly').getAll())).sort((a,b)=>a.tarih.localeCompare(b.tarih)||a.id-b.id)}
function volume(){return entries.filter(e=>e.tarih.slice(0,4)===year)}
function setStatus(s){$('status').textContent=s}
const left=$('left'),right=$('right');
function meta(a,b=''){return '<div class="page-meta"><span>'+esc(a)+'</span><span>'+esc(b)+'</span></div>'}
function ribbon(){return '<i class="ribbon" aria-hidden="true"></i>'}
function cover(){
 left.className='sheet left cover';
 left.innerHTML='<div class="cover-inner">'+emblem()+'<div class="cover-title">MÜREKKEP</div><div class="cover-sub">ANILAR DEFTERİ</div><div class="cover-rule"></div><label for="coverName">Kapak adı</label><input id="coverName" maxlength="30" placeholder="Adın" value="'+esc(coverDraft)+'"><small>adını kapağa bas</small><button class="gold-button" id="bind">Defteri aç →</button></div>';
 $('bind').onclick=bind;$('coverName').oninput=e=>coverDraft=e.target.value;$('coverName').onkeydown=e=>{if(e.key==='Enter')bind()};
}
function bind(){owner=$('coverName').value.trim();if(!owner){$('coverName').focus();setStatus('Defterin kapağı için bir ad yaz.');return}put('owner',owner);setStatus('');stage='contents';render()}
function intro(){
 right.innerHTML=meta('I. / Başlangıç','01')+'<h1>Çizen bir günlük.</h1><div class="rule"></div><p class="lead">Çoğu gün kaydedilmeden geçip gider. Fotoğrafların en güzel anlarını bir defterde biriktir.</p><p>Bir fotoğraf seç, mürekkebini belirle. Anın kâğıt üzerinde bir çizime dönüşsün. Altına bir satır yazabilir ya da yalnızca tarihi bırakabilirsin.</p><div class="rule"></div><div class="caption">Dört mürekkep</div>'+strip()+'<div class="grow"></div><div class="page-action"><button class="textbtn" id="skipIntro">Kapağı tamamla</button><button class="primary" id="introNext">Sayfayı çevir →</button></div>';
 $('introNext').onclick=()=>{stage='privacy';render();turn(1)};$('skipIntro').onclick=()=>{stage='cover';render();$('coverName').focus()};
}
function privacy(){
 right.innerHTML=meta('II. / Başlangıç','02')+'<h2>Fotoğrafların senin kalır.</h2><div class="rule"></div><p>Defterin bu tarayıcıda saklanır. Yerel filtreyle fotoğrafın cihazında işlenir. Gemini seçersen fotoğrafın analiz için Google’a gönderilir.</p><p>Yeni sayfalarda çizim ve fotoğrafın küçültülmüş bir kopyası saklanır. Defterini yedekleyebilir ve başka bir tarayıcıda açabilirsin.</p><div class="rule"></div><p class="hand">Bir tarih, bir çizim, bir anı.</p><div class="grow"></div><div class="page-action"><button class="textbtn" id="backIntro">Önceki</button><button class="primary" id="finishIntro">Kapağı tamamla →</button></div>';
 $('backIntro').onclick=()=>{stage='intro';render()};$('finishIntro').onclick=()=>{stage='cover';render();$('coverName').focus()};
}
function coverPage(){
 right.innerHTML=meta('Kapak','Mürekkep')+'<h2>Defterin hazır.</h2><div class="rule"></div><p class="lead">Adını kapağa yaz ve ilk anına yer aç.</p><p>Her yıl için ayrı bir cilt oluşur. Sayfalarına defter rafından ulaşabilirsin.</p><div class="grow"></div><div class="page-action"><button class="textbtn" id="coverBack">Başlangıç</button><button class="primary" id="openCover">Defteri aç →</button></div>';
 $('coverBack').onclick=()=>{stage='intro';render()};
 $('openCover').onclick=()=>{if($('coverName').value.trim())bind();else $('coverName').focus()};
}
function contents(){
 const list=volume();
 left.innerHTML=ribbon()+meta((owner||'Defter').toLocaleUpperCase('tr-TR')+' / profil',roman(year))+'<h2>İçindekiler</h2><div class="rule"></div>'+(list.length?'<div class="contents-list">'+list.map((e,i)=>'<button class="contents-item" data-index="'+i+'"><span>'+esc(e.konu||e.not||dateText(e.tarih))+'</span><i class="leader"></i><small>'+String(i+1).padStart(2,'0')+'</small></button>').join('')+'</div>':'<p class="hand">Henüz sayfa yok.<br>Sonraki sayfaya bir anı ekle.</p>')+'<div class="grow"></div><div class="page-footer"><span>'+list.length+' sayfa</span><span>İçindekiler</span></div>';
 left.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{idx=Number(b.dataset.index);stage='entry';render()});
 const add=document.createElement('button');add.className='textbtn mobile-add';add.textContent='+ Yeni sayfa ekle';add.onclick=()=>openEditor();left.append(add);newPage(right);
}
function newPage(el){
 el.innerHTML=meta(dateText(today()),'Boş sayfa')+'<h2>Yeni bir anı.</h2><div class="rule"></div><div class="empty-page">'+icon('photo')+'<p class="hand">Bir fotoğraf seç</p><button class="primary" data-add>+ Sayfa ekle</button><span class="hint">Fotoğraf seç veya kamerayla çek</span></div><div class="grow"></div><div class="page-footer"><span>Yeni sayfa</span><span>✧</span></div>';
 el.querySelector('[data-add]').onclick=()=>openEditor();
}
function entryPage(el,e,n,side){
 const details=[e.yer,e.adres,e.etiket,e.tarih.slice(0,4)].filter(Boolean).map(v=>'<div>'+esc(v)+'</div>').join('');
 el.innerHTML=(side==='right'?ribbon():'')+'<article class="memory-page">'+meta(dateText(e.tarih))+(e.konu?'<div class="memory-subject"><span class="label">Konu</span><span class="hand">'+esc(e.konu)+'</span></div>':'')+'<div class="rule"></div><div class="art-frame"><img src="'+esc(e.resim)+'" alt="'+esc(e.konu||'Anı çizimi')+'"></div><div class="memory-details">'+details+'</div>'+(e.not?'<div class="rule"></div><p class="'+(e.yazi==='type'?'memory-type':e.yazi==='serif'?'':'hand')+'">'+esc(e.not)+'</p>':'')+'</article><div class="grow"></div><div class="page-action memory-actions"><button class="textbtn" data-edit>Notu düzenle</button><button class="textbtn" data-download>İndir</button><button class="textbtn" data-delete>Sayfayı yırt</button><span class="label">№ '+String(n+1).padStart(2,'0')+'</span></div>';
 el.querySelector('[data-edit]').onclick=()=>openEditor(e);
 el.querySelector('[data-download]').onclick=()=>download(e.resim,'murekkep-'+e.tarih+'.'+(e.resim.startsWith('data:image/png')?'png':'jpg'));
 el.querySelector('[data-delete]').onclick=()=>{editing=e;$('confirm').showModal()};
}
function render(){
 left.className='sheet left';right.className='sheet right';left.innerHTML='';right.innerHTML='';
 const list=volume(),introMode=['intro','privacy','cover'].includes(stage);
 if(introMode){cover();if(stage==='privacy')privacy();else if(stage==='cover')coverPage();else intro();if(stage==='cover')right.classList.add('mobile-hide');else left.classList.add('mobile-hide')}
 else if(stage==='contents'){contents();right.classList.add('mobile-hide')}
 else if(stage==='entry'){
  const e=list[idx];if(!e){stage='contents';render();return}
  entryPage(left,e,idx,'left');if(list[idx+1])entryPage(right,list[idx+1],idx+1,'right');else newPage(right);
  right.classList.add('mobile-hide');
 }
 $('volumeLabel').textContent=introMode?'Defter hazırlığı':owner+' / Anı defteri';
 $('edition').textContent=roman(year)+' · CİLT';
 const pos=stage==='intro'?0:stage==='privacy'?1:stage==='cover'?2:stage==='contents'?0:idx+1;
 const count=introMode?3:Math.min(list.length+1,12);
 const name=introMode?({intro:'Başlangıç · I',privacy:'Başlangıç · II',cover:'Kapak'}[stage]):stage==='contents'?'İçindekiler':'Sayfa '+(idx+1)+' / '+list.length;
 $('position').innerHTML=esc(name)+'<div class="dots">'+Array.from({length:count},(_,i)=>'<i class="'+(i===Math.min(pos,count-1)?'active':'')+'"></i>').join('')+'</div>';
 $('prev').innerHTML=icon('left')+' Önceki';$('next').innerHTML='Sonraki '+icon('right');
 $('prev').disabled=stage==='intro'||stage==='contents';$('next').disabled=stage==='cover';
 document.querySelectorAll('.sheet').forEach(e=>{e.classList.remove('fade');void e.offsetWidth;e.classList.add('fade')});
}
function leafCopy(el){const c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));c.classList.remove('fade','mobile-hide','turn-forward','turn-back');return c}
function place(node,el){Object.assign(node.style,{position:'absolute',left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.offsetWidth+'px',height:el.offsetHeight+'px',margin:0,overflow:'hidden'})}
let flipping=false;
function step(d){
 if(flipping)return;
 const book=$('book'),mobile=matchMedia('(max-width:700px)').matches,shown=()=>left.classList.contains('mobile-hide')?right:left;
 const before=mobile?shown():(d>0?right:left),other=d>0?left:right;
 const oldFront=leafCopy(before),oldStill=mobile?null:leafCopy(other),oldHtml=left.innerHTML+right.innerHTML,was=stage+idx;
 move(d);
 if(stage+idx!==was)pageSound();
 if(stage+idx===was&&left.innerHTML+right.innerHTML===oldHtml||document.querySelector('dialog[open]')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 flipping=true;
 [left,right].forEach(e=>e.classList.remove('fade'));
 const target=mobile?shown():(d>0?right:left),landing=mobile?target:other;
 const leaf=document.createElement('div');leaf.className='leaf';place(leaf,target);
 leaf.style.transformOrigin=(mobile||d>0?'left':'right')+' center';
 const front=mobile&&d<0?leafCopy(target):oldFront;front.classList.add('face');leaf.append(front);
 const extra=[leaf];
 if(!mobile){
  const back=leafCopy(landing);back.classList.add('face','back');leaf.append(back);
  place(oldStill,landing);oldStill.classList.add('still');extra.push(oldStill);
 }else if(d<0){oldFront.classList.add('still');place(oldFront,target);extra.push(oldFront)}
 book.append(...extra);
 const end=mobile?-120:(d>0?-180:180),frames=[{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'},{filter:'brightness(.82)',offset:.5},{transform:'perspective(1800px) rotateY('+end+'deg)',filter:'brightness(1)'}];
 const a=leaf.animate(frames,{duration:800,easing:'cubic-bezier(.45,.05,.3,1)',direction:mobile&&d<0?'reverse':'normal',fill:'forwards'});
 a.onfinish=a.oncancel=()=>{extra.forEach(n=>n.remove());flipping=false};
}
function move(d){
 if(stage==='intro'&&d>0)stage='privacy';
 else if(stage==='privacy')stage=d>0?'cover':'intro';
 else if(stage==='cover'&&d<0)stage='privacy';
 else if(stage==='contents'&&d>0){if(!volume().length){openEditor();return}stage='entry';idx=0}
 else if(stage==='entry'){
  if(d<0&&idx===0)stage='contents';
  else if(d>0&&idx===volume().length-1){openEditor();return}
  else idx=Math.max(0,Math.min(volume().length-1,idx+d));
 }
 render();if(stage==='cover')$('coverName').focus();
}
function turn(d){
 const page=matchMedia('(max-width:700px)').matches?(left.classList.contains('mobile-hide')?right:left):(d>0?right:left);
 page.classList.remove('turn-forward','turn-back');void page.offsetWidth;page.classList.add(d>0?'turn-forward':'turn-back');
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
let touchX=0;$('book').addEventListener('touchstart',e=>touchX=e.changedTouches[0].screenX,{passive:true});
$('book').addEventListener('touchend',e=>{const d=e.changedTouches[0].screenX-touchX;if(Math.abs(d)>65)step(d<0?1:-1)},{passive:true});
function selectStyle(id){
 chosen=id;
 $('styleOptions').innerHTML=styles.map(s=>'<button class="style-choice '+(s.id===id?'selected':'')+'" aria-pressed="'+(s.id===id)+'" data-style="'+s.id+'">'+sample(s.id)+s.name+'</button>').join('');
 $('styleOptions').querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>selectStyle(b.dataset.style));
}
function openEditor(e=null){
 editing=e;photo='';$('editorTitle').textContent=e?'Sayfayı düzenle':'Yeni sayfa';
 $('date').value=e?.tarih||today();$('date').disabled=!!e;
 $('subject').value=e?.konu||'';$('place').value=e?.yer||'';$('address').value=e?.adres||'';$('tags').value=e?.etiket||'';$('note').value=e?.not||'';$('writing').value=e?.yazi||'hand';
 $('file').value=$('camFile').value='';$('preview').hidden=true;$('preview').removeAttribute('src');$('uploadText').textContent='Bir anını seç';
 $('uploadArea').hidden=!!e;$('styleArea').hidden=!!e;$('save').textContent=e?'Değişiklikleri kaydet':'Çiz ve kaydet';
 $('editStatus').textContent='';updateEngineHint();selectStyle(e?.stil||'baski');$('editor').showModal();
}
$('pick').onclick=()=>$('file').click();$('camera').onclick=()=>$('camFile').click();
function imageFrom(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Fotoğraf açılamadı. JPG veya PNG dene.'));i.src=src})}
async function canvasFrom(file){
 const url=URL.createObjectURL(file);
 try{const i=await imageFrom(url),scale=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(i.width*scale));c.height=Math.max(1,Math.round(i.height*scale));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c}
 finally{URL.revokeObjectURL(url)}
}
async function loadPhoto(f){
 if(!f)return;
 try{const c=await canvasFrom(f);photo=c.toDataURL('image/jpeg',.92);
  for(const quality of [.8,.65,.5]){if(photo.length<3800000)break;photo=c.toDataURL('image/jpeg',quality)}
  if(photo.length>=3800000)throw new Error('Fotoğraf çok büyük. Daha küçük bir fotoğraf seç.');
  $('preview').src=photo;$('preview').hidden=false;$('uploadText').textContent='Fotoğraf hazır';$('editStatus').textContent=''}
 catch(e){$('editStatus').textContent=e.message}
}
$('file').onchange=e=>loadPhoto(e.target.files[0]);$('camFile').onchange=e=>loadPhoto(e.target.files[0]);
function filter(c,style){
 const w=c.width,h=c.height,x=c.getContext('2d'),im=x.getImageData(0,0,w,h),v=im.data;
 const gray=p=>.3*v[p]+.59*v[p+1]+.11*v[p+2];
 if(style==='gogh'){
  for(let n=0;n<w*h/16;n++){
   const px=Math.random()*w|0,py=Math.random()*h|0,p=(py*w+px)*4,a=Math.sin(px/45)*2+Math.cos(py/35)*2;
   x.strokeStyle='rgb('+Math.min(255,v[p]*1.08)+','+Math.min(255,v[p+1]*1.04)+','+Math.min(255,v[p+2]*1.12)+')';
   x.lineWidth=2+Math.random()*4;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*11,py+Math.sin(a)*11);x.stroke()
  }return
 }
 const out=x.createImageData(w,h);
 const avg=(i,y,k)=>{let t=0;for(const[dx,dy]of[[0,0],[-5,-3],[5,3],[-3,5],[3,-5]])t+=v[(Math.max(0,Math.min(h-1,y+dy))*w+Math.max(0,Math.min(w-1,i+dx)))*4+k];return t/5};
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){
  const p=(y*w+i)*4,g=gray(p),edge=Math.min(1,((i<w-1?Math.abs(g-gray(p+4)):0)+(y<h-1?Math.abs(g-gray(p+w*4)):0))/45);let rgb;
  if(style==='baski'){const hatch=g<60||(g<110&&(i+y)%5<2)||(g<165&&(i-y+h)%8<1);rgb=edge>.55||hatch?[43,38,42]:[245,236,215]}
  else if(style==='sanguin'){const t=Math.min(1,(1-g/255)*.75+edge*.5)*(.8+Math.random()*.3);rgb=[235-t*110,218-t*160,190-t*140]}
  else if(style==='suluboya'){const paper=Math.random()*14-7;rgb=[0,1,2].map(k=>(Math.round(avg(i,y,k)/36)*36*.75+255*.25+paper)*(1-edge*.2))}
  else if(style==='karakalem'){const t=Math.max(0,Math.min(255,g*1.1+Math.random()*50-25-edge*160));rgb=[t,t,t*.97]}
  else{const grain=Math.random()*32-8;rgb=[0,1,2].map(k=>(v[p+k]*.65+255*.35+grain)*(1-edge*.55))}
  out.data.set([...rgb,255],p)
 }x.putImageData(out,0,0)
}
async function generate(){
 const i=await imageFrom(photo),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);
 if(engine!=='flux'){filter(c,chosen);return c.toDataURL('image/jpeg',.91)}
 if(!fluxStatus.available)throw new Error('FLUX etkin değil. Ayarlardan çizim yöntemini kontrol et.');
 const small=document.createElement('canvas'),scale=Math.min(1,480/Math.max(i.width,i.height));
 small.width=Math.max(1,Math.round(i.width*scale));small.height=Math.max(1,Math.round(i.height*scale));
 small.getContext('2d').drawImage(i,0,0,small.width,small.height);
 const r=await fetch('/api/flux',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo:small.toDataURL('image/jpeg',.9),style:chosen,portrait:i.height>i.width})});
 const j=await r.json();await checkEngine();
 if(!r.ok||!j.image)throw new Error(j.error||'FLUX görsel döndürmedi.');
 return j.image
}
$('save').onclick=async()=>{
 if(!db){$('editStatus').textContent='Yerel kayıt kullanılamıyor.';return}
 if(!$('date').value||(!editing&&!photo)){$('editStatus').textContent='Tarih ve fotoğraf seç.';return}
 $('save').disabled=true;$('editStatus').textContent=editing?'Kaydediliyor…':'Çizim hazırlanıyor…';
 try{
  const data={id:editing?.id||Date.now(),tarih:$('date').value,konu:$('subject').value.trim(),yer:$('place').value.trim(),adres:$('address').value.trim(),etiket:$('tags').value.trim(),not:$('note').value.trim(),yazi:$('writing').value,stil:editing?.stil||chosen,resim:editing?.resim||await generate(),orijinal:editing?editing.orijinal:photo,upd:Date.now()};
  await req(store('readwrite').put(data));await refresh();year=data.tarih.slice(0,4);idx=volume().findIndex(e=>e.id===data.id);stage='entry';
  $('editor').close();editing=null;setStatus('Sayfa deftere kaydedildi.');render();syncAll()
 }catch(e){$('editStatus').textContent='Kaydedilemedi: '+e.message}finally{$('save').disabled=false}
};
$('locate').onclick=()=>{
 if(!navigator.geolocation){$('editStatus').textContent='Konum desteklenmiyor.';return}
 $('editStatus').textContent='Konum alınıyor…';
 navigator.geolocation.getCurrentPosition(p=>{$('place').value=p.coords.latitude.toFixed(4)+', '+p.coords.longitude.toFixed(4);$('editStatus').textContent='Konum eklendi.'},()=>{$('editStatus').textContent='Konum izni verilmedi veya konum alınamadı.'},{timeout:8000})
};
$('deleteEntry').onclick=async()=>{
 try{if(!editing)return;await cloud('del',{id:editing.id});await req(store('readwrite').delete(editing.id));await refresh();idx=Math.max(0,idx-1);stage=volume().length?'entry':'contents';editing=null;$('confirm').close();setStatus('Sayfa silindi.');render()}
 catch(e){setStatus(e.message)}
};
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
$('settingsBtn').onclick=()=>{
 $('ownerSetting').value=owner;$('engine').value=engine;$('settingsStatus').textContent='';updateEngineHint();$('settings').showModal()
};
$('saveSettings').onclick=()=>{
 if($('engine').value==='flux'&&!fluxStatus.available){$('settingsStatus').textContent='FLUX henüz etkin değil. Sunucu ayarlarını tamamla veya yerel filtreyi seç.';return}
 owner=$('ownerSetting').value.trim();put('owner',owner);if(owner)cloud('owner',{owner}).catch(e=>setStatus(e.message));engine=$('engine').value;put('engine',engine);
 if(!owner)stage='intro';else if(['intro','privacy','cover'].includes(stage))stage='contents';
 $('settings').close();render();setStatus('Ayarlar kaydedildi.')
};
$('backup').onclick=()=>{
 const u=URL.createObjectURL(new Blob([JSON.stringify({version:1,owner,entries})],{type:'application/json'}));
 download(u,'murekkep-yedek.json');setTimeout(()=>URL.revokeObjectURL(u),1000)
};
$('restore').onclick=()=>$('restoreFile').click();
$('restoreFile').onchange=async e=>{
 try{
  const j=JSON.parse(await e.target.files[0].text()),arr=Array.isArray(j)?j:j.entries;
  if(!Array.isArray(arr)||!arr.every(s=>Number.isFinite(s.id)&&/^\d{4}-\d{2}-\d{2}$/.test(s.tarih)&&typeof s.resim==='string'&&/^data:image\/(jpeg|png|webp);base64,/i.test(s.resim)))throw new Error('Geçersiz yedek dosyası.');
  await refresh();
  const additions=MurekkepMerge.additions(entries,arr);
  if(additions.length)await new Promise((resolve,reject)=>{
   const tx=db.transaction('s','readwrite'),s=tx.objectStore('s');
   tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Birleştirme durdu.'));
   for(const entry of additions)s.add(entry);
  });
  await refresh();
  if(j.owner&&!owner){owner=String(j.owner).slice(0,30);put('owner',owner)}
  year=entries.at(-1)?.tarih.slice(0,4)||today().slice(0,4);stage=owner?'contents':'intro';render();$('settingsStatus').textContent='Yedek mevcut sayfalarla birleştirildi.'
 }catch(err){$('settingsStatus').textContent=err.message}
 e.target.value=''
};
$('shelfBtn').onclick=()=>{
 const years=[...new Set(entries.map(e=>e.tarih.slice(0,4)).concat(today().slice(0,4)))].sort().reverse();
 $('shelfList').innerHTML='<button class="shelf-item" id="showCover"><span>Defter kapağı</span><span class="hint">Aç →</span></button>'+years.map(y=>'<button class="shelf-item" data-year="'+y+'"><span>'+esc(owner||'Anı defteri')+' · '+y+'</span><span class="hint">'+entries.filter(e=>e.tarih.startsWith(y)).length+' sayfa →</span></button>').join('');
 $('showCover').onclick=()=>{coverDraft=owner;stage='cover';$('shelf').close();render();$('coverName').focus()};
 $('shelfList').querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{year=b.dataset.year;stage=owner?'contents':'intro';$('shelf').close();render()});$('shelf').showModal()
};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
async function cloud(action,body={}){
 const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error||'Ortak deftere bağlanılamadı.');
 return j;
}
async function small(u){
 if(typeof u!=='string'||u.length<700000)return u;
 const i=await imageFrom(u),k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');
 c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 return c.toDataURL('image/jpeg',.82);
}
async function shrink(e){const o={...e,resim:await small(e.resim)};if(e.orijinal)o.orijinal=await small(e.orijinal);return o}
let syncing=false,again=false;
async function syncAll(){
 if(!db)return;
 if(syncing){again=true;return}
 syncing=true;
 try{
  const {v,owner:shared}=await cloud('list');let changed=false;
  const local=new Map((await req(store('readonly').getAll())).map(e=>[String(e.id),e]));
  for(const [id,e] of local){
   if(v[id]==='x'){await req(store('readwrite').delete(e.id));changed=true}
   else if(!(id in v)||(e.upd||0)>Number(v[id]))await cloud('put',{id:e.id,entry:await shrink(e)});
  }
  for(const id in v){
   if(v[id]==='x')continue;
   const e=local.get(id);
   if(e&&(e.upd||0)>=Number(v[id]))continue;
   const {entry}=await cloud('get',{id});
   if(entry){await req(store('readwrite').put(entry));changed=true}
  }
  if(shared&&shared!==owner){owner=shared;put('owner',owner);changed=true}
  else if(!shared&&owner)await cloud('owner',{owner});
  if(changed&&!document.querySelector('dialog[open]')&&stage!=='cover'){
   await refresh();
   if(stage==='intro'&&owner){stage='contents';year=(entries.at(-1)?.tarih||today()).slice(0,4)}
   idx=Math.max(0,Math.min(idx,volume().length-1));
   if(stage==='entry'&&!volume().length)stage='contents';
   render();
  }else if(changed)await refresh();
 }catch(e){setStatus('Eşitlenemedi: '+e.message)}
 finally{syncing=false;if(again){again=false;syncAll()}}
}
setInterval(()=>{if(!document.hidden)syncAll()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAll()});
const open=indexedDB.open('murekkep',1);
open.onupgradeneeded=()=>open.result.createObjectStore('s',{keyPath:'id'});
req(open).then(async d=>{
 db=d;await refresh();if(entries.length&&owner){year=entries.at(-1).tarih.slice(0,4);stage='contents'}render();syncAll()
}).catch(()=>{render();setStatus('Tarayıcı yerel kayda izin vermiyor. IndexedDB erişimini kontrol et.')});
render();
checkEngine();

// Controladores de eventos, teclado, drag & drop y edición.
// ---- Delegación de eventos: centraliza las interacciones de la interfaz.
document.addEventListener('click',e=>{
 const T=e.target,c=s=>T.closest&&T.closest(s);
 if(c('[data-ck]'))return;
 let x;
 if(x=c('[data-open]'))return openTask(x.dataset.open);
 if(x=c('[data-pg]'))return openPage(x.dataset.pg);
 if(x=c('[data-ty]'))return SL&&pick(x.dataset.ty);
 if(x=c('[data-m]')){S.v.m=x.dataset.m;return render()}
 if(x=c('[data-nav]')){const n=+x.dataset.nav,d=pd(S.v.d),m=S.v.m;
  if(!n)S.v.d=TODAY;else if(m=='day')S.v.d=ds(add(d,n));else if(m=='week')S.v.d=ds(add(d,7*n));else if(m=='month')S.v.d=ds(new Date(d.getFullYear(),d.getMonth()+n,1));else S.v.d=ds(new Date(d.getFullYear()+n,0,1));
  return render()}
 if(x=c('[data-gm]')){S.v={m:'month',d:x.dataset.gm};return render()}
 if(x=c('[data-go]')){S.v={m:'day',d:x.dataset.go};return render()}
 if(x=c('[data-new-choice]'))return openNewTaskChoice(x.dataset.newChoice);
 if(x=c('[data-new-saved]'))return openTask(x.dataset.newSaved);
 if(x=c('[data-create-task]'))return createTaskFromModal(x.dataset.createTask);
 if(T.id=='nc'){const n={id:uid(),name:'Nueva actividad',emoji:'✨',color:COL[S.cats.length%8],blocks:[{type:'p',text:''}]};S.cats.push(n);render();return openPage(n.id)}
 if(T.id=='cfg')return openCfg();
 if(x=c('#main-nav [data-p]'))return setPane(x.dataset.p);if(T.id==='menu-toggle'){const n=$('#main-nav');n.hidden=!n.hidden;T.setAttribute('aria-expanded',String(!n.hidden));return}if(T.id==='nav-settings'){$('#main-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false');return openCfg()}if(x=c('[data-slide]')){UI.slide=+x.dataset.slide;return renderCarousel()}if(T.id==='carousel-prev'||T.id==='carousel-next'){UI.slide+=(T.id==='carousel-next'?1:-1);return renderCarousel()}if(T.id==='quick-add'||T.id==='quick-add-empty')return createQuickTask();
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.ck;if(k){get(k).done=e.target.checked;render()}
 const td=e.target.dataset.td;if(td!=null&&PG){PG.blocks[td].done=e.target.checked;e.target.parentNode.querySelector('.bt').classList.toggle('dn',e.target.checked)}
});
document.addEventListener('keydown',e=>{
 if(e.key=='Escape'){if(SL)return slashClose();return closeM()}
 const el=e.target.closest&&e.target.closest('.bt');
 if(!el||!PG){
  if(e.key=='Enter'&&e.target.dataset.add&&e.target.value.trim()){const c=e.target.dataset.add;S.tasks.push({id:uid(),cat:c,title:e.target.value.trim(),notes:'',date:null,start:null,dur:30,done:false});render();if(PG)ptasks();$(`[data-add="${c}"]`).focus()}
  return}
 const i=+el.parentNode.dataset.i,b=PG.blocks[i],lst=['ul','ol','todo'];
 if(SL){const L=slItems();
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();SL.s=(SL.s+(e.key=='ArrowDown'?1:L.length-1))%L.length;return slash()}
  if(e.key=='Enter'){e.preventDefault();return pick(L[SL.s][0])}}
 if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();
  if(!b.text&&lst.includes(b.type)){b.type='p';return blocks(i,1)}
  PG.blocks.splice(i+1,0,{type:lst.includes(b.type)?b.type:'p',text:''});blocks(i+1)}
 if(e.key=='Backspace'&&!b.text){e.preventDefault();
  if(b.type!='p'){b.type='p';blocks(i,1)}else if(PG.blocks.length>1){PG.blocks.splice(i,1);blocks(Math.max(0,i-1),1)}}
});
document.addEventListener('input',e=>{
 const el=e.target.closest&&e.target.closest('.bt');if(!el||!PG)return;
 const i=+el.parentNode.dataset.i,b=PG.blocks[i];b.text=el.innerText.replace(/\n$/,'');
 const a=el.parentNode.querySelector('.go');if(a)a.href=url(b.text);
 if(b.text.startsWith('/')){SL={i,q:b.text.slice(1).toLowerCase(),s:0};slash()}else slashClose();
});
// ---- Arrastrar y soltar tareas dentro de la agenda.
let drag=null;
document.addEventListener('dragstart',e=>{const t=e.target.closest('[data-id]');if(t){drag=t.dataset.id;e.dataTransfer.setData('text/plain',drag)}});
document.addEventListener('dragend',()=>document.querySelectorAll('.over').forEach(x=>x.classList.remove('over')));
$('#ct').addEventListener('dragover',e=>{const z=e.target.closest('.col,.mc');if(z){e.preventDefault();document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));z.classList.add('over')}});
$('#ct').addEventListener('drop',e=>{
 const z=e.target.closest('.col,.mc'),t=get(drag);if(!z||!t)return;e.preventDefault();
 t.date=z.dataset.date;
 if(z.classList.contains('col')){const hh=HH(),m=S.set.h0*60+Math.round((e.clientY-z.getBoundingClientRect().top)/hh*4)*15;t.start=Math.max(S.set.h0*60,Math.min(S.set.h1*60-15,m))}
 render();
});
$('#side').addEventListener('dragover',e=>e.preventDefault());
$('#side').addEventListener('drop',e=>{const t=get(drag);if(t){t.date=null;t.start=null;render()}});
// ---- Ventanas de edición compartidas por tareas y actividades.
let PG=null,SL=null;
function showM(h,c){$('#mod').innerHTML=`<div class="bd" id="bd"><div class="md ${c||''}">${h}</div></div>`;$('#bd').onclick=e=>{if(e.target.id=='bd')closeM()}}
function closeM(){$('#mod').innerHTML='';PG=null;SL=null;render()}
function openNewTaskMenu(){
 showM(`<h2>Nueva tarea</h2><p class="new-task-lead">¿Cómo querés agregarla?</p>
 <div class="new-task-options">
  <button class="new-task-option" data-new-choice="saved"><span>📋</span><strong>Seleccionar tarea guardada</strong><small>Elegí una tarea de tus actividades</small></button>
  <button class="new-task-option" data-new-choice="activity"><span>🗂️</span><strong>Crear desde una actividad</strong><small>Elegí la actividad y escribí la tarea</small></button>
  <button class="new-task-option" data-new-choice="general"><span>✦</span><strong>Crear tarea general</strong><small>Una tarea rápida sin organizar</small></button>
 </div><button class="btn" onclick="closeM()">Cancelar</button>`);
}
function openNewTaskChoice(choice){
 if(choice=='saved'){
  if(!S.tasks.length){showM(`<h2>Tareas guardadas</h2><p class="new-task-lead">Todavía no tenés tareas guardadas.</p><button class="btn" data-new-choice="activity">Crear desde una actividad</button><button class="btn" onclick="openNewTaskMenu()">Volver</button>`);return}
  showM(`<h2>Tareas guardadas</h2><p class="new-task-lead">Seleccioná una tarea para editarla o agregarla a tu agenda.</p>
   <div class="saved-task-list">${S.tasks.map(t=>{const c=cat(t.cat);return `<button class="saved-task" data-new-saved="${t.id}"><span>${t.emoji||c.emoji}</span><span><strong>${esc(t.title||'Tarea sin título')}</strong><small>${esc(c.name)}${t.date?' · '+fmt(pd(t.date),{day:'numeric',month:'short'}):''}</small></span><b>›</b></button>`}).join('')}</div>
   <button class="btn" onclick="openNewTaskMenu()">Volver</button>`);
  return;
 }
 if(choice=='activity'&&!S.cats.length){
  showM(`<h2>Crear desde una actividad</h2><p class="new-task-lead">Primero necesitás crear una actividad.</p><button class="btn p" onclick="closeM(); document.getElementById('nc')?.click()">Crear actividad</button><button class="btn" onclick="openNewTaskMenu()">Volver</button>`);return;
 }
 if(choice=='activity'){
  showM(`<h2>Crear desde una actividad</h2>
   <label>Actividad<select id="new-task-category">${S.cats.map(c=>`<option value="${c.id}">${c.emoji} ${esc(c.name)}</option>`).join('')}</select></label>
   <label>Título<input id="new-task-title" placeholder="¿Qué necesitás hacer?" autocomplete="off"></label>
   <div class="row"><label>Duración<select id="new-task-duration">${[15,30,45,60,90,120,180].map(d=>`<option value="${d}" ${d==30?'selected':''}>${d} min</option>`).join('')}</select></label><label>Fecha<input type="date" id="new-task-date" value="${TODAY}"></label></div>
   <div class="modal-actions"><button class="btn" onclick="openNewTaskMenu()">Volver</button><button class="btn p" data-create-task="activity">Crear tarea</button></div>`);
  setTimeout(()=>$('#new-task-title')?.focus(),0);return;
 }
 showM(`<h2>Tarea general</h2>
  <label>Título<input id="new-task-title" placeholder="¿Qué necesitás hacer?" autocomplete="off"></label>
  <div class="row"><label>Duración<select id="new-task-duration">${[15,30,45,60,90,120,180].map(d=>`<option value="${d}" ${d==30?'selected':''}>${d} min</option>`).join('')}</select></label><label>Fecha<input type="date" id="new-task-date" value="${TODAY}"></label></div>
  <div class="modal-actions"><button class="btn" onclick="openNewTaskMenu()">Volver</button><button class="btn p" data-create-task="general">Crear tarea</button></div>`);
 setTimeout(()=>$('#new-task-title')?.focus(),0);
}
function createTaskFromModal(type){
 const title=$('#new-task-title')?.value.trim();
 if(!title){$('#new-task-title')?.focus();return}
 let catId=null;
 if(type=='activity')catId=$('#new-task-category')?.value||S.cats[0]?.id;
 if(type=='general'&&!S.cats.length){
  const c={id:uid(),name:'Personal',emoji:'✳',color:COL[2],blocks:[{type:'p',text:''}]};S.cats.push(c);
 }
 if(type=='general')catId=S.cats[0].id;
 if(!catId)return;
 const t={id:uid(),cat:catId,title,notes:'',date:$('#new-task-date')?.value||TODAY,start:null,dur:+($('#new-task-duration')?.value||30),done:false};
 S.tasks.push(t);save();render();openTask(t.id);
}
function swatches(id,cur){return `<div class="sw" id="${id}">${COL.map(c=>`<button style="--c:${c}" class="${c==cur?'on':''}" data-col="${c}"></button>`).join('')}</div>`}
function bindSw(id,fn){$('#'+id).onclick=e=>{const c=e.target.dataset.col;if(!c)return;$('#'+id).querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.col==c));fn(c)}}
function openTask(id){
 const t=get(id);if(!t)return;
 if(!t.blocks)t.blocks=t.notes?t.notes.split('\n').map(x=>({type:'p',text:x})):[{type:'p',text:''}];
 PG=t;
 showM(`<div class="cover" id="cv"></div><input type="file" id="cf" accept="image/*" hidden>
 <div class="pgh"><input id="pe" value="${esc(t.emoji||cat(t.cat).emoji)}" maxlength="4"><input id="pn" value="${esc(t.title)}" placeholder="Título de la tarea"></div>
 <div class="meta"><label>Actividad<select id="f2">${S.cats.map(c=>`<option value="${c.id}" ${c.id==t.cat?'selected':''}>${c.emoji} ${esc(c.name)}</option>`).join('')}</select></label>
 <label>Duración<select id="f4">${[15,30,45,60,90,120,180].map(d=>`<option ${d==t.dur?'selected':''} value="${d}">${d} min</option>`).join('')}</select></label>
 <label>Fecha<input type="date" id="f9" value="${t.date||''}"></label><label>Hora<input type="time" id="f3" step="900" value="${t.start!=null?hm(t.start):''}"></label></div>
 <div class="swr"><label class="ck"><input type="checkbox" id="f7" ${t.done?'checked':''}> Hecha</label><button class="btn" id="f6">Quitar de la agenda</button><span class="sp"></span><button class="btn d" id="f8">Eliminar</button><button class="btn p" onclick="closeM()">Listo</button></div>
 <div class="lbl">Notas</div><div id="ed"></div>`,'pg');
 $('#pe').oninput=e=>t.emoji=e.target.value;$('#pn').oninput=e=>t.title=e.target.value;
 $('#f2').onchange=e=>t.cat=e.target.value;$('#f4').onchange=e=>t.dur=+e.target.value;
 $('#f9').onchange=e=>{t.date=e.target.value||null;if(!t.date){t.start=null;$('#f3').value=''}};
 $('#f3').onchange=e=>{t.start=e.target.value?toM(e.target.value):null;if(t.start!=null&&!t.date){t.date=S.v.d;$('#f9').value=t.date}};
 $('#f6').onclick=()=>{t.date=null;t.start=null;$('#f9').value='';$('#f3').value=''};
 $('#f7').onchange=e=>t.done=e.target.checked;
 $('#f8').onclick=()=>{S.tasks=S.tasks.filter(x=>x.id!=id);closeM()};
 cover();blocks();
}
function _openTaskOld(id){
 const t=get(id);if(!t)return;
 showM(`<h2>Detalle de tarea</h2>
 <label>Tarea<input id="f1" value="${esc(t.title)}"></label>
 <div class="row"><label>Actividad<select id="f2">${S.cats.map(c=>`<option value="${c.id}" ${c.id==t.cat?'selected':''}>${c.emoji} ${esc(c.name)}</option>`).join('')}</select></label>
 <label>Duración<select id="f4">${[15,30,45,60,90,120,180].map(d=>`<option ${d==t.dur?'selected':''} value="${d}">${d} min</option>`).join('')}</select></label></div>
 <div class="row"><label>Fecha<input type="date" id="f9" value="${t.date||''}"></label><label>Hora<input type="time" id="f3" step="900" value="${t.start!=null?hm(t.start):''}"></label></div>
 <button class="btn" id="f6">Quitar de la agenda</button>
 <label>Notas<textarea id="f5" rows="4" placeholder="Detalles, links, pendientes…">${esc(t.notes)}</textarea></label>
 <label style="flex-direction:row;align-items:center;gap:8px;color:var(--tx);font-size:1em"><input type="checkbox" id="f7" style="width:auto" ${t.done?'checked':''}> Hecha</label>
 <div class="row"><button class="btn d" id="f8">Eliminar</button><button class="btn p" onclick="closeM()">Listo</button></div>`);
 $('#f1').oninput=e=>t.title=e.target.value;$('#f2').onchange=e=>t.cat=e.target.value;$('#f4').onchange=e=>t.dur=+e.target.value;
 $('#f9').onchange=e=>{t.date=e.target.value||null;if(!t.date){t.start=null;$('#f3').value=''}};
 $('#f3').onchange=e=>{t.start=e.target.value?toM(e.target.value):null;if(t.start!=null&&!t.date){t.date=S.v.d;$('#f9').value=t.date}};
 $('#f6').onclick=()=>{t.date=null;t.start=null;$('#f9').value='';$('#f3').value=''};
 $('#f5').oninput=e=>t.notes=e.target.value;$('#f7').onchange=e=>t.done=e.target.checked;
 $('#f8').onclick=()=>{S.tasks=S.tasks.filter(x=>x.id!=id);closeM()};
}
// ---- Editor de contenido por bloques: conserva el menú de comandos '/'.
const TY=[['p','Texto','Aa'],['h1','Título 1','H1'],['h2','Título 2','H2'],['ul','Lista con viñetas','•'],['ol','Lista numerada','1.'],['todo','Lista de tareas','☑'],['quote','Cita','❝'],['link','Enlace','🔗'],['hr','Separador','—']];
function openPage(id){
 PG=cat(id);if(!PG.blocks)PG.blocks=[{type:'p',text:''}];
 showM(`<div class="cover" id="cv"></div><input type="file" id="cf" accept="image/*" hidden><div class="pgh"><input id="pe" value="${PG.emoji}" maxlength="4"><input id="pn" value="${esc(PG.name)}" placeholder="Nombre"></div>
 <div class="swr"><span class="sp"></span><button class="btn d" id="px">Eliminar</button><button class="btn p" onclick="closeM()">Listo</button></div><div class="lbl">Tareas</div><div class="ptl"><div id="ptl"></div><input placeholder="＋ Agregar tarea…" data-add="${PG.id}" style="width:100%;border:0;background:none;padding:9px 4px;outline:0"></div><div class="lbl">Notas</div><div id="ed"></div>`,'pg');
 cover();$('#pe').oninput=e=>PG.emoji=e.target.value||'•';$('#pn').oninput=e=>PG.name=e.target.value;
 ptasks();
 $('#px').onclick=e=>{if(S.cats.length<2)return;if(!e.target.dataset.s){e.target.dataset.s=1;e.target.textContent='¿Seguro?';return}
  S.tasks=S.tasks.filter(t=>t.cat!=PG.id);S.cats=S.cats.filter(c=>c.id!=PG.id);closeM()};
 blocks();
}
function cover(){const c=$('#cv');if(!c)return;c.style.backgroundImage=PG.cover?`url("${PG.cover}")`:'';
 c.innerHTML=`${PG.cover?'':'<span class="hint">Subí una imagen, arrastrala, pegala o agregá un enlace</span>'}<button class="btn" data-cv="add">🖼️ ${PG.cover?'Cambiar':'Subir desde PC'}</button><button class="btn" data-cv="url">↗ Usar enlace</button>${PG.cover?'<button class="btn" data-cv="del">Quitar</button>':''}`}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-cv]');if(!x||!PG)return;if(x.dataset.cv=='del'){delete PG.cover;cover();save()}
 else if(x.dataset.cv=='url'){
   const value=prompt('Pegá la URL directa de una imagen (https://…)');
   if(value===null)return;
   const trimmed=value.trim();
   if(!/^https?:\/\//i.test(trimmed)){alert('Ingresá un enlace válido que comience con https:// o http://');return}
   PG.cover=trimmed;cover();save();
 }else $('#cf').click()});
document.addEventListener('change',e=>{if(e.target.id!='cf'||!PG)return;const f=e.target.files[0];if(!f)return;const im=new Image(),r=new FileReader();
 im.onload=()=>{const w=Math.min(1000,im.width),cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(im.height*w/im.width);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);PG.cover=cv.toDataURL('image/jpeg',.78);cover();save()};
 r.onload=()=>{im.src=r.result};r.readAsDataURL(f)});
function loadCover(f){if(!f||!/^image\//.test(f.type)||!PG)return;const im=new Image(),r=new FileReader();
 im.onload=()=>{const w=Math.min(1000,im.width),cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(im.height*w/im.width);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);PG.cover=cv.toDataURL('image/jpeg',.78);cover();save()};
 r.onload=()=>{im.src=r.result};r.readAsDataURL(f)}
document.addEventListener('paste',e=>{if(!PG)return;const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();loadCover(it.getAsFile())}});
document.addEventListener('dragover',e=>{if(PG&&e.target.closest&&e.target.closest('#cv'))e.preventDefault()});
document.addEventListener('drop',e=>{if(PG&&e.target.closest&&e.target.closest('#cv')){e.preventDefault();loadCover(e.dataTransfer.files[0])}});
function ptasks(){$('#ptl').innerHTML=S.tasks.filter(t=>t.cat==PG.id).map(t=>`<div class="prow"><input data-tt="${t.id}" value="${esc(t.title)}"><select data-dur="${t.id}">${[15,30,45,60,90,120,180].map(d=>`<option value="${d}" ${d==t.dur?'selected':''}>${d} min</option>`).join('')}</select><button data-del="${t.id}" title="Eliminar">✕</button></div>`).join('')}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.tt;if(k)get(k).title=e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.dur;if(k)get(k).dur=+e.target.value});
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-del]');if(x&&PG){S.tasks=S.tasks.filter(t=>t.id!=x.dataset.del);ptasks();render()}});
function blocks(f,end){
 let n=0;
 $('#ed').innerHTML=PG.blocks.map((b,i)=>{
  n=b.type=='ol'?n+1:0;
  if(b.type=='hr')return `<div class="b" data-i="${i}"><hr></div>`;
  const m=b.type=='todo'?`<input type="checkbox" class="chk" data-td="${i}" ${b.done?'checked':''}>`:`<span class="bm">${{ul:'•',ol:n+'.',link:'🔗'}[b.type]||''}</span>`;
  return `<div class="b" data-i="${i}">${m}<div class="bt ${b.type} ${b.done?'dn':''}" contenteditable="plaintext-only" data-ph="${b.type=='p'?'Escribí “/” para ver opciones':'Escribí algo…'}">${esc(b.text)}</div>${b.type=='link'?`<a class="go" target="_blank" rel="noopener noreferrer" href="${esc(url(b.text))}">↗</a>`:''}</div>`}).join('');
 if(f!=null){const el=$(`.b[data-i="${f}"] .bt`);if(el){el.focus();if(end){const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}}}
}
const slItems=()=>TY.filter(t=>t[1].toLowerCase().includes(SL.q));
function slash(){slashClose(1);const L=slItems();if(!L.length){SL=null;return}
 SL.s=Math.min(SL.s,L.length-1);
 $(`.b[data-i="${SL.i}"]`).insertAdjacentHTML('beforeend',`<div class="sl">${L.map((t,k)=>`<div class="si ${k==SL.s?'on':''}" data-ty="${t[0]}"><span>${t[2]}</span>${t[1]}</div>`).join('')}</div>`)}
function slashClose(keep){const m=$('.sl');if(m)m.remove();if(!keep)SL=null}
function pick(ty){const i=SL.i,b=PG.blocks[i];b.type=ty;b.text='';SL=null;
 if(ty=='hr'){PG.blocks.splice(i+1,0,{type:'p',text:''});blocks(i+1)}else blocks(i)}
// ---- Preferencias visuales y configuración de agenda.
function openCfg(){
 const s=S.set,seg=(k,o)=>`<div class="mseg">${o.map(([v,l])=>`<button data-k="${k}" data-v="${v}" class="${s[k]==v?'on':''}">${l}</button>`).join('')}</div>`;
 const hs=k=>`<select data-hs="${k}">${Array.from({length:25},(_,i)=>`<option value="${i}" ${s[k]==i?'selected':''}>${pad(i)}:00</option>`).join('')}</select>`;
 showM(`<h2>Personalizar</h2><label>Tema</label>${seg('theme',[['auto','Auto'],['light','Claro'],['dark','Negro']])}
 <label>Color principal (toda la paleta se arma con este color)</label>${swatches('a1',s.accent)}<input type="color" id="a2" value="${s.accent}" style="width:100%;height:40px;padding:2px">
 <label>Densidad</label>${seg('dens',[['c','Cómoda'],['k','Compacta']])}
 <label>Tamaño de texto</label>${seg('size',[['s','Chico'],['m','Medio'],['l','Grande']])}
 <div class="row"><label>El día empieza${hs('h0')}</label><label>El día termina${hs('h1')}</label></div>
 <label>Portada: imágenes del carrusel</label><div id="carousel-editor">${(s.carousel||[]).map((it,i)=>`<div class="carousel-edit-row"><span>Imagen ${i+1}</span><input data-caption="${i}" value="${esc(it.caption||'')}" placeholder="Texto de portada"><button class="btn d" data-remove-slide="${i}">Quitar</button></div>`).join('')}</div><div class="row"><button class="btn" id="add-slide-file">＋ Subir imagen</button><button class="btn" id="add-slide-url">＋ Agregar URL</button></div><input type="file" id="slide-file" accept="image/*" hidden><button class="btn" id="hz">${s.hero?'Ocultar':'Mostrar'} portada</button><button class="btn" id="rs">Vaciar agenda</button><button class="btn p" onclick="closeM()">Listo</button>`);
 $('#mod').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;S.set[b.dataset.k]=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));style()};
 bindSw('a1',c=>{S.set.accent=c;$('#a2').value=c;style()});
 $('#a2').oninput=e=>{S.set.accent=e.target.value;document.querySelectorAll('#a1 button').forEach(b=>b.classList.remove('on'));style()};
 $('#hz').onclick=()=>{S.set.hero=!S.set.hero;closeM()};
 $('#add-slide-file').onclick=()=>$('#slide-file').click();
 $('#slide-file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.set.carousel.push({src:r.result,caption:f.name.replace(/\.[^.]+$/,'')});save();openCfg()};r.readAsDataURL(f)};
 $('#add-slide-url').onclick=()=>{const u=prompt('URL directa de la imagen (https://)');if(!u)return;if(!/^https?:\/\//i.test(u)){alert('Ingresá una URL http o https');return}S.set.carousel.push({src:u,caption:'Un día a la vez.'});save();openCfg()};
 $('#carousel-editor').onclick=e=>{const b=e.target.closest('[data-remove-slide]');if(b){S.set.carousel.splice(+b.dataset.removeSlide,1);if(!S.set.carousel.length)S.set.carousel=JSON.parse(JSON.stringify(DEF.set.carousel));save();openCfg()}};
 $('#carousel-editor').oninput=e=>{const i=e.target.dataset.caption;if(i!=null&&S.set.carousel[i]){S.set.carousel[i].caption=e.target.value;save()}};
 $('#mod').onchange=e=>{const k=e.target.dataset.hs;if(!k)return;S.set[k]=+e.target.value;if(S.set.h1<=S.set.h0)S.set.h1=Math.min(24,S.set.h0+1)};
 $('#rs').onclick=()=>{S.tasks.forEach(t=>{t.date=null;t.start=null});closeM()};
}
$('#nav-contact').addEventListener('click',()=>setTimeout(()=>{$('#main-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false')},0));


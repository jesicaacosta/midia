// Funcionalidades de interfaz: portada, hoy, actividades, agenda, editor y preferencias.
// Módulos de producto: portada, panel diario y navegación. Cada módulo expone funciones pequeñas
// y consume el estado compartido; esta separación permite migrarlos a archivos ES Modules al desplegar.
const UI={active:'today',slide:0};
function renderCarousel(){
 const slides=S.set.carousel||[];const shell=$('#carousel-shell');
 shell.hidden=!S.set.hero||!slides.length;if(!slides.length)return;
 UI.slide=((UI.slide%slides.length)+slides.length)%slides.length;
 const item=slides[UI.slide];$('#carousel-image').src=item.src;$('#carousel-image').alt=item.alt||'Imagen de portada';
 $('#carousel-caption').textContent=item.caption||'Un día a la vez.';
 $('#carousel-dots').innerHTML=slides.map((_,i)=>`<button class="carousel-dot ${i===UI.slide?'active':''}" data-slide="${i}" aria-label="Mostrar imagen ${i+1}"></button>`).join('');
}
function renderToday(){
 const date=pd(TODAY),tasks=S.tasks.filter(t=>t.date===TODAY).sort((a,b)=>(a.start??1440)-(b.start??1440));
 const pending=tasks.filter(t=>!t.done),done=tasks.filter(t=>t.done);
 $('#today').innerHTML=`<div class="today-head"><div><span class="section-kicker">${fmt(date,{weekday:'long'}).toUpperCase()}</span><h2>Hoy, ${fmt(date,{day:'numeric',month:'long'})}</h2><p>${tasks.length?`${done.length} de ${tasks.length} tareas completadas`:'Un espacio para lo que importa hoy.'}</p></div><button class="btn p" id="quick-add">＋ Nueva tarea</button></div>
 ${tasks.length?`<div class="today-progress"><span style="width:${tasks.length?done.length/tasks.length*100:0}%"></span></div><div class="today-list">${pending.map(t=>todayTask(t)).join('')}${done.length?`<div class="today-done-label">COMPLETADAS</div>${done.map(t=>todayTask(t)).join('')}`:''}</div>`:`<div class="today-empty"><div class="empty-mark">✳</div><h3>Tu día empieza acá</h3><p>Cuando agregues una tarea y le asignes la fecha de hoy, va a aparecer en esta lista. También podés crear una tarea rápida.</p><button class="btn p" id="quick-add-empty">＋ Agregar mi primera tarea</button></div>`}`;
}
function todayTask(t){const c=cat(t.cat);return `<article class="today-task ${t.done?'is-done':''}"><input type="checkbox" class="today-check" data-ck="${t.id}" ${t.done?'checked':''} aria-label="Marcar ${esc(t.title)} como ${t.done?'pendiente':'completada'}"><button class="today-task-main" data-open="${t.id}"><span class="task-category">${c.emoji} ${esc(c.name)}</span><strong>${esc(t.title||'Tarea sin título')}</strong><small>${t.start!=null?hm(t.start)+' · ':''}${t.dur} min</small></button><button class="task-more" data-open="${t.id}" aria-label="Editar tarea">···</button></article>`}
function createQuickTask(){
 openNewTaskMenu();
}
function setPane(id){UI.active=id;document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id===id));document.querySelectorAll('#main-nav [data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===id));$('#main-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false');}
function render(){
 style();save();renderToday();renderCarousel();
 // El footer toma sus enlaces de CREATOR; no se muestran enlaces vacíos.
 $('#creator-name').textContent=CREATOR.name;
 $('#footer-year').textContent=new Date().getFullYear();
 [['website','creator-web','Sitio web'],['instagram','creator-instagram','Instagram'],['linkedin','creator-linkedin','LinkedIn']].forEach(([key,id])=>{
   const a=$('#'+id),value=CREATOR[key];
   if(value){a.href=url(value);a.target='_blank';a.rel='noopener noreferrer';a.hidden=false}
   else a.hidden=true;
 });
 $('#side').innerHTML='<div class="section-intro"><span class="section-kicker">TU ORGANIZACIÓN</span><h2>Actividades</h2><p>Agrupá tus tareas por áreas de tu vida.</p></div>'+S.cats.map(c=>{const ts=S.tasks.filter(t=>t.cat==c.id);
  return `<div class="cat"><div class="ch" data-pg="${c.id}"><span class="em">${c.emoji}</span><span>${esc(c.name)}</span><small>${ts.filter(t=>!t.done).length}</small><span class="sp"></span><span class="arr">Abrir ›</span></div>`+
  ts.map(t=>`<div class="t ${t.done?'done':''}" draggable="true" data-id="${t.id}"><span class="n" data-open="${t.id}">${esc(t.title)}</span>${t.date?`<span class="tm">${fmt(pd(t.date),{day:'numeric',month:'short'})}${t.start!=null?' '+hm(t.start):''}</span>`:''}</div>`).join('')+
  `${ts.length?'':'<div class="t" style="color:var(--mu);cursor:default">Sin tareas todavía</div>'}</div>`}).join('')+`<button class="newcat" id="nc">＋ Nueva actividad</button>`;
 const v=S.v,d=pd(v.d),M={day:'Día',week:'Semana',month:'Mes',year:'Año'};
 const lab={day:fmt(d,{weekday:'long',day:'numeric',month:'long'}),week:fmt(mon(d),{day:'numeric',month:'short'})+' – '+fmt(add(mon(d),6),{day:'numeric',month:'short'}),month:fmt(d,{month:'long',year:'numeric'}),year:d.getFullYear()}[v.m];
 $('#tb').innerHTML=`<div class="seg">${Object.entries(M).map(([k,l])=>`<button data-m="${k}" class="${k==v.m?'on':''}">${l}</button>`).join('')}</div><div class="nv"><button data-nav="-1">‹</button><button data-nav="0">Hoy</button><button data-nav="1">›</button></div><h2>${lab}</h2>`;
 $('#vw').innerHTML={day:()=>tl([d],0),week:()=>tl([0,1,2,3,4,5,6].map(i=>add(mon(d),i)),640),month,year}[v.m]();
 const tot=S.tasks.length,dn=S.tasks.filter(t=>t.done).length;$('#pt').textContent=dn+' de '+tot+' hechas';
}
function tl(dates,mw){
 const h0=S.set.h0,h1=S.set.h1,hh=HH(),H=(h1-h0)*hh;
 let lab='',head='',cols='';
 for(let h=h0;h<=h1;h++)lab+=`<div class="hl" style="top:${(h-h0)*hh}px">${pad(h)}:00</div>`;
 const nm=new Date().getHours()*60+new Date().getMinutes();
 dates.forEach(d=>{const k=ds(d),ts=S.tasks.filter(t=>t.date==k);
  head+=`<div class="dh ${k==TODAY?'td':''}" data-go="${k}">${fmt(d,{weekday:'short'})} <span>${d.getDate()}</span>${ts.filter(t=>t.start==null).map(t=>chip(t,1)).join('')}</div>`;
  const sch=ts.filter(t=>t.start!=null).sort((a,b)=>a.start-b.start),cs=[];
  sch.forEach(t=>{let i=0;while(cs[i]>t.start)i++;cs[i]=t.start+t.dur;t._c=i});
  let cd=sch.map(t=>{const c=cat(t.cat),n=Math.max(1,...sch.filter(o=>o.start<t.start+t.dur&&o.start+o.dur>t.start).map(o=>o._c+1));
   return `<div class="card ${t.done?'done':''}" draggable="true" data-id="${t.id}" data-open="${t.id}" style="top:${(t.start-h0*60)/60*hh}px;height:${Math.max(t.dur/60*hh-2,22)}px;left:calc(${t._c*100/n}% + 3px);width:calc(${100/n}% - 6px)"><input type="checkbox" class="chk" data-ck="${t.id}" ${t.done?'checked':''}><b>${t.emoji||c.emoji} ${esc(t.title)}</b><small>${hm(t.start)}–${hm(t.start+t.dur)}</small></div>`}).join('');
  if(k==TODAY&&nm>=h0*60&&nm<=h1*60)cd+=`<div class="now" style="top:${(nm-h0*60)/60*hh}px"></div>`;
  cols+=`<div class="col" data-date="${k}" style="height:${H}px">${cd}</div>`});
 return `<div class="tlh" style="--mw:${mw}px"><div class="s48"></div>${head}</div><div class="tlb" style="--mw:${mw}px"><div class="hls" style="height:${H}px">${lab}</div>${cols}</div>`;
}
function month(){
 const d=pd(S.v.d),st=mon(new Date(d.getFullYear(),d.getMonth(),1));
 let h='<div class="mh">'+['L','M','X','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')+'</div><div class="mg">';
 for(let i=0;i<42;i++){const c=add(st,i),k=ds(c),ts=S.tasks.filter(t=>t.date==k).sort((a,b)=>(a.start??-1)-(b.start??-1));
  h+=`<div class="mc ${c.getMonth()!=d.getMonth()?'of':''} ${k==TODAY?'td':''}" data-date="${k}" data-go="${k}"><span>${c.getDate()}</span>${ts.slice(0,3).map(t=>chip(t)).join('')}${ts.length>3?`<small>+${ts.length-3} más</small>`:''}</div>`}
 return h+'</div>';
}
function year(){
 const y=pd(S.v.d).getFullYear();let h='<div class="yg">';
 for(let m=0;m<12;m++){const f=new Date(y,m,1),n=new Date(y,m+1,0).getDate();
  h+=`<div class="ym"><h4 data-gm="${y}-${pad(m+1)}-01">${fmt(f,{month:'long'})}</h4><div class="yd">`+'<i></i>'.repeat((f.getDay()+6)%7);
  for(let i=1;i<=n;i++){const k=y+'-'+pad(m+1)+'-'+pad(i),c=S.tasks.filter(t=>t.date==k).length;
   h+=`<u data-go="${k}" class="${k==TODAY?'td':''}" style="${c?`background:color-mix(in srgb,var(--ac) ${Math.min(22+c*18,85)}%,transparent)`:''}">${i}</u>`}
  h+='</div></div>'}
 return h+'</div>';
}

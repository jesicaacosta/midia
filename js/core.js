// Estado, configuración, persistencia y utilidades compartidas.

// Datos públicos del creador. Completar antes de publicar la aplicación.
// Arquitectura del cliente: configuración, utilidades, estado/persistencia, módulos de UI, agenda, edición y eventos delegados.
const CREATOR = {
  name: 'Klyro Ar',
  website: 'https://klyroar.github.io',
  instagram: 'https://www.instagram.com/klyro.ar',
};

// Paleta base y utilidades compartidas de la interfaz.
const COL=['#c8714a','#d0a24a','#7a9a7e','#5f9aa0','#6f8fb0','#a07fa8','#d98c8c','#8b7f6d'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mon=d=>add(d,-((d.getDay()+6)%7));
const fmt=(d,o)=>d.toLocaleDateString('es-AR',o);
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const toM=v=>{const[a,b]=v.split(':');return +a*60+ +b};
const TODAY=ds(new Date());
const url=u=>/^https?:\/\//i.test(u.trim())?u.trim():'https://'+u.trim();
const DEF={cats:[],tasks:[],set:{theme:'auto',accent:COL[0],dens:'c',size:'m',h0:6,h1:23,hero:true,carousel:[{src:(document.body.dataset.page==='today'?'assets':'../assets')+'/images/default-carousel.png',caption:'Un día a la vez.'}]},v:{m:'day',d:TODAY}};
// Persistencia local de esta versión: los datos quedan en este navegador/dispositivo.
// Para producción será necesario incorporar autenticación, base de datos y sincronización.
let S;
try{S=JSON.parse(localStorage.getItem('miDia5')||'null')}catch(e){}
S=S||JSON.parse(JSON.stringify(DEF));
S.set=Object.assign({},DEF.set,S.set);S.set.carousel=Array.isArray(S.set.carousel)&&S.set.carousel.length?S.set.carousel:JSON.parse(JSON.stringify(DEF.set.carousel));S.v=S.v||{m:'day',d:TODAY};
S.tasks.forEach(t=>{if(t.date===undefined)t.date=t.start!=null?TODAY:null});
const save=()=>{try{localStorage.setItem('miDia5',JSON.stringify(S))}catch(e){}};
const cat=id=>S.cats.find(c=>c.id==id)||S.cats[0]||{color:COL[7],emoji:'•',name:'?'};
const get=id=>S.tasks.find(t=>t.id==id);
const HH=()=>S.set.dens=='c'?60:44;

function hsl(x){const r=parseInt(x.slice(1,3),16)/255,g=parseInt(x.slice(3,5),16)/255,b=parseInt(x.slice(5,7),16)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let h=0;if(d){h=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4;h=Math.round(h*60)}return[h,d?d/(1-Math.abs(2*l-1)):0,l]}
const dk=()=>S.set.theme=='dark'||(S.set.theme=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);
function style(){
 const r=document.documentElement,s=S.set,[h,sa,l]=hsl(s.accent),D=dk(),sl=Math.min(sa*100,60),f=(a,b,o)=>`hsl(${h} ${Math.round(sl*a)}% ${b}%${o?' / '+o:''})`,v=(k,x)=>r.style.setProperty(k,x);
 r.removeAttribute('data-theme');r.style.colorScheme=D?'dark':'light';v('--on',l>.62?'#1a1a1a':'#fff');
 v('--bg',D?'#202520':'#f5f4ef');v('--sf',D?'#292f29':'#fffefa');v('--s2',D?'#343b34':'#efeee8');v('--ln',D?'#414a41':'#e4e3da');v('--tx',D?'#edf0e8':'#292f29');v('--mu',D?'#a9b1a4':'#777e73');
 v('--sh',D?'0 8px 28px #0003':'0 5px 18px #33321b0b');
 r.style.setProperty('--ac',s.accent);r.style.setProperty('--hh',HH()+'px');
 r.style.setProperty('--pd',(s.dens=='c'?12:8)+'px');
 r.style.setProperty('--fs',{s:'13px',m:'15px',l:'18px'}[s.size]);
}
const chip=(t,cb)=>`<span class="chip" data-open="${t.id}" style="${t.done?'text-decoration:line-through;opacity:.6':''}">${cb?`<input type="checkbox" class="chk" data-ck="${t.id}" ${t.done?'checked':''}>`:''}${t.start!=null?hm(t.start)+' ':''}${esc(t.title)}</span>`;

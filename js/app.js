// Punto de entrada de Mi Día. Los módulos se cargan en orden desde cada página.
document.addEventListener('DOMContentLoaded',()=>{
  render();
  const page=document.body.dataset.page;
  if(page==='settings') openCfg();
  if(page==='contact') { const el=document.getElementById('contact-page'); if(el) el.hidden=false; const put=(id,value)=>{const a=document.getElementById(id);if(!a)return;if(value){a.href=url(value);a.textContent=value;a.target='_blank';a.rel='noopener noreferrer';a.hidden=false}else a.hidden=true}; document.getElementById('contact-name').textContent=CREATOR.name; put('contact-web',CREATOR.website); put('contact-instagram',CREATOR.instagram); put('contact-linkedin',CREATOR.linkedin); }
  setInterval(()=>{if(!$('#mod').innerHTML)render()},60000);
});


(() => {
 const route=document.querySelector('.academyRoute');
 if(!route)return;
 const trigger=route.querySelector('summary');
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&route.open){route.open=false;trigger.focus();}
 });
 document.addEventListener('click',event=>{
  if(route.open&&!route.contains(event.target))route.open=false;
 });
 route.addEventListener('click',event=>{
  if(event.target.closest('a[href]'))route.open=false;
 });
})();

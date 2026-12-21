(()=>{
 const bar=document.querySelector('.academyPagebar');
 if(!bar)return;
 const code=bar.querySelector('.academyPageCode'),title=bar.querySelector('.academyPageTitle');
 const main=document.querySelector('main');
 const revision=bar.querySelector('.academyRevision'),defaultRevision=revision?.textContent.trim();
 const prefix=bar.dataset.defaultCode.split('-')[0];
 const data=main.querySelectorAll('[data-locate]');
 const lastVideo=prefix==='VIDEO'?Array.from(main.querySelectorAll('.lesson[data-locate]')).at(-1):null;
 const fieldMenu=main.querySelector('.fieldIndex details');
 if(fieldMenu&&matchMedia('(max-width: 740px)').matches){
  fieldMenu.open=false;
  fieldMenu.addEventListener('click',event=>{if(event.target.closest('a[href^="#"]'))fieldMenu.open=false;});
 }
 const anchors=Object.fromEntries(Array.from(main.querySelectorAll('[data-work-anchor]')).map(el=>[el.dataset.workAnchor,el]));
 const pbx={progress:'進度與重練',course:'課程路線',map:'設備架構',read:'圖文教材',lab:'離線操作台',quiz:'章節測驗',change:'改號練習',swap:'對調練習',fault:'故障查修',manual:'新人工作手冊',final:'總複習',jobs:'模擬工單',checks:'實戰考核'};
 // Use the sticky bar's height at this viewport for stage links and scroll tracking.
 function measureBar(){
  main.style.setProperty('--academy-anchor-offset',Math.ceil(bar.getBoundingClientRect().height)+12+'px');
 }
 measureBar();
 if(window.ResizeObserver)new ResizeObserver(()=>{measureBar();queue();}).observe(bar);
 let pending=false;
 function update(){
  pending=false;
  const hash=location.hash.slice(1);
  let c=bar.dataset.defaultCode,t=bar.dataset.defaultTitle,v=defaultRevision;
  if(prefix==='PBX'&&['/pbx/','/sgut-academy-public/pbx/'].includes(location.pathname)){
   const key=hash.split('/')[0];const h=main.querySelector('h1, h2');
   if(key.startsWith('wb-')){c='PBX-WB';t=main.querySelector('.wb-title')?.textContent.trim()||'白板互動課';}
   else if(key){c='PBX-'+key.toUpperCase();t=h?.textContent.trim()||pbx[key]||t;if(hash.includes('/'))c+='-'+hash.split('/')[1].toUpperCase();}
  } else {
   const barBottom=bar.getBoundingClientRect().bottom;
   const top=barBottom+34;
   const scroller=document.scrollingElement;
   const atBottom=scroller&&Math.ceil(scroller.scrollTop+scroller.clientHeight)>=scroller.scrollHeight-2;
   let active=null;
   for(const block of data){const target=block.dataset.workAnchor?document.getElementById(block.dataset.workAnchor):block;
    if(!target)continue;
    const r=target.getBoundingClientRect();
    if(r.top<=top&&r.bottom>barBottom)active=block;
   }
   const hashBlock=document.getElementById(hash);
   if(hashBlock?.dataset.locate){const r=hashBlock.getBoundingClientRect();if((r.top<=top+24||atBottom&&r.top<innerHeight-30)&&r.bottom>top)active=hashBlock;}
   // At the end of the video index the last card can still sit below the top reading line.
   const nearVideoEnd=lastVideo&&scroller&&scroller.scrollHeight-scroller.scrollTop-scroller.clientHeight<=48;
   if(nearVideoEnd){
    const r=lastVideo.getBoundingClientRect();
    if(r.top<innerHeight-30&&r.bottom>barBottom)active=lastVideo;
   }
   if(!active&&anchors[hash]&&window.scrollY===0)active=anchors[hash];
   if(!active&&main.dataset.courseActiveCode){c=main.dataset.courseActiveCode;t=main.dataset.courseActiveTitle||t;}
   if(active){c=active.dataset.locate;t=active.dataset.title;v=active.dataset.revision||v;}
  }
  if(code.textContent!==c)code.textContent=c;
  if(title.textContent!==t)title.textContent=t;
  if(revision&&v&&revision.textContent!==v){revision.textContent=v;revision.setAttribute('aria-label',(v===defaultRevision?'網站版本 ':'章節版本 ')+v);}
 }
 function queue(){if(!pending){pending=true;requestAnimationFrame(update);}}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);
 window.addEventListener('hashchange',queue);
 main.addEventListener('academy:chapter',queue);
 if(lastVideo)main.addEventListener('toggle',queue,true);
 if(prefix==='PBX'&&['/pbx/','/sgut-academy-public/pbx/'].includes(location.pathname))new MutationObserver(queue).observe(main,{childList:true,subtree:true});
 queue();
})();

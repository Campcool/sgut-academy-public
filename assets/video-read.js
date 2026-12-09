
(() => {
 function openChapter(){
  const key=location.hash.slice(1);
  if(!/^(?:PBX|AC|NVR)-V1[1-6]$/.test(key))return;
  const chapter=document.getElementById(key);
  const transcript=chapter?.querySelector('details');
  if(!transcript)return;
  transcript.open=true;
  requestAnimationFrame(()=>chapter.scrollIntoView({block:'start',behavior:'instant'}));
 }
 window.addEventListener('hashchange',openChapter);
 openChapter();
})();

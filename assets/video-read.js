(() => {
 const filter=document.getElementById('video-filter');
 const count=document.getElementById('video-count');
 const lessons=[...document.querySelectorAll('article.lesson')];
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 function apply(){
  const q=clean(filter.value);
  let n=0;
  for(const lesson of lessons){
   lesson.hidden=!!q&&!clean(lesson.textContent).includes(q);
   if(!lesson.hidden)n++;
   else lesson.querySelector('video')?.pause();
  }
  count.textContent=q?(n?'符合 '+n+' 支':'查無影片，請縮短關鍵字或改用全站搜尋。'):'';
 }
 filter?.addEventListener('input',apply);
 function openChapter(){
  const chapter=document.getElementById(location.hash.slice(1));
  if(!chapter)return;
  if(filter?.value){filter.value='';apply()}
  if(!chapter.matches('article.lesson'))return;
  const transcript=chapter.querySelector('details');
  if(transcript)transcript.open=true;
  requestAnimationFrame(()=>chapter.scrollIntoView({block:'start',behavior:'instant'}));
 }
 window.addEventListener('hashchange',openChapter);
 document.addEventListener('click',e=>{
  if(e.target.closest('a')?.hash===location.hash && location.hash)openChapter();
 });
 openChapter();
})();

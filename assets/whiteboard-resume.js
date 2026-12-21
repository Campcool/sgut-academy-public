(()=>{'use strict';
 const area=document.getElementById('wb-resume');
 if(!area)return;
 const systems={pbx:['PBX','pbx-',9],door:['門禁','ac-',9],nvr:['NVR','nvr-',15]};
 function showResume(){
  area.replaceChildren();
  for(const [kind,[label,prefix,total]] of Object.entries(systems)){
   try{
    const entry=JSON.parse(localStorage.getItem('sgut-wb-last-'+kind));
    if(!entry||typeof entry.slug!=='string'||!entry.slug.startsWith(prefix)||!/^[a-z0-9-]{1,90}$/.test(entry.slug)||!Number.isInteger(entry.n)||entry.n<1||entry.n>total)continue;
    const a=document.createElement('a');
    a.className='entryTextLink';
    a.href='/sgut-academy-public/'+kind+'/#wb-'+entry.slug;
    a.textContent=label+'：回到上次的白板第 '+entry.n+' 課';
    area.append(a);
   }catch{}
  }
  area.hidden=area.childElementCount===0;
 }
 showResume();
 window.addEventListener('pageshow',showResume);
})();

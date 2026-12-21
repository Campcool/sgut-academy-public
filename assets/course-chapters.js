(()=>{'use strict';
const base='/sgut-academy-public/',kind=document.documentElement.dataset.academy,main=document.querySelector('main');
if(!main||!['pbx','door','nvr'].includes(kind))return;
const pbx=kind==='pbx', home=pbx?'course':'chapter-index', title={pbx:'PBX 電話系統',door:'中保門禁',nvr:'監控 NVR'}[kind];
const groups=['系統架構','接線原理','設定與查修','模擬實作','測驗驗收'];
const items={
 pbx:[
 [['lesson-map','分機與電話交換機']],
 [['lesson-wiring','沿著分機線找設備']],
 [['application','查證分機與移機'],['read','OM 指令與判斷'],['lesson-change','改號、群組與手機轉接'],['lesson-swap','分機對調'],['lesson-fault','電話異常交接']],
 [['jobs','引導工單'],['lab','空號查詢練習'],['practice-ren','同埠改號練習'],['practice-pair','對調與移機練習'],['practice-incident','查修交接練習'],['practice-failedTrial','試撥失敗處理']],
 [['checks','開卷工單考核'],['quiz','章末測驗'],['final','綜合測驗']]
 ],
 door:[
 [['system-map','刷卡到開門'],['architecture','控制、放行與回報']],
 [['three-devices','控制器、I/O 與讀卡機'],['doors','一般門、滑門與門磁'],['mag-lock','磁力鎖'],['bolt-lock','陽極鎖']],
 [['events','刷卡與門況查修'],['new-basic','新人基本門禁'],['new-reference','新人權限比照'],['history-person','按工號查紀錄'],['history-door','按門別查紀錄'],['batch-grants','分批授權與核對'],['new-reader','讀卡機交接'],['handoff','回報與交接']],
 [['records','唯讀查核'],['onboarding','新人報到'],['batch-work','批次清冊'],['device-work','設備查核']],
 [['records','唯讀查核'],['onboarding','新人報到'],['batch-work','批次清冊'],['device-work','設備查核']]
 ],
 nvr:[
 [['system-map','IPC、PoE、NVR、CMS'],['architecture','影像、供電與儲存']],
 [['network','IP、LAN、WAN'],['poe','PoE 供電與資料']],
 [['recorder-basics','NVR 操作'],['ipc-basics','IPC 操作'],['enroll-camera','新增 IPC'],['replace-camera','更換 IPC'],['cms-access','CMS 權限'],['playback','回放定位'],['export','匯出與驗檔'],['location-map','沿圖找主機與 PoE'],['inventory','設備一覽']],
 [['midnight','跨午夜回放'],['ipc-work','IPC 新增和更換'],['cms-work','CMS 權限'],['poe-work','PoE 與清冊查修']],
 [['midnight','跨午夜回放'],['ipc-work','IPC 新增和更換'],['cms-work','CMS 權限'],['poe-work','PoE 與清冊查修']]
 ]
}[kind];

// 白板互動課安插在各系統新人章節內：鎖定一個主題，依第幾課往下看，不跳獨立頁。
const wbLessons={
 pbx:[
  [0,'pbx-v11-internal-call','一通內線怎麼接通'],
  [0,'pbx-w01-dial-and-transfer','分機撥打與轉接'],
  [1,'pbx-v12-follow-phone-line','沿著電話線找設備'],
  [1,'pbx-a01-wiring-internal-external','電話配線與內外線'],
  [2,'pbx-v13-confirm-extension','用三步確認分機號碼'],
  [2,'pbx-a02-seat-change-extension','換座位與新人配分機'],
  [2,'pbx-w02-renumber-forward-mobile','同埠改號與手機轉接'],
  [2,'pbx-w03-extension-swap','兩座位分機對調'],
  [2,'pbx-v14-narrow-phone-fault','電話異常縮小範圍']
 ],
 door:[
  [0,'ac-v11-card-signal-flow','刷一張卡，訊號怎麼走'],
  [0,'ac-a01-card-to-door','同一張卡：從未授權到開門'],
  [1,'ac-v12-do-unlock','放行後，DO 怎麼讓門解鎖'],
  [1,'ac-v13-lock-types','磁力鎖、陽極鎖、滑門怎麼分'],
  [1,'ac-v14-di-door-status','門開了嗎？DI 與磁簧回報'],
  [2,'ac-v15-troubleshooting','現場查修：從讀卡提示找下一步'],
  [2,'ac-w02-newcomer-basic-access','新人基本門禁與電梯'],
  [2,'ac-w03-copy-and-batch-access','權限比照與批次授權核對'],
  [2,'ac-w04-new-reader-handover','新讀卡機上線交接查核']
 ],
 nvr:[
  [0,'nvr-a01-ipc-poe-nvr-cms','IPC、PoE、NVR 與 CMS'],
  [0,'nvr-v11-image-path','從鏡頭到使用者，影像走哪裡'],
  [0,'nvr-w01-one-in-many-out','NVR 接收，CMS 向 NVR 取用'],
  [1,'nvr-w02-ip-lan-wan','IP、LAN、WAN，先分清再談連線'],
  [1,'nvr-w08-poe-power-budget','PoE 供電：相容、單埠與整機'],
  [2,'nvr-v12-no-image-scope','同仁說沒畫面，先找故障範圍'],
  [2,'nvr-v13-engineering-tester','工程寶看供電、找 IP、看畫面'],
  [2,'nvr-v14-network-address-check','工程寶網路設定與改址驗證'],
  [2,'nvr-v15-reconnect-acceptance','接回 PoE 到 NVR 驗收'],
  [2,'nvr-v16-cms-red-x','CMS 紅 X：主機未連線還是頻道異常'],
  [2,'nvr-w03-add-ipc-to-nvr','新鏡頭加入 NVR，照順序驗收'],
  [2,'nvr-w04-replace-faulty-ipc','鏡頭壞了先別急著換'],
  [2,'nvr-w05-cms-account-permission','CMS 帳號權限，夠用就好'],
  [2,'nvr-w06-playback-across-midnight','回放定位，跨午夜分兩段找'],
  [2,'nvr-w07-export-and-verify','錄影匯出，匯完一定要驗檔']
 ]
}[kind];
wbLessons.forEach((lesson,i)=>{lesson.push(i+1);const g=lesson[0];items[g].splice(items[g].filter(([id])=>id.startsWith('wb-')).length,0,['wb-'+lesson[1],'白板第 '+lesson[3]+' 課：'+lesson[2]]);});
const wbById=id=>wbLessons.find(l=>'wb-'+l[1]===id);
const wbCode=lesson=>lesson[1].match(/^[^-]+-[avw]\d+/)[0].toUpperCase();
const recordWhiteboard=lesson=>{try{localStorage.setItem('sgut-wb-last-'+kind,JSON.stringify({slug:lesson[1],n:lesson[3],title:lesson[2]}));}catch{}};

const progressId=pbx?'progress':kind+'-progress';
const mode=()=>new URLSearchParams(location.search).get('mode')==='exam'?'exam':'practice';
const href=(id,g)=>pbx?'#'+id:g>=3&&items[g]?.some(([x])=>x===id)?base+kind+'/?mode='+(g===4?'exam':'practice')+'#'+id:base+kind+'/#'+id;
const hraw=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return location.hash.slice(1)}};
const orig=pbx?[]:[...main.children].filter(e=>!['SCRIPT','STYLE'].includes(e.tagName));
const aliases=pbx?{map:'lesson-map',change:'lesson-change',swap:'lesson-swap',fault:'lesson-fault',read:'read'}:{fundamentals:items[1][0][0],'local-use':items[2][0][0],training:items[3][0][0]};
function resolve(hash=hraw()){
 if(!hash||hash===home||(!pbx&&['main','chapter-index'].includes(hash)))return {g:-1,id:home,panel:null};
 const key=hash.split('/')[0];
 const effective=aliases[key]||key;
 let panel=null;
 if(!pbx){
  const node=document.getElementById(key)||[...main.querySelectorAll('[data-locate]')].find(e=>e.dataset.locate===key);
  panel=node?orig.find(e=>e===node||e.contains(node)):null;
 }
 const id=panel?.id||effective;
 let g=items.findIndex(group=>group.some(([x])=>x===id));
 if(!pbx&&g===3)g=(panel?.querySelector('select[id$="Mode"]')?.value||mode())==='exam'?4:3;
 if(pbx&&/^job-/.test(key))g=3;
 if(pbx&&/^check-/.test(key))g=4;
 if(!pbx&&key==='training')g=mode()==='exam'?4:3;
 if(!pbx&&['fundamentals','local-use'].includes(key))g=key==='fundamentals'?1:2;
 const extras={manual:'工作手冊',progress:'進度與重練','door-progress':'進度與重練','nvr-progress':'進度與重練','camera-spec':'攝影機規格與型號'};
 const label=items[g]?.find(([x])=>x===id)?.[1]||extras[id]||panel?.dataset.title||'';
 return {g,id,key,label,panel};
}
function reveal(hash){
 const view=resolve(hash);
 if(pbx)return view;
 if(wbById(view.id)){for(const el of orig){for(const v of el.querySelectorAll('video:not([paused])'))if(!v.paused)v.pause();el.hidden=true;el.classList.add('course-unit');}return view;}
 for(const el of orig){
  const keep=view.g===-1&&!view.panel?false:el===view.panel;
  if(!keep)for(const v of el.querySelectorAll('video:not([paused])'))if(!v.paused)v.pause();
  el.hidden=!keep;el.classList.add('course-unit');
 }
 return view;
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,text,cls='')=>'<a class="'+cls+'" href="'+url+'">'+esc(text)+'</a>';
const spec=base+'specs/#'+kind;
function tile(group,g){return '<a class="course-step" href="'+href(items[g][0][0],g)+'"><span>第 '+(g+1)+' 章</span><strong>'+group+'</strong></a>'}
function stepList(v){return '<ol class="course-topics">'+items[v.g].map(([id,name])=>'<li><a href="'+href(id,v.g)+'"'+(id===v.id?' aria-current="page"':'')+'>'+esc(name)+'</a></li>').join('')+'</ol>'}

function wbPanel(v,nav){
 let panel=main.querySelector(':scope > .wb-panel');
 const lesson=wbById(v.id);
 main.classList.toggle('wb-active',!!lesson);
 if(!lesson){if(panel){const f=panel.querySelector('iframe');if(f)f.removeAttribute('src');panel.remove();}return;}
 if(!panel){panel=document.createElement('section');panel.className='wb-panel';panel.setAttribute('aria-label','白板互動課');}
 const n=lesson[3],total=wbLessons.length;
 recordWhiteboard(lesson);
 const src=base+'whiteboard/'+lesson[1]+'/';
 panel.innerHTML='<div class="wb-head"><p class="course-kicker">'+esc(title)+' · 白板第 '+n+'／'+total+' 課 · 第 '+(lesson[0]+1)+' 章 '+esc(groups[lesson[0]])+'</p><h2 class="wb-title">'+esc(lesson[2])+'</h2><p class="wb-note">先看白板、做完小測驗，再用下方「下一節」依課序前進。</p></div>';
 const frame=document.createElement('iframe');
 frame.className='wb-frame';frame.title=title+'白板第 '+n+' 課：'+lesson[2];frame.loading='lazy';
 frame.addEventListener('load',()=>{
  try{
   const doc=frame.contentDocument;
   const style=doc.createElement('style'); style.textContent='.topnav{display:none!important}html,body{overflow:hidden;background:transparent}.wrap{padding-top:6px}';doc.head.append(style);
   const content=doc.querySelector('main.wrap');
   if(!content)throw new Error('Whiteboard content missing');
   const fit=()=>{const h=Math.max(480,Math.ceil(content.getBoundingClientRect().height)+24)+'px';if(frame.style.height!==h)frame.style.height=h;};
   fit();new frame.contentWindow.ResizeObserver(fit).observe(content);
  }catch(e){frame.style.height='80vh';}
 });
 frame.src=src;
 panel.append(frame);
 nav.after(panel);
 if(pbx){for(const el of main.children){if(el!==nav&&el!==panel&&!el.classList.contains('course-chapter-bottom')){el.hidden=true;el.classList.add('course-unit');}}}
}

let last;
function aux(){return (kind==='pbx'?'':link(base+kind+'/guide/',kind==='nvr'?'NVR 隨身快查':'門禁隨身快查'))+link(base+kind+'/field/','現場進階')+link(base+'symptoms/#'+kind,'症狀速查')+link(base+'specs/#terms','白話術語')+ link(base+kind+'/tools/','熟手工具書')+link(spec,'規格、型號與設定')+link(href(progressId,-1),'進度與重練');}
function render(){
 main.querySelectorAll('.course-repeat').forEach(a=>a.classList.remove('course-repeat'));
 const edit=main.querySelector(':scope > .course-chapter-nav');
 if(edit)edit.remove();
 main.querySelector(':scope > .course-chapter-bottom')?.remove();
 let v=reveal();
 if(!pbx&&v.g===-1&&!v.panel&&hraw()&&!['main','chapter-index'].includes(hraw()))v=reveal(home);
 const homeView=v.g===-1&&(v.id===home||(!pbx&&!v.panel));
 let nav=document.createElement(homeView&&!pbx?'section':'nav');nav.className='course-chapter-nav';nav.tabIndex=-1;
 nav.setAttribute('aria-label',homeView?'新人課程總覽':'章節導覽');
 if(homeView){
  nav.innerHTML=(pbx?'':'<p class="course-kicker">新人學習路線</p><h1>'+title+'</h1><p class="course-intro">先懂架構與接線，再看設定和查修，最後練習並驗收。</p>')+'<div class="course-step-grid">'+groups.map(tile).join('')+'</div><div class="course-aux">'+aux()+'</div>';
  const note=document.createElement('p');
  note.className='course-intro';
  note.textContent='依五章順序學習，代號供跨章查找。練習使用虛構資料，無須正式帳號。型號、指令與現場流程待複核。';
  nav.append(note);
  if(pbx){
   const existingHero=main.querySelector(':scope > .pbxCover');if(existingHero)existingHero.hidden=false;
   for(const e of main.querySelectorAll(':scope > .journeyGrid, :scope > .journeyHeading, :scope > .grid.pbxCards, :scope > .journeyVideo')){e.hidden=true;e.classList.add('course-unit')}
   const hero=main.querySelector('.pbxCover');hero?hero.after(nav):main.prepend(nav);
  }else main.prepend(nav);
 }else{
  nav.innerHTML='<div class="course-nav-head"><div><p class="course-kicker">'+esc(title)+(v.g>=0?' · 第 '+(v.g+1)+'／'+groups.length+' 章':' · 延伸資料')+'</p><strong class="course-now">'+esc(v.g>=0?groups[v.g]:'規格、手冊與進度')+'</strong>'+(v.label?'<p class="course-where">'+esc(v.label)+'</p>':'')+'</div><details><summary>章節目錄</summary><div class="course-step-grid">'+groups.map(tile).join('')+'</div>'+(v.g>=0?stepList(v):'')+'<div class="course-aux">'+aux()+'</div></details></div><div class="course-aux course-crumb">'+link(href(home,-1),'回課程總覽')+link(spec,'規格、型號與設定')+'</div>';
  if(v.g===2){
   const topics={
    pbx:[['application','換座或新人：先確認分機'],['lesson-change','改號、群組或轉接'],['lesson-fault','分機異常：先縮小範圍']],
    door:[['events','刷卡／門況異常'],['new-basic','新人或臨時授權'],['batch-grants','批次核對與交接']],
    nvr:[['wb-nvr-v12-no-image-scope','沒有畫面：先分清故障範圍'],['replace-camera','新增或更換鏡頭'],['playback','權限、回放與匯出']]
   }[kind];
   const shortcuts=document.createElement('details');
   shortcuts.className='course-scenarios';
   shortcuts.innerHTML='<summary>依情境找教材</summary><div class="course-aux">'+topics.map(([id,label])=>link(href(id,2),label)).join('')+'</div><p>或照「下一節」順讀；同主題的動畫與分段文字可擇一。</p>';
   nav.append(shortcuts);
  }
  main.prepend(nav);
  const old=main.querySelector(':scope > .course-chapter-bottom');if(old)old.remove();
  if(v.g>=0){
   if(v.g===4 && !pbx){
    const rule=document.createElement('p');
    rule.className='course-intro';
    rule.textContent='開卷驗收可查手冊。依各案必要證據判定，須顯示通過、結案或交接完成。部分得分不算完成。退件後先查缺漏，再補正或重練。';
    nav.append(rule);
   }
   const row=items[v.g], j=row.findIndex(([k])=>k===v.id);
   const nativeReading=pbx&&v.id==='read'&&main.querySelector('#finishRead');
   const prev=j>0?[row[j-1][0],row[j-1][1],v.g]:v.g>0?[items[v.g-1].at(-1)[0],groups[v.g-1],v.g-1]:null;
   const starter=!pbx&&j<0&&['fundamentals','local-use','training'].includes(v.key);
   const next=starter?[row[0][0],row[0][1],v.g]:j>=0&&j<row.length-1?[row[j+1][0],row[j+1][1],v.g]:v.g<groups.length-1?[items[v.g+1][0][0],groups[v.g+1],v.g+1]:null;
   const label=next&&next[2]===v.g?'下一節：':'下一章：';
   const panel=document.createElement('nav');panel.className='course-chapter-bottom';panel.setAttribute('aria-label','上一節與下一節');
   panel.innerHTML=(prev?link(href(prev[0],prev[2]),'← '+prev[1],'course-back'):link(href(home,-1),'← 課程總覽','course-back'))+
    (nativeReading?'<span class="course-read-note">用內文的「完成閱讀」記錄進度。</span>':next?link(href(next[0],next[2]),label+next[1]+' →','course-next'):link(href(progressId,-1),'查看進度與重練 →','course-next'));
   main.append(panel);
   if(next&&!nativeReading){
    const newLink=panel.querySelector('.course-next');
    if(newLink)for(const a of main.querySelectorAll('.knowledgePath > .journeyBtn, .panel > .steps a')){
     if(a.href===newLink.href)a.classList.add('course-repeat');
    }
   }
  }
 }
 wbPanel(v,nav);
 const wb=wbById(v.id);
 main.dataset.whiteboardCode=wb?wbCode(wb):'';
 main.dataset.whiteboardTitle=wb?wb[2]:'';
 if(!pbx){
  main.dataset.courseActiveCode=v.panel?.dataset.locate||'';
  main.dataset.courseActiveTitle=v.panel?.dataset.title||'';
 }
 main.dispatchEvent(new Event('academy:chapter'));
 main.classList.add('course-enhanced');
 if(v.g===-1&&homeView)main.classList.add('course-index-view');else main.classList.remove('course-index-view');
 last=hraw();
}
document.addEventListener('click',e=>{
 if(pbx||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest?.('a[href]');if(!a)return;const u=new URL(a.href,location.href);
 if(u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search&&u.hash){
  let id;try{id=decodeURIComponent(u.hash.slice(1))}catch{return}
  if(id!=='main')reveal(id);
 }
},true);
let pending=false;
const rerender=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;render()})};
function toChapterTop(focus=false){requestAnimationFrame(()=>{const n=main.querySelector('.course-chapter-nav');if(n&&hraw()!=='main'&&hraw()&&(pbx||!resolve().panel||resolve().panel.id===hraw())){n.scrollIntoView({block:'start',behavior:'instant'});if(focus)n.focus({preventScroll:true});}});}
window.addEventListener('hashchange',()=>{if(pbx)rerender();else render();toChapterTop(true)});
window.addEventListener('pageshow',e=>{if(e.persisted)rerender()});
document.addEventListener('change',e=>{if(e.target.matches?.('select[id$="Mode"]'))rerender()});
render();if(hraw()&&hraw()!=='main')window.addEventListener('load',()=>toChapterTop(),{once:true});
if(pbx)new MutationObserver(()=>{if(!main.querySelector(':scope > .course-chapter-nav')||last!==hraw())rerender()}).observe(main,{childList:true});
})();

(function (host) {
 'use strict';
 const MAX_BYTES=2*1024*1024,MAX_ROWS=5000,PAGE_SIZE=100;
 const fields=['type','asset','point','ip','recorder','switch','controller','port','channel','network','note','extension'];
 const labels={extension:'分機',type:'類型',asset:'設備代號',point:'點位',ip:'IP',recorder:'主機',switch:'PoE',controller:'控制器',port:'實體埠',channel:'頻道',network:'網段',note:'備註'};
 const typeLabels={pbx:'PBX',nvr:'NVR',poe:'PoE',ipc:'IPC',controller:'控制器',reader:'讀卡機',io:'I/O'};
 const aliases={extension:['分機','分機號碼','分機號','ext'],type:['類型','設備類型'],asset:['設備代號','設備編號','資產代號','資產編號'],point:['點位','位置'],ip:['ip','ip位址','ip地址'],recorder:['主機','錄影主機','nvr主機'],switch:['poe','poe交換器','交換器'],controller:['控制器','控制器代號'],port:['實體埠','埠位','埠號'],channel:['頻道','錄影頻道'],network:['網段','鏡頭網段'],note:['備註','說明']};
 const types={pbx:'pbx',電話:'pbx',電話系統:'pbx',nvr:'nvr',錄影主機:'nvr',poe:'poe',poe交換器:'poe',交換器:'poe',ipc:'ipc',攝影機:'ipc',網路攝影機:'ipc',controller:'controller',控制器:'controller',reader:'reader',讀卡機:'reader',卡機:'reader',io:'io','i/o':'io',io模組:'io','i/o模組':'io'};
 const norm=value=>String(value??'').normalize('NFKC').trim().toLowerCase();
 function fieldName(value){const key=norm(value).replace(/\s+/g,'');return fields.find(f=>key===f||aliases[f].some(a=>norm(a)===key));}
 function parseCSV(text){
  const delimiter=text.split(/\r?\n/,1)[0].includes('\t')?'\t':',';
  const rows=[];let row=[],cell='',quoted=false,closed=false;
  for(let i=0;i<text.length;i++){
   const ch=text[i];
   if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=ch;continue;}
   if(ch==='"'){if(cell||closed)throw Error('CSV 引號格式錯誤。');quoted=true;continue;}
   if(ch===delimiter){row.push(cell);cell='';closed=false;continue;}
   if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';closed=false;if(rows.length>MAX_ROWS+1)throw Error('台帳最多 5,000 列。');continue;}
   if(closed&&ch.trim())throw Error('CSV 關閉引號後應為分隔符號。');
   if(!closed)cell+=ch;
  }
  if(quoted)throw Error('CSV 有未關閉的引號。');
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
  if(!rows.length)throw Error('檔案沒有資料。');
  const header=rows.shift().map(fieldName),known=header.filter(Boolean);
  if(new Set(known).size!==known.length)throw Error('台帳含有重複的欄位名稱。');
  if(!header.includes('type')||!header.some(f=>f==='asset'||f==='point'))throw Error('台帳需有「類型」，以及「設備代號」或「點位」欄。');
  return rows.map((values,index)=>{
   if(values.length!==header.length)throw Error('CSV 第 '+(index+2)+' 列的欄位數不符。');
   const record={};header.forEach((key,i)=>{if(key)record[key]=values[i];});return record;
  });
 }
 function parseDataset(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)throw Error('檔案不可超過 2 MiB。');
  text=text.replace(/^\uFEFF/,'').trim();if(!text)throw Error('檔案沒有資料。');
  let rows;
  if(/^[\[{]/.test(text)){
   let json;try{json=JSON.parse(text);}catch{throw Error('JSON 格式無法解析。');}
   rows=Array.isArray(json)?json:json?.assets;
   if(!Array.isArray(rows))throw Error('JSON 請使用陣列或 {"assets": [...]}。');
  }else rows=parseCSV(text);
  if(rows.length>MAX_ROWS)throw Error('台帳最多 5,000 列。');
  if(!rows.length)throw Error('台帳沒有設備資料。');
  return rows.map((row,index)=>{
   if(!row||typeof row!=='object'||Array.isArray(row))throw Error('第 '+(index+1)+' 筆不是設備資料。');
   const result=Object.fromEntries(fields.map(key=>[key,'']));const used=new Set();
   for(const [key,value] of Object.entries(row)){
    const target=fieldName(key);if(!target)continue;
    if(used.has(target))throw Error('第 '+(index+1)+' 筆有重複欄位。');used.add(target);
    if(value!==null&&typeof value==='object')throw Error('第 '+(index+1)+' 筆的 '+labels[target]+' 請用文字。');
    const clean=String(value??'').trim();if(clean.length>2000)throw Error('第 '+(index+1)+' 筆的 '+labels[target]+' 過長。');result[target]=clean;
   }
   const typeKey=norm(result.type).replace(/\s+/g,'');
   result.type=Object.hasOwn(types,typeKey)?types[typeKey]:undefined;
   if(!result.type)throw Error('第 '+(index+1)+' 筆的類型不支援；請用 PBX、NVR、PoE、IPC、控制器、讀卡機或 I/O。');
   if(result.type!=='pbx')result.extension='';
   if(!result.asset&&!result.point)throw Error('第 '+(index+1)+' 筆缺少設備代號與點位。');
   return result;
  });
 }
 const dottedQuad=/^[0-9]+(?:\.[0-9]+){3}$/;
 const ipv4=value=>dottedQuad.test(value)&&value.split('.').every(part=>part.length<=3&&Number(part)<=255);
 const queryWords=value=>norm(value).split(/\s+/).filter(Boolean);
 function search(rows,allowed,query='',type=''){
  const words=queryWords(query);
  const addresses=words.filter(word=>dottedQuad.test(word));
  const keywords=words.filter(word=>!dottedQuad.test(word));
  if(addresses.some(word=>!ipv4(word)))return [];
  return rows.filter(row=>{
   if(!allowed.includes(row.type)||(type&&row.type!==type)||!addresses.every(word=>norm(row.ip)===word))return false;
   if(!keywords.length)return true;
   const haystack=norm(typeLabels[row.type]+' '+fields.map(key=>row[key]).join(' '));
   return keywords.every(word=>haystack.includes(word));
  });
 }
 const demo=[
  {type:'nvr',asset:'REC-DEMO',point:'虛構教學機櫃',ip:'192.0.2.10',network:'192.0.2.0/24',note:'虛構範例，非現場台帳'},
  {type:'poe',asset:'POE-DEMO',point:'虛構教學機櫃',ip:'192.0.2.20',network:'192.0.2.0/24',note:'虛構範例，非現場台帳'},
  {type:'ipc',asset:'CAM-DEMO',point:'虛構共讀角',ip:'192.0.2.41',recorder:'REC-DEMO',switch:'POE-DEMO',port:'P04',channel:'CH01',network:'192.0.2.0/24',note:'虛構範例：實體埠與錄影頻道分開'},
  {type:'controller',asset:'CTL-DEMO',point:'虛構門禁機櫃',ip:'198.51.100.10',network:'198.51.100.0/24',note:'虛構範例，非現場台帳'},
  {type:'reader',asset:'RDR-DEMO',point:'虛構閱覽門',controller:'CTL-DEMO',port:'RS-485 / 讀卡機A',note:'虛構範例：此卡機沒有獨立 IP'},
  {type:'io',asset:'IO-DEMO',point:'虛構閱覽門',controller:'CTL-DEMO',port:'模組A / DI1、DO1',note:'虛構範例：接點須附模組代碼'},
  {type:'pbx',asset:'PBX-DEMO',point:'虛構電話端點',extension:'0078',port:'機框2,板卡4,埠位3',note:'虛構範例：PBX 埠位不是 MDF 對數'}
 ];
 function template(pbx=false){return '類型,設備代號,點位,IP,主機,PoE,控制器,實體埠,頻道,網段,備註'+(pbx?',分機':'')+'\r\n';}
 function init(root){
  const by=id=>root.querySelector('[data-lookup="'+id+'"]'),allowed=root.dataset.types.split(','),state={rows:[],source:'',page:0};let generation=0;
  const text=(tag,value)=>{const el=root.ownerDocument.createElement(tag);el.textContent=value;return el;};
  const status=by('status'),body=by('body'),cards=by('cards'),picker=by('type'),error=by('error');
  const collator=new Intl.Collator('zh-Hant-TW',{numeric:true,sensitivity:'base'});
  function renderCard(row){
   const item=text('li',''),title=text('p',row.point||row.asset||'未填點位');
   title.className='lookupCardTitle';
   item.append(text('p',typeLabels[row.type]+(row.asset&&row.point?'｜'+row.asset:'')),title);
   const facts=text('dl',''); facts.className='lookupCardFacts';
   const add=(list,label,value)=>{
    const fact=text('div','');fact.append(text('dt',label),text('dd',value||'未填'));list.append(fact);
   };
   if(row.type==='ipc'||row.type==='nvr'||row.type==='poe')add(facts,row.type==='ipc'?'舊 IP':'IP',row.ip);
   if(row.type==='ipc'){add(facts,'NVR 主機',row.recorder);add(facts,'錄影頻道',row.channel);}
   if(row.type==='pbx'){add(facts,'分機',row.extension);add(facts,'實體埠',row.port);}
   const data=[
    [!['ipc','nvr','poe'].includes(row.type),'IP',row.ip],
    [row.type!=='ipc','NVR 主機',row.recorder],[true,'PoE',row.switch],[true,'控制器',row.controller],
    [row.type!=='pbx','實體埠',row.port],[row.type!=='ipc','錄影頻道',row.channel],
    [true,'網段',row.network],[true,'備註',row.note]
   ];
   for(const [show,label,value] of data.slice(0,6))if(show&&value)add(facts,label,value);
   if(facts.childElementCount)item.append(facts);
   const extra=data.slice(6).filter(([, ,value])=>value);
   if(extra.length){
    const details=text('details',''), more=text('dl','');
    more.className='lookupCardFacts';
    for(const [,label,value] of extra)add(more,label,value);
    details.append(text('summary','網段與備註'),more);item.append(details);
   }
   return item;
  }
  for(const type of allowed){const option=text('option',typeLabels[type]);option.value=type;picker.append(option);}
  function render(){
   const query=by('query').value;
   const filtered=search(state.rows,allowed,query,picker.value),applicable=search(state.rows,allowed).length;
   if(allowed.includes('nvr'))filtered.sort((a,b)=>collator.compare(a.asset||a.point,b.asset||b.point));
   const matchNote=by('match-note');
   const addresses=queryWords(query).filter(word=>dottedQuad.test(word));
   const warning=addresses.some(word=>!ipv4(word))?'IP 格式不正確，請輸入四段各 1～3 位數字，每段須為 0～255。':
    addresses.length&&filtered.length>1?(allowed.includes('nvr')?'同一 IP 有多筆，請核對設備代號、主機與頻道。':'同一 IP 有多筆，請核對設備代號與點位。'):'';
   if(matchNote){matchNote.textContent=warning;matchNote.hidden=!warning;}
   const last=Math.max(0,Math.ceil(filtered.length/PAGE_SIZE)-1);state.page=Math.min(state.page,last);
   body.replaceChildren();cards?.replaceChildren();
   const pageRows=filtered.slice(state.page*PAGE_SIZE,(state.page+1)*PAGE_SIZE);
   for(const row of pageRows){
    const tr=text('tr','');
    for(const value of [typeLabels[row.type]+'｜'+(row.asset||'未填代號'),row.point||'未填點位',row.ip||'未填 IP',
     ['NVR：'+(row.recorder||'—'),'PoE：'+(row.switch||'—'),'控制器：'+(row.controller||'—')].join('\n'),
     [row.type==='pbx'&&('分機：'+(row.extension||'未填')),row.port&&'實體埠：'+row.port,row.channel&&'頻道：'+row.channel].filter(Boolean).join('\n')||'未填',row.network||'未填網段',row.note||'—'])tr.append(text('td',value));
    body.append(tr);cards?.append(renderCard(row));
   }
   if(!pageRows.length){
    const message=state.rows.length?'找不到符合條件的設備。可改用設備代號、IP、點位或關聯代號。':'尚未載入內部台帳。請匯入本機 CSV／JSON，或載入虛構範例。';
    const tr=text('tr',''),td=text('td',message);td.colSpan=7;tr.append(td);body.append(tr);cards?.append(text('li',message));
   }
   const hint=root.querySelector('[data-symptom-hint]');
   if(hint)hint.hidden=!/沒聲音|沒畫面|不通|打不開|沒反應|離線|無法|告警|紅[ＸXx]|刷卡|錄影找不到/.test(by('query').value);
   status.textContent=state.rows.length?state.source+'｜本次 '+state.rows.length+' 筆，本科 '+applicable+' 筆，符合 '+filtered.length+' 筆。第 '+(state.page+1)+'／'+(last+1)+' 頁。':'尚未載入台帳；不顯示假現場資料。';
   if(warning){const announcement=text('span',' '+warning);announcement.className=matchNote?'fieldSrOnly':'';status.append(announcement);}
   if(by('pager'))by('pager').hidden=last===0;
   by('previous').disabled=state.page===0;by('next').disabled=state.page===last;by('clear').disabled=!state.rows.length;
  }
  function replace(rows,source){generation++;state.rows=rows;state.source=source;state.page=0;error.textContent='';render();}
  const fileInput=by('file');
  async function importSelectedFile(){
   const file=fileInput.files?.[0];if(!file)return;
   fileInput.value='';
   const request=++generation;
   try{
    if(file.size>MAX_BYTES)throw Error('檔案不可超過 2 MiB。');
    let source;try{source=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());}catch{throw Error('檔案需使用 UTF-8 編碼；請重新匯出 CSV UTF-8。');}
    const rows=parseDataset(source);if(request===generation)replace(rows,'已載入本機台帳：'+file.name);
   }catch(cause){if(request===generation)error.textContent='匯入失敗：'+cause.message+' 原有台帳保留。';}
  }
  fileInput.addEventListener('change',importSelectedFile);
  by('sample').addEventListener('click',()=>replace(parseDataset(JSON.stringify(demo)),'虛構範例｜非現場台帳'));
  function clear(){replace([],'');by('query').value='';picker.value='';by('file').value='';render();}
  by('clear').addEventListener('click',clear);
  // A cached page must not retain an internal ledger after leaving this view.
  host.addEventListener?.('pagehide',clear);
  for(const el of [by('query'),picker])el.addEventListener(el===picker?'change':'input',()=>{state.page=0;render();});
  by('previous').addEventListener('click',()=>{state.page--;render();});by('next').addEventListener('click',()=>{state.page++;render();});
  by('template').addEventListener('click',()=>{
   const blob=new Blob(['\uFEFF'+template(allowed.includes('pbx'))],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=root.ownerDocument.createElement('a');a.href=url;a.download='sgut-asset-template.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render();
  // Older cached HTML may allow picking a file before the deferred script runs.
  if(fileInput.files?.length)void importSelectedFile();
  fileInput.disabled=false;
 }
 const api={parseCSV,parseDataset,search,template,demo,MAX_BYTES,MAX_ROWS};
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(host.document)host.document.querySelectorAll('[data-asset-lookup]').forEach(init);
})(typeof window==='object'?window:globalThis);

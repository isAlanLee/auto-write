(() => {
  if(globalThis.__YANLU_ASSISTANT__){globalThis.__YANLU_ASSISTANT__.show();return;}
  const dom=globalThis.__YANLU_DOM__;
  const host=document.createElement('div');host.id='yanlu-assistant-host';
  host.style.cssText='all:initial!important;position:fixed!important;top:14px!important;right:14px!important;width:420px!important;max-width:calc(100vw - 28px)!important;height:calc(100vh - 28px)!important;z-index:2147483647!important;display:block!important;';
  const shadow=host.attachShadow({mode:'closed'});
  shadow.innerHTML=`<style>
  :host{font-family:"Segoe UI","Microsoft YaHei",sans-serif;color:#203a30;font-size:13px;color-scheme:light}*{box-sizing:border-box}button,select,input{font:inherit}button{cursor:pointer;background:white;color:#264e3c;border:1px solid #d5dfd1;border-radius:7px;padding:8px 11px}button:hover{background:#edf3e8}button:disabled,select:disabled{opacity:.5;cursor:wait}.primary{background:#236950;color:white;border-color:#236950}.primary:hover{background:#1b543f}select{width:100%;border:1px solid #d5dfd1;background:white;color:#203a30;border-radius:7px;padding:8px;min-width:0}input[type=checkbox]{accent-color:#236950;margin-right:7px}label{line-height:1.6}.shell{height:100%;background:#f8f9f4;border:1px solid #d2ddca;border-radius:16px;box-shadow:0 10px 60px #16352540;display:flex;flex-direction:column;overflow:hidden}.header{padding:17px 19px 12px;border-bottom:1px solid #e0e6d9;background:#eef3e6}.title-row{display:flex;align-items:center;justify-content:space-between}.title{font-size:17px;font-weight:700}.close{border:0;background:transparent;font-size:20px;padding:0 5px}.site{font-size:11px;overflow-wrap:anywhere;color:#4c6b50;margin-top:8px}.body{padding:16px;overflow:auto;flex:1}.note{font-size:11px;line-height:1.7;color:#70806a;margin:8px 0 12px}.label{display:block;font-size:11px;color:#72836b;margin:14px 0 6px}.row{display:flex;gap:8px;margin:9px 0}.row>*{min-width:0}.row select{flex:1}.row button{flex-shrink:0}.row .primary{flex:1}.tools{font-size:11px;display:flex;flex-wrap:wrap;gap:8px 10px;margin:12px 0}.status{font-size:12px;line-height:1.8;background:#edf2e6;border-radius:8px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere}.status.error{color:#a24230;background:#fff0e8}.field{border:1px solid #dce4d4;border-radius:10px;padding:12px;background:white;margin-top:10px}.field-head{display:flex;align-items:flex-start;gap:5px;font-weight:600;line-height:1.6;overflow-wrap:anywhere}.field-head input{flex:none;margin-top:4px}.badge{font-size:10px;color:#849177;font-weight:400;margin-left:auto;white-space:nowrap}.preview{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.7;margin:8px 0;color:#375344;max-height:100px;overflow:auto;background:#f3f6ed;padding:8px;border-radius:6px}.reason{font-size:11px;color:#9b7442;line-height:1.7;margin-top:7px}.field select{font-size:11px}.field .locate{font-size:10px;border:0;padding:3px 0;margin-top:5px;background:none}.empty{text-align:center;color:#809076;font-size:12px;padding:30px 10px;line-height:1.9}.footer{border-top:1px solid #dfe6d6;padding:13px 16px;background:white}.footer .row{margin:0}.footer .note{margin:8px 0 0}.add-area{border-top:1px dashed #d7e0cd;margin-top:16px;padding-top:2px}details summary{cursor:pointer;font-size:12px;color:#526d46;margin:10px 0}details p{font-size:11px;line-height:1.8;color:#7a846f}[hidden]{display:none!important}
  </style><section class="shell" role="region" aria-label="研路填报助手"><header class="header"><div class="title-row"><span class="title">研路 · 填报助手</span><button class="close" id="close" title="关闭并清空预览">×</button></div><div id="site" class="site"></div></header><div class="body"><p class="note">请先核对网站域名。填入网页的信息可能被网站自动保存。本工具不会点击报名提交。</p><label class="label" for="source">这次填写哪一份资料？</label><select id="source"><option value="basic">基础资料 · 个人 / 本科 / 申请</option></select><div class="row"><button id="scan" class="primary">扫描 / 重新识别</button><button id="uncheck">取消全选</button></div><div class="tools"><label><input type="checkbox" id="overwrite">允许覆盖已有内容</label><label><input type="checkbox" id="reveal">显示证件完整号码</label></div><div id="status" class="status" role="status">正在连接本机资料库…</div><div id="fields"></div><div class="add-area"><details id="add-details"><summary>项目 / 成员 / 经历：辅助点击“新增”</summary><p>只列出可识别的新增按钮。选择并点击一次后，等待表单出现，再重新扫描。找不到按钮时，请直接在网页上手动点击。网站保存由你操作。</p><div class="row"><select id="add-select" aria-label="网页新增按钮"></select><button id="refresh-add">刷新</button></div><button id="click-add">点击所选新增按钮</button></details></div><details><summary>未识别、未显示的字段怎么办？</summary><p>可在字段卡片下拉菜单中指定对应资料。出生地、籍贯可尝试上方的地区弹窗入口。其他未适配的自定义下拉框、省市联动、富文本、附件、验证码、签名与跨域内嵌页面需要人工操作。若想减少遮挡，可关闭面板，填写内容不会消失。</p></details></div><footer class="footer"><div class="row"><button id="fill" class="primary">填写已勾选项</button><button id="undo" disabled>撤销上次填写</button></div><p class="note">填写后请检查网页校验提示。撤销仅恢复仍保持助手填写值的字段，不能撤销网站自动保存。</p></footer></section>`;
  (document.body||document.documentElement).append(host);
  const $=id=>shadow.getElementById(id);
  let scope='basic',index=0,catalog=[],rows=[],scanResult=null,addCandidates=[],lastUndo=[],busy=false,disposed=false,revision=0,sessionToken='',recordId=null,regionPanel=null;
  function positionInModal(){if(disposed)return;const modal=Array.from(document.querySelectorAll('dialog[open]')).filter(d=>d.matches(':modal')).at(-1);const parent=modal||document.body||document.documentElement;if(host.parentNode!==parent)parent.append(host);}
  const modalObserver=new MutationObserver(positionInModal);modalObserver.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});positionInModal();
  function status(text,error=false){if(disposed)return;$('status').textContent=text;$('status').classList.toggle('error',error);}
  async function rpc(type,payload={}){const r=await chrome.runtime.sendMessage({type,...payload});if(!r?.ok)throw new Error(r?.error||'扩展连接中断，请重新启动助手。');return r;}
  function destroy(){disposed=true;regionPanel?.destroy();modalObserver.disconnect();rows=[];catalog=[];scanResult=null;lastUndo=[];addCandidates=[];shadow.replaceChildren();host.remove();delete globalThis.__YANLU_ASSISTANT__;chrome.runtime.onMessage.removeListener(onMessage);}
  function onMessage(m){if(m.type==='YANLU_LOCK')destroy();}
  chrome.runtime.onMessage.addListener(onMessage);
  globalThis.__YANLU_ASSISTANT__={show(){if(!disposed)host.scrollIntoView({block:'nearest'});}};
  $('site').textContent=`当前网站：${location.origin}`;
  function discardDrafts(){return !rows.some(r=>r.memoryInput?.value.trim())||confirm('有尚未记住的补充内容。继续会清空这些输入，请先复制需要保留的内容。');}
  $('close').onclick=()=>{if(discardDrafts())destroy();};
  function setBusy(value){busy=value;for(const e of shadow.querySelectorAll('button,select,input,textarea'))if(e.id!=='close')e.disabled=value;$('undo').disabled=value||!lastUndo.length;}
  async function run(fn){if(busy||disposed)return;setBusy(true);try{await fn();}catch(e){status(e.message,true);}finally{if(!disposed)setBusy(false);}}
  async function loadCatalog(){
    let c=await rpc('CATALOG',{scope,index});if(disposed)return;catalog=c.fields;
    const selected=$('source').value;$('source').replaceChildren(new Option('基础资料 · 个人 / 本科 / 申请','basic'));
    for(const group of c.records){if(!group.items.length)continue;const og=document.createElement('optgroup');og.label=group.title;for(const record of group.items)og.append(new Option(`${record.index+1}. ${record.name}`,`${group.key}:${record.index}`));$('source').append(og);}
    $('source').value=selected;if(!$('source').value){scope='basic';index=0;$('source').value='basic';c=await rpc('CATALOG',{scope,index});catalog=c.fields;}
    revision=c.revision;sessionToken=c.token;recordId=c.recordId;
  }
  function refreshAdd(){addCandidates=dom.addButtons();$('add-select').replaceChildren(new Option(addCandidates.length?'请选择一个新增按钮':'未识别到安全的新增按钮',''));addCandidates.forEach((c,i)=>$('add-select').append(new Option(`${i+1}. ${c.label}`,String(i))));}
  function preview(row){
    let value=row.value||'';if(/身份证|证件号/.test(row.sourceLabel||'')&&!$('reveal').checked)value=value.length>8?`${value.slice(0,3)}${'•'.repeat(Math.min(12,value.length-7))}${value.slice(-4)}`:'••••';
    row.preview.textContent=value||'选择下方资料后可预览填写内容';
    if(row.resolution?.optionLabel)row.preview.textContent=`资料内容：${value}\n将选择：${row.resolution.optionLabel}`;
  }
  function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function memoryEditor(row,name,sourceSelect){
    const details=make('details');details.open=!row.candidateId;
    details.append(make('summary','','没有对应资料？补充并记住'));
    const isChoice=['select-one','radio'].includes(row.field.type);
    const nameInput=make('input'),input=make(isChoice?'select':'textarea'),destination=make('select'),button=make('button','primary','填写并记住此项'),note=make('p');
    nameInput.value=(row.field.labels[0]||row.field.placeholder||'').slice(0,100);nameInput.maxLength=100;
    nameInput.setAttribute('aria-label',`${name} 记忆名称`);input.setAttribute('aria-label',`${name} 补充内容`);
    if(isChoice){
      input.append(new Option('— 请选择要填写并记住的选项 —',''));
      row.field.options.forEach((option,index)=>{if(!option.disabled&&!globalThis.__YANLU_CHOICE_MATCHER__.isPlaceholder(option.label))input.append(new Option(option.label,String(index)));});
      if(input.options.length===1)input.options[0].text='暂无可用选项，请在网页加载完成后重新扫描';
    }else{input.maxLength=20000;input.rows=3;input.placeholder='输入本项内容';input.autocomplete='off';input.spellcheck=false;}
    for(const e of [nameInput,input])e.style.cssText='font:inherit;width:100%;box-sizing:border-box;border:1px solid #d5dfd1;border-radius:7px;padding:8px;margin:5px 0;';
    destination.setAttribute('aria-label',`${name} 保存分类`);
    if(scope==='basic')for(const [id,title] of [['personal','个人信息'],['education','本科与成绩'],['application','申请与陈述'],['custom','自定义字段']])destination.append(new Option(title,id));
    else destination.append(new Option($('source').selectedOptions[0].text,'personal'));
    note.textContent='先加密记入所选资料，再填写本项。已有的空资料项会补齐并归入原分类；同名非空内容不会被覆盖。撤销网页填写不会删除记忆。';
    details.append(make('p','','资料名称（用于下次识别）'),nameInput,make('p','','补充内容'),input,make('p','','保存到'),destination,note,button);
    row.memoryInput=input;row.memoryDetails=details;
    button.onclick=()=>run(async()=>{
      const selectedChoice=isChoice&&input.value!==''?row.field.options[Number(input.value)]:null;
      const raw=isChoice?selectedChoice?.label||'':input.value,label=nameInput.value.trim();
      if(!raw.trim()||!label)return status(isChoice?'请填写资料名称，并从补充内容菜单中选择一项。':'请填写资料名称和补充内容。',true);
      // A supplement selection is independent of the existing-source option menu.
      const manualChoice=isChoice?selectedChoice:row.manualChoice;
      const preview=dom.valueFor(row.field,raw,{sourceLabel:label,manualChoice});
      if(preview.error)return status(preview.error,true);
      const options={overwrite:$('overwrite').checked,sourceLabel:label,manualChoice,expectedChoice:preview.optionLabel?preview:undefined};
      const ready=dom.checkFill(row.ref,raw,options);if(ready.error)return status(`尚未记忆或填写：${ready.error}`,true);
      if(options.overwrite&&dom.hasContent(row.ref)&&!confirm('将覆盖这一项网页已有内容，并把补充内容记入资料库。确定继续？'))return;
      const {labels,name:fieldName,id,placeholder,type}=row.field;
      const remembered=await rpc('REMEMBER',{scope,index,recordId,section:destination.value,label,value:ready.optionLabel||raw,field:{labels,name:fieldName,id,placeholder,type},token:sessionToken,revision});if(disposed)return;
      revision=remembered.revision;const c=remembered.candidate;
      if(!catalog.some(item=>item.id===c.id))catalog.push({id:c.id,label:c.label,group:c.group});
      // Refresh menus without rescanning: other unfinished drafts must survive.
      for(const item of rows){const menu=item.sourceSelect;if(menu&&!Array.from(menu.options).some(o=>o.value===c.id))menu.append(new Option(`${c.group} · ${c.label}`,c.id));}
      row.candidateId=c.id;row.value=c.value;row.sourceLabel=c.label;row.manualChoice=manualChoice;sourceSelect.value=c.id;input.value='';details.open=false;resolveRow(row);row.check.checked=false;
      const result=await dom.fill(row.ref,c.value,{...options,sourceId:c.id});if(disposed)return;
      if(result.error){row.reason.textContent=`已记入${remembered.destination}，网页未完成：${result.error}`;status(row.reason.textContent+'。记忆已保留，可核对后重试。',true);}
      else{lastUndo=[result];row.reason.textContent=`已填写并记入${remembered.destination}`;status(`${row.reason.textContent}。下次扫描可复用；可在资料库对应分类或该条经历中编辑。没有点击网站保存或提交。`);}
    });
    return details;
  }
  function resolveRow(row){
    row.resolution=row.value?dom.valueFor(row.field,row.value,{sourceId:row.candidateId,sourceLabel:row.sourceLabel,manualChoice:row.manualChoice}):null;
    const r=row.resolution;
    if(r?.error){
      row.check.checked=false;
      row.reason.textContent=r.error+(r.suggestions?.length?`。候选（需人工确认）：${r.suggestions.map(s=>s.label+(s.reason?`（${s.reason}）`:'')).join(' / ')}`:'');
    } else if(r?.optionLabel){
      const methods={exact:'文字完全一致',normalized:'格式标准化匹配',synonym:'同义词匹配',manual:'人工指定网页选项'};
      row.reason.textContent=`${methods[r.method]}${row.field.current?' · 页面已有内容，默认保留':''}`;
    }
    if(row.choiceSelect){
      const menu=row.choiceSelect;menu.replaceChildren(new Option('自动匹配；不确定时在这里人工选择',''));
      const suggested=new Set();
      if(r?.suggestions?.length){
        const group=make('optgroup');group.label='候选选项 · 必须人工确认';
        for(const s of r.suggestions){const index=row.field.options.findIndex(o=>o.value===s.value&&o.label===s.label);if(index>=0&&!suggested.has(index)){suggested.add(index);group.append(new Option(s.label,String(index)));}}
        if(group.children.length)menu.append(group);
      }
      const rest=make('optgroup');rest.label='全部其他网页选项';
      row.field.options.forEach((o,i)=>{if(!suggested.has(i))rest.append(new Option(o.label,String(i)));});if(rest.children.length)menu.append(rest);
      menu.value=row.manualChoice?String(row.field.options.findIndex(o=>o.value===row.manualChoice.value&&o.label===row.manualChoice.label)):'';
    }
    preview(row);
  }
  function renderRows(plan){
    $('fields').replaceChildren();rows=[];
    for(const field of scanResult.fields){
      const p=plan.find(p=>p.token===field.token)||{},row={...p,field,ref:scanResult.refs.get(field.token)};
      const card=make('div','field'),head=make('label','field-head'),check=make('input');check.type='checkbox';check.checked=p.status==='matched'&&(!field.current||$('overwrite').checked);row.check=check;
      const name=field.labels[0]||field.placeholder||field.name||field.id||`未命名字段 ${Number(field.token.slice(1))+1}`;head.append(check,make('span','',name),make('span','badge',field.type));
      const pv=make('div','preview');row.preview=pv;
      const select=make('select');row.sourceSelect=select;select.setAttribute('aria-label',`${name} 对应资料`);select.append(new Option('— 不填写 / 手动指定资料 —',''));
      const suggested=new Set((p.suggestions||[]).map(s=>s.candidateId));
      if(suggested.size){const group=make('optgroup');group.label='建议资料 · 必须人工确认';for(const s of p.suggestions){const c=catalog.find(c=>c.id===s.candidateId);if(c)group.append(new Option(`${c.group} · ${c.label}`,c.id));}select.append(group);}
      for(const c of catalog)if(!suggested.has(c.id))select.append(new Option(`${c.group} · ${c.label}`,c.id));select.value=row.candidateId||'';
      const reason=make('div','reason',p.reason||`${row.sourceLabel} · 匹配分 ${Math.round(p.score||0)}/100${field.current?' · 已有内容，默认保留':''}`);row.reason=reason;
      if(p.suggestions?.length)reason.textContent+=`。建议：${p.suggestions.map(s=>s.label).join(' / ')}（不会自动勾选）`;
      let choiceSelect;
      if(['select-one','radio'].includes(field.type)){
        choiceSelect=make('select');choiceSelect.setAttribute('aria-label',`${name} 网页选项（人工确认）`);choiceSelect.style.marginTop='8px';
        row.choiceSelect=choiceSelect;
        choiceSelect.onchange=()=>{row.manualChoice=choiceSelect.value===''?null:{...field.options[Number(choiceSelect.value)]};resolveRow(row);row.check.checked=!!row.value&&!row.resolution?.error&&(!field.current||$('overwrite').checked);};
      }
      select.onchange=()=>run(async()=>{row.candidateId=select.value;row.value='';row.check.checked=false;row.sourceLabel='';row.manualChoice=null;if(choiceSelect)choiceSelect.value='';if(select.value){const c=await rpc('VALUE',{scope,index,id:select.value});if(disposed)return;row.value=c.value;row.sourceLabel=c.label;reason.textContent=`已手动指定：${c.label}${field.current?' · 页面已有内容':''}`;resolveRow(row);row.check.checked=!row.resolution?.error&&(!field.current||$('overwrite').checked);}else{reason.textContent='不填写此项';resolveRow(row);}});
      const locate=make('button','locate','定位网页字段 ↗');locate.onclick=()=>{const e=row.ref.el;if(!dom.visible(e)){status('字段已改变，请重新扫描。',true);return;}e.scrollIntoView({behavior:'smooth',block:'center'});const old=e.style.outline;e.style.outline='3px solid #74a43e';setTimeout(()=>{if(e.style.outline==='rgb(116, 164, 62) solid 3px'||e.style.outline==='3px solid rgb(116, 164, 62)')e.style.outline=old;},1800);};
      card.append(head,pv,select);if(choiceSelect)card.append(choiceSelect);card.append(reason,locate);if(p.status!=='blocked')card.append(memoryEditor(row,name,select));row.card=card;rows.push(row);resolveRow(row);
    }
    // Reorder only the preview cards. Keep refs, tokens and fill order unchanged.
    for(const [title,group] of [['未填写',rows.filter(r=>!r.field.current)],['已填写',rows.filter(r=>!!r.field.current)]]){
      if(group.length)$('fields').append(make('h3','label',`${title}（${group.length} 项）`),...group.map(r=>r.card));
    }
    if(!rows.length)$('fields').append(make('div','empty','没有发现可填写的标准字段。\n请先打开编辑表单，或手动操作特殊控件。'));
  }
  async function scan(){
    rows=[];$('fields').replaceChildren();status('正在识别可见字段…');await loadCatalog();if(disposed)return;
    scanResult=dom.scan();
    const {plan}=await rpc('PLAN',{scope,index,fields:scanResult.fields.map(({current,options,...f})=>f)});if(disposed)return;
    renderRows(plan);refreshAdd();regionPanel?.refresh();
    const matched=plan.filter(p=>p.status==='matched').length,suggested=plan.filter(p=>p.suggestions?.length).length;
    status(`识别到 ${scanResult.fields.length} 个可编辑字段，匹配 ${matched} 项，另有 ${suggested} 项需人工确认建议。${catalog.length?'':'当前资料为空，可在下方补充并记住，或先到资料库录入。'}${scanResult.crossFrames?`\n有 ${scanResult.crossFrames} 个跨域内嵌页面，请人工填写。`:''}${scanResult.skipped?`\n已排除 ${scanResult.skipped} 个敏感或不支持的控件。`:''}${scanResult.capped?'\n只显示前 400 项，请分区处理。':''}\n未填写项已置顶；按网页当前内容分组，请核对后再填写。`);
  }
  $('scan').onclick=()=>{if(discardDrafts())run(scan);};
  $('source').onchange=()=>{if(!discardDrafts()){$('source').value=scope==='basic'?'basic':`${scope}:${index}`;return;}const parts=$('source').value.split(':');scope=parts[0];index=Number(parts[1]||0);run(scan);};
  $('uncheck').onclick=()=>rows.forEach(r=>r.check.checked=false);
  $('reveal').onchange=()=>rows.forEach(preview);
  $('overwrite').onchange=()=>{if($('overwrite').checked)status('已允许覆盖，但仍只处理你勾选的字段。请逐项核对。');else{for(const row of rows)if(dom.hasContent(row.ref))row.check.checked=false;status('已恢复保留已有内容。');}};
  $('fill').onclick=()=>run(async()=>{
    const selected=rows.filter(r=>r.check.checked&&r.candidateId&&r.value);
    if(!selected.length)return status('请先勾选有对应资料的字段。');
    if($('overwrite').checked&&!confirm(`允许覆盖模式：将处理 ${selected.length} 项，可能替换网页已有内容。确定填写？`))return;
    lastUndo=[];let success=0,failed=0;
    for(const row of selected){
      if(disposed)break;
      const fresh=await rpc('VALUE',{scope,index,id:row.candidateId});if(disposed)break;
      if(fresh.value!==row.value){row.reason.textContent='资料已修改，请重新扫描后核对';failed++;continue;}
      if(row.resolution?.error){row.reason.textContent=row.resolution.error;failed++;continue;}
      const result=await dom.fill(row.ref,row.value,{overwrite:$('overwrite').checked,sourceId:row.candidateId,sourceLabel:row.sourceLabel,manualChoice:row.manualChoice,expectedChoice:row.resolution?.optionLabel?row.resolution:undefined});if(disposed)break;
      if(result.error){row.reason.textContent=result.error;failed++;}else{lastUndo.push(result);row.reason.textContent='已填写，请检查网页校验结果';row.check.checked=false;success++;}
      status(`正在填写：${success} 项完成，${failed} 项跳过。`);
    }
    status(`已填写 ${success} 项，跳过 ${failed} 项。\n请复核网页内容及校验提示；没有点击保存或提交。`);
  });
  $('undo').onclick=()=>run(async()=>{await rpc('CATALOG',{scope,index});let n=0;for(const entry of [...lastUndo].reverse()){if(disposed)break;if(await dom.undo(entry))n++;}if(disposed)return;status(`已恢复 ${n} 项。其余字段可能已被你或网站修改，为避免误覆盖未恢复。网站的自动保存无法由此撤销。`);lastUndo=[];});
  $('refresh-add').onclick=refreshAdd;
  $('click-add').onclick=()=>run(async()=>{
    const v=$('add-select').value;if(v==='')return status('请先选择要点击的新增按钮。');const chosen=addCandidates[Number(v)];
    await rpc('CATALOG',{scope,index});if(disposed)return;
    if(!chosen||!dom.addButtons().some(c=>c.el===chosen.el))return status('新增按钮已改变，请刷新按钮列表。',true);
    if(!confirm(`将点击网页上的“${chosen.label}”一次。请确认是要新增的栏目。之后仍需重新扫描，保存由你操作。`))return;
    chosen.el.click();rows=[];$('fields').replaceChildren();scanResult=null;$('add-select').value='';
    status('已点击一次新增按钮。等待网页表单出现后，点击“扫描 / 重新识别”，核对并填写。');
  });
  regionPanel=globalThis.__YANLU_REGION_PANEL__({container:$('fields'),host,rpc,run,status,overwrite:()=>$('overwrite').checked,isDisposed:()=>disposed});
  run(scan);
})();

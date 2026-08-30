(() => {
  if(globalThis.__YANLU_DOM__)return;
  const unsafe=v=>/验证码|校验码|短信码|密码|动态口令|签名|承诺|同意|captcha|password|verificationcode|otp/i.test(String(v??'').normalize('NFKC').replace(/[\s_\-]/g,''));
  const visible=e=>!!(e.isConnected && e.getClientRects().length && e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden' && !e.closest('[hidden],[inert],[aria-hidden="true"]'));
  function plain(e) {if(!e)return '';const c=e.cloneNode(true);c.querySelectorAll('input,select,textarea,button,script,style').forEach(n=>n.remove());return c.textContent.trim().slice(0,180);}
  function labels(e,group=false) {
    const out=[],root=e.getRootNode();
    if(e.getAttribute('aria-label'))out.push(e.getAttribute('aria-label'));
    for(const id of (e.getAttribute('aria-labelledby')||'').split(/\s+/)){if(id)out.push(plain(root.getElementById?.(id)));}
    if(!group) {for(const l of e.labels||[])out.push(plain(l));const closest=e.closest('label');if(closest)out.push(plain(closest));}
    const fieldset=e.closest('fieldset');if(fieldset){const legend=fieldset.querySelector(':scope > legend');if(legend)out.push(plain(legend));}
    const item=e.closest('.el-form-item,.ant-form-item,.form-group,.form-item,.layui-form-item,.field-row,[data-field]');
    if(item){const l=item.querySelector('.el-form-item__label,.ant-form-item-label,.control-label,.layui-form-label,[data-label],label');if(l && (!group||!l.contains(e)))out.push(plain(l));}
    const td=e.closest('td'),table=td?.closest('table');
    const header=table?Array.from(table.rows).find(r=>r.querySelector('th')):null;
    const simpleHeader=header&&header.cells.length===td.parentElement.cells.length&&Array.from(table.rows).every(r=>Array.from(r.cells).every(c=>c.colSpan===1&&c.rowSpan===1));
    if(simpleHeader)out.push(plain(header.cells[td.cellIndex]));
    else if(td?.previousElementSibling)out.push(plain(td.previousElementSibling));
    const before=e.previousElementSibling;if(before&&['LABEL','SPAN','STRONG','DT'].includes(before.tagName))out.push(plain(before));
    return [...new Set(out.filter(Boolean))];
  }
  function fieldContext(e){
    let parent=e.parentElement;
    for(let depth=0;parent&&depth<10;depth++,parent=parent.parentElement){
      const heading=parent.querySelector(':scope > legend,:scope > caption,:scope > h1,:scope > h2,:scope > h3,:scope > .card-header h2,:scope > .panel-heading,:scope > .layui-layer-title');
      if(heading)return plain(heading);
      if(parent.getAttribute('role')==='dialog'&&parent.getAttribute('aria-label'))return parent.getAttribute('aria-label').slice(0,180);
    }
    return '';
  }
  function roots(doc,ignoreModal=false) {
    const list=[],frames=[];let crossFrames=0;
    const visit=root=>{list.push(root);for(const e of root.querySelectorAll('*')){if(e.shadowRoot)visit(e.shadowRoot);if(e.tagName==='IFRAME'&&visible(e)){try{const d=e.contentDocument;if(d?.documentElement){frames.push(e);visit(d);}else crossFrames++;}catch{crossFrames++;}}}};
    const modal=Array.from(doc.querySelectorAll('dialog[open]')).filter(d=>d.matches(':modal')).at(-1);
    visit(ignoreModal?doc:modal||doc);return {list,crossFrames};
  }
  function scan(doc=document) {
    const {list,crossFrames}=roots(doc),fields=[],refs=new Map();let skipped=0;
    for(const root of list){const seenRadios=new Set();for(const e of root.querySelectorAll('input,textarea,select,[contenteditable="true"],[role="combobox"]')) {
      if(!visible(e)||e.disabled||e.readOnly||e.closest('fieldset[disabled]'))continue;
      if(globalThis.__YANLU_REGION__?.isTarget(e)){skipped++;continue;}
      const type=e.type||e.tagName.toLowerCase();
      if(!['text','email','tel','url','number','date','month','search','radio','textarea','select-one'].includes(type)){skipped++;continue;}
      if(['hidden','submit','button','reset','image','file','password','checkbox'].includes(type)||e.autocomplete==='one-time-code'||unsafe(`${e.name} ${e.id} ${e.placeholder||''}`)){skipped++;continue;}
      if(e.isContentEditable || e.getAttribute('role')==='combobox' || (e.tagName==='INPUT'&&e.getAttribute('aria-haspopup')) || e.closest('.el-select,.ant-select,.select2-container,.layui-form-select')) {skipped++;continue;}
      let options=[],elements=[e],current=e.value||'',ls=labels(e,type==='radio');
      if(type==='radio'){
        if(!e.name){skipped++;continue;}
        const group=Array.from(root.querySelectorAll('input[type="radio"]')).filter(r=>r.name===e.name&&r.form===e.form&&visible(r)&&!r.disabled);
        if(seenRadios.has(group[0]))continue;seenRadios.add(group[0]);elements=group;
        options=group.map(r=>({value:r.value,label:labels(r).filter(t=>!ls.includes(t))[0]||r.value}));
        const selected=group.find(r=>r.checked);current=selected?(options[group.indexOf(selected)].label||selected.value):'';
      } else if(e.tagName==='SELECT') {
        if(e.multiple){skipped++;continue;}
        options=Array.from(e.options).filter(o=>!o.disabled&&!o.parentElement?.disabled).map(o=>({value:o.value,label:o.text.trim()}));
        current=e.value&&!globalThis.__YANLU_CHOICE_MATCHER__?.isPlaceholder(e.selectedOptions[0]?.text)?e.selectedOptions[0]?.text||e.value:'';
      }
      if(unsafe(ls.join(' '))){skipped++;continue;}
      const token=`f${fields.length}`;
      fields.push({token,type,labels:ls,context:fieldContext(e),name:(e.name||'').slice(0,160),id:(e.id||'').slice(0,160),placeholder:(e.placeholder||'').slice(0,180),current,options,maxLength:e.maxLength??-1});
      refs.set(token,{el:e,elements,initial:current,field:fields.at(-1)});
      if(fields.length>=400)return {fields,refs,crossFrames,skipped,capped:true};
    }}
    return {fields,refs,crossFrames,skipped,capped:false};
  }
  function valueFor(field,raw,context={}) {
    let value=String(raw);
    if(field.type==='select-one'||field.type==='radio') {
      if(!globalThis.__YANLU_CHOICE_MATCHER__)return {error:'选项匹配模块未加载，请刷新网页并重新启动助手'};
      return globalThis.__YANLU_CHOICE_MATCHER__.matchChoice(field,value,context);
    }
    if(field.type==='date'||field.type==='month') {
      value=value.trim().replace(/年|\//g,'-').replace(/月/g,'-').replace(/日/g,'').replace(/-$/,'');
      const match=value.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
      if(!match)return {error:'日期格式不适配，请填写 YYYY-MM-DD 或 YYYY-MM'};
      const [,year,month,day]=match;if(+month<1||+month>12||(+year<1000))return {error:'日期无效'};
      if(day){const d=new Date(Date.UTC(+year,+month-1,+day));if(d.getUTCMonth()!==+month-1||d.getUTCDate()!==+day)return {error:'日期无效'};}
      if(field.type==='date'&&!day)return {error:'该网页要求具体日期，资料只有月份；请补充日期'};
      value=`${year}-${month.padStart(2,'0')}${field.type==='date'?'-'+day.padStart(2,'0'):''}`;
    }
    if(field.type==='number' && !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value.trim()))return {error:'数字框不接受当前内容，请核对百分号或单位'};
    if(field.maxLength>=0&&value.length>field.maxLength)return {error:`超过网页 ${field.maxLength} 字符限制，不会截断内容`};
    return {value};
  }
  function currentValue(ref) {
    if(ref.field.type==='radio')return ref.elements.find(e=>e.checked)?.value||'';
    return ref.el.value||'';
  }
  function hasContent(ref) {
    if(ref.field.type==='select-one'&&globalThis.__YANLU_CHOICE_MATCHER__?.isPlaceholder(ref.el.selectedOptions[0]?.text))return false;
    return !!currentValue(ref);
  }
  function setNative(e,property,value) {
    const win=e.ownerDocument.defaultView;
    const proto=e.tagName==='SELECT'?win.HTMLSelectElement.prototype:e.tagName==='TEXTAREA'?win.HTMLTextAreaElement.prototype:win.HTMLInputElement.prototype;
    const setter=Object.getOwnPropertyDescriptor(proto,property)?.set;
    if(!setter)throw new Error('不支持的输入控件');setter.call(e,value);
    e.dispatchEvent(new win.Event('input',{bubbles:true,composed:true}));e.dispatchEvent(new win.Event('change',{bubbles:true,composed:true}));
  }
  function checkFill(ref,raw,{overwrite=false,sourceId,sourceLabel,manualChoice,expectedChoice}={}) {
    if(!ref||!visible(ref.el)||ref.el.disabled||ref.el.readOnly||ref.el.closest('fieldset[disabled]'))return {error:'字段已改变或不可编辑，请重新扫描'};
    if(ref.el.type!==ref.field.type || ref.el.name!==ref.field.name || ref.el.id!==ref.field.id || fieldContext(ref.el)!==ref.field.context || JSON.stringify(labels(ref.el,ref.field.type==='radio'))!==JSON.stringify(ref.field.labels))return {error:'字段用途已改变，请重新扫描'};
    const modal=Array.from(ref.el.ownerDocument.querySelectorAll('dialog[open]')).filter(d=>d.matches(':modal')).at(-1);
    if(modal&&!modal.contains(ref.el))return {error:'该字段位于当前弹窗之外，请重新扫描'};
    if(ref.field.type==='radio' && ref.elements.some(e=>!e.isConnected))return {error:'单选项已更新，请重新扫描'};
    if(unsafe([...labels(ref.el,ref.field.type==='radio'),ref.el.name,ref.el.id,ref.el.placeholder||''].join(' ')))return {error:'安全字段不参与填写'};
    if(!overwrite&&hasContent(ref))return {error:'保留网页已有内容'};
    let fresh={...ref.field,maxLength:ref.el.maxLength??-1};
    if(ref.field.type==='select-one')fresh.options=Array.from(ref.el.options).filter(o=>!o.disabled&&!o.parentElement?.disabled).map(o=>({value:o.value,label:o.text.trim()}));
    if(ref.field.type==='radio')fresh.options=ref.elements.filter(e=>visible(e)&&!e.disabled).map(e=>({value:e.value,label:labels(e).filter(t=>!fresh.labels.includes(t))[0]||e.value}));
    const converted=valueFor(fresh,raw,{sourceId,sourceLabel,manualChoice});if(converted.error)return converted;
    if(ref.field.type==='select-one'&&Array.from(ref.el.options).filter(o=>o.value===converted.value).length!==1)return {error:'多个网页选项共用同一个编号，请在网页上手动选择'};
    if(expectedChoice&&(converted.value!==expectedChoice.value||converted.optionLabel!==expectedChoice.optionLabel))return {error:'网页选项与预览不一致，请重新扫描并核对'};
    return converted;
  }
  async function fill(ref,raw,options={}) {
    const converted=checkFill(ref,raw,options);if(converted.error)return converted;
    const before=currentValue(ref),value=converted.value;
    try {
      if(ref.field.type==='radio') {const radio=ref.elements.find(e=>e.value===value);if(!radio||radio.disabled||!visible(radio))return {error:'该选项不可用'};radio.click();}
      else setNative(ref.el,'value',value);
      await new Promise(r=>setTimeout(r,70));
      if(currentValue(ref)!==value)return {error:'网页未保留填写结果，请人工检查',changed:true};
      return {before,value,ref};
    } catch {return {error:'网页拒绝写入，请人工填写',changed:true};}
  }
  async function undo(entry) {
    const {ref,before,value}=entry;
    if(!ref||!visible(ref.el)||currentValue(ref)!==value||ref.el.disabled||ref.el.readOnly)return false;
    if(ref.field.type==='radio') {
      const target=ref.elements.find(e=>e.value===before);
      if(target)target.click();else for(const e of ref.elements)if(e.checked)setNative(e,'checked',false);
    } else setNative(ref.el,'value',before);
    await new Promise(r=>setTimeout(r,70));return currentValue(ref)===before;
  }
  function addButtons(doc=document) {
    const {list}=roots(doc),out=[];
    for(const root of list)for(const e of root.querySelectorAll('button,input[type="button"],a,[role="button"]')) {
      if(!visible(e)||e.disabled||e.getAttribute('aria-disabled')==='true')continue;
      // Default submit buttons are intentionally excluded. Never navigate links.
      if(e.tagName==='BUTTON'&&e.type==='submit')continue;
      if(e.tagName==='A'&&e.getAttribute('href')&&!/^#?$|^javascript:\s*(?:void\(0\);?|;?)$/i.test(e.getAttribute('href')))continue;
      const original=(e.innerText||e.value||e.getAttribute('aria-label')||'').trim();
      if(original.length>60||/提交|保存|删除|移除|报名|支付|缴费|确认|下一步|导入|上传|submit|save|delete|pay/i.test(original))continue;
      const text=original.normalize('NFKC').replace(/^[+]\s*/,'').replace(/\((?:最多|至多|限)\s*\d+\s*(?:条|项|个)\)\s*$/,'').trim();
      const chinese=text.replace(/\s+/g,'');
      if(!/^(新增|添加|增加)(?:一条|一项|一位|新)?(?:项目|科研项目|科研经历|获奖|奖励|获奖经历|获奖记录|奖项|荣誉|论文|成果|记录|经历|教育经历|家庭成员|家庭主要成员|学习经历|工作经历|学习和工作经历|学习工作经历)?$/.test(chinese)&&!/^add(?:\s+(?:project|award|paper|record))?$/i.test(text))continue;
      const container=e.closest('section,fieldset,.card,.panel');
      const context=container?.querySelector('h1,h2,h3,legend')?.textContent.trim().slice(0,40)||'';
      out.push({el:e,label:`${context?context+' · ':''}${original}`});
    }
    return out;
  }
  globalThis.__YANLU_DOM__={scan,fill,checkFill,undo,valueFor,addButtons,visible,currentValue,hasContent,roots,labels};
})();

(() => {
  if(globalThis.__YANLU_REGION__)return;
  const dom=globalThis.__YANLU_DOM__;
  const treeSelector='[role="tree"],ul.tree,ul.ztree';
  const nodeSelector='[role="treeitem"],.tree-node,li';
  const clean=s=>String(s||'').normalize('NFKC').replace(/[\s*＊:：]/g,'');
  const kinds=new Map([['出生地','birthPlace'],['出生地点','birthPlace'],['籍贯','nativePlace'],['籍贯地','nativePlace'],['户口所在地','household'],['户籍所在地','household']]);
  const kind=e=>dom.labels(e).map(clean).map(s=>kinds.get(s)).find(Boolean);
  const disabled=e=>!!(e.disabled||e.closest('[aria-disabled="true"],.tree-node-disabled,.disabled,[inert],fieldset[disabled]'));
  function safeClick(e){
    if(!e||!dom.visible(e)||disabled(e))return false;
    const action=e.closest('a,button,input');
    if(action?.tagName==='A'&&action.getAttribute('href')&&!/^#?$|^javascript:\s*void\(0\);?$/i.test(action.getAttribute('href')))return false;
    if(action?.tagName==='BUTTON'&&action.form&&action.type!=='button')return false;
    return !/提交|保存|删除|支付|报名|submit|save|delete/i.test(e.textContent||'');
  }
  function buttonFor(e){
    if(e.tagName!=='INPUT'||e.type!=='text'||!kind(e)||disabled(e)||!dom.visible(e))return null;
    let box=e.parentElement;
    for(let depth=0;box&&depth<3;depth++,box=box.parentElement){
      if(box.querySelectorAll('input:not([type="hidden"]):not([type="button"]),textarea,select').length>1)break;
      const buttons=Array.from(box.querySelectorAll('button,input[type="button"],a,[role="button"]')).filter(b=>safeClick(b)&&/^(?:请选择|选择|选取)(?:地区|地点|出生地|籍贯地?|户籍所在地)?$/.test(clean(b.innerText||b.value||b.getAttribute('aria-label'))));
      if(buttons.length===1)return buttons[0];
      if(buttons.length>1)break;
    }
    return null;
  }
  function targets(doc=document){
    const out=[];
    for(const root of dom.roots(doc,true).list)for(const el of root.querySelectorAll('input')){
      const button=buttonFor(el);if(button)out.push({el,button,key:kind(el),label:dom.labels(el).find(s=>kinds.has(clean(s))),name:el.name,id:el.id});
      if(out.length>=40)return out;
    }
    return out;
  }
  function validTarget(t){return t?.el.isConnected&&dom.visible(t.el)&&!disabled(t.el)&&kind(t.el)===t.key&&t.el.name===t.name&&t.el.id===t.id&&buttonFor(t.el)===t.button;}
  function trees(doc=document){
    const out=[];
    for(const root of dom.roots(doc).list)for(const tree of root.querySelectorAll(treeSelector)){
      if(dom.visible(tree)&&!tree.parentElement?.closest(treeSelector)&&!tree.closest('#yanlu-assistant-host'))out.push(tree);
    }
    return [...new Set(out)];
  }
  function title(node){
    if(node.classList.contains('tree-node'))return node.querySelector('.tree-title');
    if(node.matches('li')&&node.closest('.ztree'))return node.querySelector(':scope > a .node_name,:scope > a > span:not(.button),:scope > a');
    if(node.getAttribute('role')==='treeitem')return node.querySelector(':scope > [data-tree-label],:scope > a')||node;
    return null;
  }
  function label(node){
    const el=title(node);if(!el)return '';
    if(node.getAttribute('aria-label'))return node.getAttribute('aria-label').trim().slice(0,100);
    const clone=el.cloneNode(true);clone.querySelectorAll('ul,[role="group"],[role="treeitem"],script,style,button,[data-tree-toggle],[aria-hidden="true"]').forEach(e=>e.remove());
    return clone.textContent.trim().slice(0,100);
  }
  function parentNode(node,tree){
    let p=node.parentElement;
    if(node.classList.contains('tree-node'))p=p?.parentElement;
    while(p&&p!==tree){
      if(p.matches('[role="treeitem"]'))return p;
      if(p.tagName==='LI'){
        const row=p.querySelector(':scope > .tree-node');if(row)return row;
        if(tree.classList.contains('ztree'))return p;
      }
      p=p.parentElement;
    }
    return null;
  }
  function describe(node,tree){
    const text=label(node),el=title(node);if(!text||!el||!safeClick(el)||disabled(node))return null;
    const path=[text];let parent=parentNode(node,tree),depth=0;
    while(parent&&depth++<12){const name=label(parent);if(!name)return null;path.unshift(name);parent=parentNode(parent,tree);}
    if(parent)return null;
    const easy=node.querySelector(':scope > .tree-hit');
    const zSwitch=node.matches('li')?node.querySelector(':scope > .switch'):null;
    const group=node.classList.contains('tree-node')?node.parentElement?.querySelector(':scope > ul'):node.querySelector(':scope > [role="group"],:scope > ul');
    const expanded=node.getAttribute('aria-expanded');
    const branch=expanded!==null||!!easy||!!group||!!node.querySelector(':scope > .tree-folder')||!!(zSwitch&&/(?:open|close)/.test(zSwitch.className));
    const collapsed=expanded==='false'||!!easy?.classList.contains('tree-collapsed')||!!(zSwitch&&/close/.test(zSwitch.className));
    // Only click a documented expander affordance, never a branch label as a substitute.
    const toggle=easy||zSwitch||node.querySelector(':scope > button[aria-expanded],:scope > [data-tree-toggle]');
    return {node,tree,el,label:text,path:path.join(' / '),branch,collapsed,toggle};
  }
  function read(session){
    if(session.closed||session.invalid||!validTarget(session.target)||session.target.el.value!==session.before)throw new Error('目标字段或弹窗已改变，请重新打开地区选择器。');
    const available=trees(session.doc).filter(t=>!session.excluded.has(t));
    if(available.length>1)throw new Error('发现多个地区树，无法确定对应弹窗。请只保留一个地区选择弹窗，再重新读取。');
    if(!session.bound.size)available.forEach(t=>session.bound.add(t));
    const nodes=[];
    for(const tree of available.filter(t=>session.bound.has(t)))for(const node of tree.querySelectorAll(nodeSelector)){
      if(!dom.visible(node))continue;
      const item=describe(node,tree);if(item)nodes.push(item);
      if(nodes.length>=500)break;
    }
    return nodes.slice(0,500);
  }
  function release(session){if(!session)return;session.closed=true;for(const [doc,listener] of session.listeners)doc.removeEventListener('click',listener,true);session.listeners=[];}
  async function start(target,{doc=document,alreadyOpen=false}={}){
    if(!validTarget(target))throw new Error('地区字段或选择按钮不可用，请刷新地区列表。');
    const modal=Array.from(target.el.ownerDocument.querySelectorAll('dialog[open]')).filter(d=>d.matches(':modal')).at(-1);
    if(!alreadyOpen&&modal&&!modal.contains(target.el))throw new Error('目标字段在当前弹窗之外，请先关闭网页上的其他弹窗。');
    const others=targets(doc);
    const session={doc,target,before:target.el.value,others:others.filter(t=>t.el!==target.el).map(t=>({el:t.el,value:t.el.value})),excluded:new Set(alreadyOpen?[]:trees(doc)),bound:new Set(),listeners:[],invalid:false,closed:false};
    for(const root of dom.roots(doc,true).list){
      const listener=e=>{if(others.some(t=>t!==target&&t.button.contains(e.target)&&t.button!==target.button)||session.bound.size&&target.button.contains(e.target))session.invalid=true;};
      root.addEventListener('click',listener,true);session.listeners.push([root,listener]);
    }
    try{if(!alreadyOpen)target.button.click();}catch(e){release(session);throw e;}
    await new Promise(r=>setTimeout(r,180));return session;
  }
  function current(session,item){
    const fresh=read(session).find(n=>n.node===item.node);
    if(!fresh||fresh.el!==item.el||fresh.path!==item.path||fresh.branch!==item.branch||fresh.collapsed!==item.collapsed)throw new Error('地区节点已更新，请重新读取弹窗。');
    return fresh;
  }
  async function expand(session,item){
    const fresh=current(session,item);
    if(!fresh.branch||!fresh.collapsed||!safeClick(fresh.toggle))throw new Error('该节点无法安全展开，请在网页点击加号，再读取弹窗。');
    fresh.toggle.click();await new Promise(r=>setTimeout(r,180));
  }
  async function choose(session,item,{overwrite=false}={}){
    const fresh=current(session,item);
    if(fresh.branch)throw new Error('请先展开到需要的区县，不能将省市分支当作最终地区。');
    if(session.before&&!overwrite)throw new Error('该字段已有内容，请先允许覆盖并核对。');
    fresh.el.click();
    // The site owns the name/code pair. Never assign either input directly.
    for(let i=0;i<10&&!session.closed;i++){
      await new Promise(r=>setTimeout(r,100));
      if(session.target.el.value!==session.before)break;
    }
    const value=session.target.el.value;
    const ok=!session.closed&&!session.invalid&&session.target.el.isConnected&&value!==session.before&&!!value.trim()&&(clean(value)===clean(fresh.label)||clean(value)===clean(fresh.path.replace(/ \/ /g,''))||clean(value)===clean(fresh.path))&&!session.others.some(t=>t.el.value!==t.value);
    release(session);
    return ok?{target:session.target,value,path:fresh.path}:{error:'已点击地区节点，但未确认目标框正确回填。请核对网页；需要双击、确认或特殊组件时请手动完成，不会自动记忆。'};
  }
  globalThis.__YANLU_REGION__={targets,isTarget:e=>!!buttonFor(e),trees,start,read,expand,choose,release};
})();

(() => {
  if(globalThis.__YANLU_REGION_PANEL__)return;
  globalThis.__YANLU_REGION_PANEL__=({container,host,rpc,run,status,overwrite,isDisposed})=>{
    const picker=globalThis.__YANLU_REGION__,dom=globalThis.__YANLU_DOM__;
    const box=document.createElement('details');box.className='add-area';
    box.innerHTML=`<summary>出生地 / 籍贯：地区弹窗</summary><p>只读框旁的“选择”会打开地区树。先指定目标，再打开弹窗；搜索可在网页上操作，随后重新读取。只列出已加载的节点，不猜地区编号。</p><select aria-label="地区目标字段"></select><div class="preview" role="status"></div><div class="row"><button type="button">打开所选地区弹窗</button><button type="button">刷新地区字段</button></div><button type="button">读取已打开弹窗</button><p>选择完整路径，分支需先展开。名字相同的地区请核对省市。没有列出的节点请在网页展开或搜索后重新读取。</p><select aria-label="弹窗地区节点"></select><div class="row"><button type="button">展开所选分支</button><button type="button" class="primary">选择此地区</button></div><button type="button">记住刚选地区（个人信息）</button><p>出生地、籍贯、户籍分别记忆，始终保存到基础资料的个人信息。点击节点后的网页联动不支持助手撤销；若需修改，请重新选择。确认或双击由你在网页操作。</p><button type="button">面板移到另一侧</button>`;
    container.before(box);
    const [targetSelect,nodeSelect]=box.querySelectorAll('select');
    const [open,refresh,read,expand,choose,remember,move]=box.querySelectorAll('button');
    const preview=box.querySelector('.preview');
    let targets=[],session=null,nodes=[],selected=null,left=false,expected='';
    const report=(message,error=false)=>{preview.textContent=message;status(message,error);};
    function reset(){picker.release(session);session=null;selected=null;nodes=[];nodeSelect.replaceChildren(new Option('— 请先打开或读取地区弹窗 —',''));}
    function refreshTargets(){
      reset();expected='';targets=picker.targets();targetSelect.replaceChildren(new Option(targets.length?'— 请选择出生地或籍贯等目标 —':'没有识别到带选择按钮的地区字段',''));
      targets.forEach((t,i)=>targetSelect.append(new Option(`${i+1}. ${t.label}${t.el.value?'（已有内容）':''}`,String(i))));
      preview.textContent='请选择明确的目标字段。出生地与籍贯可能不同，不会相互代填。';if(targets.length)box.open=true;
    }
    function target(){const t=targetSelect.value!==''?targets[Number(targetSelect.value)]:null;if(!t)throw new Error('请先选择地区目标字段。');return t;}
    function renderNodes(){
      nodes=picker.read(session);nodeSelect.replaceChildren(new Option(nodes.length?'— 请确认地区完整路径 —':'未发现地区树；请等待加载、展开/搜索，或手动选择',''));
      nodes.forEach((n,i)=>nodeSelect.append(new Option(`${n.branch?n.collapsed?'[待展开] ':'[分支] ':''}${n.path}`,String(i))));
      report(`正在处理：${session.target.label}。${expected?`资料内容：${expected}。\n`:''}读取到 ${nodes.length} 个节点；只显示已加载内容，最多 500 个。请选择完整路径。`);
    }
    function chosen(){if(nodeSelect.value==='')throw new Error('请先在弹窗地区节点菜单中选择一项。');return nodes[Number(nodeSelect.value)];}
    function dock(){left=!left;host.style.setProperty('left',left?'14px':'auto','important');host.style.setProperty('right',left?'auto':'14px','important');}
    move.onclick=dock;
    refresh.onclick=()=>run(async()=>{await rpc('CATALOG',{scope:'basic',index:0});if(!isDisposed())refreshTargets();});
    targetSelect.onchange=()=>run(async()=>{
      reset();expected='';const t=target();
      const {plan}=await rpc('PLAN',{scope:'basic',index:0,fields:[{token:'region',type:'text',labels:[t.label],name:'',id:'',placeholder:''}]});if(isDisposed())return;
      const value=plan[0]?.value;expected=value||'';
      preview.textContent=value?`个人资料中的${t.label}：${value}\n请在地区树中核对省市区后选择，不会自动选择同名地区。`:`资料中尚无${t.label}。选择网页地区并确认回填后，可点击“记住刚选地区”。`;
    });
    open.onclick=()=>run(async()=>{
      const t=target();await rpc('CATALOG',{scope:'basic',index:0});if(isDisposed())return;
      reset();if(!left)dock();session=await picker.start(t);
      if(isDisposed()){reset();return;}renderNodes();
    });
    read.onclick=()=>run(async()=>{
      await rpc('CATALOG',{scope:'basic',index:0});if(isDisposed())return;
      if(!session||session.closed){
        const t=target();
        if(!confirm(`请确认当前地区弹窗是为“${t.label}”打开的。若不确定，请取消、关闭网页弹窗，再用助手的“打开所选地区弹窗”。`))return;
        reset();if(!left)dock();session=await picker.start(t,{alreadyOpen:true});
      }
      if(isDisposed()){reset();return;}renderNodes();
    });
    expand.onclick=()=>run(async()=>{
      const n=chosen();await rpc('CATALOG',{scope:'basic',index:0});if(isDisposed())return;
      await picker.expand(session,n);if(!isDisposed())renderNodes();
    });
    choose.onclick=()=>run(async()=>{
      const n=chosen(),t=target();
      if(n.branch)throw new Error('这是省市分支，请先展开到需要的区县。');
      if(t.el.value&&!overwrite())throw new Error('目标框已有内容。若要替换，请先勾选“允许覆盖已有内容”。');
      if(!confirm(`将为“${t.label}”点击地区“${n.path}”${t.el.value?'，替换已有内容':''}。网站会执行地区回填，助手无法撤销此联动。确定继续？`))return;
      await rpc('CATALOG',{scope:'basic',index:0});if(isDisposed())return;
      selected=null;const result=await picker.choose(session,n,{overwrite:overwrite()});if(isDisposed())return;
      if(result.error)return report(result.error,true);
      selected=result;nodeSelect.value='';report(`已确认${t.label}回填：${result.value}。请复核网站结果；可点击“记住刚选地区”保存完整路径。没有点击保存或提交。`);
    });
    remember.onclick=()=>run(async()=>{
      if(!selected)throw new Error('请先通过“选择此地区”完成并确认目标框回填，再记忆。');
      const {target:t,value,path}=selected;
      if(!t.el.isConnected||t.el.value!==value||!dom.visible(t.el)||!picker.targets().some(c=>c.el===t.el&&c.key===t.key))throw new Error('地区目标已变化，请重新选择并核对后记忆。');
      const c=await rpc('CATALOG',{scope:'basic',index:0});if(isDisposed())return;
      const r=await rpc('REMEMBER',{scope:'basic',index:0,recordId:null,section:'personal',label:t.label.replace(/[＊*]/g,'').trim(),value:path,field:{type:'text',labels:[t.label],name:t.name,id:t.id,placeholder:''},token:c.token,revision:c.revision});if(isDisposed())return;
      report(`已加密记住${r.candidate.label}：${path}，保存在个人信息中。下次选择相应目标可查看；普通字段请重新扫描以更新资料。`);selected=null;
    });
    return {refresh:refreshTargets,destroy(){reset();targets=[];box.remove();}};
  };
})();

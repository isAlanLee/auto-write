import {SECTIONS,RECORDS,emptyProfile} from './lib/schema.mjs';
import {rpc,downloadJSON} from './lib/client.mjs';
const $=id=>document.getElementById(id);
let profile=null, revision=0, token='', section='personal', dirty=false, edits=0, exists=false, pendingVault=null, toastTimer,saving=false;
const sections=[...SECTIONS.map(s=>({id:s.id,title:s.title})),...Object.entries(RECORDS).map(([id,s])=>({id,title:s.title})),{id:'custom',title:'自定义字段'},{id:'settings',title:'备份与使用'}].map((s,i)=>({...s,icon:String(i+1).padStart(2,'0')}));
function el(tag,cls,text) {const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function toast(message) {$('notice').textContent=message;$('notice').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').hidden=true,5000);}
function changed() {dirty=true;edits++;$('save-state').textContent='有未保存的修改';count();}
function count() {if(!profile)return;let total=0;for(const s of SECTIONS)total+=Object.values(profile[s.id]).filter(Boolean).length;$('field-count').textContent=`${total} 项基础资料 · ${Object.keys(RECORDS).reduce((n,k)=>n+profile[k].length,0)} 条记录`;}
async function refresh() {
  const state=await rpc('STATE',{profile:true});exists=state.exists;
  $('gate').hidden=state.unlocked;$('editor').hidden=!state.unlocked;$('lock').hidden=!state.unlocked;
  $('gate-title').textContent=exists?'解锁你的资料库':'建立加密资料库';
  $('gate-note').textContent=exists?'输入本机解锁密码。关闭浏览器或主动锁定后，需要再次解锁。':'设置本机解锁密码。密码无法找回，请妥善保存。';
  $('confirm-password').hidden=exists;$('confirm-label').hidden=exists;$('confirm-password').required=!exists;
  $('password').autocomplete=exists?'current-password':'new-password';$('unlock-submit').textContent=exists?'解锁资料库':'建立资料库';
  if(state.unlocked) {profile=state.profile;revision=state.revision;token=state.token;dirty=false;$('save-state').textContent='已保存至本机';render();}
  else {profile=null;token='';dirty=false;$('section-content').replaceChildren();$('save-state').textContent='';}
  [...$('navigation').children].forEach(b=>b.disabled=!state.unlocked);
}
for(const item of sections) {const b=el('button','',item.title);b.prepend(el('span','',item.icon));b.onclick=()=>{section=item.id;render();};b.dataset.section=item.id;$('navigation').append(b);}
function inputField(parent,f,obj) {
  const wrap=el('div',`form-field${f.type==='textarea'?' wide':''}`), id=`field-${crypto.randomUUID()}`;
  const label=el('label','',f.label);label.htmlFor=id;
  const input=el(f.type==='textarea'?'textarea':'input');input.id=id;
  if(input.tagName==='INPUT')input.type=f.type==='email'?'email':'text';
  input.value=obj[f.key]||'';input.autocomplete='off';input.spellcheck=false;
  input.maxLength=f.key==='label'?100:f.key==='aliases'?1000:20000;
  if(['date','month'].includes(f.type))input.placeholder='YYYY-MM-DD 或 YYYY-MM，请按实际精度填写';
  input.oninput=()=>{obj[f.key]=input.value;changed();};
  wrap.append(label,input);if(f.hint)wrap.append(el('div','hint',f.hint));parent.append(wrap);
}
function extraFields(parent,rows,category){
  const group=el('section','card'),heading=el('h3','','补充字段 · 从填报助手记住');group.append(heading);
  const shown=category?rows.filter(r=>(r.section||'custom')===category):rows;
  if(!shown.length)group.append(el('p','hint','在报名网页的助手中输入未知内容，点击“填写并记住此项”，就会出现在这里。'));
  for(const row of shown){
    const block=el('div','card'),grid=el('div','form-grid');
    for(const f of [{key:'label',label:'补充资料名称'},{key:'aliases',label:'补充字段别名',hint:'下次可按资料名称或这些别名识别，用 | 分隔。'},{key:'value',label:'补充填写内容',type:'textarea'}])inputField(grid,f,row);
    const remove=el('button','quiet danger','删除补充字段');remove.onclick=()=>{if(confirm('删除这个补充字段？点击保存资料后生效，不影响网页已填写内容。')){rows.splice(rows.indexOf(row),1);changed();render();}};block.append(grid,remove);group.append(block);
  }
  const add=el('button','add-record','＋ 添加补充字段');add.onclick=()=>{if(rows.length>=200)return toast('补充字段最多支持 200 条。');rows.push({id:crypto.randomUUID(),label:'',aliases:'',value:'',...(category?{section:category}:{})});changed();render();};group.append(add);parent.append(group);
}
function categoryField(parent,row){
  const wrap=el('div','form-field'),label=el('label','','所属分类'),select=el('select');select.id=`category-${crypto.randomUUID()}`;label.htmlFor=select.id;
  for(const [id,title] of [...SECTIONS.map(s=>[s.id,s.title]),['custom','自定义字段']])select.append(new Option(title,id));
  select.value=row.section||'custom';select.onchange=()=>{row.section=select.value;changed();};wrap.append(label,select);parent.append(wrap);
}
function render() {
  if(!profile)return;
  for(const b of $('navigation').children)b.classList.toggle('active',b.dataset.section===section);
  const meta=SECTIONS.find(s=>s.id===section)||RECORDS[section];
  $('section-title').textContent=sections.find(s=>s.id===section).title;
  $('section-note').textContent=meta?.note||(section==='settings'?'资料属于你。定期保存一份加密备份，换电脑也能继续使用。':section==='custom'?'为学校的特殊问题添加资料；别名用英文竖线 | 分隔。':'每条记录独立保存。填写时选择对应记录，再核对目标网页字段。');
  const root=$('section-content');root.replaceChildren();
  if(SECTIONS.some(s=>s.id===section)) {const card=el('div','card'),grid=el('div','form-grid');meta.fields.forEach(f=>inputField(grid,f,profile[section]));card.append(grid);root.append(card);extraFields(root,profile.custom,section);}
  else if(RECORDS[section]||section==='custom') {
    const rows=profile[section];
    if(!rows.length){const empty=el('div','empty-state');empty.append(el('span','empty-symbol','＋'),el('h2','',`添加第一条${section==='custom'?'自定义资料':meta.singular}`),el('p','','把常用资料整理好，下一次申请就少填一遍。'));root.append(empty);}
    rows.forEach((row,index)=>{
      const card=el('div','card'),head=el('div','card-header'),title=el('h2','',row.name||row.label||`未命名${meta?.singular||'字段'}`);title.prepend(el('span','index',String(index+1).padStart(2,'0')));
      const remove=el('button','quiet danger','删除此条');remove.onclick=()=>{if(confirm('删除这条资料？保存前仍可通过刷新页面放弃本次修改。')){rows.splice(index,1);changed();render();}};head.append(title,remove);
      const grid=el('div','form-grid');
      const fields=section==='custom'?[{key:'label',label:'资料名称'},{key:'aliases',label:'网页字段别名',hint:'例如：本科班级 | 行政班级。不要设置过于宽泛的别名。'},{key:'value',label:'填写内容',type:'textarea'}]:meta.fields;
      fields.forEach(f=>inputField(grid,f,row));if(section==='custom')categoryField(grid,row);card.append(head,grid);if(section!=='custom'){row.extraFields??=[];extraFields(card,row.extraFields);}root.append(card);
    });
    const add=el('button','add-record',`＋ 添加${meta?.singular||'自定义字段'}`);add.onclick=()=>{if(rows.length>=200)return toast('每类最多支持 200 条记录。');rows.push(section==='custom'?{id:crypto.randomUUID(),label:'',aliases:'',value:''}:{id:crypto.randomUUID()});changed();render();root.lastElementChild.previousElementSibling?.scrollIntoView({behavior:'smooth',block:'start'});};root.append(add);
  } else renderSettings(root);
  count();
}
function renderSettings(root) {
  const usage=el('div','card settings-copy');usage.innerHTML='<h2>从资料库到报名页面</h2><ol><li>先录入资料并点击右上方“保存资料”。建议先录入一两项，试填后再补全。</li><li>打开学校报名页面，点击浏览器工具栏的研路图标，选择“在当前网页启动助手”。</li><li>核对右侧面板显示的域名，选择基础资料或某一条记录，点击“扫描 / 重新识别”。</li><li>核对每一项对应关系。未识别项可以从下拉菜单手动选择资料。默认保留网页已有内容。</li><li>项目、获奖、家庭成员、学习工作经历等栏目：先选择资料记录，再选择一个“新增”按钮，点击一次“点击所选新增按钮”。表单出现后重新扫描、填写。网站的保存按钮由你点击。</li><li>换下一条记录后重复上述操作。工具不自动批量新增、不自动保存或提交报名。</li></ol>';
  const backup=el('div','card');backup.append(el('h2','','加密备份'),el('p','','导出的文件仍然需要解锁密码。恢复时会替换本机资料库。密码丢失后无法恢复。'));
  const actions=el('div','button-row'),out=el('button','','导出加密备份'),restore=el('button','','恢复加密备份');
  out.onclick=async()=>{try{if(dirty&&!confirm('当前有未保存修改。继续导出上次已保存的版本？'))return;const {vault}=await rpc('EXPORT');downloadJSON(vault,`研路-加密备份-${new Date().toISOString().slice(0,10)}.json`);toast('已导出加密备份。请将密码与备份分开保管。');}catch(e){toast(e.message);}};
  restore.onclick=()=>chooseImport();actions.append(out,restore);backup.append(actions);
  const privacy=el('div','card settings-copy');privacy.innerHTML='<h2>安全与支持范围</h2><p>持久保存的是 AES-GCM 加密数据；解锁后，资料与密钥暂存在浏览器会话中，主动锁定或关闭浏览器后清除。建议使用较长且独立的解锁密码，离开电脑前锁定。</p><p>仅在你点击扩展图标启动的网页上工作，不调用云端 AI，不上传资料，不读取你的密码。填写到报名网页的内容会被该网站读取，甚至可能触发网站自动保存，请只在可信页面操作。</p><p>支持标准文本框、文本域、原生下拉框、单选框与同源 iframe。复杂的省市联动、自定义下拉框、富文本编辑器、跨域 iframe、验证码、上传附件及签名请人工处理。识别不确定的内容不会默认填写。</p><p>通用识别不能保证所有学校系统都准确适配。务必复核报考目标、日期精度、排名口径、计分单位，以及最终报名预览。</p>';
  const danger=el('div','card');danger.append(el('h2','','清除本机资料'));const clear=el('button','danger','删除本机资料库');clear.onclick=async()=>{if(!confirm('永久删除本机加密资料和当前解锁会话？建议先导出备份。'))return;try{await rpc('DELETE');await refresh();}catch(e){toast(e.message);}};danger.append(el('p','','只删除本扩展的资料，不影响已经填写到学校网站的信息。'),clear);
  root.append(usage,backup,privacy,danger);
}
async function save() {
  const button=$('save');button.disabled=true;saving=true;const version=edits;
  try{const r=await rpc('SAVE',{profile,revision,token});revision=r.revision;if(edits===version){dirty=false;$('save-state').textContent='已保存至本机';}toast(edits===version?'资料已加密保存，可以去报名页面使用。':'已保存提交时的内容，新增修改请再次保存。');}catch(e){toast(e.message);}finally{button.disabled=false;saving=false;}
}
$('save').onclick=save;
$('unlock-form').onsubmit=async e=>{e.preventDefault();$('gate-error').textContent='';if(!exists&&$('password').value!==$('confirm-password').value){$('gate-error').textContent='两次输入的密码不一致。';return;}$('unlock-submit').disabled=true;try{await rpc(exists?'UNLOCK':'CREATE',{password:$('password').value});$('password').value='';$('confirm-password').value='';await refresh();}catch(e){$('gate-error').textContent=e.message;}finally{$('unlock-submit').disabled=false;}};
$('lock').onclick=async()=>{if(dirty&&!confirm('尚有未保存修改，锁定会丢弃这些修改。确定继续？'))return;try{await rpc('LOCK');await refresh();}catch(e){toast(e.message);}};
function chooseImport(){if(dirty&&!confirm('恢复备份将放弃未保存修改并替换资料，继续选择文件？'))return;$('import-file').value='';$('import-file').click();}
$('restore-gate').onclick=chooseImport;
$('import-file').onchange=async()=>{try{const file=$('import-file').files[0];if(!file)return;if(file.size>8000000)throw new Error('备份文件不能超过 8 MB。');pendingVault=JSON.parse(await file.text());$('restore-password').value='';$('restore-error').textContent='';$('restore-dialog').showModal();}catch(e){toast(`无法读取备份：${e.message}`);}};
$('cancel-restore').onclick=()=>{pendingVault=null;$('restore-password').value='';$('restore-dialog').close();};
$('restore-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await rpc('IMPORT',{vault:pendingVault,password:$('restore-password').value});$('restore-password').value='';pendingVault=null;$('restore-dialog').close();await refresh();toast('备份已恢复。');}catch(e){$('restore-error').textContent=e.message;}finally{b.disabled=false;}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();if(profile)save();}});
if(globalThis.chrome?.storage?.onChanged)chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='session'||!changes.unlocked)return;
  const next=changes.unlocked.newValue;
  if(!next){refresh().catch(e=>toast(e.message));return;}
  if(saving||next.token===token&&next.revision===revision)return;
  if(dirty){$('save-state').textContent='资料库已有新内容；请复制未保存修改后刷新';toast('填报助手或其他窗口更新了资料。当前输入仍保留，直接保存不会覆盖新内容。');}
  else refresh().catch(e=>toast(e.message));
});
refresh().catch(e=>{$('gate-error').textContent=e.message;});

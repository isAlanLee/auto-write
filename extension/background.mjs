import {emptyProfile,validateProfile,candidates,RECORDS} from './lib/schema.mjs';
import {createVault,unlockVault,encryptProfile,exportKey,importKey,validateEnvelope} from './lib/vault.mjs';
import {buildPlan} from './lib/matcher.mjs';
import {rememberField} from './lib/memory.mjs';

const init=Promise.all([
  chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'}),
  chrome.storage.session.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})
]);
let queue=Promise.resolve();
async function session() {
  const s=(await chrome.storage.session.get('unlocked')).unlocked;
  // An extension reload can retain an unlocked session from an older version.
  if(s&&(s.profile.family===undefined||s.profile.history===undefined))return {...s,profile:validateProfile(s.profile)};
  return s;
}
async function requireSession() { const s=await session(); if(!s) throw new Error('资料库已锁定，请点击扩展图标解锁。'); return s; }
async function clearSession() {
  const {grants={}}=await chrome.storage.session.get('grants');
  await chrome.storage.session.clear();
  await Promise.allSettled(Object.keys(grants).map(id=>chrome.tabs.sendMessage(Number(id),{type:'YANLU_LOCK'})));
}
async function storeSession(profile,key,salt) {
  await clearSession();
  const s={profile,key:await exportKey(key),salt,revision:0,token:crypto.randomUUID()};
  await chrome.storage.session.set({unlocked:s});
  return s;
}
function isTrusted(sender) {
  return [chrome.runtime.getURL('options.html'),chrome.runtime.getURL('popup.html')].some(url=>sender.url?.split('?')[0]===url);
}
async function handle(message,sender) {
  await init;
  if(sender.id!==chrome.runtime.id) throw new Error('请求来源不受支持。');
  const trusted=isTrusted(sender);
  if(!trusted) {
    if(!['CATALOG','PLAN','VALUE','REMEMBER'].includes(message.type)) throw new Error('页面没有这项权限。');
    const {grants={}}=await chrome.storage.session.get('grants');
    let origin; try {origin=new URL(sender.url).origin;} catch {throw new Error('页面地址无效。');}
    if(!sender.tab || sender.frameId!==0 || grants[sender.tab.id]!==origin) throw new Error('请点击扩展图标，为当前页面启动助手。');
  }
  switch(message.type) {
    case 'STATE': { const s=await session(); const {vault}=await chrome.storage.local.get('vault'); return {exists:!!vault,unlocked:!!s,...(message.profile && s ? {profile:s.profile,revision:s.revision,token:s.token}: {})}; }
    case 'CREATE': {
      if((await chrome.storage.local.get('vault')).vault) throw new Error('资料库已存在，请解锁或导入备份。');
      const profile=emptyProfile(), {key,envelope}=await createVault(profile,message.password);
      await chrome.storage.local.set({vault:envelope}); await storeSession(profile,key,envelope.salt); return {};
    }
    case 'UNLOCK': {
      const {vault}=await chrome.storage.local.get('vault'); if(!vault) throw new Error('请先建立资料库。');
      const {key,profile}=await unlockVault(vault,message.password); await storeSession(validateProfile(profile),key,vault.salt); return {};
    }
    case 'LOCK': await clearSession(); return {};
    case 'SAVE': {
      const s=await requireSession();
      if(message.token!==s.token||message.revision!==s.revision) throw new Error('资料已在其他窗口修改或重新解锁。请先复制未保存内容，再刷新本页。');
      const profile=validateProfile(message.profile), key=await importKey(s.key);
      const vault=await encryptProfile(profile,key,s.salt);
      await chrome.storage.local.set({vault});
      await chrome.storage.session.set({unlocked:{...s,profile,revision:s.revision+1}}); return {revision:s.revision+1};
    }
    case 'EXPORT': { const {vault}=await chrome.storage.local.get('vault'); if(!vault) throw new Error('还没有资料库。'); return {vault}; }
    case 'IMPORT': {
      const envelope=validateEnvelope(message.vault), {key,profile}=await unlockVault(envelope,message.password);
      const clean=validateProfile(profile);
      await chrome.storage.local.set({vault:envelope}); await storeSession(clean,key,envelope.salt); return {};
    }
    case 'DELETE': await clearSession(); await chrome.storage.local.remove('vault'); return {};
    case 'OPEN': {
      await requireSession();
      const tab=await chrome.tabs.get(message.tabId);
      if(!/^https?:\/\//.test(tab.url||'')) throw new Error('请在学校报名网页上使用；浏览器设置页、扩展页和本地文件页不支持。');
      const {grants={}}=await chrome.storage.session.get('grants'); grants[tab.id]=new URL(tab.url).origin;
      await chrome.storage.session.set({grants});
      try {await chrome.scripting.executeScript({target:{tabId:tab.id},files:['lib/text-matching.js','lib/choice-matcher.js','dom.js','region-picker.js','region-panel.js','content.js']});}
      catch {delete grants[tab.id]; await chrome.storage.session.set({grants}); throw new Error('无法访问此页。请刷新报名页面后重新点击扩展图标。');}
      return {};
    }
    case 'CATALOG': {
      const s=await requireSession();
      const scope=message.scope||'basic', index=Number.isInteger(message.index)?message.index:0;
      return {revision:s.revision,token:s.token,recordId:scope==='basic'?null:s.profile[scope]?.[index]?.id,records:Object.entries(RECORDS).map(([key,meta])=>({key,title:meta.title,items:s.profile[key].map((r,i)=>({index:i,id:r.id,name:r.name||`未命名${meta.singular} ${i+1}`}))})), fields:candidates(s.profile,scope,index).map(({id,label,group})=>({id,label,group}))};
    }
    case 'REMEMBER': {
      const s=await requireSession();
      if(message.token!==s.token||message.revision!==s.revision)throw new Error('资料已在其他窗口变更。请先复制补充内容，再重新扫描。');
      const result=rememberField(s.profile,message);
      if(result.changed){
        const key=await importKey(s.key),vault=await encryptProfile(result.profile,key,s.salt);
        await chrome.storage.local.set({vault});
        await chrome.storage.session.set({unlocked:{...s,profile:result.profile,revision:s.revision+1}});
      }
      const {id,label,value,group}=result.candidate;
      return {candidate:{id,label,value,group},destination:result.destination,revision:s.revision+(result.changed?1:0)};
    }
    case 'PLAN': {
      const s=await requireSession(); if(!Array.isArray(message.fields)||message.fields.length>400) throw new Error('当前字段过多，请分区填写。');
      return {plan:buildPlan(message.fields,candidates(s.profile,message.scope,message.index))};
    }
    case 'VALUE': {
      const s=await requireSession(), c=candidates(s.profile,message.scope,message.index).find(c=>c.id===message.id);
      if(!c) throw new Error('该资料项为空或已变更，请重新扫描。'); return {value:c.value,label:c.label};
    }
    default: throw new Error('未知操作。');
  }
}
chrome.runtime.onMessage.addListener((m,sender,sendResponse)=>{
  const task=queue.then(()=>handle(m,sender));
  queue=task.catch(()=>{});
  task.then(data=>sendResponse({ok:true,...data}),e=>sendResponse({ok:false,error:e.message||'操作失败，请重试。'}));
  return true;
});

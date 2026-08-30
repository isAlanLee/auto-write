import {sampleProfile} from './sample.mjs';
import {candidates,RECORDS,validateProfile} from '../extension/lib/schema.mjs';
import {buildPlan} from '../extension/lib/matcher.mjs';
import {rememberField} from '../extension/lib/memory.mjs';

// Fictional, memory-only test adapter; never shipped with the extension.
export function createDemoStore(){
  let profile=validateProfile(sampleProfile()),revision=0;const listeners=new Set(),token='demo-memory-only';
  function changed(){for(const fn of listeners)fn({unlocked:{newValue:{revision,token}}},'session');}
  return {subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);},async sendMessage(m){try{
    if(m.type==='STATE')return {ok:true,exists:true,unlocked:true,profile:structuredClone(profile),revision,token};
    if(['SAVE','REMEMBER'].includes(m.type)&&(m.token!==token||m.revision!==revision))throw new Error('演示资料已变更，请复制未保存内容后刷新或重新扫描。');
    if(m.type==='SAVE'){profile=validateProfile(m.profile);revision++;changed();return {ok:true,revision};}
    if(m.type==='REMEMBER'){const r=rememberField(profile,m);profile=r.profile;if(r.changed){revision++;changed();}return {ok:true,candidate:r.candidate,destination:r.destination,revision};}
    const source=candidates(profile,m.scope,m.index);
    if(m.type==='CATALOG')return {ok:true,revision,token,recordId:m.scope==='basic'?null:profile[m.scope]?.[m.index]?.id,fields:source.map(({id,label,group})=>({id,label,group})),records:Object.entries(RECORDS).map(([key,v])=>({key,title:v.title,items:profile[key].map((r,index)=>({index,id:r.id,name:r.name}))}))};
    if(m.type==='PLAN')return {ok:true,plan:buildPlan(m.fields,source)};
    if(m.type==='VALUE'){const c=source.find(c=>c.id===m.id);if(!c)throw new Error('演示资料项不存在');return {ok:true,value:c.value,label:c.label};}
    throw new Error('演示仅保存到内存，不提供备份、锁定或删除资料库。请安装扩展后使用。');
  }catch(e){return {ok:false,error:e.message};}}};
}

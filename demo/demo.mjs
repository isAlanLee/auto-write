import {sampleProfile} from './sample.mjs';
import {candidates,RECORDS} from '../extension/lib/schema.mjs';
import {buildPlan} from '../extension/lib/matcher.mjs';
import {runDomTests} from './dom-tests.mjs';
const profile=sampleProfile(),$=id=>document.getElementById(id);let loaded=false,submits=0;
$('application-form').onsubmit=e=>{e.preventDefault();$('submit-state').textContent=`提交次数：${++submits}（仅本地计数，无网络提交）`;};
// This test-only bridge exists only on this localhost demo, never in extension builds.
$('start-demo').onclick=async()=>{
  if(loaded&&globalThis.__YANLU_ASSISTANT__){globalThis.__YANLU_ASSISTANT__.show();return;}
  globalThis.chrome={runtime:{async sendMessage(m){const source=candidates(profile,m.scope,m.index);if(m.type==='CATALOG')return {ok:true,fields:source.map(({id,label,group})=>({id,label,group})),records:Object.entries(RECORDS).map(([key,v])=>({key,title:v.title,items:profile[key].map((r,index)=>({index,name:r.name}))}))};if(m.type==='PLAN')return {ok:true,plan:buildPlan(m.fields,source)};if(m.type==='VALUE'){const c=source.find(c=>c.id===m.id);return c?{ok:true,value:c.value,label:c.label}:{ok:false,error:'演示资料项不存在'};}return {ok:false,error:'演示不支持该操作'};},onMessage:{addListener(){},removeListener(){}}}};
  // Test-only accessibility: expose the fictional-data panel to DOM automation.
  // The shipped extension keeps its shadow root closed; this adapter is never packaged.
  const nativeAttach=Element.prototype.attachShadow;
  Element.prototype.attachShadow=function(options){return nativeAttach.call(this,this.id==='yanlu-assistant-host'?{...options,mode:'open'}:options);};
  const s=document.createElement('script');s.src='/extension/content.js';s.onload=s.onerror=()=>{Element.prototype.attachShadow=nativeAttach;};document.body.append(s);loaded=true;
};
$('add-project').onclick=()=>{$('project-form').reset();$('project-dialog').showModal();};
$('add-award').onclick=()=>{$('award-form').reset();$('award-dialog').showModal();};
$('close-project').onclick=()=>$('project-dialog').close();$('close-award').onclick=()=>$('award-dialog').close();
$('show-fuzzy').onclick=()=>$('fuzzy-dialog').showModal();$('close-fuzzy').onclick=()=>$('fuzzy-dialog').close();
$('project-form').onsubmit=e=>{e.preventDefault();const d=document.createElement('div');d.className='saved-record';d.textContent=`${$('project-name').value} / ${$('project-role').value}\n${$('project-description').value}`;$('project-list').append(d);$('project-dialog').close();};
$('award-form').onsubmit=e=>{e.preventDefault();const d=document.createElement('div');d.className='saved-record';d.textContent=`${$('award-name').value} / ${$('award-level').value} / ${$('award-prize').value}`;$('award-list').append(d);$('award-dialog').close();};
$('run-tests').onclick=async()=>{$('run-tests').disabled=true;try{await runDomTests($('fixture'),$('test-output'));}finally{$('run-tests').disabled=false;}};

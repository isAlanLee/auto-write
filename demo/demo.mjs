import {createDemoStore} from './memory-store.mjs';
import {runDomTests} from './dom-tests.mjs';
import './region-demo.mjs';
import './record-demo.mjs';
const store=createDemoStore(),$=id=>document.getElementById(id);let loaded=false,submits=0;
globalThis.__YANLU_DEMO_STORE__=store;
$('application-form').onsubmit=e=>{e.preventDefault();$('submit-state').textContent=`提交次数：${++submits}（仅本地计数，无网络提交）`;};
// This test-only bridge exists only on this localhost demo, never in extension builds.
$('start-demo').onclick=async()=>{
  if(loaded&&globalThis.__YANLU_ASSISTANT__){globalThis.__YANLU_ASSISTANT__.show();return;}
  globalThis.chrome={runtime:{sendMessage:m=>store.sendMessage(m),onMessage:{addListener(){},removeListener(){}}}};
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
$('show-memory').onclick=()=>$('memory-dialog').showModal();$('close-memory').onclick=()=>$('memory-dialog').close();
$('show-memory-library').onclick=()=>{if(!$('memory-library').getAttribute('src'))$('memory-library').src='/demo/options.html';$('library-dialog').showModal();};$('close-library').onclick=()=>$('library-dialog').close();
$('project-form').onsubmit=e=>{e.preventDefault();const d=document.createElement('div');d.className='saved-record';d.textContent=`${$('project-name').value} / ${$('project-role').value}\n${$('project-description').value}`;$('project-list').append(d);$('project-dialog').close();};
$('award-form').onsubmit=e=>{e.preventDefault();const d=document.createElement('div');d.className='saved-record';d.textContent=`${$('award-name').value} / ${$('award-level').value} / ${$('award-prize').value}`;$('award-list').append(d);$('award-dialog').close();};
$('run-tests').onclick=async()=>{$('run-tests').disabled=true;try{await runDomTests($('fixture'),$('test-output'));}finally{$('run-tests').disabled=false;}};

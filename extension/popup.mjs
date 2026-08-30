import {rpc} from './lib/client.mjs';
const $=id=>document.getElementById(id);
async function refresh() { const s=await rpc('STATE'); $('status').textContent=s.unlocked?'资料库已解锁':s.exists?'资料库已锁定':'尚未建立资料库'; $('unlock-form').hidden=!s.exists||s.unlocked; $('start').hidden=!s.unlocked; $('lock').hidden=!s.unlocked; $('description').textContent=s.exists?'先确认当前网址是学校的报名系统，再启动填写。':'先录入个人信息，之后就能在报名网页上使用。'; }
async function action(fn) { $('error').textContent=''; const buttons=[...document.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);try{await fn();}catch(e){$('error').textContent=e.message;}finally{buttons.forEach(b=>b.disabled=false);} }
$('manage').onclick=()=>chrome.runtime.openOptionsPage();
$('unlock-form').onsubmit=e=>{e.preventDefault();action(async()=>{await rpc('UNLOCK',{password:$('password').value});$('password').value='';await refresh();});};
$('lock').onclick=()=>action(async()=>{await rpc('LOCK');await refresh();});
$('start').onclick=()=>action(async()=>{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});await rpc('OPEN',{tabId:tab.id});window.close();});
refresh().catch(e=>$('error').textContent=e.message);

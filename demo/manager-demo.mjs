import {sampleProfile} from './sample.mjs';
let profile=sampleProfile(),revision=0;
globalThis.chrome={runtime:{id:'demo-only',async sendMessage(m){if(m.type==='STATE')return {ok:true,exists:true,unlocked:true,profile:structuredClone(profile),revision,token:'demo'};if(m.type==='SAVE'){profile=structuredClone(m.profile);return {ok:true,revision:++revision};}return {ok:false,error:'演示界面不保存资料，不提供备份、锁定或删除功能。请安装扩展后使用。'};}}};
const banner=document.createElement('div');banner.className='callout';banner.textContent='演示模式 · 仅虚构资料 · 刷新即还原。请勿在此录入真实个人信息。';document.querySelector('.workspace').prepend(banner);
await import('../extension/options.mjs');

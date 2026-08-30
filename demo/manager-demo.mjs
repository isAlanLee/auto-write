import {createDemoStore} from './memory-store.mjs';
const store=window.parent!==window?window.parent.__YANLU_DEMO_STORE__||createDemoStore():createDemoStore();
globalThis.chrome={runtime:{id:'demo-only',sendMessage:m=>store.sendMessage(m)},storage:{onChanged:{addListener(fn){const remove=store.subscribe(fn);window.addEventListener('pagehide',remove,{once:true});}}}};
const banner=document.createElement('div');banner.className='callout';banner.textContent='演示模式 · 仅虚构资料 · 刷新即还原。请勿在此录入真实个人信息。';document.querySelector('.workspace').prepend(banner);
await import('../extension/options.mjs');

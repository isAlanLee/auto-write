export async function rpc(type,payload={}) {
  if(!globalThis.chrome?.runtime?.id) throw new Error('请先将 extension 文件夹加载为浏览器扩展，再打开资料库。');
  const r=await chrome.runtime.sendMessage({type,...payload});
  if(!r?.ok) throw new Error(r?.error||'扩展未响应，请重新打开。');
  return r;
}
export function downloadJSON(data,name) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url;a.download=name;a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}

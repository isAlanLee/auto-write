export const ITERATIONS=310000;
const MAX_ENCODED_DATA=8000000;
const enc=new TextEncoder(), dec=new TextDecoder();
function to64(bytes) { let binary=''; for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(binary); }
function from64(s) { return Uint8Array.from(atob(s),c=>c.charCodeAt(0)); }
export async function derive(password,salt) {
  const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);
}
export async function createVault(profile,password) {
  if(typeof password!=='string'||password.length<8) throw new Error('请使用至少 8 位的解锁密码，推荐使用长口令。');
  const salt=crypto.getRandomValues(new Uint8Array(16)), key=await derive(password,salt);
  return {key, envelope:await encryptProfile(profile,key,to64(salt))};
}
export async function encryptProfile(profile,key,salt) {
  const plaintext=enc.encode(JSON.stringify(profile));
  // Leave room for the JSON envelope so an exported file can be imported again.
  if(Math.ceil((plaintext.length+16)/3)*4>MAX_ENCODED_DATA-4096)throw new Error('资料超过加密备份容量上限，请先整理资料再保存。');
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('yanlu-v1')},key,plaintext);
  return {format:'yanlu-vault',version:1,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt,iv:to64(iv),data:to64(new Uint8Array(data))};
}
export function validateEnvelope(e) {
  if(!e || e.format!=='yanlu-vault'||e.version!==1||e.kdf!=='PBKDF2-SHA256'||e.iterations!==ITERATIONS) throw new Error('不是受支持的研路加密备份。');
  if(!['salt','iv','data'].every(k=>typeof e[k]==='string')||e.data.length>MAX_ENCODED_DATA) throw new Error('备份文件格式或大小不正确。');
  try { if(from64(e.salt).length!==16||from64(e.iv).length!==12||from64(e.data).length<16) throw 0; } catch { throw new Error('备份文件已损坏。'); }
  return e;
}
export async function unlockVault(envelope,password) {
  validateEnvelope(envelope);
  const key=await derive(password,from64(envelope.salt));
  try { const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(envelope.iv),additionalData:enc.encode('yanlu-v1')},key,from64(envelope.data)); return {key,profile:JSON.parse(dec.decode(plain))}; } catch { throw new Error('密码不正确，或备份文件已损坏。'); }
}
export async function exportKey(key) { return to64(new Uint8Array(await crypto.subtle.exportKey('raw',key))); }
export async function importKey(raw) { return crypto.subtle.importKey('raw',from64(raw),{name:'AES-GCM'},true,['encrypt','decrypt']); }

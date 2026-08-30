import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,unlockVault,encryptProfile,exportKey,importKey,validateEnvelope} from '../extension/lib/vault.mjs';
const profile={name:'仅供测试',id:'001230',notes:'中文换行\n第二行'};
test('encrypts data and preserves Unicode through decryption',async()=>{const {envelope}=await createVault(profile,'test-only-long-password');assert.ok(!JSON.stringify(envelope).includes(profile.name));assert.deepEqual((await unlockVault(envelope,'test-only-long-password')).profile,profile);});
test('rejects wrong password and tampered ciphertext',async()=>{const {envelope}=await createVault(profile,'test-only-long-password');await assert.rejects(unlockVault(envelope,'wrong-password'));const changed={...envelope,data:(envelope.data[0]==='A'?'B':'A')+envelope.data.slice(1)};await assert.rejects(unlockVault(changed,'test-only-long-password'));});
test('every save uses a fresh IV and keys survive session export',async()=>{const {key,envelope}=await createVault(profile,'test-only-long-password');const imported=await importKey(await exportKey(key));const next=await encryptProfile(profile,imported,envelope.salt);assert.notEqual(next.iv,envelope.iv);assert.notEqual(next.data,envelope.data);assert.deepEqual((await unlockVault(next,'test-only-long-password')).profile,profile);});
test('rejects short passwords and invalid/hostile backup parameters',async()=>{await assert.rejects(createVault(profile,'short'));assert.throws(()=>validateEnvelope({format:'yanlu-vault',version:1,kdf:'PBKDF2-SHA256',iterations:999999999}));});

test('rejects accumulated data that would create an unrestorable oversized backup',async()=>{const {key,envelope}=await createVault(profile,'test-only-long-password');await assert.rejects(encryptProfile({notes:'字'.repeat(2000000)},key,envelope.salt),/容量上限/);assert.deepEqual((await unlockVault(envelope,'test-only-long-password')).profile,profile);});

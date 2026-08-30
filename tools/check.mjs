import {readdir,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const files=(await Promise.all(['extension','demo','tools','tests'].map(walk))).flat();
let errors=0;for(const file of files.filter(f=>/\.(mjs|js)$/.test(f))){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(r.status!==0){console.error(r.stderr);errors++;}}
const manifest=JSON.parse(await readFile('extension/manifest.json','utf8'));if(manifest.host_permissions||manifest.content_scripts)throw new Error('Unexpected persistent site permissions');
console.log(`Checked JavaScript syntax and manifest permissions: ${errors} error(s).`);process.exitCode=errors?1:0;

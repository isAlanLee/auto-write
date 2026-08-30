import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyProfile,validateProfile,candidates} from '../extension/lib/schema.mjs';
import {rememberField} from '../extension/lib/memory.mjs';
import {buildPlan} from '../extension/lib/matcher.mjs';
const request=(label,value,extra={})=>({scope:'basic',section:'education',label,value,field:{type:'text',labels:[label]},...extra});
const profile=()=>({...emptyProfile(),projects:[{id:'p1',name:'项目甲'},{id:'p2',name:'项目乙'}]});
test('region memory completes separate personal fields and survives legacy profile validation',()=>{
  const p=validateProfile({...emptyProfile(),personal:{nativePlace:'原籍贯'}});
  const r=rememberField(p,request('出生地','示例省 / 演示市 / 测试区',{section:'personal'}));
  assert.equal(r.candidate.id,'personal.birthPlace');assert.equal(r.profile.personal.nativePlace,'原籍贯');
  assert.equal(validateProfile(r.profile).personal.birthPlace,'示例省 / 演示市 / 测试区');
  assert.throws(()=>rememberField(r.profile,request('籍贯地','另一籍贯',{section:'personal'})),/不同内容/);
  assert.equal(buildPlan([{token:'region',labels:['出生地点']}],candidates(r.profile))[0].value,'示例省 / 演示市 / 测试区');
});

test('migrates old profiles and preserves categorized and per-record supplements',()=>{
  const old=profile();old.custom=[{id:'c',label:'班级',aliases:'行政班级',value:'演示班'}];
  const p=validateProfile(old);assert.equal(p.custom[0].section,'custom');assert.deepEqual(p.projects[0].extraFields,[]);
  const r=rememberField(p,request('培养方案','演示方案'));assert.equal(validateProfile(r.profile).custom[1].section,'education');
  assert.equal(r.profile.projects[0].name,'项目甲');assert.equal(old.custom.length,1);
});
test('new fields are categorized, reusable by label and keep exact answer text',()=>{
  const r=rememberField(profile(),request('培养方案','  示例\n001230  '));
  assert.equal(r.destination,'本科与成绩');assert.equal(r.candidate.value,'  示例\n001230  ');
  assert.equal(buildPlan([{token:'f0',labels:['培养方案']}],candidates(r.profile))[0].value,'  示例\n001230  ');
});
test('empty built-in fields are completed in their original category',()=>{
  const r=rememberField(profile(),request('本科毕业院校','演示大学',{section:'personal'}));
  assert.equal(r.candidate.id,'education.university');assert.equal(r.profile.education.university,'演示大学');assert.equal(r.profile.custom.length,0);assert.equal(r.destination,'本科与成绩');
  const record=rememberField(profile(),request('指导老师','演示老师',{scope:'projects',index:0,recordId:'p1'}));assert.equal(record.profile.projects[0].advisor,'演示老师');
});
test('record supplements stay with one stable record and never leak into other scopes',()=>{
  const r=rememberField(profile(),request('实验平台','演示平台甲',{scope:'projects',index:0,recordId:'p1'}));
  assert.equal(candidates(r.profile,'projects',0).find(c=>c.label==='实验平台').value,'演示平台甲');
  assert.ok(!candidates(r.profile,'projects',1).some(c=>c.label==='实验平台'));assert.ok(!candidates(r.profile).some(c=>c.label==='实验平台'));
  assert.throws(()=>rememberField(r.profile,request('设备','A',{scope:'projects',index:1,recordId:'p1'})),/移动或删除/);
});
test('repeat requests are idempotent and different existing answers are never overwritten',()=>{
  const r=rememberField(profile(),request('培养方案','方案甲')),again=rememberField(r.profile,request('培养方案','方案甲'));
  assert.equal(again.changed,false);assert.equal(again.profile.custom.length,1);assert.equal(again.candidate.id,r.candidate.id);
  assert.throws(()=>rememberField(r.profile,request('培养方案','方案乙')),/未覆盖/);
  r.profile.personal.name='测试同学';assert.throws(()=>rememberField(r.profile,request('考生姓名','另一同学')),/未覆盖/);
});
test('fuzzy labels never replace built-in values and duplicate aliases fail closed',()=>{
  const p=profile();p.education.college='原学院';const r=rememberField(p,request('本科院糸','另填文字'));
  assert.equal(r.profile.education.college,'原学院');assert.equal(r.profile.custom.length,1);
  p.custom=[{id:'a',label:'学院A',aliases:'培养方案',value:'甲'},{id:'b',label:'学院B',aliases:'培养方案',value:'乙'}];
  assert.throws(()=>rememberField(p,request('培养方案','丙')),/多个资料项/);
});
test('unsafe fields and unsupported controls cannot be remembered',()=>{
  for(const label of ['验证码','验 证 码','verification_code','密码','本人签名','同意条款'])assert.throws(()=>rememberField(profile(),request(label,'不应保存')),/不能记忆/);
  assert.throws(()=>rememberField(profile(),request('普通名称','abc',{field:{type:'text',name:'pass-word',labels:['普通名称']}})),/不能记忆/);
  for(const type of ['password','checkbox','file','hidden'])assert.throws(()=>rememberField(profile(),request('字段','值',{field:{type}})),/不支持/);
});
test('invalid destinations, size limits and duplicate IDs cannot corrupt the profile',()=>{
  assert.throws(()=>rememberField(profile(),request('字段','值',{scope:'constructor',recordId:'p1'})),/有效/);
  assert.throws(()=>rememberField(profile(),request('字段','值',{section:'wrong'})),/分类/);
  assert.throws(()=>rememberField(profile(),request('字段','')),/不能为空/);
  assert.throws(()=>rememberField(profile(),request('字段','a'.repeat(20001))),/20000/);
  const p=profile();p.projects[1].id='p1';assert.throws(()=>validateProfile(p),/编号重复/);
  p.projects[1].id='p2';p.custom=Array.from({length:200},(_,i)=>({id:String(i),label:`条目${i}`,aliases:'',value:'值'}));assert.throws(()=>rememberField(p,request('新条目','值')),/200 条/);
});

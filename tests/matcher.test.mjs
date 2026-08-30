import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyProfile,candidates,validateProfile} from '../extension/lib/schema.mjs';
import {buildPlan,matchField} from '../extension/lib/matcher.mjs';
const p=emptyProfile();p.personal={name:'测试同学',idNumber:'TEST-ID',phone:'TEST-PHONE',emergencyName:'测试家长',emergencyPhone:'TEST-EMERGENCY'};p.education={university:'测试本科学校',college:'计算机学院',major:'计算机科学',gpa:'3.8',gpaScale:'4.0'};p.application={targetUniversity:'测试报考学校',targetCollege:'软件学院',targetMajor:'软件工程',projectSummary:'科研经历摘要'};p.projects=[{id:'p1',name:'测试项目',role:'负责人',description:'测试项目描述'}];p.awards=[{id:'a1',name:'测试奖项',level:'国家级',prize:'一等奖',rank:'1'}];
const sources=candidates(p);
const match=label=>matchField({labels:[label]},sources);
test('birthplace, native place, household and birth date remain distinct even with misleading hidden names',()=>{
  const p=emptyProfile();Object.assign(p.personal,{birthPlace:'甲省 / 甲市 / 甲区',nativePlace:'乙省 / 乙市 / 乙县',household:'丙省 / 丙市 / 丙区',birthDate:'2000-01-01'});
  const c=candidates(validateProfile(p));
  for(const [label,id] of [['出生地','personal.birthPlace'],['籍贯地','personal.nativePlace'],['户籍所在地','personal.household'],['出生年月','personal.birthDate']])assert.equal(matchField({labels:[label]},c).candidateId,id);
  for(const [label,name,id] of [['出生地','籍贯','personal.nativePlace'],['籍贯地','出生地','personal.birthPlace'],['户籍所在地','出生地','personal.birthPlace'],['出生日期','出生地','personal.birthPlace']])assert.notEqual(matchField({labels:[label],name},c.filter(v=>v.id===id)).status,'matched');
});
test('identifies Chinese synonyms, normalized punctuation, and standard English names',()=>{assert.equal(match('学生姓名： *').candidateId,'personal.name');assert.equal(matchField({labels:[],name:'full_name'},sources).candidateId,'personal.name');assert.equal(match('身份证号码').candidateId,'personal.idNumber');});
test('does not confuse undergraduate school with target school',()=>{assert.equal(match('本科院校').candidateId,'education.university');assert.equal(match('报考学校').candidateId,'application.targetUniversity');assert.equal(match('申请学院').candidateId,'application.targetCollege');assert.equal(match('学校').status,'unmatched');});
test('does not confuse emergency contact with applicant name and phone',()=>{assert.equal(match('紧急联系人姓名').candidateId,'personal.emergencyName');assert.equal(match('紧急联系人电话').candidateId,'personal.emergencyPhone');assert.equal(match('手机号码').candidateId,'personal.phone');});
test('blocks sensitive inputs even if misleading labels match',()=>{assert.equal(matchField({labels:['姓名'],name:'password'},sources).status,'blocked');assert.equal(match('短信验证码').status,'blocked');});
test('separates award level and prize',()=>{const c=candidates(p,'awards',0);assert.equal(matchField({labels:['获奖级别']},c).candidateId,'awards.level');assert.equal(matchField({labels:['获奖等级']},c).candidateId,'awards.prize');});
test('scope limits project fields to the selected record',()=>{assert.equal(match('项目名称').status,'unmatched');assert.equal(matchField({labels:['项目名称']},candidates(p,'projects',0)).candidateId,'projects.name');assert.deepEqual(candidates(p,'projects',99),[]);assert.equal(matchField({labels:['姓名']},candidates(p,'projects',0)).status,'unmatched');});
test('duplicate aliases are ambiguous and carry no value',()=>{const c=[...sources,{id:'custom.x',label:'another',value:'bad',aliases:['姓名']}];const [plan]=buildPlan([{token:'f0',labels:['姓名']}],c);assert.equal(plan.status,'ambiguous');assert.equal(plan.value,'');});
test('rejects unsafe generic substring guesses',()=>{for(const label of ['导师姓名','父亲姓名','姓名拼音','手机号验证码','报考学校代码','本科学校代码'])assert.notEqual(match(label).status,'matched',label);});
test('handles length hints conservatively',()=>{assert.equal(match('姓名（不超过20字）').candidateId,'personal.name');assert.equal(match('姓名与性别').status,'unmatched');});
test('repeated matching fields require manual choice to prevent duplicate record writes',()=>{const plan=buildPlan([{token:'f0',labels:['项目名称']},{token:'f1',labels:['项目名称']}],candidates(p,'projects',0));assert.ok(plan.every(r=>r.status==='ambiguous'&&r.value===''));});
test('validates shape, strips unknown keys and preserves identifier text',()=>{const q=validateProfile({...p,unknown:'drop',personal:{...p.personal,postalCode:'001230'}});assert.equal(q.personal.postalCode,'001230');assert.equal(q.unknown,undefined);assert.throws(()=>validateProfile({...p,projects:'bad'}));assert.throws(()=>validateProfile({...p,personal:{name:123}}));});

test('normalizes numbering, width, and optional-field hints',()=>{
  for(const label of ['1. 本科毕业院校（必填）','２、 本科毕业院校','一、本科毕业院校（请填写学校全称）'])assert.equal(match(label).candidateId,'education.university',label);
  assert.equal(match('本科所在院系名称').candidateId,'education.college');
  assert.equal(match('拟报考专业').candidateId,'application.targetMajor');
});
test('typo field names only suggest sources without selecting or exposing values',()=>{
  const field={token:'f0',labels:['本科院糸']},r=matchField(field,sources);
  assert.equal(r.status,'unmatched');assert.equal(r.candidateId,undefined);
  assert.ok(r.suggestions.some(s=>s.candidateId==='education.college'));
  assert.ok(r.suggestions.every(s=>!('value' in s)));
  assert.equal(buildPlan([field],sources)[0].value,'');
});
test('visible qualifiers prevent misleading hidden names and unsafe hints',()=>{
  for(const label of ['导师姓名','父亲姓名','姓名（拼音）','姓名（请输入姓名拼音）'])assert.notEqual(matchField({labels:[label],name:'xm'},sources).status,'matched',label);
  for(const label of ['报考院校（代码）','本科院校（请填写学校代码）'])assert.notEqual(matchField({labels:[label],name:'university'},sources).status,'matched',label);
  assert.equal(match('姓名（请输入验证码）').status,'blocked');
  assert.equal(matchField({labels:['姓名'],name:'verification_code'},sources).status,'blocked');
  assert.equal(matchField({labels:['姓名'],name:'pass-word'},sources).status,'blocked');
});
test('suggestions preserve target-school, date, and numeric field boundaries',()=>{
  assert.ok(!match('报考院系名称').suggestions?.some(s=>s.candidateId==='education.college'));
  const projectSources=[{id:'projects.startDate',label:'开始日期',aliases:['开始日期'],value:'2025-01-01'}];
  assert.equal(matchField({labels:['结束日期'],name:'开始日期'},projectSources).status,'unmatched');
  assert.deepEqual(matchField({labels:['四级成绩425'],name:''},[{id:'custom.a',label:'四级成绩426',aliases:['四级成绩426'],value:'secret'}]).suggestions,[]);
});

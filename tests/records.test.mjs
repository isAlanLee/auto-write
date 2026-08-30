import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyProfile,validateProfile,candidates} from '../extension/lib/schema.mjs';
import {buildPlan} from '../extension/lib/matcher.mjs';
import {rememberField} from '../extension/lib/memory.mjs';
import {createVault,unlockVault} from '../extension/lib/vault.mjs';
import choices from '../extension/lib/choice-matcher.js';
const profile=()=>validateProfile({...emptyProfile(),personal:{name:'示例考生',phone:'00000000000'},family:[{id:'f1',name:'示例家人甲',relationship:'父亲',phone:'00000000001',politicalStatus:'中共预备党员'},{id:'f2',name:'示例家人乙',relationship:'母亲'}],history:[{id:'h1',name:'示例高中',startDate:'2018-09',endDate:'2021-06',reference:'示例证明人'},{id:'h2',name:'示例单位',startDate:'2025-07',endDate:'至今'}]});
test('legacy backups migrate missing new record arrays without weakening validation',()=>{
  const old=emptyProfile();delete old.family;delete old.history;old.personal.name='原资料';
  const next=validateProfile(old);assert.deepEqual(next.family,[]);assert.deepEqual(next.history,[]);assert.equal(next.personal.name,'原资料');
  for(const key of ['family','history']){assert.throws(()=>validateProfile({...old,[key]:null}));assert.throws(()=>validateProfile({...old,[key]:{}}));assert.throws(()=>validateProfile({...old,[key]:Array.from({length:201},()=>({}))}));assert.throws(()=>validateProfile({...old,[key]:[{id:'same'},{id:'same'}]}));}
});
test('new records and per-record supplements survive encrypted backup restoration',async()=>{
  const p=profile();p.history[1].extraFields.push({id:'x',label:'工作地点',aliases:'办公地点',value:'虚构地点'});
  const {envelope}=await createVault(p,'fictional-records-only');assert.ok(!JSON.stringify(envelope).includes('示例家人'));
  assert.deepEqual(validateProfile((await unlockVault(envelope,'fictional-records-only')).profile),p);
});
test('family mappings require the right section and never choose applicant data',()=>{
  const p=profile(),fields=[{token:'f',labels:['姓名'],context:'家庭主要成员'}];
  assert.equal(buildPlan(fields,candidates(p,'family',0))[0].value,'示例家人甲');assert.equal(buildPlan(fields,candidates(p,'family',1))[0].value,'示例家人乙');
  assert.equal(buildPlan(fields,candidates(p))[0].value,'');
  for(const field of [{labels:['姓名'],context:'考生基本信息'},{labels:['考生姓名'],name:'姓名',context:'家庭主要成员'},{labels:['父亲姓名'],name:'姓名',context:'家庭主要成员'}])assert.equal(buildPlan([field],candidates(p,'family',1))[0].value,'');
  assert.equal(buildPlan([{labels:['成员姓名']}],candidates(p,'family',0))[0].value,'示例家人甲');
});
test('history scope separates records, start/end dates and reference names',()=>{
  const p=profile(),fields=['学校名称','开始时间','结束时间','证明人姓名'].map((label,i)=>({token:String(i),labels:[label],context:'学习和工作经历'}));
  assert.deepEqual(buildPlan(fields,candidates(p,'history',0)).map(r=>r.value),['示例高中','2018-09','2021-06','示例证明人']);
  assert.deepEqual(buildPlan(fields,candidates(p,'history',1)).map(r=>r.value),['示例单位','2025-07','至今','']);
  assert.equal(buildPlan([{labels:['证明人姓名'],name:'姓名',context:'学习和工作经历'}],candidates(p))[0].value,'');
  assert.equal(buildPlan([{labels:['学校名称']}],candidates(p,'history',0))[0].value,'');
});
test('family and history remember into only the selected stable record',()=>{
  for(const scope of ['family','history']){
    const p=profile(),id=p[scope][0].id;
    const request={scope,index:0,recordId:id,label:'补充事项',value:'虚构补充',field:{type:'text',labels:['补充事项']}};
    const r=rememberField(p,request);assert.equal(r.profile[scope][0].extraFields[0].value,'虚构补充');assert.equal(r.profile[scope][1].extraFields.length,0);
    assert.throws(()=>rememberField(r.profile,{...request,index:1}),/移动或删除/);
    const label=scope==='family'?'工作单位':'证明人电话';
    const filled=rememberField(r.profile,{...request,label,field:{type:'text',labels:[label]}});assert.equal(filled.candidate.id,scope==='family'?'family.organization':'history.referencePhone');
  }
});
test('family and history dropdown synonyms do not mix relatives, names or work types',()=>{
  const field=(labels,values)=>({type:'select-one',labels,options:values.map((label,i)=>({label,value:String(i)}))});
  assert.equal(choices.matchChoice(field(['关系'],['父亲','母亲']),'爸爸',{sourceId:'family.relationship'}).optionLabel,'父亲');
  assert.ok(choices.matchChoice(field(['关系'],['母亲']),'父亲',{sourceId:'family.relationship'}).error);
  assert.equal(choices.matchChoice(field(['成员政治面貌'],['中国共产党党员','中国共产党预备党员']),'中共预备党员',{sourceId:'family.politicalStatus'}).optionLabel,'中国共产党预备党员');
  assert.equal(choices.matchChoice(field(['经历类型'],['教育经历','工作经历']),'学习',{sourceId:'history.type'}).optionLabel,'教育经历');
  assert.ok(choices.matchChoice(field(['姓名'],['示例家长乙']),'示例家长甲',{sourceId:'family.name'}).error);
  assert.deepEqual(choices.matchChoice(field(['姓名'],['示例家长乙']),'示例家长甲',{sourceId:'family.name'}).suggestions,[]);
});

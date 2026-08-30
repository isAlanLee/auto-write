import test from 'node:test';
import assert from 'node:assert/strict';
import choiceMatcher from '../extension/lib/choice-matcher.js';
const {matchChoice}=choiceMatcher;
const labels=['----请选择----','中国共产党党员','中国共产党预备党员','中国共产主义青年团团员','中国国民党革命委员会会员','中国民主同盟盟员','中国民主建国会会员','中国民主促进会会员','中国农工民主党党员','中国致公党党员','九三学社社员','台湾民主自治同盟盟员','无党派民主人士','群众'];
const field={labels:['政治面貌*'],options:labels.map((label,i)=>({label,value:String(i).padStart(2,'0')}))};
const options=(...labels)=>labels.map((label,i)=>({label,value:String(i)}));
test('selects the probationary-party option among all screenshot options',()=>{const r=matchChoice(field,'中共预备党员');assert.equal(r.value,'02');assert.equal(r.optionLabel,'中国共产党预备党员');assert.equal(r.method,'synonym');});
test('full membership and youth league shorthand remain separate',()=>{assert.equal(matchChoice(field,'中共党员').value,'01');assert.equal(matchChoice(field,'共青团员').value,'03');});
test('synonyms match in either direction',()=>{const r=matchChoice({labels:['政治面貌'],options:options('中共党员','中共预备党员')},'中国共产党预备党员');assert.equal(r.optionLabel,'中共预备党员');});
test('does not substitute full membership when probationary choice is missing',()=>{const r=matchChoice({...field,options:field.options.filter(o=>o.value!=='02')},'中共预备党员');assert.ok(r.error);assert.equal(r.value,undefined);assert.ok(!r.suggestions.some(s=>s.label==='中国共产党党员'));});
test('exact text takes precedence over synonym aliases',()=>{const r=matchChoice({labels:['政治面貌'],options:options('中共预备党员','中国共产党预备党员')},'中共预备党员');assert.equal(r.method,'exact');assert.equal(r.optionLabel,'中共预备党员');});
test('several equivalent aliases without a unique exact choice are ambiguous',()=>{const r=matchChoice({labels:['政治面貌'],options:options('中国共产党预备党员','中共党员（预备）')},'中共预备党员');assert.equal(r.status,'ambiguous');assert.equal(r.value,undefined);});
test('normalizes spaces and full-width presentation',()=>{const r=matchChoice({options:options(' ＡＢＣ　大学 ')},'ABC大学');assert.equal(r.method,'normalized');});
test('removes visible choice numbering but never treats option value as a label',()=>{assert.equal(matchChoice({...field,options:[{value:'x',label:'02 - 中国共产党预备党员'}]},'中共预备党员').value,'x');assert.ok(matchChoice(field,'02').error);});
test('semantic qualifiers and symbols cannot be erased by normalization',()=>{assert.ok(matchChoice({options:options('党员')},'非党员').error);assert.ok(matchChoice({options:options('党员')},'预备党员').error);assert.ok(matchChoice({options:options('AB')},'A/B').error);assert.ok(matchChoice({options:options('C')},'C++').error);});
test('does not invent synonyms in unknown or conflicting field domains',()=>{assert.ok(matchChoice({labels:['申请类别'],options:field.options},'中共预备党员').error);assert.ok(matchChoice({labels:['民族'],options:field.options},'中共预备党员',{sourceId:'personal.politicalStatus'}).error);});
test('manual source mapping supplies the field domain',()=>{assert.equal(matchChoice({labels:[],options:field.options},'中共预备党员',{sourceId:'personal.politicalStatus'}).method,'synonym');});
test('unknown abbreviations and typos only produce manual suggestions',()=>{const r=matchChoice({options:options('示例技术学院','其他大学')},'示例技木学院');assert.ok(r.error);assert.equal(r.value,undefined);assert.equal(r.suggestions[0].label,'示例技术学院');});
test('typo suggestions keep probationary markers and numeric values',()=>{const r=matchChoice(field,'中国共产党预备党元');assert.ok(r.error);assert.ok(r.suggestions.some(s=>s.label==='中国共产党预备党员'));assert.ok(!r.suggestions.some(s=>s.label==='中国共产党党员'));assert.deepEqual(matchChoice({options:options('2024')},'2025').suggestions,[]);});
test('duplicate display labels and duplicate internal values fail closed',()=>{assert.equal(matchChoice({options:options('女','女')},'女').status,'ambiguous');assert.equal(matchChoice({options:[{value:'x',label:'女'},{value:'x',label:'男'}]},'女').status,'ambiguous');});
test('disabled options and placeholders cannot be matched',()=>{assert.ok(matchChoice({options:[{value:'p',label:'中共预备党员',disabled:true}]},'中共预备党员').error);assert.ok(matchChoice(field,'----请选择----').error);});
test('manual selection must still identify a current enabled option',()=>{const manualChoice={value:'02',label:'中国共产党预备党员'};assert.equal(matchChoice(field,'中共预备党员',{manualChoice}).method,'manual');assert.equal(matchChoice({...field,options:field.options.filter(o=>o.value!=='02')},'中共预备党员',{manualChoice}).status,'stale');});
test('other domain-specific equivalents work without global substitutions',()=>{assert.equal(matchChoice({labels:['性别'],options:options('男性','女性')},'女').optionLabel,'女性');assert.equal(matchChoice({labels:['民族'],options:options('汉族','回族')},'汉').optionLabel,'汉族');assert.equal(matchChoice({labels:['证件类型'],options:options('中华人民共和国居民身份证')},'身份证').method,'synonym');});

test('project, award, degree and paper synonyms are confined to their own fields',()=>{
  for(const [sourceId,raw,label] of [['projects.role','负责人','项目负责人'],['projects.role','成员','参与成员'],['projects.level','校级','学校级'],['awards.level','院级','院系级'],['awards.prize','一等奖','1等奖'],['papers.authorOrder','共同第一作者','共一'],['papers.authorOrder','第一作者','一作'],['papers.status','已录用','已接收'],['application.degreeType','学硕','学术学位硕士']]){
    const r=matchChoice({options:options(label)},raw,{sourceId});assert.equal(r.method,'synonym',sourceId);assert.equal(r.optionLabel,label);
  }
  assert.ok(matchChoice({labels:['获奖级别'],options:options('一等')},'一等奖',{sourceId:'awards.prize'}).error);
});
test('different roles, paper states, authorship and degree levels are never substituted',()=>{
  for(const [sourceId,raw,label] of [['projects.role','成员','负责人'],['projects.role','负责人','副负责人'],['papers.authorOrder','共同第一作者','第一作者'],['papers.status','已录用','已发表'],['application.degreeType','学硕','专硕'],['application.degreeType','学术型','学术型硕士'],['awards.level','省级','省部级']]){
    const r=matchChoice({options:options(label)},raw,{sourceId});assert.ok(r.error,sourceId);assert.equal(r.value,undefined);
  }
});
test('institution abbreviations are manual suggestions, including multiple plausible schools',()=>{
  const f={labels:['报考学校'],options:options('示例科技大学','示例科技师范大学','其他学院')};
  const r=matchChoice(f,'示科大');assert.ok(r.error);assert.equal(r.value,undefined);assert.equal(r.suggestions.length,2);assert.match(r.suggestions[0].reason,/简称/);
  assert.equal(matchChoice(f,'示科大',{manualChoice:r.suggestions[1]}).optionLabel,'示例科技师范大学');
});
test('identifiers, names, contacts, scores and dates do not receive approximate values',()=>{
  for(const [sourceId,raw,label] of [['personal.name','测试同学','测试同雪'],['personal.idNumber','001230','00123O'],['personal.phone','01012345678','010 12345678'],['personal.postalCode','001230','１２３０'],['education.gpa','3.80','3.8'],['education.cet6','６００','600'],['personal.birthDate','2025-06-01','2025年6月1日'],['projects.startDate','2025-06-01','2025-06-02']]){
    const f={labels:sourceId==='personal.birthday'?['出生日期']:[],options:options(label)},r=matchChoice(f,raw,{sourceId});assert.ok(r.error,sourceId);assert.deepEqual(r.suggestions,[],sourceId);
    assert.equal(matchChoice({options:options(raw)},raw,{sourceId}).method,'exact');
  }
});
test('fuzzy suggestions preserve negations, authorship qualifiers and numeric tokens',()=>{
  for(const [raw,label] of [['预备党元','党员'],['非全日制','全日制'],['未发表','已发表'],['共同第壹作者','第一作者'],['项目2成员','项目3成员']])assert.deepEqual(matchChoice({options:options(label)},raw).suggestions,[],raw);
});

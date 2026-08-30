(function(factory) {
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else globalThis.__YANLU_CHOICE_MATCHER__=api;
})(function() {
  const textMatching=typeof module==='object'&&module.exports?require('./text-matching.js'):globalThis.__YANLU_TEXT_MATCHING__;
  // Only presentation differences are removed. Keep /, +, negation and status qualifiers.
  const normalize=value=>String(value??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/gu,'');
  function displayText(value) {
    return String(value??'').normalize('NFKC').trim()
      .replace(/^(?:\d{1,3}\s*[.、:\-]\s*|[([]\d{1,3}[)\]]\s*|\d{1,3}\s+)(?=[\p{L}])/u,'');
  }
  const placeholder=value=>!normalize(value)||/^[-—–]*(?:请选择|请先选择|选择|select|pleaseselect)[-—–.。]*$/i.test(normalize(value));
  const domains=[
    {id:'personal.politicalStatus',labels:['政治面貌','政治身份','成员政治面貌'],groups:[
      ['中共党员','中国共产党党员'],
      ['中共预备党员','中国共产党预备党员','中共党员（预备）','中国共产党党员（预备）'],
      ['共青团员','中国共产主义青年团团员']
    ]},
    {id:'personal.gender',labels:['性别','成员性别','gender','sex'],groups:[['男','男性'],['女','女性']]},
    {id:'family.relationship',labels:['与本人关系','与考生关系','与申请人关系','家庭关系','亲属关系','称谓'],groups:[['父亲','爸爸'],['母亲','妈妈'],['哥哥','兄长'],['姐姐','姊姊']]},
    {id:'history.type',labels:['经历类型','经历类别','学习或工作','学习工作类别'],groups:[['学习','学习经历','教育经历'],['工作','工作经历']]},
    {id:'personal.idType',labels:['证件类型','身份证件类型','证件种类'],groups:[['身份证','居民身份证','中华人民共和国居民身份证']]},
    {id:'personal.ethnicity',labels:['民族','族别'],groups:[['汉','汉族'],['回','回族'],['满','满族'],['蒙古','蒙古族'],['藏','藏族'],['维吾尔','维吾尔族'],['壮','壮族']]},
    {id:'application.degreeType',labels:['学位类型','报考学位类型'],groups:[['学术学位','学术型学位','学术型'],['专业学位','专业型学位','专业型'],['学术型硕士','学术学位硕士','学硕'],['专业型硕士','专业学位硕士','专硕']]},
    {id:'projects.role',labels:['担任角色','本人角色','承担角色','项目角色','担任职务'],groups:[['负责人','项目负责人','主持人','项目主持人'],['成员','项目成员','参与成员']]},
    {id:'projects.level',labels:['项目级别','项目等级','课题级别'],groups:[['国家级','国家级别'],['省级','省级别'],['市级','市级别'],['校级','学校级'],['院级','院系级']]},
    {id:'awards.level',labels:['获奖级别','奖励级别','奖项级别','竞赛级别'],groups:[['国家级','国家级别'],['省级','省级别'],['市级','市级别'],['校级','学校级'],['院级','院系级']]},
    {id:'awards.prize',labels:['获奖等级','奖励等级','奖项等级','奖项等次','获奖等次'],groups:[['一等奖','一等','1等奖'],['二等奖','二等','2等奖'],['三等奖','三等','3等奖']]},
    {id:'papers.authorOrder',labels:['作者排序','作者排名','本人作者排序'],groups:[['第一作者','一作','第1作者'],['第二作者','二作','第2作者'],['共同第一作者','共同一作','共一'],['通讯作者','通信作者']]},
    {id:'papers.status',labels:['发表状态','论文状态'],groups:[['已发表','正式发表','已刊出'],['已录用','已接收','已接受']]}
  ];
  const fieldName=value=>normalize(value).replace(/[*＊:：]/g,'').replace(/[（(](?:必填|选填)[）)]/g,'');
  function domainFor(field,context) {
    const sourceId=({'family.gender':'personal.gender','family.politicalStatus':'personal.politicalStatus'})[context.sourceId]||context.sourceId;
    const bySource=domains.find(d=>d.id===sourceId);
    const byField=domains.filter(d=>(field.labels||[]).some(l=>d.labels.some(a=>fieldName(a)===fieldName(l))));
    if(byField.length>1||bySource&&byField.length&&bySource!==byField[0])return null;
    return byField[0]||bySource||domains.find(d=>d.labels.some(a=>fieldName(a)===fieldName(context.sourceLabel)));
  }
  function groupFor(domain,text) {return domain?.groups.findIndex(g=>g.some(a=>normalize(a)===text))??-1;}
  const exactValueIds=new Set(['personal.name','personal.idNumber','personal.phone','personal.email','personal.postalCode','personal.emergencyName','personal.emergencyPhone','education.studentId','education.gpa','education.gpaScale','education.averageScore','education.rank','education.totalStudents','education.rankPercent','education.cet4','education.cet6','education.ielts','education.toefl','awards.rank','papers.doi']);
  ['family.name','family.phone','history.reference','history.referencePhone'].forEach(id=>exactValueIds.add(id));
  function requiresExactValue(field,context){
    if(exactValueIds.has(context.sourceId)||/Date$|\.date$/.test(context.sourceId||'')||['date','month','number','tel','email'].includes(field.type))return true;
    return (field.labels||[]).some(l=>/证件号|身份证号|手机号|电话|邮箱|邮件|邮编|邮政编码|学号|绩点|成绩|分数|平均分|专业排名|本人排名|排名百分比|总人数|日期|时间|年份|月份|^doi$/i.test(fieldName(l)));
  }
  function institutionField(field,context){
    return /^(education\.(university|college|major)|application\.target(University|College|Major))$/.test(context.sourceId||'')||(field.labels||[]).some(l=>/学校|院校|学院|院系|专业/.test(fieldName(l)));
  }
  function matchChoice(field,raw,context={}) {
    const original=String(raw??''),target=normalize(original),domain=domainFor(field,context),group=groupFor(domain,target);
    const options=(field.options||[]).map((o,index)=>({...o,value:String(o.value??''),label:String(o.label??''),index})).filter(o=>!o.disabled&&!placeholder(o.label));
    const result=(matches,method)=>{
      if(matches.length!==1)return {error:'网页选项不唯一，请在网页上手动选择',status:'ambiguous',suggestions:[]};
      const option=matches[0];
      if(options.filter(o=>o.value===option.value).length!==1)return {error:'多个网页选项共用同一个编号，请在网页上手动选择',status:'ambiguous',suggestions:[]};
      return {value:option.value,optionLabel:option.label,optionIndex:option.index,method};
    };
    if(context.manualChoice){
      const wanted=context.manualChoice;
      const matches=options.filter(o=>o.value===wanted.value&&o.label===wanted.label);
      return matches.length?result(matches,'manual'):{error:'人工选择的网页选项已变更，请重新扫描',status:'stale',suggestions:[]};
    }
    if(!target||placeholder(original))return {error:'没有有效的待填内容',status:'unmatched',suggestions:[]};
    const exact=options.filter(o=>o.label===original);
    if(exact.length)return result(exact,'exact');
    if(requiresExactValue(field,context))return {error:'该项是姓名、编号、数值、日期或联系方式，仅接受原文一致的选项',status:'unmatched',suggestions:[]};
    const normalized=options.filter(o=>normalize(displayText(o.label))===target);
    if(normalized.length)return result(normalized,'normalized');
    const equivalent=group<0?[]:options.filter(o=>groupFor(domain,normalize(displayText(o.label)))===group);
    if(equivalent.length)return result(equivalent,'synonym');
    const suggestions=options.map(o=>{
      const text=normalize(displayText(o.label)),optionGroup=groupFor(domain,text);
      if(group>=0&&optionGroup>=0&&group!==optionGroup)return null;
      if(!textMatching.compatibleQualifiers(target,text))return null;
      const isAbbreviation=institutionField(field,context)&&(textMatching.abbreviation(target,text)||textMatching.abbreviation(text,target));
      const score=Math.max(textMatching.similarity(target,text),isAbbreviation?0.7:0);
      return score>=0.55?{value:o.value,label:o.label,score:Math.round(score*100),reason:isAbbreviation?'可能为简称，需核对学校/院系/专业全称':'文字相似，不代表含义相同'}:null;
    }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,3);
    return {error:suggestions.length?'仅找到字面相似项，需人工确认网页选项':'没有可靠的等价选项，请手动选择',status:'unmatched',suggestions};
  }
  return {matchChoice,normalize,isPlaceholder:placeholder};
});

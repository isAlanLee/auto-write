import './text-matching.js';
const {stripFieldHints,similarity}=globalThis.__YANLU_TEXT_MATCHING__;
export const normalize=value=>stripFieldHints(value).toLowerCase().replace(/[\s*＊:：()（）\[\]【】_\-\/·.]/g,'').replace(/^(请输入|请填写|请选择)/,'').replace(/^(您的|本人)/,'').replace(/(必填|选填)$/,'');
export const unsafeText = value => /验证码|校验码|短信码|动态口令|密码|签名|承诺|同意|captcha|password|verificationcode|otp/i.test(String(value??'').normalize('NFKC').replace(/[\s_\-]/g,''));
const familyContext=t=>/家庭(?:主要)?成员|亲属信息|家庭情况/.test(t);
const historyContext=t=>/学习(?:和|与|及|\/)?工作经历|学习经历|工作经历|教育经历/.test(t);
function compatibleField(text,candidate){
  // Inspect qualifiers before removing presentation hints: an instruction can
  // still say "请输入姓名拼音" or "请填写学校代码".
  const t=String(text??'').normalize('NFKC').replace(/\s+/g,''),id=candidate.id||'',terms=(candidate.aliases||[]).map(normalize).join('|');
  if(familyContext(t)&&/^(personal|education|application|history)\./.test(id))return false;
  if(historyContext(t)&&/^(personal|education|application|family)\./.test(id))return false;
  if(/^family\./.test(id)&&/(?:考生|申请人|学生本人|本人)(?:姓名|性别|政治面貌|电话|手机|出生)/.test(t))return false;
  if(/证明人/.test(t)&&!/(reference|referencePhone)$/.test(id)&&!/证明人/.test(terms))return false;
  if(/出生地/.test(t)&&/^personal\.(nativePlace|household|birthDate)$/.test(id))return false;
  if(/籍贯/.test(t)&&/^personal\.(birthPlace|household|birthDate)$/.test(id))return false;
  if(/户口|户籍/.test(t)&&/^personal\.(birthPlace|nativePlace|birthDate)$/.test(id))return false;
  if(/出生日期|出生年月|生日/.test(t)&&/^personal\.(birthPlace|nativePlace|household)$/.test(id))return false;
  if(/(?:报考|申请|意向|拟报)(?:院校|学校|院系|学院|专业)/.test(t)&&/^education\.(university|college|major)$/.test(id))return false;
  if(/(?:本科|毕业|就读)(?:院校|学校|院系|学院|专业)/.test(t)&&/^application\.target/.test(id))return false;
  if(/代码|编码/.test(t)&&!/代码|编码/.test(terms))return false;
  if(/拼音|英文名/.test(t)&&!/拼音|英文名/.test(terms))return false;
  if(/父亲|母亲|爸爸|妈妈|推荐人|监护人/.test(t)&&!/(父亲|母亲|爸爸|妈妈|推荐人|监护人)/.test(terms))return false;
  if(/紧急|家长/.test(t)&&!/^personal\.emergency/.test(id)&&!/紧急|家长/.test(terms))return false;
  if(/导师|教师|老师/.test(t)&&!/(advisor|supervisor)$/.test(id)&&!/导师|教师|老师/.test(terms))return false;
  if(/百分比|百分位|比例/.test(t)&&!/百分比|百分位|比例/.test(terms))return false;
  if(/满分|总分|分制/.test(t)&&!/满分|总分|分制/.test(terms))return false;
  if(/结束|完成|结题|毕业/.test(t)&&/(startDate|enrollmentDate)$/.test(id))return false;
  if(/开始|起始|立项|入学/.test(t)&&/(endDate|graduationDate)$/.test(id))return false;
  return true;
}
function suggestion(candidate,score){return {candidateId:candidate.id,label:candidate.label,group:candidate.group||'',score:Math.round(score)};}
function scoreText(text, alias) {
  const t=normalize(text), a=normalize(alias);
  if (!t || !a) return 0;
  if(t===a) return 100;
  if(a.length>=2&&t.startsWith(a)&&/^(?:限|不超过|最多|不少于)\d+(?:字|个字|字符)$/.test(t.slice(a.length)))return 92;
  return 0;
}
export function matchField(field, source) {
  const context=[...(field.labels||[]),field.placeholder,field.context].filter(Boolean).join(' ');
  if(field.blocked||unsafeText([context,field.name,field.id].join(' ')))return {status:'blocked',reason:'安全字段不参与填写'};
  const allowed=source.filter(c=>compatibleField(context,c));
  const ranked = allowed.map(c => {
    let score=0;
    for(const a of c.aliases) {
      for(const l of field.labels||[]) score=Math.max(score,scoreText(l,a));
      score=Math.max(score,scoreText(field.placeholder,a)*0.92,scoreText(field.name,a)*0.9,scoreText(field.id,a)*0.88);
    }
    return {candidateId:c.id,score};
  }).filter(x=>x.score>=80).sort((a,b)=>b.score-a.score);
  if(!ranked.length){
    // Fuzzy labels never disclose values or preselect the suggested source.
    const texts=[...(field.labels||[]),field.placeholder].filter(Boolean).map(normalize).filter(t=>t.length>=2&&t.length<=80);
    const suggestions=allowed.map(c=>{
      let score=0;
      for(const text of texts)for(const alias of c.aliases){const a=normalize(alias);if(a.length>=2&&JSON.stringify(text.match(/\d+/g))===JSON.stringify(a.match(/\d+/g)))score=Math.max(score,similarity(text,a));}
      return suggestion(c,score*100);
    }).filter(s=>s.score>=58).sort((a,b)=>b.score-a.score).slice(0,3);
    return {status:'unmatched',reason:suggestions.length?'字段文字相似，请从建议资料中人工选择':'未找到可靠匹配，请手动指定',suggestions};
  }
  const best=source.find(c=>c.id===ranked[0].candidateId);
  // A selected record does not authorize filling identically named applicant
  // fields. Without an identifiable section, require an explicit field mapping.
  if(/^family\./.test(best.id)&&!familyContext(context)&&!/成员|亲属|与(?:本人|考生|申请人)关系/.test(context)||/^history\./.test(best.id)&&!historyContext(context))return {status:'unmatched',reason:'无法确认这是所选记录的栏目，请核对后手动指定资料',suggestions:ranked.slice(0,3).map(r=>suggestion(source.find(c=>c.id===r.candidateId),r.score))};
  if(ranked[1] && ranked[0].score-ranked[1].score<8) return {status:'ambiguous',reason:'多个资料项相似，请手动选择',suggestions:ranked.slice(0,3).map(r=>suggestion(source.find(c=>c.id===r.candidateId),r.score))};
  return {status:'matched',...ranked[0]};
}
export function buildPlan(fields, source) {
  const plan=fields.map(field=>{
    const result=matchField(field,source), candidate=source.find(c=>c.id===result.candidateId);
    return {token:field.token,...result,value:candidate?.value||'',sourceLabel:candidate?.label||''};
  });
  const counts=new Map();for(const item of plan)if(item.status==='matched')counts.set(item.candidateId,(counts.get(item.candidateId)||0)+1);
  return plan.map(item=>counts.get(item.candidateId)>1?{token:item.token,status:'ambiguous',reason:'页面多处对应同一资料，请手动指定需要填写的位置',value:'',sourceLabel:'',suggestions:[suggestion(source.find(c=>c.id===item.candidateId),item.score)]}:item);
}

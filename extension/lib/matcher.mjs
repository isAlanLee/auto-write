export const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[\s*＊:：()（）\[\]【】_\-\/·.]/g,'').replace(/^(请输入|请填写|请选择)/,'').replace(/(必填|选填)$/,'');
export const unsafeText = value => /验证码|校验码|短信码|动态口令|密码|签名|承诺|同意|captcha|password|verificationcode|otp/i.test(normalize(value));
function scoreText(text, alias) {
  const t=normalize(text), a=normalize(alias);
  if (!t || !a) return 0;
  if(t===a) return 100;
  if(a.length>=2 && t.startsWith(a) && /^(示例|例如|限|不超过|最多|不少于|格式|年月|年|分|字|字符|0|1|2|3|4|5|6|7|8|9)/.test(t.slice(a.length))) return 92;
  return 0;
}
export function matchField(field, source) {
  if (field.blocked || unsafeText([...(field.labels||[]),field.name,field.id,field.placeholder].join(' '))) return {status:'blocked',reason:'安全字段不参与填写'};
  const ranked = source.map(c => {
    let score=0;
    for(const a of c.aliases) {
      for(const l of field.labels||[]) score=Math.max(score,scoreText(l,a));
      score=Math.max(score,scoreText(field.placeholder,a)*0.92,scoreText(field.name,a)*0.9,scoreText(field.id,a)*0.88);
    }
    return {candidateId:c.id,score};
  }).filter(x=>x.score>=80).sort((a,b)=>b.score-a.score);
  if(!ranked.length) return {status:'unmatched',reason:'未找到可靠匹配，请手动指定'};
  if(ranked[1] && ranked[0].score-ranked[1].score<8) return {status:'ambiguous',reason:'多个资料项相似，请手动选择'};
  return {status:'matched',...ranked[0]};
}
export function buildPlan(fields, source) {
  const plan=fields.map(field=>{
    const result=matchField(field,source), candidate=source.find(c=>c.id===result.candidateId);
    return {token:field.token,...result,value:candidate?.value||'',sourceLabel:candidate?.label||''};
  });
  const counts=new Map();for(const item of plan)if(item.status==='matched')counts.set(item.candidateId,(counts.get(item.candidateId)||0)+1);
  return plan.map(item=>counts.get(item.candidateId)>1?{token:item.token,status:'ambiguous',reason:'页面多处对应同一资料，请手动指定需要填写的位置',value:'',sourceLabel:''}:item);
}

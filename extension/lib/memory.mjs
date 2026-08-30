import {validateProfile,SECTIONS,RECORDS,candidates} from './schema.mjs';
import {normalize,unsafeText,matchField} from './matcher.mjs';

// Only an explicit value is remembered. No page-wide harvesting, fuzzy writes,
// or replacement of an existing nonempty answer is allowed here.
export function rememberField(input,request) {
  const {scope='basic',index=0,recordId,section='personal',label,value,field={}}=request;
  if(typeof label!=='string'||!normalize(label)||label.length>100)throw new Error('请填写 1～100 字的资料名称。');
  if(typeof value!=='string'||!value.trim()||value.length>20000)throw new Error('补充内容不能为空，且不能超过 20000 字。');
  if(!['text','textarea','email','tel','number','date','month','search','url','select-one','radio'].includes(field.type))throw new Error('这个控件不支持补充记忆。');
  if(field.blocked||unsafeText([label,...(field.labels||[]),field.name,field.id,field.placeholder].join(' ')))throw new Error('验证码、密码、签名与承诺等字段不能记忆。');
  if(!['personal','education','application','custom'].includes(section))throw new Error('保存分类无效。');
  const profile=validateProfile(input);
  let target,definitions,extras,destination;
  if(scope==='basic'){
    definitions=SECTIONS.flatMap(s=>s.fields.map(f=>({...f,id:`${s.id}.${f.key}`,section:s.id})));
    extras=profile.custom;destination=SECTIONS.find(s=>s.id===section)?.title||'自定义字段';
  }else{
    if(!Object.hasOwn(RECORDS,scope)||!Number.isInteger(index)||index<0)throw new Error('请选择有效的资料记录。');
    target=profile[scope][index];
    if(!target||!recordId||target.id!==recordId)throw new Error('所选经历已移动或删除，请重新扫描后核对。');
    definitions=RECORDS[scope].fields.map(f=>({...f,id:`${scope}.${f.key}`}));extras=target.extraFields;
    destination=`${RECORDS[scope].title} · ${target.name||`第 ${index+1} 条`}`;
  }
  const named=[...definitions,...extras.map(c=>({id:`${scope==='basic'?'custom':scope+'.extra'}.${c.id}`,label:c.label,aliases:[c.label,...c.aliases.split(/[|\n；;]/)],extra:c}))];
  // Use exact/known aliases only, never a fuzzy suggestion, when updating data.
  const matches=named.filter(c=>c.aliases.some(a=>normalize(a)===normalize(label)));
  if(matches.length>1)throw new Error('这个名称对应多个资料项，请在资料库中核对或使用更明确的名称。');
  const match=matches[0];let id,changed=false;
  if(match){
    if(matchField({labels:[label],context:scope==='basic'?'':RECORDS[scope].title},[match]).status!=='matched')throw new Error('资料名称含有限定含义，请在资料库中核对后再填写。');
    const object=match.extra||(scope==='basic'?profile[match.section]:target),key=match.extra?'value':match.key;
    if(object[key]?.trim()&&object[key]!==value)throw new Error('同名资料已有不同内容，未覆盖。请选择已有资料，或到资料库中修改。');
    changed=object[key]!==value;object[key]=value;id=match.id;
    if(scope==='basic')destination=SECTIONS.find(s=>s.id===(match.extra?.section||match.section))?.title||'自定义字段';
  }else{
    if(extras.length>=200)throw new Error('当前补充字段已达 200 条，请先到资料库整理。');
    const row={id:crypto.randomUUID(),label:label.trim(),aliases:'',value,...(scope==='basic'?{section}:{})};extras.push(row);
    id=`${scope==='basic'?'custom':scope+'.extra'}.${row.id}`;changed=true;
  }
  const candidate=candidates(profile,scope,index).find(c=>c.id===id);
  return {profile,candidate,destination,changed};
}

(function(factory) {
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else globalThis.__YANLU_CHOICE_MATCHER__=api;
})(function() {
  // Only presentation differences are removed. Keep /, +, negation and status qualifiers.
  const normalize=value=>String(value??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/gu,'');
  function displayText(value) {
    return String(value??'').normalize('NFKC').trim()
      .replace(/^(?:\d{1,3}\s*[.、:\-]\s*|[([]\d{1,3}[)\]]\s*|\d{1,3}\s+)(?=[\p{L}])/u,'');
  }
  const placeholder=value=>!normalize(value)||/^[-—–]*(?:请选择|请先选择|选择|select|pleaseselect)[-—–.。]*$/i.test(normalize(value));
  const domains=[
    {id:'personal.politicalStatus',labels:['政治面貌','政治身份'],groups:[
      ['中共党员','中国共产党党员'],
      ['中共预备党员','中国共产党预备党员','中共党员（预备）','中国共产党党员（预备）'],
      ['共青团员','中国共产主义青年团团员']
    ]},
    {id:'personal.gender',labels:['性别','gender','sex'],groups:[['男','男性'],['女','女性']]},
    {id:'personal.idType',labels:['证件类型','身份证件类型','证件种类'],groups:[['身份证','居民身份证','中华人民共和国居民身份证']]},
    {id:'personal.ethnicity',labels:['民族','族别'],groups:[['汉','汉族'],['回','回族'],['满','满族'],['蒙古','蒙古族'],['藏','藏族'],['维吾尔','维吾尔族'],['壮','壮族']]}
  ];
  const fieldName=value=>normalize(value).replace(/[*＊:：]/g,'').replace(/[（(](?:必填|选填)[）)]/g,'');
  function domainFor(field,context) {
    const bySource=domains.find(d=>d.id===context.sourceId);
    const byField=domains.filter(d=>(field.labels||[]).some(l=>d.labels.some(a=>fieldName(a)===fieldName(l))));
    if(byField.length>1||bySource&&byField.length&&bySource!==byField[0])return null;
    return byField[0]||bySource||domains.find(d=>d.labels.some(a=>fieldName(a)===fieldName(context.sourceLabel)));
  }
  function groupFor(domain,text) {return domain?.groups.findIndex(g=>g.some(a=>normalize(a)===text))??-1;}
  function similarity(a,b) {
    // Bounded edit similarity is for human-reviewed suggestions only, never auto-fill.
    const left=Array.from(a),right=Array.from(b);
    if(!left.length||!right.length||left.length>120||right.length>120)return 0;
    let previous=Array.from({length:right.length+1},(_,i)=>i);
    for(let i=1;i<=left.length;i++){
      const next=[i];
      for(let j=1;j<=right.length;j++)next[j]=Math.min(next[j-1]+1,previous[j]+1,previous[j-1]+(left[i-1]===right[j-1]?0:1));
      previous=next;
    }
    return 1-previous[right.length]/Math.max(left.length,right.length);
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
    const normalized=options.filter(o=>normalize(displayText(o.label))===target);
    if(normalized.length)return result(normalized,'normalized');
    const equivalent=group<0?[]:options.filter(o=>groupFor(domain,normalize(displayText(o.label)))===group);
    if(equivalent.length)return result(equivalent,'synonym');
    const safetyMarkers=text=>['预备','非','未','不','无'].filter(marker=>text.includes(marker)).join('|');
    const suggestions=options.map(o=>{
      const text=normalize(displayText(o.label)),optionGroup=groupFor(domain,text);
      if(group>=0&&optionGroup>=0&&group!==optionGroup)return null;
      if(safetyMarkers(target)!==safetyMarkers(text))return null;
      if(JSON.stringify(target.match(/\d+/g))!==JSON.stringify(text.match(/\d+/g)))return null;
      const score=similarity(target,text);
      return score>=0.55?{value:o.value,label:o.label,score:Math.round(score*100)}:null;
    }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,3);
    return {error:suggestions.length?'仅找到字面相似项，需人工确认网页选项':'没有可靠的等价选项，请手动选择',status:'unmatched',suggestions};
  }
  return {matchChoice,normalize,isPlaceholder:placeholder};
});

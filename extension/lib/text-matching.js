(function(factory){
  const api=factory();
  globalThis.__YANLU_TEXT_MATCHING__=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(function(){
  const compact=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
  function stripFieldHints(value){
    return String(value??'').normalize('NFKC').trim()
      .replace(/^(?:\d{1,3}|[一二三四五六七八九十]+)[、.)]\s*/u,'')
      .replace(/[([](?:必填|选填|例如|示例|请填写|请输入|请选择|不超过|不少于|最多|至少|限\d|单位[:：]|格式[:：])[^)\]]*[)\]]/gu,'');
  }
  function similarity(a,b){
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
  function abbreviation(short,long){
    if(!/^[\p{Script=Han}]{2,8}$/u.test(short)||long.length<=short.length||long.length>40)return false;
    let index=0;for(const char of long)if(char===short[index])index++;
    return index===short.length;
  }
  function compatibleQualifiers(a,b){
    const markers=text=>['预备','非','未','不','无','共同','核心','主要','副','学术','专业','硕士','博士'].filter(m=>text.includes(m)).join('|');
    return markers(a)===markers(b)&&JSON.stringify(a.match(/\d+/g))===JSON.stringify(b.match(/\d+/g));
  }
  return {compact,stripFieldHints,similarity,abbreviation,compatibleQualifiers};
});

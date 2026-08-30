const samples={
  family:{title:'家庭主要成员',button:'新增家庭成员',fields:[['姓名','text'],['与本人关系','relation'],['政治面貌','politics'],['工作单位','text'],['职务','text'],['联系电话','text'],['资料来源','text']]},
  history:{title:'学习和工作经历',button:'新增学习和工作经历',fields:[['学校或单位名称','text'],['经历类型','kind'],['开始时间','month'],['结束时间','month'],['专业','text'],['职务','text'],['证明人','text'],['证明人联系电话','text'],['学习形式','mode']]}
};
const menu={relation:['父亲','母亲','其他'],politics:['中国共产党党员','中国共产党预备党员','群众'],kind:['教育经历','工作经历','实习'],mode:['全日制','非全日制']};
for(const [key,sample] of Object.entries(samples)){
  const section=document.createElement('section');section.className='card';
  section.innerHTML=`<h2>${sample.title} · 虚构示例</h2><p>在助手中选择对应记录，再打开新增表单。保存由你点击。</p><button type="button">${sample.button}</button><p class="saved-record">尚未保存</p>`;
  const dialog=document.createElement('dialog');dialog.id=`${key}-demo-dialog`;
  dialog.innerHTML=`<form><h2>${sample.title}</h2><div class="form-grid"></div><button type="submit">保存此条（演示）</button><button type="button">关闭${sample.title}示例</button></form>`;
  for(const [i,[label,type]] of sample.fields.entries()){
    const div=document.createElement('div'),id=`record-${key}-${i}`;
    div.innerHTML=`<label for="${id}">${label}</label>`;
    const input=document.createElement(menu[type]?'select':'input');input.id=id;
    if(menu[type]){input.append(new Option('请选择',''));menu[type].forEach((text,i)=>input.append(new Option(text,`${type}-${i}`)));}else input.type=type;
    div.append(input);dialog.querySelector('.form-grid').append(div);
  }
  section.querySelector('button').onclick=()=>{dialog.querySelector('form').reset();dialog.showModal();};
  dialog.querySelector('button[type="button"]').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();section.querySelector('.saved-record').textContent=`已手动保存：${dialog.querySelector('input').value}`;dialog.close();};
  document.getElementById('application-form').before(section);document.body.append(dialog);
}

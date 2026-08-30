import {candidates,emptyProfile} from '../extension/lib/schema.mjs';
import {buildPlan} from '../extension/lib/matcher.mjs';
export async function runRecordTests({test,assert,fixture}){
  const dom=globalThis.__YANLU_DOM__,p=emptyProfile();p.personal.name='示例考生';p.family=[{id:'f',name:'示例家长',relationship:'爸爸',phone:'00000000001'}];p.history=[{id:'h',name:'示例高中',startDate:'2018-09',endDate:'至今',reference:'示例证明人'}];
  await test('家庭表格按列标题识别，家庭与考生同名字段隔离',async()=>{
    fixture.innerHTML='<section><h2>考生基本信息</h2><label>姓名<input></label></section><section><h2>家庭主要成员</h2><table><thead><tr><th>姓名</th><th>与本人关系</th><th>联系电话</th></tr></thead><tbody><tr><td><input></td><td><select><option value="">请选择</option><option value="f">父亲</option></select></td><td><input></td></tr></tbody></table></section>';
    const s=dom.scan(fixture),plan=buildPlan(s.fields,candidates(p,'family',0));assert(plan[0].value==='');assert(plan[1].candidateId==='family.name');assert(plan[2].candidateId==='family.relationship');assert(plan[3].candidateId==='family.phone');
    for(const r of plan.filter(r=>r.status==='matched'))assert(!(await dom.fill(s.refs.get(r.token),r.value,{sourceId:r.candidateId})).error);
    assert(fixture.querySelector('input').value==='');assert(fixture.querySelector('select').value==='f');assert(buildPlan(s.fields,candidates(p))[1].value==='');
  });
  await test('学习经历匹配起止月份和证明人，不将至今写成虚构日期',async()=>{
    fixture.innerHTML='<section><h2>学习和工作经历</h2><label>学校名称<input></label><label>开始时间<input type="month"></label><label>结束时间<input type="month"></label><label>证明人姓名<input></label></section>';
    const s=dom.scan(fixture),plan=buildPlan(s.fields,candidates(p,'history',0));assert(plan[0].value==='示例高中');assert(plan[3].value==='示例证明人');assert(!(await dom.fill(s.refs.get('f1'),plan[1].value)).error);assert(fixture.querySelector('input[type="month"]').value==='2018-09');assert((await dom.fill(s.refs.get('f2'),plan[2].value)).error);assert(s.refs.get('f2').el.value==='');
  });
  await test('扫描后栏目从家庭变为本人时拒绝旧填写计划',async()=>{fixture.innerHTML='<section><h2>家庭主要成员</h2><label>姓名<input></label></section>';const s=dom.scan(fixture);fixture.querySelector('h2').textContent='考生基本信息';assert((await dom.fill(s.refs.get('f0'),'示例家长')).error);assert(fixture.querySelector('input').value==='');});
  await test('新增成员与学习工作经历按钮可识别，保存提交仍排除',async()=>{fixture.innerHTML='<button type="button">新增家庭主要成员</button><button type="button">添加一位家庭成员</button><button type="button">新增学习和工作经历</button><button type="button">增加工作经历</button><button type="button">保存并新增家庭成员</button><button type="submit">添加家庭成员</button>';assert(dom.addButtons(fixture).length===4);});
}

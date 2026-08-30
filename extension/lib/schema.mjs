const FIELD_WORDING={
  '姓名':['申请者姓名'],
  '手机号':['联系手机','常用手机号码','考生手机号码'],
  '电子邮箱':['常用邮箱','联系邮箱','考生电子邮箱','电子邮件地址','电子信箱'],
  '通讯地址':['通信详细地址','通讯详细地址','通讯联系地址'],
  '邮政编码':['通信地址邮政编码','通讯地址邮政编码'],
  '本科学校':['本科毕业院校','本科毕业学校','本科就读学校','本科就读院校','就读院校','毕业学校'],
  '本科院系':['本科所在院系','本科所在院系名称','本科毕业院系','就读院系'],
  '本科专业':['本科所学专业','本科就读专业','本科毕业专业'],
  '报考学校':['拟报考学校','拟报考院校'],
  '报考院系':['拟报考院系','拟报考学院'],
  '报考专业':['拟报考专业','拟申请专业'],
  '项目名称':['科研课题名称'],
  '项目简介':['项目简述','科研项目简介','项目内容简介'],
  '个人贡献':['本人负责工作','本人承担任务','个人承担工作'],
  '奖项名称':['所获奖项名称','获奖竞赛名称'],
  '获奖说明':['获奖情况说明','获奖内容简介'],
  '论文题目':['发表论文题目','论文题名'],
  '发表刊物':['发表刊物名称','发表会议名称']
};
const field = (key, label, aliases = [], type = 'text', hint = '') => ({ key, label, aliases: [label, ...aliases,...(FIELD_WORDING[label]||[])], type, hint });
export const SECTIONS = [
  { id: 'personal', title: '个人信息', icon: '01', note: '常用身份与联系方式，只需录入一次。', fields: [
    field('name', '姓名', ['学生姓名','考生姓名','申请人姓名','真实姓名','中文姓名','full name','student name','xm']),
    field('gender','性别',['gender','sex']), field('birthDate','出生日期',['出生年月','生日','date of birth','birthday'],'date'),
    field('idType','证件类型',['身份证件类型','证件种类']), field('idNumber','身份证号',['身份证号码','居民身份证号码','证件号码','身份证件号','身份证件号码','id card','idcard','sfzh']),
    field('ethnicity','民族',['族别']), field('politicalStatus','政治面貌',['政治身份']), field('nationality','国籍',['国家或地区']),
    field('birthPlace','出生地',['出生地点'],'text','省 / 市 / 区县；与籍贯分别录入'),
    field('nativePlace','籍贯',['籍贯地'],'text','省 / 市 / 区县'), field('household','户口所在地',['户籍所在地']),
    field('phone','手机号',['手机号码','联系电话','移动电话','联系方式','mobile','phone','sjhm','tel']), field('email','电子邮箱',['邮箱','电子邮件','email','e-mail'],'email'),
    field('address','通讯地址',['通信地址','联系地址','收件地址','邮寄地址'],'textarea'), field('postalCode','邮政编码',['邮编','postcode']),
    field('emergencyName','紧急联系人姓名',['紧急联系人','家长姓名']), field('emergencyPhone','紧急联系人电话',['紧急联系电话','家长电话'])
  ]},
  { id:'education', title:'本科与成绩', icon:'02', note:'排名、绩点与分数保持原始口径；不同系统要求的单位请人工核对。', fields:[
    field('university','本科学校',['本科院校','本科所在学校','毕业院校','就读学校','所在学校','学校名称']), field('college','本科院系',['本科院系名称','所在院系','所在学院','本科所在学院']),
    field('major','本科专业',['本科专业名称','所学专业','现就读专业']), field('studentId','学号',['学生学号']),
    field('enrollmentDate','入学日期',['入学时间','本科入学时间'],'month'), field('graduationDate','毕业日期',['预计毕业时间','毕业时间'],'month'),
    field('gpa','平均绩点',['GPA','学分绩点','平均学分绩点']), field('gpaScale','绩点满分',['绩点总分','GPA满分']), field('averageScore','平均成绩',['加权平均分','平均分','加权成绩']),
    field('rank','专业排名',['成绩排名','专业成绩排名']), field('totalStudents','专业总人数',['专业人数','排名总人数']), field('rankPercent','排名百分比',['专业排名百分比'],'text','例如 5%；请核对目标系统需要百分比还是小数。'),
    field('cet4','英语四级成绩',['大学英语四级成绩','CET4','CET-4','四级成绩']), field('cet6','英语六级成绩',['大学英语六级成绩','CET6','CET-6','六级成绩']),
    field('ielts','雅思成绩',['IELTS']), field('toefl','托福成绩',['TOEFL']), field('englishOther','其他外语能力',['外语水平说明'],'textarea')
  ]},
  { id:'application', title:'申请与陈述', icon:'03', note:'这里的报考目标会用于当前申请，请切换学校时重新核对。', fields:[
    field('targetUniversity','报考学校',['申请学校','申请院校','报考院校','意向院校']), field('targetCollege','报考院系',['报考学院','申请院系','申请学院','意向学院']),
    field('targetMajor','报考专业',['申请专业','意向专业','报考专业名称']), field('direction','研究方向',['报考研究方向','意向研究方向']), field('supervisor','意向导师',['报考导师','申请导师']),
    field('degreeType','学位类型',['报考学位类型']), field('personalStatement','个人陈述',['自我介绍','个人简介','自我评价'],'textarea'),
    field('researchPlan','研究计划',['科研计划','攻读硕士学位研究计划'],'textarea'), field('projectSummary','科研经历综述',['科研经历','科研情况','项目经历','科研项目情况'],'textarea'),
    field('awardSummary','获奖情况综述',['获奖情况','奖励情况','所获奖励','获奖经历'],'textarea'), field('paperSummary','论文成果综述',['论文发表情况','科研成果','论文情况'],'textarea')
  ]}
];
export const RECORDS = {
  projects: { title:'科研项目', singular:'项目', fields:[field('name','项目名称',['课题名称','科研项目名称','项目题目']),field('type','项目类型',['项目类别','课题类型']),field('level','项目级别',['项目等级','课题级别']),field('role','担任角色',['本人角色','承担角色','项目角色','担任职务']),field('startDate','开始日期',['开始时间','起始时间','起始日期','立项时间'],'month'),field('endDate','结束日期',['结束时间','完成时间','结题时间'],'month'),field('advisor','指导教师',['指导老师','项目导师']),field('organization','承担单位',['项目单位','项目承担单位']),field('description','项目简介',['项目描述','项目介绍','课题简介'],'textarea'),field('contribution','个人贡献',['本人贡献','本人承担工作','本人工作','承担工作','参与内容'],'textarea'),field('outcome','项目成果',['成果说明','研究成果'],'textarea')] },
  awards: { title:'获奖荣誉', singular:'获奖', fields:[field('name','奖项名称',['获奖名称','奖励名称','荣誉名称','竞赛名称']),field('level','获奖级别',['奖励级别','奖项级别','竞赛级别']),field('prize','获奖等级',['奖励等级','奖项等级','奖项等次','获奖等次']),field('date','获奖日期',['获奖时间','颁奖日期','奖励时间'],'month'),field('organization','颁奖单位',['颁发单位','授奖单位','发证单位']),field('rank','本人排名',['个人排名','获奖排名','排名']),field('description','获奖说明',['获奖描述','奖项说明','奖励说明'],'textarea')] },
  papers: { title:'论文与成果', singular:'论文', fields:[field('name','论文题目',['论文标题','论文名称','成果名称']),field('journal','发表刊物',['期刊名称','刊物名称','会议名称','发表期刊']),field('date','发表日期',['发表时间','录用时间'],'month'),field('authorOrder','作者排序',['作者排名','本人作者排序']),field('status','发表状态',['论文状态']),field('doi','DOI',['论文DOI']),field('description','论文摘要',['成果简介','论文简介'],'textarea')] },
  family: { title:'家庭主要成员', singular:'家庭成员', optionalInLegacy:true, note:'每位成员单独保存；选择对应成员后填写。不要把成员信息当作考生本人资料。', fields:[
    field('name','成员姓名',['姓名','家庭成员姓名','家庭主要成员姓名','亲属姓名']),field('relationship','与本人关系',['关系','称谓','与考生关系','与申请人关系','家庭关系','亲属关系']),
    field('gender','性别',['成员性别']),field('birthDate','出生日期',['出生年月','成员出生日期'],'date'),field('politicalStatus','政治面貌',['成员政治面貌','政治身份']),
    field('organization','工作单位',['单位名称','单位','所在单位','工作单位名称','就职单位']),field('occupation','职业',['从事职业']),field('position','职务',['担任职务','职务名称','岗位']),
    field('phone','成员联系电话',['联系电话','联系方式','电话号码','手机号码','手机号','家庭成员联系电话']),field('address','联系地址',['居住地址','家庭住址'],'textarea'),field('description','成员备注',['备注','成员说明'],'textarea')
  ] },
  history: { title:'学习和工作经历', singular:'学习或工作经历', optionalInLegacy:true, note:'每个学习或工作阶段单独保存，按实际日期精度录入。至今可保留文字；网页日期框需要具体日期时请人工核对，不自动编造。', fields:[
    field('name','学校或单位名称',['学校名称','单位名称','学校或单位','学习或工作单位','学习工作单位','所在学校或单位','学习工作所在单位','所在单位','工作单位','就读学校']),
    field('type','经历类型',['经历类别','学习或工作','学习工作类别']),field('startDate','开始日期',['起始日期','起始时间','开始时间','入学时间','入职时间','起年月'],'month'),field('endDate','结束日期',['结束时间','终止时间','毕业时间','离职时间','止年月'],'month'),
    field('department','院系或部门',['所在院系','院系名称','院系','部门','所在部门']),field('major','专业',['所学专业','专业名称']),field('position','职务或岗位',['职务','担任职务','岗位','岗位名称','职务或职称']),
    field('education','学历',['学历层次','文化程度']),field('degree','学位',['获得学位']),field('reference','证明人',['证明人姓名']),field('referencePhone','证明人电话',['证明人联系电话','证明人联系方式']),field('description','经历说明',['学习和工作内容','学习工作内容','工作内容','经历描述','备注'],'textarea')
  ] }
};
export function emptyProfile() { return {version:1, personal:{}, education:{}, application:{}, ...Object.fromEntries(Object.keys(RECORDS).map(key=>[key,[]])), custom:[]}; }
export function validateExtras(rows=[],basic=false) {
  if(!Array.isArray(rows)||rows.length>200)throw new Error('补充字段格式无效或超过 200 条。');
  const ids=new Set();
  return rows.map(c=>{
    if(!c||!['label','aliases','value'].every(k=>typeof c[k]==='string'))throw new Error('补充字段格式无效。');
    const id=typeof c.id==='string'&&c.id?c.id.slice(0,100):crypto.randomUUID();
    if(ids.has(id))throw new Error('补充字段编号重复。');ids.add(id);
    const row={id,label:c.label.slice(0,100),aliases:c.aliases.slice(0,1000),value:c.value.slice(0,20000)};
    if(basic){if(c.section!==undefined&&!['personal','education','application','custom'].includes(c.section))throw new Error('补充字段分类无效。');row.section=c.section||'custom';}
    return row;
  });
}
export function validateProfile(p) {
  if (!p || typeof p !== 'object' || p.version !== 1) throw new Error('资料格式不受支持。');
  const clean = emptyProfile();
  for (const section of SECTIONS) {
    for (const f of section.fields) { const value = p[section.id]?.[f.key]; if (value !== undefined && typeof value !== 'string') throw new Error('资料字段必须为文本。'); clean[section.id][f.key] = (value || '').slice(0,20000); }
  }
  for (const [key, meta] of Object.entries(RECORDS)) {
    const records=p[key]===undefined&&meta.optionalInLegacy?[]:p[key];
    if (!Array.isArray(records) || records.length > 200) throw new Error('记录格式无效或超过 200 条。');
    const recordIds=new Set();
    clean[key] = records.map(r => { if (!r || typeof r !== 'object') throw new Error('记录格式无效。'); const row={id: typeof r.id==='string'&&r.id ? r.id.slice(0,100) : crypto.randomUUID()};if(recordIds.has(row.id))throw new Error('经历编号重复。');recordIds.add(row.id); for(const f of meta.fields) { if(r[f.key] !== undefined && typeof r[f.key] !== 'string') throw new Error('记录字段必须为文本。'); row[f.key]=(r[f.key] || '').slice(0,20000); }row.extraFields=validateExtras(r.extraFields); return row; });
  }
  if (!Array.isArray(p.custom) || p.custom.length > 200) throw new Error('自定义字段格式无效。');
  clean.custom = validateExtras(p.custom,true);
  return clean;
}
export function candidates(profile, scope='basic', index=0) {
  const extra=(c,prefix,group)=>({id:`${prefix}.${c.id}`,key:c.id,label:c.label,aliases:[c.label,...c.aliases.split(/[|\n；;]/)].filter(Boolean),value:c.value,group});
  if (scope !== 'basic') {
    const meta=RECORDS[scope], row=profile[scope]?.[index];
    if (!meta || !row) return [];
    return [...meta.fields.map(f=>({...f,id:`${scope}.${f.key}`,value:row[f.key]||'',group:meta.title})),...(row.extraFields||[]).map(c=>extra(c,`${scope}.extra`,`${meta.title} · 补充字段`))].filter(f=>f.value.trim());
  }
  return [...SECTIONS.flatMap(s=>s.fields.map(f=>({...f,id:`${s.id}.${f.key}`,value:profile[s.id]?.[f.key]||'',group:s.title}))), ...profile.custom.map(c=>extra(c,'custom',c.section&&c.section!=='custom'?`${SECTIONS.find(s=>s.id===c.section)?.title} · 补充字段`:'自定义'))].filter(f=>f.value.trim());
}

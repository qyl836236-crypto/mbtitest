const crypto = require('crypto');

const SECRET = process.env.GATE_SECRET || 'mbti-gate-fallback-2026-change-me';

const PAIRS = { EI:['E','I'], SN:['S','N'], TF:['T','F'], JP:['J','P'] };
const A_LETTERS = {
  EI: 'EIEIEIEI' + 'IEIEIEIE' + 'IIEEIEIE',
  SN: 'SNSNSNSN' + 'NNNSSNNN' + 'NSSSNSSS',
  TF: 'TF'.repeat(11) + 'T',
  JP: 'JP'.repeat(11)
};
const DIM_LABELS = {
  EI:['外向 E','内向 I'], SN:['感觉 S','直觉 N'],
  TF:['思考 T','情感 F'], JP:['判断 J','知觉 P']
};
const ORDER = ['EI','SN','TF','JP'];

const TYPES = {
  ISTJ:{name:'物流师',desc:'务实可靠，做事有条理，重视责任和承诺。喜欢按计划推进，擅长把混乱的事情整理清楚。',s:['可靠有条理','重承诺守规则'],b:['不喜欢突发变化','情绪不太外露'],w:'适合流程、财务、运维等需要稳定推进的工作。',r:'用行动表达关心，也要练习把感受说出口。',av:['#94a3b8','#475569','📁']},
  ISFJ:{name:'守卫者',desc:'温和细心，记得别人的需求，默默付出。重视稳定和传统，不喜欢冲突，是身边人安心的存在。',s:['细心体贴','记得别人需求'],b:['容易委屈自己','不擅长拒绝'],w:'适合照护、教育、行政支持等需要耐心的岗位。',r:'先照顾自己，再照顾别人。',av:['#34d399','#059669','🛡️']},
  INFJ:{name:'提倡者',desc:'理想主义，有洞察力，关心他人成长。追求意义感，常能看到别人没注意到的深层问题。',s:['有洞察力','重视意义'],b:['容易想太多','有时过于理想化'],w:'适合咨询、内容、公益、用户研究等方向。',r:'需要深度连接，也要接受关系里的不完美。',av:['#a78bfa','#6d28d9','🔮']},
  INTJ:{name:'建筑师',desc:'理性独立，有远见，喜欢系统思考。擅长制定长期计划，认定的事会自己推到底。',s:['理性有远见','擅长系统规划'],b:['显得冷淡','不耐烦低效'],w:'适合战略、研发、产品架构等长期规划岗位。',r:'表达关心时别只给解决方案。',av:['#818cf8','#4338ca','♟️']},
  ISTP:{name:'鉴赏家',desc:'冷静灵活，动手能力强，喜欢解决实际问题。不爱废话，遇到状况能快速找到办法。',s:['冷静动手强','随机应变'],b:['不爱解释','容易半途换目标'],w:'适合技术、工程、维修、应急类实操工作。',r:'关系里需要空间，也要主动报备。',av:['#22d3ee','#0e7490','🔧']},
  ISFP:{name:'探险家',desc:'敏感随和，有审美，活在当下。重视自由和个人空间，不喜欢被规则束缚。',s:['敏感有审美','活在当下'],b:['回避冲突','计划性偏弱'],w:'适合设计、手作、摄影、服务体验类工作。',r:'不喜欢被管，但要把底线说清楚。',av:['#f472b6','#db2777','🎨']},
  INFP:{name:'调停者',desc:'理想主义，善良内省，重视价值观和真诚。内心世界丰富，对在乎的事很坚持。',s:['真诚有同理心','价值观坚定'],b:['容易内耗','逃避现实琐事'],w:'适合写作、心理、教育、内容创作等方向。',r:'别把期待藏着，直接说出需要。',av:['#c4b5fd','#7c3aed','🌱']},
  INTP:{name:'逻辑学家',desc:'好奇理性，爱思考抽象问题，喜欢探索原理。脑子里点子多，享受分析过程。',s:['好奇理性','善分析原理'],b:['想得多做得少','忽略细节执行'],w:'适合研究、算法、策略分析等探索型岗位。',r:'情感表达要具体，别只讲道理。',av:['#38bdf8','#0284c7','🧩']},
  ESTP:{name:'企业家',desc:'行动力强，爱冒险，反应快。喜欢实操和竞争，享受在变化中找机会。',s:['行动力强','反应快善谈判'],b:['容易冲动','不耐烦长期计划'],w:'适合销售、运营、创业、现场管理等快节奏工作。',r:'别用玩笑回避认真沟通。',av:['#fb923c','#c2410c','⚡']},
  ESFP:{name:'表演者',desc:'热情活泼，爱社交，享受当下。自带气氛组属性，走到哪都能和人打成一片。',s:['热情有感染力','擅长活跃气氛'],b:['容易三分钟热度','回避沉重话题'],w:'适合演艺、销售、活动、服务体验类工作。',r:'关系里需要即时回应，也要给对方安静空间。',av:['#fbbf24','#d97706','🎤']},
  ENFP:{name:'竞选者',desc:'热情有创意，爱与人连接，脑子里充满可能性。容易被新鲜事物点燃，也能感染身边的人。',s:['热情有创意','善于连接人'],b:['兴趣发散','执行易拖延'],w:'适合市场、内容、培训、创意策划等方向。',r:'需要新鲜感，但承诺要落地。',av:['#fb7185','#e11d48','⭐']},
  ENTP:{name:'辩论家',desc:'机敏爱挑战，点子多，喜欢头脑风暴。享受思维碰撞，擅长从不同角度看问题。',s:['机敏点子多','善多角度看问题'],b:['爱抬杠','容易厌倦常规'],w:'适合咨询、产品、创业、策略等头脑风暴型岗位。',r:'争论之外，记得回应对方情绪。',av:['#2dd4bf','#0d9488','💡']},
  ESTJ:{name:'总经理',desc:'果断务实，有组织力。喜欢领导和执行，擅长把目标拆成步骤推下去。',s:['果断务实','组织执行力强'],b:['较强势','容易忽略感受'],w:'适合管理、运营、项目推进等目标导向岗位。',r:'放慢语速，听对方说完。',av:['#60a5fa','#1d4ed8','📊']},
  ESFJ:{name:'执政官',desc:'热心合群，重视和谐。乐于照顾团队，擅长协调人际关系，喜欢被需要的感觉。',s:['热心合群','擅长协调关系'],b:['太在意评价','容易过度付出'],w:'适合人事、行政、客户服务、活动组织等岗位。',r:'别用讨好换和谐，学会说不。',av:['#fdba74','#ea580c','🤝']},
  ENFJ:{name:'主人公',desc:'有感染力，关心他人，善于激励和协调。常常是团队里的组织者和推动者。',s:['有感染力','善于激励协调'],b:['过度承担他人问题','忽略自己需求'],w:'适合管理、培训、公关、团队带领等方向。',r:'照顾别人前先确认自己的电量。',av:['#c084fc','#a855f7','🎬']},
  ENTJ:{name:'指挥官',desc:'果断有战略，目标感强。喜欢掌控局面，擅长把想法变成计划并推进。',s:['战略果断','目标推进力强'],b:['强势不耐烦','忽略他人节奏'],w:'适合管理、创业、项目指挥等高目标岗位。',r:'学会授权和示弱，关系不是项目。',av:['#f87171','#b91c1c','👑']}
};

function ids(a,b){const r=[];for(let i=a;i<=b;i++)r.push('q'+String(i).padStart(3,'0'));return r;}
const TIERS = {
  quick:{label:'极速版',ids:[...ids(1,4),...ids(25,28),...ids(49,52),...ids(72,75)],warn:'极速版每维度只有4题，只作方向参考；边界维度误差较大，想更稳建议选标准版或专业版。'},
  standard:{label:'标准版',ids:[...ids(1,13),...ids(25,37),...ids(49,61),...ids(72,84)],warn:'标准版每维度13题，适合多数人；若某个维度处于边界，专业版会更稳定。'},
  pro:{label:'专业版',ids:ids(1,93),warn:'专业版93题，参考官方 Form M 题量结构；本测试为自编题库，非官方 MBTI，也不作临床诊断。'}
};

function safeEqual(a,b){const x=Buffer.from(String(a));const y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
function sign(str){return crypto.createHmac('sha256',SECRET).update(str).digest('base64url');}
function answerDigest(tier,answers){const keys=Object.keys(answers||{}).sort();return crypto.createHash('sha256').update(tier+'|'+keys.map(k=>k+':'+answers[k]).join(',')).digest('base64url');}

function checkAnswerSet(tier,answers){
  const t=TIERS[tier];if(!t)return false;
  if(!answers||typeof answers!=='object'||Array.isArray(answers))return false;
  if(Object.keys(answers).length!==t.ids.length)return false;
  for(const id of t.ids){const v=answers[id];if(v!=='a'&&v!=='b')return false;}
  return true;
}

function makeChallenge(tier,answers){
  const digest=answerDigest(tier,answers);
  const ops=['+','-','×'];const op=ops[Math.floor(Math.random()*ops.length)];
  let a,b,ans;
  if(op==='+'){a=Math.floor(Math.random()*80)+10;b=Math.floor(Math.random()*80)+10;ans=a+b;}
  else if(op==='-'){a=Math.floor(Math.random()*80)+30;b=Math.floor(Math.random()*(a-10))+5;ans=a-b;}
  else{a=Math.floor(Math.random()*9)+2;b=Math.floor(Math.random()*9)+2;ans=a*b;}
  const nonce=crypto.randomBytes(12).toString('hex');
  const exp=Date.now()+5*60*1000;
  const h=crypto.createHmac('sha256',SECRET).update(nonce+':'+String(ans)).digest('base64url');
  const payload=Buffer.from(JSON.stringify({n:nonce,e:exp,h,a:digest})).toString('base64url');
  const token=payload+'.'+sign(payload);
  return {question:`${a} ${op} ${b} = ?`,token};
}

function verifyToken(token,mathAnswer,digest){
  if(typeof token!=='string')return false;
  const p=token.split('.');if(p.length!==2)return false;
  if(!safeEqual(p[1],sign(p[0])))return false;
  let payload;try{payload=JSON.parse(Buffer.from(p[0],'base64url').toString('utf8'));}catch{return false;}
  if(typeof payload.e!=='number'||Date.now()>payload.e)return false;
  if(!safeEqual(payload.a,digest))return false;
  const h=crypto.createHmac('sha256',SECRET).update(payload.n+':'+String(mathAnswer)).digest('base64url');
  return safeEqual(payload.h,h);
}

function scoreAnswers(tier,answers){
  if(!checkAnswerSet(tier,answers))return {error:'答案格式或数量不正确'};
  const counts={EI:{E:0,I:0},SN:{S:0,N:0},TF:{T:0,F:0},JP:{J:0,P:0}};
  for(const qid of TIERS[tier].ids){
    const v=answers[qid];
    const n=parseInt(qid.slice(1),10);
    let dim,idx;
    if(n<=24){dim='EI';idx=n-1;}
    else if(n<=48){dim='SN';idx=n-25;}
    else if(n<=71){dim='TF';idx=n-49;}
    else{dim='JP';idx=n-72;}
    const aL=A_LETTERS[dim][idx];
    const pair=PAIRS[dim];
    const bL=aL===pair[0]?pair[1]:pair[0];
    counts[dim][v==='a'?aL:bL]++;
  }
  let type='';
  const dims=ORDER.map(key=>{
    const [fa,fb]=PAIRS[key];
    const ca=counts[key][fa],cb=counts[key][fb],total=ca+cb;
    const pctA=Math.round(ca/total*100),pctB=100-pctA,diff=Math.abs(pctA-50);
    let clarity,note;
    if(diff<=7){clarity='边界';note='两种偏好都可能用到，不必把自己钉死。';}
    else if(diff<=18){clarity='中等';note='有一定倾向，但情境变化时也会切换。';}
    else{clarity='清晰';note='这一偏好比较稳定明显。';}
    type+=(ca>=cb?fa:fb);
    return {key,labelA:DIM_LABELS[key][0],labelB:DIM_LABELS[key][1],pctA,pctB,clarity,note};
  });
  const info=TYPES[type];
  const report={tier,tierLabel:TIERS[tier].label,tierWarning:TIERS[tier].warn,type,name:info.name,desc:info.desc,av:info.av,dims,disclaimer:'本测试基于 MBTI 理论框架自编，仅供自我探索与娱乐参考，不是临床诊断，也不代表官方 MBTI 认证结果。'};
  if(tier!=='quick'){report.strengths=info.s;report.blind=info.b;}
  if(tier==='pro'){report.work=info.w;report.relationship=info.r;}
  return {report};
}

exports.handler = async (event) => {
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
  if(event.httpMethod==='GET')return {statusCode:200,headers,body:JSON.stringify({ok:true,service:'mbti-score'})};
  if(event.httpMethod!=='POST')return {statusCode:405,headers,body:JSON.stringify({ok:false,error:'Method Not Allowed'})};
  let body={};try{body=JSON.parse(event.body||'{}');}catch{return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'JSON 格式错误'})};}

  if(body.action==='challenge'){
    if(!checkAnswerSet(body.tier,body.answers))return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'答案不完整'})};
    return {statusCode:200,headers,body:JSON.stringify({ok:true,...makeChallenge(body.tier,body.answers)})};
  }
  if(body.action==='unlock'){
    if(!checkAnswerSet(body.tier,body.answers))return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'答案不完整'})};
    const digest=answerDigest(body.tier,body.answers);
    if(!verifyToken(body.token,body.mathAnswer,digest))return {statusCode:403,headers,body:JSON.stringify({ok:false,error:'验证未通过'})};
    const r=scoreAnswers(body.tier,body.answers);
    if(r.error)return {statusCode:400,headers,body:JSON.stringify({ok:false,error:r.error})};
    return {statusCode:200,headers,body:JSON.stringify({ok:true,report:r.report})};
  }
  return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'未知操作'})};
};

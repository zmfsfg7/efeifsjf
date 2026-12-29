const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const store = {
  get(key, fallback){try{return JSON.parse(localStorage.getItem('ideaStudio_'+key)) ?? fallback}catch{return fallback}},
  set(key,val){localStorage.setItem('ideaStudio_'+key,JSON.stringify(val))}
};
let works = store.get('works',[]), tasks = store.get('tasks',[]), currentIdeaType='content', writingStyle='自然真诚', libraryFilter='all';
const names={home:'工作台',chat:'AI 智能对话',ideas:'灵感生成器',writing:'文案助手',planner:'生活规划',quiz:'趣味测试',library:'我的创作'};
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function go(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===page));$('#pageCrumb').textContent=names[page]||'工作台';$('#sidebar').classList.remove('open');if(page==='home')updateStats();if(page==='planner')renderTasks();if(page==='library')renderLibrary();window.scrollTo({top:0,behavior:'smooth'})}
$$('[data-page]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();go(el.dataset.page)}));
$$('[data-go]').forEach(el=>el.addEventListener('click',()=>go(el.dataset.go)));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#themeBtn').addEventListener('click',()=>{document.body.classList.toggle('light-mode');toast('已切换显示主题')});
function updateStats(){$('#statWorks').textContent=works.length;$('#statPlans').textContent=tasks.length}
function saveWork(type,title,content){works.unshift({id:Date.now()+Math.random(),type,title,content,date:new Date().toLocaleDateString('zh-CN')});store.set('works',works);updateStats();toast('已保存到我的创作')}
function answerFor(q){
 const s=q.toLowerCase();
 if(/短视频|选题|视频/.test(s))return '可以从这几个方向开始：\\n1. 一天体验一种新习惯\\n2. 大学生低成本生活技巧\\n3. 一个常见误区的实测\\n4. 校园里容易被忽略的小角落\\n5. 用 60 秒讲清一个知识点\\n\\n建议先选你最熟悉的方向，做一个 30–60 秒的小样，再根据反馈调整。';
 if(/学习|效率|复习|考试/.test(s))return '可以试试“目标拆解 + 专注时段 + 复盘”的方法：\\n1. 把今天最重要的任务写成一个明确动作。\\n2. 专注 25 分钟，中间休息 5 分钟。\\n3. 先完成最难的一小步，降低启动阻力。\\n4. 结束后用 3 分钟记录进度和卡点。\\n\\n不要只安排时长，也要明确每个时段要产出什么。';
 if(/周末|活动|出去|玩/.test(s))return '给你几个轻松的周末灵感：\\n1. 城市漫步：选一条没走过的街区路线。\\n2. 主题咖啡馆：带一本书或相机。\\n3. 朋友交换局：每个人带一件闲置好物。\\n4. 微型挑战：一天学会一道新菜。\\n5. 公园野餐：准备简单食物和小游戏。\\n\\n可以按预算、天气和同行人数再筛选。';
 if(/文案|写作|标题/.test(s))return '写作可以先搭一个简单结构：\\n• 开头：用一个场景、问题或具体细节吸引注意。\\n• 主体：围绕 2–3 个重点展开，每段只表达一个意思。\\n• 结尾：给出行动建议、总结或一句有记忆点的话。\\n\\n如果你告诉我用途、主题和语气，我可以帮你整理一份初稿框架。';
 if(/创业|赚钱|项目/.test(s))return '可以先从“具体人群的高频小麻烦”寻找机会：校园二手物品整理、活动摄影预约、课程资料索引、兴趣社群活动策划等。先访谈 5 位潜在用户，确认他们是否真的需要，再做最小可用版本，不必一开始就投入很多成本。';
 if(/你好|嗨|在吗/.test(s))return '你好呀！今天想探索什么新点子？你可以让我帮你整理思路、寻找选题、搭建计划，或者写一份文案初稿。';
 return '这是一个值得继续探索的问题。建议先把它拆成三个部分：\\n1. 你希望达到什么结果？把目标写得具体一些。\\n2. 当前最大的限制是什么？例如时间、预算、经验或资源。\\n3. 下一步最小可执行动作是什么？\\n\\n你也可以补充背景、对象和期望效果，我会根据本地示例知识库给出更贴近主题的思路。';
}
function addMessage(text,isUser=false){const row=document.createElement('div');row.className='message '+(isUser?'user':'assistant');const av=document.createElement('div');av.className='mini-avatar';av.textContent=isUser?'我':'✦';const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=text;row.append(av,bubble);$('#chatMessages').append(row);$('#chatMessages').scrollTop=$('#chatMessages').scrollHeight}
function sendChat(text){if(!text.trim())return;addMessage(text,true);$('#chatInput').value='';setTimeout(()=>addMessage(answerFor(text)),280)}
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();sendChat($('#chatInput').value)});
$$('.suggestion').forEach(b=>b.addEventListener('click',()=>sendChat(b.textContent)));
$('#clearChat').addEventListener('click',()=>{$('#chatMessages').innerHTML='';addMessage('对话已清空。新的想法可以从这里开始！');});
$$('#ideaTypes .choice').forEach(b=>b.addEventListener('click',()=>{ $$('#ideaTypes .choice').forEach(x=>x.classList.remove('active'));b.classList.add('active');currentIdeaType=b.dataset.type;}));
$('#ideaCount').addEventListener('input',e=>$('#ideaCountLabel').textContent=e.target.value+' 个');
const ideaTemplates={
 content:[['把复杂知识讲简单','选择一个常见但容易被误解的知识点，用生活化比喻解释。'],['一周微型挑战','围绕主题设计连续 7 天的小挑战，每天记录一个变化。'],['真实体验记录','亲自体验一种方法或产品，用过程、感受和结果组成内容。'],['新手避坑清单','整理初学者最容易遇到的 5 个问题，并给出解决办法。'],['一分钟灵感卡','每期只分享一个观点、一条技巧或一个有趣事实。'],['幕后故事','记录一件事情从准备到完成的过程，突出真实细节。']],
 activity:[['主题交换派对','参与者围绕主题交换物品、技能或故事，设置轻量互动环节。'],['城市探索路线','设计一条低预算路线，加入拍照点、打卡任务和小彩蛋。'],['技能快闪课堂','每个人用 10 分钟分享一项能马上学会的小技能。'],['无手机社交时段','设计桌游、问答和合作任务，让参与者专注线下交流。'],['创意市集','邀请不同兴趣的人展示手作、旧物或原创作品。']],
 business:[['校园闲置循环站','把闲置物品分类展示，提供预约、交换和信用评价流程。'],['兴趣活动搭子','按运动、摄影、阅读等兴趣组织小规模线下活动。'],['轻量学习陪跑','提供目标打卡、同伴互助和阶段复盘服务。'],['本地生活攻略包','围绕新生、游客或新居民整理实用路线与清单。'],['技能互助平台','让用户用自己的技能交换他人的帮助。']],
 learning:[['费曼复述法','学完一个知识点后，用自己的话讲给完全不了解的人听。'],['错题主题归类','不只记录答案，还把错误归到概念、审题或计算等原因。'],['间隔复习卡片','把知识拆成小卡片，按间隔重复安排复习。'],['项目式学习','围绕一个小作品学习知识，让学习结果可展示。'],['专注冲刺块','每次只设定一个可交付的小目标，完成后短暂休息。']]
};
let lastIdeas=[];
function generateIdeas(){const topic=$('#ideaTopic').value.trim()||'日常生活';const count=Number($('#ideaCount').value);const pool=ideaTemplates[currentIdeaType];lastIdeas=Array.from({length:count},(_,i)=>{const t=pool[i%pool.length];return {title:topic+' · '+t[0],desc:t[1]+' 可以先围绕“'+topic+'”做一个小规模尝试，再根据反馈迭代。'};});const box=$('#ideaResults');box.className='idea-results';box.innerHTML='';lastIdeas.forEach((idea,i)=>{const item=document.createElement('div');item.className='idea-item';const num=document.createElement('span');num.className='idea-num';num.textContent=String(i+1).padStart(2,'0');const content=document.createElement('div');const b=document.createElement('b');b.textContent=idea.title;const p=document.createElement('p');p.textContent=idea.desc;content.append(b,p);item.append(num,content);box.append(item)});}
$('#generateIdeas').addEventListener('click',generateIdeas);
$('#saveIdeas').addEventListener('click',()=>{if(!lastIdeas.length)return toast('请先生成灵感');lastIdeas.forEach((x,i)=>saveWork('idea',x.title,x.desc));});
$$('#writingStyles .choice').forEach(b=>b.addEventListener('click',()=>{$$('#writingStyles .choice').forEach(x=>x.classList.remove('active'));b.classList.add('active');writingStyle=b.dataset.style}));
function makeCopy(){const type=$('#writingType').value,topic=$('#writingTopic').value.trim()||'这次想分享的主题',style=writingStyle;let opening='',body='',ending='';
if(type==='朋友圈'){opening=style==='活泼有趣'?'最近解锁了一件新鲜事！':'想和大家分享一个最近的小发现。';body='关于「'+topic+'」，我有了一些新的感受。很多时候，值得记录的不只是结果，还有过程中那些细小但真实的瞬间。把它写下来，也算给这段经历留一个纪念。';ending='生活里总有一些小惊喜，愿我们都能保持好奇，继续发现美好。';}
else if(type==='活动宣传'){opening='把兴趣变成相遇，让想法在线下发生！';body='我们正在准备一场以「'+topic+'」为主题的活动。现场将设置轻松有趣的互动环节，欢迎带着好奇心和好心情加入。无论你是第一次参与，还是已经有相关经验，都能在这里找到属于自己的乐趣。';ending='期待与你见面，一起创造值得回忆的时刻。具体时间与地点请以活动通知为准。';}
else if(type==='演讲开场'){opening='各位老师、同学，大家好！';body='今天我想分享的主题是「'+topic+'」。在开始之前，我想请大家思考一个问题：当我们面对这个主题时，最先想到的是什么？也许每个人都有不同答案，而这些不同的视角，正是我们展开讨论的起点。';ending='接下来，我将从几个方面展开分享，希望能带给大家一些启发。谢谢大家。';}
else if(type==='申请说明'){opening='尊敬的老师 / 负责人：';body='您好！我希望就「'+topic+'」作出说明。结合目前的实际情况，我认真梳理了相关需求与具体安排，并认为这项申请具有明确的目的和可执行的计划。我也愿意按照相关要求积极配合后续工作。';ending='恳请您在方便时予以考虑。如需补充材料，我将及时完善。感谢您的理解与支持。';}
else if(type==='产品介绍'){opening='让需求更简单，让体验更进一步。';body='围绕「'+topic+'」，我们希望提供一种清晰、方便且容易上手的解决思路。它关注实际使用场景，尽量减少不必要的操作，让用户能够更专注于真正重要的事情。';ending='好的体验来自持续改进，欢迎提出意见与建议，帮助我们不断完善。';}
else{opening='本阶段围绕「'+topic+'」开展了相关学习与实践。';body='在这一过程中，我逐步梳理了核心概念，并尝试将知识点与实际场景联系起来。通过资料整理、任务实践和阶段复盘，我对重点内容有了更清晰的认识，同时也发现了需要进一步加强的部分。';ending='下一阶段将继续巩固基础、补齐不足，并通过具体实践检验学习效果。';}
return opening+'\\n\\n'+body+'\\n\\n'+ending+'\\n\\n（提示：这是一份可编辑初稿，请根据真实情况补充时间、地点、数据及个人经历。）';}
$('#makeWriting').addEventListener('click',()=>{const out=makeCopy();$('#writingOutput').value=out;$('#wordCount').textContent=out.replace(/\\s/g,'').length+' 字'});
$('#writingOutput').addEventListener('input',e=>$('#wordCount').textContent=e.target.value.replace(/\\s/g,'').length+' 字');
$('#copyWriting').addEventListener('click',async()=>{const v=$('#writingOutput').value;if(!v)return toast('还没有可复制的内容');try{await navigator.clipboard.writeText(v);toast('已复制到剪贴板')}catch{ $('#writingOutput').select();document.execCommand('copy');toast('已复制')}});
$('#saveWriting').addEventListener('click',()=>{const v=$('#writingOutput').value.trim();if(!v)return toast('请先生成或输入文案');saveWork('writing',$('#writingType').value+' · '+($('#writingTopic').value.trim()||'文案草稿'),v)});
$('#taskDate').value=new Date().toISOString().slice(0,10);
$('#addTask').addEventListener('click',()=>{const title=$('#taskTitle').value.trim();if(!title)return toast('请先填写目标名称');tasks.unshift({id:Date.now(),title,date:$('#taskDate').value,priority:$('#taskPriority').value,done:false});store.set('tasks',tasks);$('#taskTitle').value='';renderTasks();updateStats();toast('目标已添加')});
function renderTasks(){const list=$('#taskList');$('#taskCount').textContent=tasks.length+' 项任务';const done=tasks.filter(t=>t.done).length,pct=tasks.length?Math.round(done/tasks.length*100):0;$('#taskProgressText').textContent='完成 '+pct+'%';$('#taskProgressNum').textContent=done+'/'+tasks.length;$('#taskProgressBar').style.width=pct+'%';list.innerHTML='';if(!tasks.length){list.className='task-list empty-state';list.innerHTML='<div class="empty-icon">◷</div><b>计划从第一步开始</b><p>添加一个目标，建立自己的行动清单。</p>';return}list.className='task-list';tasks.forEach(t=>{const row=document.createElement('div');row.className='task-row'+(t.done?' done':'');const cb=document.createElement('input');cb.type='checkbox';cb.checked=t.done;cb.addEventListener('change',()=>{t.done=cb.checked;store.set('tasks',tasks);renderTasks();updateStats()});const name=document.createElement('span');name.className='task-name';name.textContent=t.title;const date=document.createElement('span');date.className='task-meta';date.textContent=t.date||'未设日期';const pri=document.createElement('span');pri.className='priority '+t.priority;pri.textContent=t.priority;const del=document.createElement('button');del.className='delete-task';del.textContent='×';del.addEventListener('click',()=>{tasks=tasks.filter(x=>x.id!==t.id);store.set('tasks',tasks);renderTasks();updateStats()});row.append(cb,name,date,pri,del);list.append(row)})}
const quizQuestions=[{q:'遇到一个新问题时，你通常会？',a:['先搜集资料，弄清来龙去脉','马上动手试试看','找人讨论，碰撞想法','先安静思考，形成自己的判断'],v:[0,1,2,3]},{q:'哪种环境最容易激发你的灵感？',a:['图书馆或安静的空间','热闹、有变化的地方','和朋友一起交流','散步或独处的时候'],v:[0,1,2,3]},{q:'做一件新事情，你更在意？',a:['逻辑清晰、步骤可靠','过程有趣、充满尝试','大家参与、一起完成','表达独特、符合内心'],v:[0,1,2,3]},{q:'你更喜欢哪种创作方式？',a:['整理信息，搭建知识框架','快速制作原型，不断调整','合作分工，集思广益','写作、绘画或自由表达'],v:[0,1,2,3]},{q:'完成作品后，你最期待？',a:['它准确、有条理、能解决问题','它新颖、有趣、令人惊喜','它得到回应，带来连接','它真实表达了自己的想法'],v:[0,1,2,3]}];
let qi=0,score=[0,0,0,0];
function renderQuiz(){const q=quizQuestions[qi];$('#quizStep').textContent=String(qi+1).padStart(2,'0')+' / 05';$('#quizBar').style.width=((qi)/5*100)+'%';const box=$('#quizContent');box.innerHTML='';const h=document.createElement('h2');h.textContent=q.q;const p=document.createElement('p');p.textContent='选择最接近你真实想法的一项';const opts=document.createElement('div');opts.className='quiz-options';q.a.forEach((a,i)=>{const b=document.createElement('button');b.className='quiz-option';b.textContent=a;b.addEventListener('click',()=>{score[q.v[i]]++;qi++;if(qi<5)renderQuiz();else showQuizResult()});opts.append(b)});box.append(h,p,opts)}
function showQuizResult(){const labels=['理性架构型','行动探索型','连接协作型','内省表达型'],descs=['你擅长整理信息、发现结构，适合从分析和规划中找到突破口。','你喜欢边做边学，快速尝试能让你获得能量，适合用小实验验证想法。','你容易从交流中获得启发，合作、分享和共同创造是你的优势。','你重视内在感受与独特表达，独处、观察和沉淀能帮助你形成深度创意。'];const max=Math.max(...score),idx=score.indexOf(max);$('#quizStep').textContent='05 / 05';$('#quizBar').style.width='100%';$('#quizContent').innerHTML=`<div class="quiz-symbol">✦</div><div class="eyebrow">YOUR CREATIVE STYLE</div><h2>你是「${labels[idx]}」</h2><div class="quiz-result">${descs[idx]}</div><p>这只是轻松的自我探索结果，不代表专业心理或职业测评。</p><button class="primary-btn" id="restartQuiz">再测一次 ↻</button>`;$('#restartQuiz').addEventListener('click',()=>{qi=0;score=[0,0,0,0];$('#quizBar').style.width='0';renderQuiz()})}
$('#startQuiz').addEventListener('click',()=>{qi=0;score=[0,0,0,0];renderQuiz()});
$$('.filter').forEach(b=>b.addEventListener('click',()=>{$$('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');libraryFilter=b.dataset.filter;renderLibrary()}));
function renderLibrary(){const grid=$('#libraryGrid');const filtered=works.filter(w=>libraryFilter==='all'||w.type===libraryFilter);$('#libraryCount').textContent=filtered.length+' 份作品';grid.innerHTML='';if(!filtered.length){grid.innerHTML='<div class="empty-state library-empty"><div class="empty-icon">▣</div><b>这里还空空的</b><p>生成灵感或文案后，点击保存即可收藏。</p></div>';return}filtered.forEach(w=>{const card=document.createElement('article');card.className='library-card';const kind=document.createElement('span');kind.className='kind';kind.textContent=w.type==='idea'?'IDEA / 灵感':'WRITING / 文案';const h=document.createElement('h3');h.textContent=w.title;const p=document.createElement('p');p.textContent=w.content;const foot=document.createElement('div');foot.className='library-card-foot';const date=document.createElement('span');date.textContent=w.date;const del=document.createElement('button');del.textContent='删除';del.addEventListener('click',()=>{works=works.filter(x=>x.id!==w.id);store.set('works',works);renderLibrary();updateStats()});foot.append(date,del);card.append(kind,h,p,foot);grid.append(card)})}
updateStats();

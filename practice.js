// 题材卡与手作研习室。只在本机存放练习进度，模型沿用原工坊的 IndexedDB。
;(()=>{
const storyData=[
['年年有余','娃娃为什么要抱一尾鲤鱼？','新年里，大人盼着粮仓装满，来年还有余粮。鱼与余同音，娃娃把鲤鱼抱进怀里，也就把这份盼头抱在了手上。','两条手臂向怀里弯，给鱼肚留出位置。','在鱼身上铺朱红，鱼鳞边缘点一点金黄。','用一尾鱼，送出对来年丰足的祝愿。','抱鱼'],
['荷韵童心','她捧着荷花，在看什么？','池边的孩子捧起荷花，生怕碰坏花瓣。这个练习借荷与和的谐音，讲的是一家人和和美美的愿望。','手掌托住花底，让花瓣向外舒展。','先铺青绿的衣裳，再给花瓣点一抹粉。','用轻轻托花的动作表现珍惜与和美。','托荷'],
['福寿安康','寿桃要送给谁？','过寿这天，戴虎帽的娃娃把寿桃捧到长辈跟前。桃子是长寿的祝福，双手端稳的姿势也让人看出孩子的郑重。','双手向上托，桃身捏圆，桃尖轻轻收拢。','先画桃身的浅色，再将桃尖染红。','给长辈送上一份健康长寿的心意。','捧桃']]
window.shapeStory=(k,back=true)=>{
 const [name,title,story,form,color,meaning,verb]=storyData[k]
 openBox('挑个形，听个故事',`<div class="shapeRead"><div data-theme="${k}" class="figure"><small>教学示意图</small></div>
 <div class="shapeNotes"><small>0${k+1}　/　${name}　　${verb}</small><h3>${title}</h3><p>${story}</p>
 <dl>${['形','色','意'].map((s,i)=>'<dt>'+s+'</dt><dd>'+[form,color,meaning][i]+'</dd>').join('')}</dl>
 <div class="row"><button class="primary" id="startClay">动手捏${verb.slice(1)} →</button><button class="chip" id="seeClay">看师傅示范</button><button id="another">换个题材</button></div></div></div>
 <small>工坊创编的题材小故事。手作从揉泥起步，完成后可写下自己的祝福。</small>`,true)
 $('#startClay').textContent='捏一件「'+name+'」'
 $('#startClay').onclick=()=>clay.open(0,k)
 $('#seeClay').onclick=()=>clay.open(0,k,null,true)
 $('#another').onclick=()=>clay.choose()
}
window.shapeClue=(k,l)=> k<3 ? '<div class="clue">'+ storyData[k][l>=10?4:l>=1&&l<10?3:5]+'</div>':''
})();

$('.hero .primary').onclick=()=>clay.choose()
$('.hero .primary').textContent='挑个形，亲手捏　→'
$('.hero p').textContent='第一次认识泥人张？先听一段故事，再跟着泥师傅捏出故事里的人。'
$('.moreClay b').textContent='从泥团起稿'
;(()=>{
const $=s=>document.querySelector(s)
const key='clay_practice_v1'
const skills=['揉压','随形','细刻','敷彩','接泥','堆泥','压凹','拖拽','削平','收拢','刻线','起脊','抹平','压纹','剔刻']
const models=[
 ['泥球','从头起稿','从侧面推轮廓，再转回正面看宽窄。',0],
 ['素头坯','五官练习','把鼻梁两边压低一点，眉弓就会显得突出。',0],
 ['戏装头像','眉眼练习','顺着眉尾提起的方向，推高一点眉弓。',0],
 ['戏装全身','衣纹练习','放大袖口，沿手肘弯折的方向走刀。',0],
 ['童子面坯','童颜练习','轻堆面颊，留住下巴的圆润，再从侧面看笑肌。',30],
 ['老者面坯','神态练习','让额纹在眉心收住，眼尾的细纹顺着笑意散开。',70]]
const kit=[
 ['指腹','堆泥','用指腹托起一小块泥，缓缓向外推。','把笔径调大，在两颊轻点几次，转到侧面看起伏。',0,48,32,16,0],
 ['圆头棒','压凹','用圆端向里压，给眼窝留出深浅。','落笔短一些，左右各压三次，观察眉弓下的阴影。',1,27,24,27,0],
 ['平头竹刀','削平','用刀面贴住泥坯，顺势压平凸处。','在颧骨外侧拖一小段，让面颊有明暗转折。',3,38,39,41,0],
 ['湿笔','抹平','用微湿的笔腹把接缝慢慢扫开。','低力度扫过硬边，看刀痕逐渐变浅。',7,35,36,19,0],
 ['彩笔','敷彩','蘸少量颜色，一层一层罩染。','在色盘里挑色，轻扫两遍，比较颜色的深浅。',9,22,24,10,0],
 ['双齿刀','压纹','沿衣褶行刀，一次压出两道并行的浅纹。','先放大袖口再横向走刀，让两条槽之间保留一道脊。',5,18,26,15,30],
 ['尖头竹刀','剔刻','用刀尖起笔，沿皱纹由浅入深，再轻轻收刀。','在眼尾短拖，观察细槽边缘的起伏。数位笔可控制轻重。',5,10,38,32,70]]
let storeOK=true,counts={},selected=0,tool=0
try{counts=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{storeOK=false}
const xp=()=>skills.filter(k=>counts[k]===3).length*10
const rank=()=>xp()>=70?'精雕':xp()>=30?'进阶':'入门'
const line=()=>xp()>=70?'已解锁所有坯体和工具':xp()>=30?'还差 '+(70-xp())+' 点解锁老者面坯与尖头竹刀':'还差 '+(30-xp())+' 点解锁童子面坯与双齿刀'
const stats=()=>rank()+'　'+xp()+' 点　'+(storeOK?'本机记录':'仅当前页面')
function hit(name){
 if(!skills.includes(name)||counts[name]===3)return ''
 const old=xp()
 counts[name]=(counts[name]||0)+1
 try{localStorage.setItem(key,JSON.stringify(counts));storeOK=true}catch{storeOK=false}
 const n=xp()
 const note=(name+' '+counts[name]+'/3')+(n===old?'':n===30?'　+10 · 已解锁童子面坯和双齿刀':n===70?'　+10 · 已解锁老者面坯和尖头竹刀':'　+10　共 '+n+' 点')
 let footer=$('.atelier .foot3 span')
 if(footer)footer.textContent='手作研习室　'+note
 refresh();return note
}
const root=document.createElement('section')
root.id='bench'
root.className='wrap'
$('#craft').after(root)
$('nav a[href="#craft"]').insertAdjacentHTML('afterend','<a href="#bench">手作研习室</a>')
root.innerHTML=`<div class="heading"><h2>手作研习室</h2><span>给想自己造型、反复练手的你</span><button id="mySkill">查看练习记录 ↗</button></div>
 <div class="practiceStage"><div class="sculptLook"><img alt="起稿预览"><small>三维坯体</small><h3></h3><p></p></div>
 <div class="practiceRight"><div class="practiceRank"><strong></strong><button id="trackSkills">成长路线 ↗</button></div><div class="practiceMeter"><b></b></div><p id="unlockLine"></p>
 <label>01　选一件坯体</label><div id="modelChoices"></div>
 <label>02　挑一把工具</label><div id="toolChoices"></div>
 <p id="handHint"></p>
 <div class="practiceGo"><button id="studioStart" class="primary">开始自由创作 →</button><button id="continueStudio">继续存稿</button><button id="toolGuide">线下怎么用？</button></div>
 </div></div>
 <div class="practiceExtra"><p>从整团泥自由雕刻，随时换工具。想把几块泥接成一件作品？</p><button id="joinPractice">试试接泥与盘条 ↗</button></div>`
function pick(which,i){
 const list=which==='model'?models:kit
 if(list[i].at(-1)>xp()){records();return}
 if(which==='model')selected=i;else tool=i
 refresh()
}
function refresh(){
 const m=models[selected],q=kit[tool]
 const el=$('.sculptLook img')
 if(el.dataset.id!==String(selected)){el.src=window.localImages['study'+selected]||'archive/study'+selected+'.jpg';el.dataset.id=selected;el.alt=m[0]+'三维模型'}
 $('.sculptLook small').textContent='0'+(selected+1)+'　/　'+m[1]
 $('.sculptLook h3').textContent=m[0];$('.sculptLook p').textContent=m[2]
 $('.practiceRank strong').textContent=stats()
 $('.practiceMeter b').style.width=Math.min(100,xp()/70*100)+'%';$('#unlockLine').textContent=line()
 for(const [which,list,idx] of [['model',models,selected],['tool',kit,tool]]){
  const target=$('#'+which+'Choices')
  target.innerHTML=list.map((r,i)=>'<button data-i="'+i+'" aria-pressed="'+(i===idx)+'" class="'+(r.at(-1)>xp()?'notYet':'')+'">'+r[0]+(r.at(-1)>xp()?'<small>'+r.at(-1)+' 点</small>':'')+'</button>').join('')
  target.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>pick(which,i))
 }
 $('#handHint').textContent=q[1]+'　'+q[3]
 let saved=false;try{saved=!!localStorage.getItem('operaStudy1saved'+selected)}catch{}
 $('#continueStudio').hidden=!saved
}
function records(){
 openBox('我的手作练习',`<div class="recordIntro"><b>${stats()}</b><p>一种手法练满 3 笔，首次获得 10 点。示范、转动和重复刷同一种手法不再加分。点数记录练习经历，不评价作品好坏。</p></div>
 <div class="learnPath">${[[0,'从泥团开始','泥球、素头坯和戏装练习可直接用'],[30,'练习童颜','童子面坯和双齿刀'],[70,'刻画老者','老者面坯和尖头竹刀']].map(([n,r,s])=>'<div><small>'+(xp()>=n?'已解锁':n+' 点解锁')+'</small><h3>'+r+'</h3><p>'+s+'</p></div>').join('')}</div>
 <h3>已练手法</h3><div class="skillLines">${skills.map(k=>'<span>'+k+'<b>'+((counts[k]||0)===3?'完成':(counts[k]||0)+' / 3')+'</b></span>').join('')}</div>
 <p>随形、揉压和细刻可在跟练时积累。进入研习室，从指腹堆泥、圆头棒压凹和平头竹刀削平开始，三种手法各练三笔即可进阶。</p>
 <div class="row"><button class="primary" id="returnBench">去研习室 →</button></div>`,true)
 $('#returnBench').onclick=()=>{modal.close();location.hash='bench';root.scrollIntoView()}
}
function explain(){
 let q=kit[tool]
 openBox(q[0]+'怎么用？',`<div class="guideTool"><h3>实物动作</h3><p>${q[2]}</p><h3>在屏幕上试试</h3><p>${q[3]}</p><p>起始笔径 ${q[5]}　力度 ${q[6]}%　硬度 ${q[7]}%</p><p>使用支持压感的数位笔可改变轻重。鼠标用力度滑杆控制。屏幕能表现泥面起伏，无法传递阻力、湿度和触感。</p><button class="primary" id="useKit">带着${q[0]}开始 →</button></div>`)
 $('#useKit').onclick=()=>begin(false)
}
function begin(resume){return window.launchPro(selected,resume,tool)}
$('#studioStart').onclick=()=>begin(false)
$('#continueStudio').onclick=()=>begin(true)
$('#joinPractice').onclick=()=>clay.open(0,3)
$('#toolGuide').onclick=explain
$('#mySkill').onclick=$('#trackSkills').onclick=records
$('#masterStage').addEventListener('close',refresh)
window.practice={kit,models,xp,rank,hit,refresh,records}
refresh()
if(location.hash==='#bench')requestAnimationFrame(()=>root.scrollIntoView())
})();
;[0,1,2,3,4,5].forEach(k=>{window.localImages['study'+k]??='archive/study'+k+'.jpg'})

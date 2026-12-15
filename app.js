const $=s=>document.querySelector(s),modal=$('#modal'),helper=$('#helper')
const names=['揉泥','塑形','刻画','阴干','彩绘'],pos=i=>'--pos:'+i%3*50+'% '+(i>2?100:0)+'%'
$('#steps').innerHTML=names.map((n,i)=>`<button class="tile" style="${pos(i)}" onclick="choose(${i})"><b>0${i+1}</b><strong>${n}</strong><span>↗</span></button>`).join('')
const tips=[
'揉压让泥料软硬均匀，减少藏在泥里的气泡。试着从不同方向用力。',
'先看头身比例，再看姿态。头大一点显得稚气，歪一歪头，像在听鱼儿说话。',
'眉眼与嘴角要互相呼应。试试让眼尾弯起来，再给嘴角添一点笑意。',
'泥坯内外干燥速度相差太大，容易开裂。让水分慢慢散去，才能保住细节。',
'先铺大色块，再描小花纹。想让鲤鱼更醒目，可以用冷色衣裳衬暖色的鱼。']
const palette=['#b93222','#e56c24','#d89b2a','#347f73','#304b78','#784363'],colors=['朱砂','橘红','藤黄','石绿','花青','紫棠']
let step=-1,clock

const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function openBox(title,body,wide=false){
 clearInterval(clock)
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="top"><h2>${title}</h2><button aria-label="关闭" onclick="modal.close()">×</button></div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclose=()=>{clearInterval(clock);step=-1}
for(const box of [modal,helper])box.onclick=e=>{if(e.target===box){let r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}}
function story(){location.hash='history'}
function about(){openBox('资料与说明',`<p>本作品为非遗体验概念原型。首页和工序配图由 AI 生成，三种题材为教学示意，并非馆藏实物。五步体验简化了选泥、制坯、干燥及施彩等实际工序，时间经过压缩。</p><p>泥师傅将泥坯与程序生成的三维教学轮廓进行局部比对，并结合本地规则给出提示。作品保存在当前浏览器，不上传服务器。</p><h3>延伸阅读 · 中国非物质文化遗产网</h3><p><a target="_blank" rel="noopener" href="https://www.ihchina.cn/project_details/14039.html">泥塑（天津泥人张） ↗</a></p><p><a target="_blank" rel="noopener" href="https://www.ihchina.cn/project_details/29506.html">《非遗里的中国》天津篇 ↗</a></p>`)}
function guide(){clay.guide()}
function start(i=0,theme=0){clay.open(0,theme)}
function gallery(){clay.gallery()}
function answer(q){
 const extra=teach(q);if(extra)return extra
 
 if(/来历|历史|谁|张明山|起源|哪儿|多久|背景/.test(q))return '清代道光年间，天津的张明山因捏塑人物出神入化，得了“泥人张”的称呼。后来几代人把这门手艺传了下来。'
 if(/鲤|鱼|寓意|祝福/.test(q))return '鱼和余同音，娃娃抱着鱼，寄托着年年有余、日子丰足的愿望。'
 let k=[/揉|泥料|气泡/,/塑形|姿态|比例|脸型/,/眼|表情|笑|刻画|传神/,/阴干|晒|裂|干燥/,/上色|彩绘|配色|颜色/].findIndex(r=>r.test(q))
 if(k>=0)return tips[k]
 if(/流程|步骤|怎么|工序|体验/.test(q))return '这次咱们分五步做：'+names.join('、')+'。从首页点击“开始体验”，就能跟着做。'
 if(/作品|下载|保存/.test(q))return '彩绘完成后给作品取名，点击收藏，再到“我的作品”下载图片。'
 return '这个问题我还答不上来。可以问我泥人张的来历、抱鱼的寓意，或是某道工序的做法。'
}
function chat(){
 const questions=[clay.active()?'现在怎么做？':step>=4?'点评我的配色':step>=0?'现在怎么做？':'有哪些工序？',clay.active()?'怎样转到背面？':'为什么抱鱼？',clay.active()?'怎么抹平接缝？':'泥塑有哪些工序？','泥人张是谁？','如何避免开裂？']
 helper.innerHTML=`<div class="top"><h2>泥师傅</h2><button onclick="helper.close()" aria-label="关闭问答">×</button></div><small>本地智能导览 · 预设知识问答</small><div id="messages"></div><div class="row">${questions.map(q=>`<button class="chip">${q}</button>`).join('')}</div><form><input maxlength="120" placeholder="问问泥师傅…" aria-label="输入问题"><button class="primary">发送</button></form>`
 const m=$('#messages'),input=$('form input')
 function add(t,user){let p=document.createElement('p');p.className=user?'user':'reply';p.textContent=t;m.append(p);m.scrollTop=m.scrollHeight}
 function send(q){if(q.trim()){add(q,true);add(answer(q));input.value=''}}
 helper.showModal();add('你好呀！'+(step>=0&&step<5?'正在练习'+names[step]+'吧。'+tips[step]:'我是泥师傅，陪你聊聊津门彩塑。'))
 helper.querySelectorAll('.chip').forEach(b=>b.onclick=()=>send(b.textContent))
 $('form').onsubmit=e=>{e.preventDefault();send(input.value)}
}
let sound,loop,index=0
$('#music').onclick=async function(){
 if(!sound)sound=new AudioContext()
 const on=this.classList.toggle('active')
 this.title=on?'关闭音乐':'开启音乐';this.setAttribute('aria-label',this.title)
 if(!on){clearInterval(loop);return sound.suspend()}
 await sound.resume()
 function note(){
 const f=[293.66,440,493.88,587.33,0,493.88,440,392,329.63,392,440,0,293.66,329.63,261.63,0][index++%16]
 if(!f)return
 const a=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime
 a.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.07,t+.03);v.gain.exponentialRampToValueAtTime(.0001,t+2)
 a.connect(v).connect(sound.destination);a.start();a.stop(t+2)
 }
 note();loop=setInterval(note,670)
}
function nav(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash===(location.hash||'#home')))}
window.onhashchange=nav;nav()
const themes=[
{name:'年年有余',item:'鲤鱼',wish:'岁岁欢喜，年年有余',scheme:[0,4,1],notes:[
[52,24,'眉眼','笑意藏在眼尾','先遮住娃娃的嘴。弯成月牙的眼睛和鼓起的脸颊，已经把笑意传了出来。刻画时让眼尾的弧度跟着嘴角走。'],
[68,42,'衣纹','红衣上的小金花','看衣襟转折的地方，花纹也顺着褶皱转过去。画纹样时试着沿衣边落笔，给一大片红留一点呼吸。'],
[47,52,'鲤鱼','怀里抱着好年景','“鱼”与“余”同音。鱼头朝上，孩子低下头来，一人一鱼像在悄悄说话。试着让自己的泥偶也歪一歪头。']]},
{name:'荷韵童心',item:'荷花',wish:'心似莲开，清欢常在',scheme:[3,4,6],notes:[
[60,23,'神态','好奇地抬起头','一双睁大的眼睛，加上一点点歪头的姿态，让人想知道她看见了什么。刻画时试试睁眼和眯眼两种神情。'],
[69,42,'配色','青绿衬出一抹粉','青绿衣襟与荷叶颜色相近，花瓣就成了最明亮的地方。上色时用相近的冷色铺底，再点上暖色。'],
[55,53,'荷花','把夏天捧在手里','这个题材取荷与和的谐音，寄托和美的祝愿。看看她的小手，指尖轻贴花瓣，让人感觉她格外珍惜这朵花。']]},
{name:'福寿安康',item:'寿桃',wish:'福寿安康，笑口常开',scheme:[4,0,6],notes:[
[53,13,'虎帽','小老虎也有表情','虎帽上的圆眼睁得大大的，娃娃却笑眯了眼。两种表情放在一起，显得格外俏皮。'],
[43,67,'衣饰','深底上开出小花','深蓝的衣裳托住鲜艳的裤子和金色的帽子。试着用细笔蘸一点浅色，在深色衣边添一排小花。'],
[61,49,'寿桃','捧给长辈的心意','桃子在这里寄托长寿安康的祝愿。孩子用两只手把它捧在胸前，送礼的郑重和喜悦都在这个动作里。']]}]
palette.push('#dc7583','#faf0c7');colors.push('桃红','米白')
let current=0,ex=0
function hero(i){
 current=(i+3)%3
 $('.hero').dataset.theme=current
 $('.caption').innerHTML=themes[current].name+'<b>津</b>'
 $('#dots').innerHTML=themes.map((t,k)=>`<button aria-label="${t.name}" aria-pressed="${k===current}" onclick="hero(${k})"></button>`).join('')
}
function inspectHero(){showEx(current);location.hash='exhibit';$('#exhibit').scrollIntoView()}
function showEx(i,k=0){
 ex=i;let t=themes[i],p=t.notes[k]
 $('#display').dataset.theme=i
 $('#display').innerHTML=t.notes.map(([x,y,n],j)=>`<button aria-pressed="${k===j}" aria-label="赏析${n}" style="left:${x}%;top:${y}%" onclick="showEx(${i},${j})">＋</button>`).join('')
 $('#tabs').innerHTML=themes.map((v,j)=>`<button aria-pressed="${i===j}" onclick="showEx(${j})">${v.name}</button>`).join('')
 $('#detail').innerHTML=`<div class="tag">细读 · ${p[2]}</div><h2>${p[3]}</h2><p>${p[4]}</p><div class="row">${t.notes.map((n,j)=>`<button class="chip" aria-pressed="${j===k}" onclick="showEx(${i},${j})">0${j+1} ${n[2]}</button>`).join('')}</div><button class="primary" onclick="start(1,${i})">制作「${t.name}」 ⟶</button>`
}
hero(0);showEx(0)
function choose(i=-1){clay.choose(i)}
function teach(q){return clay.answer(q)}
const questions=[
['泥人张的创始人是谁？',['张景祜','张明山','张玉亭'],1,'清代道光年间，天津的张明山以捏塑人物出名。'],
['想让一个孩子看起来真的在笑，最该留意哪里？',['只把嘴画大','涂红整张脸','让眉眼和嘴角呼应'],2,'看看笑起来时眼尾的弧度和脸颊的变化，神情就藏在这些细节里。'],
['揉泥为什么不能急？',['让泥料软硬均匀','让泥料变得更干','使颜色更艳'],0,tips[0]],
['刚做好的泥坯放在哪里更合适？',['窗边暴晒','阴凉通风处','热风旁'],1,tips[3]],
['“年年有余”里，娃娃为什么抱着鱼？',['鱼与余谐音','表现水乡捕鱼','为了练习画鳞片'],0,'用鱼与余的谐音，传达对丰足生活的愿望。']]
function quiz(i=0,score=0){
 step=-1
 if(i===questions.length){openBox('识艺小考',`<div class="result"><h2>答对 ${score} / 5 题</h2><p>${score===5?'观察得真仔细！试着把这些发现用在下一件彩塑里。':'到展厅再看看表情与细节，随时可以再试一次。'}</p><div class="row"><button class="chip" onclick="quiz()">再试一次</button><button class="primary" onclick="choose()">去做泥人</button></div></div>`);return}
 const [q,a,c,info]=questions[i]
 openBox('识艺小考 · 0'+(i+1)+' / 05',`<h3>${q}</h3><div class="answers">${a.map(n=>`<button class="chip">${n}</button>`).join('')}</div><div id="explain"></div>`)
 document.querySelectorAll('.answers button').forEach((b,j)=>b.onclick=()=>{
 document.querySelectorAll('.answers button').forEach((btn,k)=>{btn.disabled=true;btn.style.opacity=1;btn.setAttribute('aria-pressed',k===c)})
 $('#explain').innerHTML=`<p>${j===c?'答对了！':'答案是「'+a[c]+'」。'}${info}</p><button class="primary" onclick="quiz(${i+1},${score+(j===c?1:0)})">${i===4?'查看结果':'下一题'} ⟶</button>`
 })
}


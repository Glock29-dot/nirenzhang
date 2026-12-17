window.localImages=window.localImages||{"a3":"archive/a3.jpg","a4":"archive/a4.jpg","a5":"archive/a5.jpg","a6":"archive/a6.jpg","afterView":"archive/afterView.png","beforeView":"archive/beforeView.png","h2":"archive/h2.png","h3":"archive/h3.jpg","ideal":"archive/ideal.png","p16":"archive/p16.png","p18":"archive/p18.jpg","p20":"archive/p20.png","p21":"archive/p21.png","p23":"archive/p23.jpg","p28":"archive/p28.jpg","p29":"archive/p29.png","p30":"archive/p30.png","p4":"archive/p4.jpg","p5":"archive/p5.png","p6":"archive/p6.jpg","p8":"archive/p8.jpg","p9":"archive/p9.png"};
const hall=(()=>{
const refs=[
 ['中国非物质文化遗产网 · 泥塑（天津泥人张）','https://www.ihchina.cn/project_details/14039.html'],
 ['澎湃新闻 · 邵文菁《抟泥塑人间》','https://m.thepaper.cn/newsDetail_forward_16389348'],
 ['中国工艺美术学会 · 守正出新 活态传承','https://www.cnacs.net.cn/19/202605/8254.html'],
 ['香港理工大学中国历史与文化研究中心 · 泥人张世家','https://www.polyu.edu.hk/rcchc/polyu-chinese-festival-main-page/2024_march_chinese-culture-festival/exhibition/zhang-yu/'],
 ['人民日报海外版 · 传统非遗焕新彩','https://art.people.com.cn/n1/2024/0222/c41426-40181147.html'],
 ['人民网 · 泥人张彩塑走进中国美术馆','https://culture.people.com.cn/n/2013/0922/c172318-22988403.html'],
 ['中国非物质文化遗产网 · 非遗里的中国天津篇','https://www.ihchina.cn/project_details/29506.html']
]
const people=[
 ['张明山','p4','创始人','以人为本的肖像','张明山像','18 岁便有了“泥人张”的名号。他在天津经营塑古斋，把戏台上的名角和身边的熟人，都塑成掌中可看的小像。','先把《余三胜戏装像》和《谭鑫培便装像》放在一起。前者的帽饰与髯口一下就把人带上了戏台，后者穿着便装，坐姿成了认出这个人的线索。','看肩膀。一个人是在端坐、歇脚，还是正要站起来？先把这个动作捏出来，最后再修眉眼。',1],
 ['张玉亭','p18','第二代','市井生活的瞬间','张玉亭像','张明山之子，少年时靠临摹父辈作品习艺。他既塑戏曲人物，也留意渔妇、卖糕人和吹糖艺人怎样生活。','他塑的黛玉来自梅兰芳的舞台扮相。换到街边的吹糖人，戏服和道具退去，鼓起的脸颊、收拢的双手和脚边的提篮就足以交代人物。','先试着做一次吹气的动作。用手感受两腮变鼓、嘴唇收紧的变化，再回工坊轻轻添泥。',1],
 ['张景祜','p28','第三代','让人物彼此呼应','张景祜与彩塑作品','他把塑像的经验带进美术院校与天津泥人张彩塑工作室。看他塑的一组人物，还可以读出人与人之间的关系。','《选花布》里，有人站着，有人坐着，手里的布料横过画面。若只看一个人，很难猜出大家正忙着什么。把人物放回一起，眼神和手势便连成了一件事。','做抱鱼娃娃时，想想孩子在看哪里。让下巴朝鱼的方向略收一点，双手顺着鱼身合拢。',1],
 ['张铭','a4','第四代','把力量藏进姿态','张铭（左）指导塑像','张景福之子。1959 年天津泥人张彩塑工作室成立后，他主持教学，将家传的本领教给更多学员。','《炉火正红》用一根长杆撑开画面。劳动者身体倾斜，双手紧握，长杆弯曲的方向让人感觉到重量。人物和工具共同讲述一个动作。','把泥坯转到侧面，让肩、手腕和怀里的物件真正接触。手臂贴住物件，才有抱紧它的感觉。',2],
 ['杨志忠','a6','第五代','从生活到文学','杨志忠创作现场','1959 年进入天津泥人张彩塑工作室，曾受张景祜和张铭亲授。他善于用细小的姿态和神情来讲故事。','《宝玉探晴雯》把两个人安排得很近。一人向前俯身，另一人的身形收拢。把注意力放在两人之间的距离和头部角度上，就能读出探望时难以说出口的话。','表现情绪时，不妨先只动头和肩。看看能否不改嘴角，就让同一张脸显出关切或羞怯。',2],
 ['张宇','h2','第六代','从传统里寻找当代语言','张宇像','泥人张世家第六代传人。他从古代人物、典籍与日常生活中寻找题材，也走进高校分享创作。','《孔子抚琴》取材于孔子向师襄学琴的故事。琴横在身前，身体却几乎不动。人物的安静，让观者把目光慢慢移到指尖和脸上。','收尾时先停一停。转一圈找出最能表现神情的角度，保留必要的细节，再决定哪里还需要添一笔。',3]
]
const works=[
 ['吹糖人',1,'p23','市井','一口气，能捏出来吗？','双手在嘴边合拢，身子低低蹲下，旁边放着提篮。沿着膝盖、手肘和嘴唇看一圈，再看鼓起的脸颊，就能感到他正屏着的一口气。'],
 ['余三胜戏装像',0,'p5','戏台','髯口垂下，戏便开场','从帽顶垂到胸前的长髯，把视线引向脸部。试着遮住戏装，看看神态还能不能让你感到角色的威严。'],
 ['谭鑫培便装像',0,'p6','肖像','名角卸了妆','一旁是小几，人物穿便装端坐。没有戏台上的盛装，肩膀的高低和手如何安放，反倒成了识人的线索。'],
 ['严仁波坐像',0,'p16','肖像','看一只搭在桌边的手','桌案上的物件占了不少空间，另一侧的坐像却一点也不显得小。沿着手臂看到桌面，人与身边的器物被连在一起。'],
 ['孙夫人试剑',0,'p8','戏台','一柄剑牵动几个人','先找出人物朝向，想象他们的视线在何处交会。衣袖和姿势把本来静止的群像拉进一场戏里。'],
 ['三娘教子',1,'p9','戏台','站着的人，跪着的人','几个人物高低错落，动作各不相同。观察较高的人物和孩子之间的斜线，便能体会这场家庭戏的紧张。'],
 ['梅兰芳《黛玉葬花》戏装像',1,'p20','戏台','把一段舞停在掌中','长裙与手中花锄朝不同方向延伸。先看身体重心落在哪里，再想象下一拍花锄会往哪里转。'],
 ['渔妇',1,'p21','市井','顺着绳子看重心','一条绳索拉起人物的手臂，身子朝另一侧倾斜。再看看身旁的孩子，画面里的力量和牵挂便有了不同的方向。'],
 ['选花布',2,'p29','市井','视线跟着布走','布料在几双手之间展开。站立与蹲坐形成高低层次，眼神和手势则把几个人联系起来。'],
 ['炉火正红',3,'a3','劳动','弯下去的长杆','先看长杆的曲线，再看反向倾斜的工人。杆端的一点红色，让人联想到没有被塑出来的高温炉火。'],
 ['宝玉探晴雯',4,'a5','文学','靠近，仍有距离','两个人挨得很近，头部却朝向不同的方向。衣服的灰蓝色调、收敛的手势，让这次探望格外安静。'],
 ['孔子抚琴',5,'h3','文学','听一件安静的彩塑','这件 2023 年的作品取材于孔子向师襄学琴的故事。观察琴的横线与长衣的竖线，人物的专注便在这一横一竖之间显现。']
]
const src=(i,label)=>`<a class="srcLink" target="_blank" rel="noopener noreferrer" href="${refs[i][1]}">${label||refs[i][0]} ↗</a>`
const pic=(key,alt)=>`<img loading="lazy" src="${window.localImages?.[key]||'archive/'+key+'.jpg'}" alt="${alt}">`
const artifact=(i)=>`<button class="pieceLink" onclick="hall.view(${i})">《${works[i][0]}》</button>`
const master=(m,i)=>`<section class="masterCard" id="master${i}"><figure>${pic(m[1],m[4])}<figcaption>${m[4]}</figcaption></figure><div class="masterCopy"><small>${m[2]}　·　${m[3]}</small><h3>${m[0]}</h3><p>${m[5]}</p><div class="linked"><span>作品线索</span>${works.map((w,j)=>w[1]===i?artifact(j):'').join('')}</div><details><summary>艺术特点与观察练习</summary><p>${m[6]}</p><b>回到手上</b><p>${m[7]}</p><button class="chip" onclick="choose()">去工坊试一试</button></details><div class="credit">${src(m[8],'图源 · '+['','澎湃新闻','中国工艺美术学会','香港理工大学'][m[8]])}</div></div></section>`
const route=['history','masters','collection','making','sources']
const host=document.createElement('main')
host.id='heritage';host.hidden=true
$('footer').before(host)
host.innerHTML=`<section class="opening" id="history"><div class="wrap startCopy"><div class="tag">天津 · 国家级非物质文化遗产</div><h2>掌中有戏<br>泥里有人</h2><p>沿着一位吹糖人的指尖，走进津门街巷。<br>一团泥，怎样留住一个人最传神的瞬间？</p><button onclick="hall.view(0)">细看《吹糖人》　↗</button></div>${pic('p23','张玉亭作品《吹糖人》')}</section>
<div class="archiveNav"><div class="wrap"><a href="#history">津门往事</a><a href="#masters">六代传人</a><a href="#collection">名作赏析</a><a href="#making">工艺解读</a><a href="#sources">资料出处</a></div></div>
<section class="wrap chapter"><div class="spread"><div><small>壹　/　从哪儿来</small><h2>从戏园到街口</h2><p>清代道光年间，天津的张明山以捏塑人物出名。十八岁时，人们已经叫他“泥人张”。家族作坊有一个雅致的名字，叫塑古斋。今天我们说起泥人张，既会想起这位艺人，也会想到从这间作坊传下来的天津彩塑。</p><p>在天津，戏台和街巷都能给艺人出题。戏曲人物有行头，也有观众熟悉的身段。街头小贩的动作转瞬即逝，手一松、腰一挺，刚才那一刻就过去了。泥塑要留下来的，恰恰是这短短的一瞬。</p><p>看看《选花布》里的人物。若把衣服都换成同一种颜色，你能不能只凭他们的动作判断，谁在挑选，谁在展示？</p>${src(1,'延伸阅读 · 张家的塑古斋')}</div><figure><button onclick="hall.view(8)">${pic('p29','张景祜《选花布》')}</button><figcaption>张景祜《选花布》　·　${src(1,'澎湃新闻')}</figcaption></figure></div>
<div class="years"><div><b>道光年间</b>张明山在天津以人物彩塑闻名，家族经营塑古斋。</div><div><b>1915</b>泥人张作品参加巴拿马万国博览会，天津彩塑走向海外。</div><div><b>1959</b>天津泥人张彩塑工作室成立。艺人开始以工作室为课堂，招收和培养学员。</div><div><b>2006</b>泥塑（天津泥人张）列入首批国家级非物质文化遗产名录，项目编号 Ⅶ-47。</div></div>
<div class="spread reverse"><figure>${pic('p30','张铭与两位藏族徒弟')}<figcaption>张铭（右）与两位藏族徒弟　·　${src(1,'澎湃新闻')}</figcaption></figure><div><small>贰　/　怎样传下来</small><h2>一张工作台，多了几双手</h2><p>张玉亭年少时临摹父亲的作品，琢磨衣褶、姿势和神情。后来他经营塑古斋，把作品交给估衣街的商铺寄售。庙会、戏园和店铺，让一门手艺与城市里的日常生活紧紧相连。</p><p>到了二十世纪中叶，张景祜进入美术院校教学，张铭在工作室主持教学。不同家庭出身的年轻人也能坐到这张工作台前。今天的天津泥人张，既有家族传习，也有工作室里的师徒传授。</p>${src(0,'查阅国家非遗项目档案')}</div></div></section>
<section id="masters" class="tinted"><div class="wrap chapter"><small>叁　/　传承人物</small><h2>六代人，六种观察</h2><p class="deck">每代选取一位代表，兼顾家族传承与工作室师承。代次依所引机构资料标注，卡片顺序不代表六人之间有直接的父子或师徒关系。</p><div id="six">${people.map(master).join('')}</div></div></section>
<section id="collection" class="wrap chapter"><small>肆　/　历代作品</small><h2>把时间停在这一刻</h2><p class="deck">这里收录 12 件有出处的作品图像。点击作品可以放大、翻看细节，并回到作者的生平。</p><div class="row" id="workFilters"></div><div id="realGallery"></div></section>
<section id="making" class="tinted"><div class="wrap chapter"><small>伍　/　泥与彩</small><h2>怎样让泥人有神情？</h2><div class="makingGrid">
<div><b>01　先看动作</b><p>试着抱起一件东西。肩膀会向前，手腕会顺着它的轮廓转动，头也会微微低下。艺人先观察这些相互关联的动作，再决定要抓住哪一刻。</p></div>
<div><b>02　再捏大形</b><p>选土、制泥之后，先安排头、身、四肢的比例。用压、拍、堆、贴等方法逐渐建立体积。此时把泥坯转到侧面，往往比在正面继续修脸更有用。</p></div>
<div><b>03　让线条说话</b><p>刻、刮、削都能留下线。衣褶从手肘下方展开，眉眼随笑意上扬。同样一道弧线，放在嘴角和袖口，表达的是不同的力量。</p></div>
<div><b>04　等泥坯稳定</b><p>真实制作还涉及修坯、晾干、打磨和烧制等环节，不同作品做法有所差异。工坊用短暂的颜色变化模拟阴干，省略了真实的等待和烧制。</p></div>
<div><b>05　让颜色有厚薄</b><p>看一眼脸颊的红晕，再看眼睑的深线。艺人会反复晕染肤色，细描眉眼。练习时可以先铺大色块，再调小笔头、降低力度，一层层添上去。</p></div>
<div><b>06　把祝福捧在手里</b><p>工坊里的“年年有余”借鱼与余的谐音寄托丰足的心愿。捧荷与抱桃的造型也有各自的寓意。这三件是为练习设计的题材，不作历史馆藏展示。</p></div></div>
<div class="row"><button class="primary" onclick="choose()">进工坊试一试 ⟶</button><button class="chip" onclick="quiz()">识艺小考</button><a class="chip" href="#tryout">看新手实做</a></div></div></section>
<section id="sources" class="wrap chapter"><small>陆　/　延伸阅读</small><h2>图文资料出处</h2><div class="sourceList">${refs.map((r,i)=>src(i)).join('')}</div><p>人物与名作图片取自所列公开资料，图像版权归原权利人。本站为非商业封闭测试原型，未取得公开再发行授权。首页题材与工序配图为 AI 生成的教学示意。</p><a href="#home">← 回到首页</a></section>`
let list=works.map((_,i)=>i)
function filter(tag){
 list=works.map((w,i)=>tag==='全部'||tag===w[3]?i:-1).filter(i=>i>=0)
 $('#workFilters').innerHTML=['全部',...new Set(works.map(w=>w[3]))].map(t=>`<button class="chip" aria-pressed="${t===tag}" onclick="hall.filter('${t}')">${t}</button>`).join('')
 $('#realGallery').innerHTML=list.map(i=>`<button class="artCard" onclick="hall.view(${i})"><div>${pic(works[i][2],works[i][0])}</div><small>${people[works[i][1]][0]}　/　${works[i][3]}</small><h3>${works[i][0]}　↗</h3></button>`).join('')
}
function view(i){
 const [name,m,key,tag,heading,text]=works[i],person=people[m],seq=list.includes(i)?list:works.map((_,j)=>j),index=seq.indexOf(i)
 openBox(name,`<div class="artView"><button class="zoomArt" title="点击放大或还原">${pic(key,name)}</button><div><small>${person[2]}　·　${person[0]}　/　${tag}</small><h3>${heading}</h3><p>${text}</p>${i<6?'<p><button class="chip" onclick="present('+i+')">进入三维赏析 ↗</button></p>':''}<p>${src(person[8],'原图与资料')}</p><button class="chip" onclick="modal.close();location.hash='master${m}'">认识${person[0]} ↗</button><p>点击图片放大，再点一次还原。</p></div></div><div class="row shelf"><button onclick="hall.view(${seq[(index+seq.length-1)%seq.length]})">← 上一件</button><span>${index+1} / ${seq.length}</span><button onclick="hall.view(${seq[(index+1)%seq.length]})">下一件 →</button></div>`,true)
 $('.zoomArt').onclick=()=>$('.artView').classList.toggle('enlarged')
}
filter('全部')
function change(){
 let id=location.hash.slice(1)||'home',isHistory=route.includes(id)||/^master\d$/.test(id)
 host.hidden=!isHistory
 $('#home').hidden=isHistory||id==='tryout'
 $('#tryout').hidden=id!=='tryout'
 nav()
 if(isHistory||id==='tryout')$('nav a[href="#history"]').classList.add('on')
 requestAnimationFrame(()=>{if(id==='home'||id==='history'||id==='tryout')window.scrollTo({top:0,behavior:'instant'});else document.getElementById(id)?.scrollIntoView({behavior:'instant'})})
}
return {view,filter,change}
})()

const tryout=document.createElement('main')
tryout.id='tryout';tryout.hidden=true
const photo=(name,alt)=>`<img src="${window.localImages?.[name]||'archive/'+name+'.png'}" alt="${alt}">`
tryout.innerHTML=`<section class="wrap chapter"><small>工坊手记　/　年年有余</small><h2>同样的手势，捏出两张笑脸</h2><p class="deck">用浏览器模拟新手，从揉泥到题款走完 14 步，再用相同的鼠标路径复测。两次都只使用页面工具，成品截图已关闭示范层。这是单次操作对照，不能代表所有初学者。</p>
<div class="study"><figure><div class="cover-ref"></div><figcaption>首页题材图　·　AI 生成</figcaption></figure><figure>${photo('ideal','三维教学参考')}<figcaption>三维示范　·　形态比对的目标</figcaption></figure><figure>${photo('beforeView','改版前实做')}<figcaption>优化前　·　实际手作</figcaption></figure><figure>${photo('afterView','改版后实做')}<figcaption>优化后　·　实际手作</figcaption></figure></div>
<div class="splitCase"><div><h3>拖动分界线看变化</h3><p>第一遍，手臂和身子几乎连成一片。头顶偏平，鱼尾不见了，裤腿外面还留着大片泥色。</p><p>新版按步骤调整笔头大小，默认开启随形笔和随色笔的双面辅助。笔迹经过的正反两面会一起调整。现在耳朵、脚和鱼尾更清楚，裤腿外侧仍有少量留白。</p><p>参考图里孩子歪着头，看着向上跃起的鱼。三维练习采用正坐造型，目光更平直，手指、衣纹和鱼鳞也更简化。想进一步表现神态，可以关掉辅助，自己捏拉和描花。</p></div>
<div id="sliderView">${photo('afterView','优化后')}<div>${photo('beforeView','优化前')}</div><i></i><span>优化前</span><span>优化后</span><input type="range" aria-label="左右对比" min="0" max="100" value="50"></div></div>
<div class="sampleStats"><div><small>阴干前整体贴合度</small><b>63% → 99%</b></div><div><small>铺底色后的表面覆盖率</small><b>41% → 98%</b></div><div><small>点睛后的细节覆盖率</small><b>55% → 100%</b></div></div><p>贴合度估算泥面与三维示范的距离。覆盖率只看对应区域有没有落过颜色，不评价颜色准不准，更不代表与首页照片的相似度。</p><div class="row"><button class="primary" onclick="choose()">亲手试一次 ⟶</button><a class="chip" href="#history">读非遗故事</a></div></section>`
$('footer').before(tryout)
$('#sliderView input').oninput=e=>$('#sliderView').style.setProperty('--split',e.target.value+'%')
window.onhashchange=hall.change;hall.change()

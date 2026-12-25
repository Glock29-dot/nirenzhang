const clay=(()=>{
'use strict'
const T=THREE,V=T.Vector3,C=T.Color,pi=Math.PI,clamp=T.MathUtils.clamp
const canvas=document.createElement('canvas'),scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.05,80),ray=new T.Raycaster()
const objects=new T.Group(),stand=new T.Group(),ring=new T.Mesh(new T.RingGeometry(.972,1,72),new T.MeshBasicMaterial({color:0xfff9de,transparent:true,opacity:.95,side:T.DoubleSide,depthTest:false}))
ring.renderOrder=1000;ring.visible=false
scene.add(objects,stand,ring)
let engine,active=false,frame,phase=1,subject=0,tool='move',state,tip,storing,stroke,drying,preview=false,pressure=1
let yaw=.32,pitch=.15,zoom=1,target=new V(0,1.78,0),unit=.01,lastPoint
let radius=.36,power=.5,dye='#b93222',undo=[],redo=[],draft=null,book=[],timer,dirty=false
const pointers=new Map(),items=()=>objects.children
const carbon='#261d1e',skin='#f2b481',ruby='#b72d16',gold='#f6c365',ivory='#fff2d0',blue='#203b62',rose='#db5770',jade='#227669',green='#56782f'
const subtitles=['年年有余','荷韵童心','福寿安康','自由泥塑']
const instructions=['用掌心揉匀表面，换个方向按压，看看泥料如何受力。','先转到侧面看轮廓。拖动脸颊、衣领或泥团，慢慢把体块推到合适的位置。','放大后轻划一笔，沿衣褶或发际刻出浅槽。再用抹平柔化边缘。','转动检查薄处和接缝，再移到通风处模拟阴干。','用铺色打底，再切到彩笔。转到背面，给衣摆添一圈花纹。','选一个满意的角度，题名落款。可以保存可继续捏塑的作品，也可以带走作品卡。']
const defaults=['knead','move','cut','orbit','brush','orbit']
const beginner=['沿泥面转圈轻刷，把凸起收平，凹下的地方补满。','从泥坯上半部向青色肩头刷。先扶起身子，再转到侧面检查厚度。','按住身子顶端，向青色头坯上方拖，再左右刷出圆脸。','沿脖子周围轻扫，转到背面，把头和肩接顺。','从肩头沿青色弧线慢慢向下，再弯向胸前。左右各走一次，手腕留在胸前。','从肚子下方向两边铺开膝盖，再沿小脚的轮廓刷出脚趾。','从两手之间沿示范往外刷，转个角度补齐边缘。','放大后轻刷鼻尖，再转到左右两侧，分别贴着耳廓绕一圈。','沿示范眉眼和嘴角轻划。缩小笔头可以保留眼尾弧度。','沿发饰、衣襟和手指轻刷，别忘了怀中物件上的小纹样。']
const tools={
 follow:['随形笔','沿青色示范从已有泥面向外刷，橙色处轻刷收泥。只调整笔头走过的区域。',.34],
 match:['随色笔','沿泥面拖动，按示范位置逐笔上色。想自选颜色，请换彩笔。',.29],
 orbit:['旋转','拖动转台，滚轮或双指缩放。按住 Shift 拖动可平移。',0],
 knead:['揉压','拖动泥团，按压凸起并抚平细小的凹凸。',.55],
 move:['捏拉','按住表面向任意方向拖动。笔头越大，带动的泥料越多。',.46],
 up:['堆泥','在表面缓慢划过，逐层堆出饱满的体积。',.28],
 down:['按凹','把泥料压向内部，试着压出眼窝或衣褶。',.24],
 smooth:['抹平','轻扫不平整处，软化凸起和刻痕。',.22],
 add:['接泥','半透明球显示大小。点泥面放下，新泥会与原坯相融。',.27],coil:['盘条','按住泥面拖出连续泥条，适合做手臂、衣边和发髻。',.15],
 cut:['刻线','沿表面划出凹槽，减小笔头可以刻出细纹。',.074],
 ridge:['起线','轻划出凸起的线条，可用于眉毛、发丝和衣缘。',.072],
 brush:['彩笔','沿曲面自由落笔。降低力度可薄涂晕染。',.105],
 fill:['整坯铺色','给整个泥坯重新铺色，会覆盖现有描绘，可撤销。',0],
 erase:['洗色','轻扫表面，恢复彩绘前的颜色。',.16]
}
const categories=[['follow','knead','move','smooth'],['follow','move','up','down','smooth','add','coil'],['follow','cut','ridge','smooth','move','add','coil'],[],['match','brush','fill','erase'],[]]
function initialize(){
 if(engine)return
 engine=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 engine.setPixelRatio(Math.min(devicePixelRatio,2))
 engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFSoftShadowMap
 scene.add(new T.HemisphereLight(0xfff9ef,0xffdbc2,1.58))
 let sun=new T.DirectionalLight(0xfff4df,2.15);sun.position.set(-4,7,5)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{near:.1,far:18,left:-4,right:4,bottom:-4,top:5})
 sun.shadow.normalBias=.009;sun.shadow.bias=-.00023;sun.shadow.radius=3
 let rim=new T.DirectionalLight(0xffecda,2.2);rim.position.set(3,4,-4)
 scene.add(sun,rim)
 // A hand-turned wooden wheel with a darker lip and two brass inlays.
 for(let [top,bottom,height,y,color] of [[1.46,1.63,.17,-.29,0x563521],[1.58,1.5,.13,-.18,0x804329],[1.79,1.69,.11,-.095,0x522a1b],[1.78,1.79,.035,-.04,0xd99b54],[1.76,1.79,.067,.006,0x935233],[1.735,1.75,.02,.05,0xc28a55]]){
 const wheel=new T.Mesh(new T.CylinderGeometry(top,bottom,height,128),new T.MeshStandardMaterial({color,roughness:.76}))
 wheel.position.y=y;wheel.receiveShadow=true;stand.add(wheel)
 }
 for(let r of [1.48,1.51,1.66]){
 const line=new T.Mesh(new T.TorusGeometry(r,.006,6,160),new T.MeshStandardMaterial({color:0x925332}))
 line.rotation.x=pi/2;line.position.y=.061;stand.add(line)
 }
 const tex=document.createElement('canvas');tex.width=tex.height=256
 const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
 grad.addColorStop(0,'#341806ba');grad.addColorStop(.6,'#34180655');grad.addColorStop(1,'#34180600')
 ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 for(const [h,w] of [[-.385,5.6],[.063,3.35]]){
 const shadow=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}))
 shadow.rotation.x=-pi/2;shadow.position.y=h;stand.add(shadow)
 }
}
function resize(){
 if(!active)return
 const area=$('#viewport'),w=area.clientWidth,h=area.clientHeight
 if(!w||!h)return
 engine.setSize(w,h,false);view()
}
function view(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 unit=4.85/Math.min(w,h)/zoom
 camera.left=-w*unit/2;camera.right=-camera.left;camera.top=h*unit/2;camera.bottom=-camera.top
 camera.updateProjectionMatrix()
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(10).add(target)
 camera.lookAt(target);camera.updateMatrixWorld()
 stand.visible=pitch>-.2
 ring.visible=false;ghost.visible=twin.visible=false
 if($('#angle'))$('#angle').textContent=Math.round(((yaw*180/pi)%360+360)%360)%360+'°　'+Math.round(zoom*100)+'%'
 draw()
}
function draw(){
 if(!active||frame)return
 frame=requestAnimationFrame(()=>{frame=0;if(active)engine.render(scene,camera)})
}
function home(a=.32){yaw=a;pitch=.15;zoom=1;target.set(0,1.78,0);view()}

// One signed field for the whole piece. Negative values are clay.
const N=152,L=N*N,G=N*L,cell=.03,mid=76,bottom=3,band=.25
let field,ids,pointKeys,inkMap,shape,scratch,box
const edges=[[0,1,0],[2,3,0],[4,5,0],[6,7,0],[0,2,1],[1,3,1],[4,6,1],[5,7,1],[0,4,2],[1,5,2],[2,6,2],[3,7,2]]
const axes=[1,N,L],offsets=[0,1,N,N+1,L,L+1,L+N,L+N+1]
const edgeTable=Array.from({length:256},(_,mask)=>edges.filter(([a,b])=>((mask>>a)^(mask>>b))&1))
// The reference is a separate volume and never a member of the export group.
let outline
let pending
let targetField,regionMap,pigments,demo,excess,level=-1,layer='both',opacity=.5,diagnosis,liveTimer=0,assist=true
const guideScale=[.46,.67,.70,.39,.46,.64,.49,.47,.143,.39,.14,.91,.225,.12]
const partNames=['泥团','身子','头坯','颈肩','手臂','腿脚','怀中物','耳鼻','眉眼','衣饰','发饰','背部','衣摆','嘴角','脸颊','头顶','脸部']
function buildDemo(l){
 targetField=new Float32Array(G).fill(band)
 regionMap=new Uint8Array(G)
 pigments=new Uint32Array(G);pigments.fill(0xf1b283)
 const t=subject,coat=[0xb53223,0x287d71,0x233961,0xa63321][t],trousers=t===2?0xb43123:0x213b60,S=0xf0b486,B=0x241a1a,Y=0xf4be56,R=0xbe3724,W=0xffeacf
 // Smoothly joined ellipsoids and engraved curves, sampled at the same pitch as the user's field.
 function o(id,col,x,y,z,rx,ry,rz,k=.04,rot=0,cut=false){
 const ca=Math.cos(rot),sa=Math.sin(rot),r=Math.min(rx,ry,rz)
 const bounds=(v,w,u)=>[Math.max(2,Math.floor((v-w-.13)/cell+u)),Math.min(N-3,Math.ceil((v+w+.13)/cell+u))]
 const [x0,x1]=bounds(x,Math.abs(ca)*rx+Math.abs(sa)*ry,mid),[y0,y1]=bounds(y,Math.abs(sa)*rx+Math.abs(ca)*ry,bottom),[z0,z1]=bounds(z,rz,mid)
 for(let iz=z0;iz<=z1;iz++){
 let Z=((iz-mid)*cell-z)/rz
 for(let iy=y0;iy<=y1;iy++){
 let Y0=(iy-bottom)*cell-y
 if(iy<5)continue
 for(let ix=x0;ix<=x1;ix++){
 let X0=(ix-mid)*cell-x,X=(X0*ca+Y0*sa)/rx,U=(Y0*ca-X0*sa)/ry
 let f=(Math.sqrt(X*X+U*U+Z*Z)-1)*r
 if(f>.125)continue
 const i=ix+iy*N+iz*L,old=targetField[i]
 if(cut){
 if(f<.015&&old>-.09){regionMap[i]=id;pigments[i]=col}
 targetField[i]=-mixClay(-old,f,k)
 }else{
 if(f<old+.002){regionMap[i]=id;pigments[i]=col}
 targetField[i]=Math.max(.064-(iy-bottom)*cell,mixClay(old,f,k))
 }
 }}}
 }
 function line(id,col,pts,w,cut=false){
 for(let j=1;j<pts.length;j++){
 let a=pts[j-1],b=pts[j],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/(w*.74))
 for(let k=0;k<=n;k++){
 let u=k/n;o(id,col,a[0]*(1-u)+u*b[0],a[1]*(1-u)+u*b[1],a[2]*(1-u)+u*b[2],w,w,w,.009,0,cut)
 }
 }
 }
 if(!l){o(0,S,0,.838,0,.88,.836,.866);return}
 o(1,coat,0,.94,-.025,.94,.934,.777,.09)
 o(1,coat,0,1.289,-.035,.795,.69,.69,.19)
 if(l<2)return
 o(2,S,0,2.585,.035,.953,.884,.861,.10)
 if(l>=3){
 o(3,S,0,1.833,0,.528,.344,.501,.21)
 for(let q of [-1,1])o(3,coat,.53*q,1.498,0,.435,.412,.525,.162)
 }
 if(l>=4)for(let q of [-1,1]){
 o(4,S,.897*q,1.233,.354,.262,.446,.282,.085,.135*q)
 o(4,S,.817*q,1.029,.742,.254,.233,.436,.106)
 o(4,S,.605*q,1.038,1.03,.286,.19,.214,.066,-q*.12)
 }
 if(l>=5)for(let q of [-1,1]){
 o(5,trousers,q*.708,.476,.108,.719,.406,.8,.095,q*.124)
 o(5,trousers,q*.622,.397,.701,.52,.335,.444,.08)
 o(5,S,q*.34,.274,1.029,.306,.226,.375,.056)
 }
 if(l>=6){
 if(t===0||t===3){
 o(6,0xe75e1e,-.087,1.213,.902,.784,.39,.347,.052,-.155)
 for(let q of [-1,1])o(6,0xe3501a,.811,1.135+.158*q,.925,.388,.127,.109,.047,.704*q)
 o(6,0xe26928,-.005,1.514,.911,.284,.169,.092,.024,-.31)
 if(l>=9){
 o(6,W,-.543,1.351,1.165,.111,.108,.076,.018)
 o(6,B,-.552,1.354,1.224,.066,.066,.035,.009)
 for(let j=0;j<4;j++)for(let h=-1;h<=1;h++){
 let pts=[]
 for(let i=0;i<=6;i++){
 let a=i*pi/6,x=-.25+j*.145+.052*Math.sin(a),y=h*.12+.06*Math.cos(a)
 pts.push([-.087+x*.988+y*.154,1.213-.154*x+y*.988,.902+.347*Math.sqrt(Math.max(.01,1-(x/.784)**2-(y/.39)**2))])
 }
 line(6,Y,pts,.021)
 }
 }
 }else if(t===1){
 o(6,0x497634,0,.871,.879,.74,.119,.387,.026)
 for(let j=-3;j<=3;j++)o(6,0xed97a0,j*.154,1.264-j*j*.025,.942,.17,.407,.149,.026,-j*.402)
 for(let j=-2;j<=2;j++)o(6,0xd85479,j*.142,1.096,1.127,.128,.287,.108,.02,-j*.53)
 o(6,Y,0,1.167,1.211,.102,.084,.055,.017)
 }else{
 o(6,0xf39689,0,1.171,.908,.569,.492,.413,.04)
 o(6,0xdf6468,0,1.513,.905,.261,.239,.222,.16)
 for(let q of [-1,1])o(6,0x659148,q*.24,.926,1.238,.37,.117,.078,.024,.344*q)
 if(l>=9)line(6,0xb84c54,[[.022,1.62,1.122],[.087,1.479,1.233],[.083,1.321,1.297],[.016,1.083,1.313]],.029,true)
 }}
 function front(x,y){return .035+.861*Math.sqrt(Math.max(.003,1-(x/.953)**2-((y-2.585)/.884)**2))}
 if(l>=7){
 for(let q of [-1,1]){
 o(7,S,q*.939,2.486,.022,.172,.215,.126,.047)
 o(7,0xb96d57,q*.989,2.49,.156,.081,.125,.064,.013,0,true)
 }
 o(7,S,0,2.484,.91,.103,.077,.096,.051)
 }
 if(l>=8){
 for(let q of [-1,1]){
 for(let j=0;j<2;j++){
 let pts=[]
 for(let i=0;i<=10;i++){
 let u=i/10,x=q*(.198+.364*u),y=(j?2.717:2.505)+(j?.057:.082)*Math.sin(pi*u)+.019*u
 pts.push([x,y,front(x,y)+(j?-.003:.004)])
 }
 if(!j&&t===1){
 o(8,W,.363*q,2.541,front(.363,2.541),.113,.091,.059,.011)
 o(8,B,.362*q,2.546,front(.362,2.546)+.046,.083,.085,.036,.009)
 o(8,W,.362*q-.02,2.576,front(.362,2.546)+.074,.024,.024,.019,.007)
 }else line(8,B,pts,j?.023:.033,!j)
 }}
 let smile=[]
 for(let i=-10;i<=10;i++){let x=i*.023,y=2.256+.088*(i/10)**2;smile.push([x,y,front(x,y)])}
 line(13,0x982923,smile,.036,true)
 o(13,0xcf6351,0,2.224,front(0,2.224),.124,.034,.034,.011)
 }
 if(l>=9){
 if(t===1){
 o(10,B,0,2.922,-.119,.964,.622,.865,.04)
 for(let q of [-1,1]){
 o(10,B,q*.763,3.278,-.03,.285,.298,.289,.05)
 o(10,R,q*.689,3.155,.036,.335,.058,.307,.018,-q*.63)
 o(10,B,q*.323,3.195,.574,.366,.104,.152,.042,-q*.403)
 line(10,R,[[q*.862,3.195,.141],[q*.99,3.047,.171],[q*1.09,2.804,.217]],.042)
 }
 }else if(t===2){
 o(10,0xe89326,0,3.049,-.008,.985,.624,.869,.026)
 for(let q of [-1,1]){
 o(10,Y,.714*q,3.525,.078,.195,.204,.133,.04)
 o(10,R,.714*q,3.538,.174,.13,.143,.051,.016)
 o(10,W,.34*q,3.336,.714,.161,.141,.093,.021)
 o(10,B,.34*q,3.345,.792,.084,.082,.051,.01)
 for(let j=0;j<2;j++)line(10,B,[.525,.636,.758].map((x,k)=>{let y=3.247-j*.102+k*.034;return [x*q,y,-.008+.869*Math.sqrt(1-(x/.985)**2-((y-3.049)/.624)**2)]}),.027)
 }
 o(10,R,0,3.161,.858,.117,.071,.061,.018)
 }else{
 o(10,B,0,3.302,.482,.343,.095,.199,.027)
 o(10,B,0,3.369,.32,.346,.072,.221,.03)
 }
 for(let q of [-1,1]){
 for(let j=0;j<4;j++)o(4,S,q*(.498+.016*j),1.13-.063*j,1.19,.159,.043,.056,.02,.104*q)
 o(4,S,.717*q,1.218,1.104,.094,.155,.103,.029,q*.42)
 for(let j=0;j<5;j++)o(5,S,(.143+.093*j)*q,.299-.009*j,1.335-.03*j,.068-.004*j,.084-.005*j,.069,.019)
 for(let j=0;j<6;j++){let a=j*pi/3;o(9,Y,.609*q+.062*Math.cos(a),1.529+.062*Math.sin(a),.523,.047,.028,.039,.018,a)}
 line(9,Y,[[q*.51,1.725,-.512],[q*.29,1.591,-.631],[0,1.518,-.698]],.035)
 for(let j=0;j<2;j++)line(9,0x142b49,[[q*(.725+j*.092),.563,1.086-j*.054],[q*(.731+j*.091),.446,1.134-j*.059],[q*(.725+j*.091),.319,1.119-j*.058]],.042,true)
 }
 }
}

function regionAt(x,y,z){
 const i=clamp(Math.round(x/cell)+mid,0,N-1)+N*clamp(Math.round(y/cell)+bottom,0,N-1)+L*clamp(Math.round(z/cell)+mid,0,N-1)
 return i
}
function refColor(x,y,z){
 if(subject===0&&z>1.126&&Math.hypot(x+.547,y-1.353)<.11){
 if(Math.hypot(x+.566,y-1.374)<.023)return 0xfff9e3
 return Math.hypot(x+.55,y-1.353)<.067?0x2e201b:0xffefd2
 }
 const i=regionAt(x,y,z),id=regionMap[i]
 if(id===2&&z>.49&&y<2.49){
 const blush=Math.exp(-((Math.abs(x)-.521)**2)*26-((y-2.352)**2)*51)
 if(blush>.04)return new C(skin).lerp(new C('#d84c42'),blush*.81).getHex()
 }
 if(level>=9&&z>.4&&z<.81&&y>1.3&&y<1.78&&Math.abs(x)<.86){
 const a=Math.abs(x),d=Math.hypot(a-.616,y-1.532)
 if(Math.abs(d-.076)<.015||d<.024||Math.abs(y-1.404-.46*a)<.016)return 0xffd17a
 }
 if(level>=9&&subject===0&&z>.95&&x<-.515&&Math.abs(x+.564)<.026&&Math.abs(y-1.381)<.024)return 0xfffbf0
 if(subject!==1&&level>=8&&z>.42&&y>2.12&&y<2.88&&Math.abs(x)<.694){
 const X=Math.abs(x),u=clamp((X-.198)/.364,0,1),end=Math.abs(X-(.198+.364*u))
 if(Math.hypot(end,y-2.717-.057*Math.sin(Math.PI*u)-.019*u)<.022)return 0x392420
 if(Math.hypot(end,y-2.505-.082*Math.sin(Math.PI*u)-.019*u)<.026)return 0x2a1c1b
 if(Math.abs(y-2.256-.088*(X/.23)**2)<.026&&X<.236)return 0x94221a
 if(id===8||id===13)return 0xecad82
 }
 let X=x/cell+mid,Y=y/cell+bottom,Z=z/cell+mid,b=Math.floor(X)+Math.floor(Y)*N+Math.floor(Z)*L
 X-=Math.floor(X);Y-=Math.floor(Y);Z-=Math.floor(Z)
 let red=0,green=0,blue=0
 for(let j=0;j<8;j++){
 const c=pigments[b+offsets[j]],w=(j&1?X:1-X)*(j&2?Y:1-Y)*(j&4?Z:1-Z)
 red+=w*(c>>16);green+=w*((c>>8)&255);blue+=w*(c&255)
 }
 return (Math.round(red)<<16)|(Math.round(green)<<8)|Math.round(blue)
}
function pickPart(x,y,z){
 const i=regionAt(x,y,z)
 let id=regionMap[i]
 if(!id&&state.lesson){
 if(y>1.87)id=2
 else if(y<.79)id=5
 else id=1
 }
 if(id===2){
 if(y>3.17)return 15
 if(z>.38)return Math.abs(x)>.418?14:16
 }
 if(id===1&&z<-.34)return 11
 if(id===1&&y<.91)return 12
 return id
}
const stageRegions=[[0],[1,11,12],[2,14,15,16],[3],[4],[5],[6],[7],[8,13],[9,10,6,4,5],null,null,null,null]
const namesAt=(id)=>id===6?(themes[subject]?.item||'怀中物'):partNames[id]
let demoParts,pointHint,overlayMat,visibleRef,metrics,scoreText='',assistHint='',fresh=false
function clearDemo(){
 if(demo){
 scene.remove(demo,excess,outline);outline.material.dispose()
 demo.geometry.dispose();demo.material.dispose();excess.material.dispose()
 }
 outline=demo=excess=targetField=regionMap=pigments=demoParts=null
 clearTimeout(liveTimer);level=-1
}
function resetDemo(){
 clearDemo()
 level=state.lesson
 buildDemo(level)
 const g=rebuild(true),p=g.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(p.count*3),3),difference=new T.BufferAttribute(new Float32Array(p.count),1),c=new C()
 demoParts=new Uint8Array(p.count)
 for(let j=0;j<p.count;j++){
 const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
 demoParts[j]=pickPart(x,y,z)
 c.setHex(level>=9?refColor(x,y,z):0xd89e74)
 colors.setXYZ(j,c.r,c.g,c.b)
 }
 g.setAttribute('color',colors);g.setAttribute('delta',difference)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,transparent:true,opacity:1,depthWrite:false})
 const uniforms={strength:{value:opacity},only:{value:0},painted:{value:phase>=4?1:0}}
 material.onBeforeCompile=s=>{
 Object.assign(s.uniforms,uniforms)
 s.vertexShader='attribute float delta; varying float deviation;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n deviation=delta;')
 s.fragmentShader='uniform float strength; uniform float only; uniform float painted; varying float deviation;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`if(only<0.5){
 float rim=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),2.0);
 vec3 jade=mix(vec3(.052,.41,.39),vec3(.07,.78,.64),deviation);
 float lambert=.56+.46*max(0.,dot(normal,normalize(vec3(-.36,.65,.64))));
 outgoingLight=mix(jade*lambert,outgoingLight,painted*.83);
 outgoingLight+=vec3(.43,.8,.7)*rim;
 diffuseColor.a=clamp(strength*(.22+deviation*.86+rim*1.85+painted*.46),.0,.94);
 }
 #include <opaque_fragment>`)
 }
 demo=new T.Mesh(g,material);demo.renderOrder=3;demo.userData.uniforms=uniforms;scene.add(demo)
 outline=new T.Mesh(g,new T.ShaderMaterial({
 uniforms:{strength:uniforms.strength},side:T.BackSide,transparent:true,depthWrite:false,
 vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.017,1.0);}',
 fragmentShader:'uniform float strength;void main(){gl_FragColor=vec4(.075,.57,.53,strength*.66);}' }))
 outline.renderOrder=2;scene.add(outline)
 const overMat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{strength:uniforms.strength},
 vertexShader:'attribute float over;varying float excess;void main(){excess=over;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float excess;uniform float strength;void main(){gl_FragColor=vec4(.99,.32,.075,excess*strength*1.27);}'})
 excess=new T.Mesh(shape.geometry,overMat);excess.renderOrder=4;scene.add(excess)
 if(subject===3&&fresh&&level===0)layer='mine'
 else if(level===13)layer='mine'
 else if(layer==='demo'||(level===0&&fresh))layer='both'
 setLayer(layer);measure()
}
function setLayer(v){
 if(!demo)return
 layer=v;const just=v==='demo'
 shape.visible=!just;demo.visible=v!=='mine';outline.visible=v==='both';excess.visible=v==='both'&&phase<4
 demo.userData.uniforms.only.value=just?1:0
 demo.material.depthWrite=just;demo.castShadow=just;shape.castShadow=!just
 if($('#compare3')){
 $('#compare3').dataset.mode=v
 $('#fade3').disabled=v!=='both'
 document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer===v))
 $('#legend').textContent=just?'只看示范 · 拖动可转动':v==='mine'?'仅显示你的作品':phase>=4?'对照示范色 · 导出只含手作层':'青色补泥　橙色收泥'
 }
 ring.visible=ghost.visible=twin.visible=false
 draw()
}
function measure(){
 if(!active||!demo||!shape||level!==state.lesson)return
 const roi=stageRegions[level],bins=new Map(),aggr={all:0,error:0},whole={all:0,error:0},blanks=new Map()
 const fine=level===8||level===9||level===7
 const tol=level===0?.012:fine?.013:.029
 const analyze=(x,y,z,id,d,missing)=>{
 const current=!roi||roi.includes(id)
 let w=Math.min(1,Math.max(0,(d-tol)/(fine?.055:.125)))
 whole.all++;whole.error+=w;if(!current)return w*.22
 const side=(id===4||id===5||id===7||id===8||id===14||id===3||id===9)?(x<-.113?-1:x>.113?1:0):0
 const key=id*8+side*2+(missing?1:0)
 let b=bins.get(key)
 if(!b){b={id,side,missing,n:0,sum:0,x:0,y:0,z:0,peak:0};bins.set(key,b)}
 b.n++;aggr.all++;aggr.error+=w
 b.sum+=w;b.x+=w*x;b.y+=w*y;b.z+=w*z;b.peak=Math.max(b.peak,w)
 return w
 }
 const g=demo.geometry,p=g.attributes.position,delta=g.attributes.delta
 for(let j=0;j<p.count;j++){
 const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
 const d=sample(field,x/cell+mid,y/cell+bottom,z/cell+mid)
 delta.setX(j,analyze(x,y,z,demoParts[j],d,true))
 }
 delta.needsUpdate=true
 const geo=shape.geometry,u=geo.attributes.position
 excess.geometry=geo
 let vals=geo.attributes.over
 if(!vals){vals=new T.BufferAttribute(new Float32Array(u.count),1);geo.setAttribute('over',vals)}
 const skip=phase>=4?4:1
 let painted=0,paintAll=0
 for(let j=0;j<u.count;j++){
 const x=u.getX(j),y=u.getY(j),z=u.getZ(j)
 let id=pickPart(x,y,z)
 if(phase>=4){
 if(level!==12||[7,8,9,10,13,14].includes(id)){
 paintAll++
 if(inkMap.has(pointKeys[j]))painted++;else {let zone=pickPart(x,y,z);let b=blanks.get(zone)||{num:0,point:new V(x,y,z)};b.num++;blanks.set(zone,b)}
 }
 if(j%skip)continue
 }
 const d=sample(targetField,x/cell+mid,y/cell+bottom,z/cell+mid)
 vals.setX(j,analyze(x,y,z,id,d,false))
 }
 vals.needsUpdate=true
 const ranked=[...bins.values()].filter(b=>b.n>6&&b.sum>1.3)
 ranked.sort((a,b)=>b.sum/Math.sqrt(b.n)-a.sum/Math.sqrt(a.n))
 let best=ranked[0],score=Math.round(100*(1-aggr.error/Math.max(1,aggr.all)))
 const quality=paintAll?Math.round(100*painted/paintAll):0
 diagnosis=null
 if(best&&best.sum>0){
 const center=new V(best.x/best.sum,best.y/best.sum,best.z/best.sum)
 const source=best.missing?p:u
 let distance=Infinity
 for(let j=0;j<source.count;j++){
 let x=source.getX(j),y=source.getY(j),z=source.getZ(j)
 const w=best.missing?delta.getX(j):vals.getX(j)
 if(w<best.peak*.53||pickPart(x,y,z)!==best.id)continue
 const d=(x-center.x)**2+(y-center.y)**2+(z-center.z)**2
 if(d<distance){distance=d;diagnosis={point:new V(x,y,z),missing:best.missing,id:best.id,side:best.side}}
 }
 }
 let advice=''
 if(phase>=4){
 advice=phase===5?'旋转检查成品。保存与导出时不会带上示范层。':level===11?'从大色块画起，背面也要转过去看。用「随色笔」沿表面取示范色。':'用小笔描眉眼和衣边。「随色笔」会按所在部位选择示范色。'
 }else if(phase===3){advice=state.dry?'阴干完成，可以开始施彩。':'留意头颈和手臂的接缝，再选择阴干环境。'}
 else if(diagnosis&&score<99){
 let d=diagnosis,name=(d.side===-1?'正视左侧':d.side===1?'正视右侧':'')+namesAt(d.id)
 let action=d.missing?'从相邻的泥面向青色轮廓推，补足厚度。':'沿橙色区域轻压，再抹平边缘。'
 if(level===2&&box.max.y<2.46)action='从身子顶上往头顶刷，再左右铺开。'
 if(level===1&&box.max.y<1.83)action='从上半部向上提，保留下方的宽度。'
 if(!d.missing&&level===0)action='在橙色高点来回轻刷，转一圈检查底边。'
 if(level===8)action=d.missing?'沿青色细线起线，力度轻一点。':'沿橙色短线刻浅槽，别压得太深。'
 advice=name+(d.missing?'偏薄。':'偏厚。')+action
 }else advice='这一处与示范很接近了。转到侧面看一眼，满意就继续。'
 const full=Math.round(100*(1-whole.error/Math.max(1,whole.all)))
 if(phase===4&&blanks.size&&quality<99){
 const [id,gap]=[...blanks].sort((a,b)=>b[1].num-a[1].num)[0]
 diagnosis={point:gap.point,missing:true,id}
 advice=namesAt(id)+'还有留白。点「定位调整」转到漏色处，沿边缘再画一笔。'
 }
 if(phase===4&&quality>=98)advice='这一层已基本覆盖，切到「我的泥坯」检查边缘。'
 if(phase<3&&score>=96&&full<88)advice='这一步已接近示范。整体还有缺口，切换到「我的泥坯」检查侧面和背面。'
 if(phase===3&&!state.dry&&full<85)advice='整体贴合 '+full+'%，先看一眼自己的泥坯。可以返回刻画补齐缺口，再阴干。'
 if($('#wholeScore'))$('#wholeScore').textContent='整体形态 '+full+'%'
 scoreText=advice
 const label=phase===4?(level===11?'上色覆盖':'细节覆盖'):phase>=3?'整体贴合':lessons[level][1]+'贴合'
 const shown=phase===4?quality:score
 if($('#fitLabel')){
 $('#fitLabel').textContent=label;$('#fitScore').textContent=shown+'%'
 $('#fitBar').style.width=shown+'%'
 $('#coachResponse').textContent=advice
 $('#where3').disabled=!diagnosis||phase===3||phase===5
 }
 draw()
}
function assess(immediate=false){
 if(!demo||state.lesson!==level)return
 if(immediate){clearTimeout(liveTimer);liveTimer=0;measure();return}
 if(!liveTimer)liveTimer=setTimeout(()=>{liveTimer=0;measure()},115)
}
function locate(){
 if(!diagnosis)return
 setLayer('both')
 const {point:p,missing,id}=diagnosis
 target.copy(p)
 yaw=Math.atan2(p.x,p.z||.01)
 pitch=clamp((p.y-1.6)*.17,-.23,.45)
 if(p.y<.26)pitch=.035
 zoom=level===8||level===7?2.5:1.66
 view()
 const mark=$('#cue');mark.style.left='50%';mark.style.top='50%';mark.dataset.gesture='tap'
 mark.hidden=false;clearTimeout(tip);tip=setTimeout(()=>mark.hidden=true,4500)
 message(phase===4?'光圈标记未上色处，请换随色笔补上。':missing?'从相邻泥面向光圈处补泥，也可用随形笔轻扫。':'这里偏厚，换按凹或随形笔轻刷光圈。')
}

// Guided strokes use a local, feathered projection of the brush footprint. New
// interior samples must be connected to existing clay before they can be kept.
function followStroke(a,b){
 const forward=camera.getWorldDirection(new V())
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
 const dot=dx*forward.x+dy*forward.y+dz*forward.z
 const ux=dx-dot*forward.x,uy=dy-dot*forward.y,uz=dz-dot*forward.z,len=ux*ux+uy*uy+uz*uz
 const through=state.easy&&tool==='follow',depth=through?3.7:level<7?1.28:.57,r=radius
 const bounds=(x,y,z,o)=>[Math.max(2,Math.floor((Math.min(x,y)-r-depth*Math.abs(z))/cell+o)),Math.min(N-3,Math.ceil((Math.max(x,y)+r+depth*Math.abs(z))/cell+o))]
 const [x0,x1]=bounds(a.x,b.x,forward.x,mid),[y0,y1]=bounds(a.y,b.y,forward.y,bottom),[z0,z1]=bounds(a.z,b.z,forward.z,mid)
 const added=[],queue=[]
 const gain=Math.min(1,power*pressure*1.52)
 for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 const i=x+y*N+z*L,old=field[i],end=targetField[i]
 if(Math.abs(old-end)<.00003)continue
 let X=(x-mid)*cell-a.x,Y=(y-bottom)*cell-a.y,Z=(z-mid)*cell-a.z
 let t=len?clamp((X*ux+Y*uy+Z*uz)/len,0,1):0
 X-=dx*t;Y-=dy*t;Z-=dz*t
 const w=X*forward.x+Y*forward.y+Z*forward.z
 if(Math.abs(w)>depth)continue
 const dist=Math.sqrt(Math.max(0,X*X+Y*Y+Z*Z-w*w))
 if(dist>=r)continue
 let f=clamp((r-dist)/((through?.22:.36)*r),0,1)*clamp((depth-Math.abs(w))/(.26*depth),0,1)
 f=f*f*(3-2*f)*gain
 let v=old+(end-old)*f
 if(old>=0&&v<0){added.push(i);pending[i]=v;continue}
 field[i]=v
 }
 for(let i of added){
 if(field[i-1]<0||field[i+1]<0||field[i-N]<0||field[i+N]<0||field[i-L]<0||field[i+L]<0){field[i]=pending[i];queue.push(i)}
 }
 for(let j=0;j<queue.length;j++){
 const i=queue[j]
 for(let d of axes)for(let k=i-d;k<=i+d;k+=2*d)if(field[k]>=0&&pending[k]<0){field[k]=pending[k];queue.push(k)}
 }
 for(let i of added)pending[i]=0
 if(added.length&&!queue.length)message('这里还没接上泥坯。从已有泥面向青色区域慢慢刷。')
 if(rebuild())stroke.changed=true
 else{field.set(stroke.before);rebuild()}
}
function attachCoach(){
 const l=state.lesson
 if(phase<3||phase===4){
 $('#feedback').insertAdjacentHTML('beforebegin','<label id="easyLabel"><input type="checkbox" id="easyBrush"> 新手辅助 · 沿笔迹同步修整前后两面</label>')
 $('#easyBrush').checked=!!state.easy
 $('#easyBrush').onchange=e=>{state.easy=e.target.checked;schedule();schedule();message(e.target.checked?'随形笔和随色笔同时处理笔迹覆盖的正反两面。':'只处理当前面。记得转动检查背后。')}
 }
 $('#coachResponse').insertAdjacentHTML('beforebegin','<div class="fit" title="比较双向表面距离，分数只作练习提示。彩绘时显示落笔覆盖率。"><span id="fitLabel"></span><i><i id="fitBar"></i></i><strong id="fitScore"></strong></div>')
 $('.coachButtons').insertAdjacentHTML('afterbegin',phase<3||phase===4?'<button id="where3">定位调整</button>':'<button hidden id="where3"></button>')
 $('#where3').onclick=locate
 if($('#how'))$('#how').textContent='手势'
 $('#observe').textContent='原图'
 $('#compare3').querySelectorAll('button').forEach(b=>b.onclick=()=>setLayer(b.dataset.layer))
 $('#fade3').oninput=e=>{opacity=1-e.target.value/100;demo.userData.uniforms.strength.value=opacity;draw()}
 resetDemo()
 if((phase<3||phase===4)&&assist&&subject!==3){
 select(phase===4?'match':'follow')
 radius=guideScale[l];$('#r3').value=radius*100;$('#rValue').textContent=Math.round(radius*100)
 power=.72;$('#strength').value=72;$('#pValue').textContent='72%'
 }
}


function initField(v){
 pending=new Float32Array(G)
 field=new Float32Array(G).fill(band);ids=new Int32Array(G);scratch=new Float32Array(G)
 inkMap=new Map(v?.paint||[])
 if(v){
 for(let i=0;i<v.indices.length;i++)field[v.indices[i]]=v.density[i]
 }else{
 for(let z=35;z<117;z++)for(let y=5;y<79;y++)for(let x=35;x<117;x++){
 const X=(x-mid)*cell,Y=(y-bottom)*cell,Z=(z-mid)*cell
 const grain=.017*Math.sin(13*X+4*Y)*Math.cos(10*Z-Y)+.013*Math.sin(Y*16+X*4)
 let f=Math.hypot(X*.94,(Y-.86)*1.04,Z*1.02)-.897+grain
 field[x+y*N+z*L]=clamp(Math.max(f,.065-Y),-band,band)
 }
 }
 shape=mesh(new T.BufferGeometry(),'手作泥坯')
 rebuild()
}
function dispose(){
 clearDemo();pending=null
 for(const m of items()){m.geometry.dispose();m.material.dispose()}
 objects.clear();undo=[];redo=[];field=ids=scratch=pointKeys=shape=inkMap=null
}
function mesh(geo,name){
 const mat=new T.MeshStandardMaterial({roughness:.78,metalness:0,vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 clayPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clayPoint=position;')
 s.fragmentShader='varying vec3 clayPoint;\n'+s.fragmentShader
 s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
 float grain = fract(sin(dot(floor(clayPoint * 169.),vec3(12.9898,78.233,43.721)))*43758.5453);
 gl_FragColor.rgb += (grain - 0.5) * .049;`)
 }
 const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.name=name;objects.add(m);return m
}
// Surface nets. Adjacent crossing cells share vertices across every brush boundary.
// Resolve alternating signs on lattice faces. Each resulting mesh edge borders two faces.
function healJunctions(){
 for(let pass=0;pass<6;pass++){
 let changed=0
 for(let i of pointKeys){
 for(let k=0;k<3;k++){
 const b=i+axes[k],c=i+axes[(k+1)%3],d=b+c-i
 let sign=field[i]<0
 if(sign!==(field[d]<0)||sign===(field[b]<0)||sign===(field[c]<0))continue
 const f=sign?(field[b]<field[c]?b:c):(field[i]<field[d]?i:d)
 field[f]=-.0025;changed++
 }}
 if(!changed)return
 rebuild()
 }
}
// A finer painting surface keeps thin strokes continuous. Midpoints are keyed
// by their source cells so unchanged areas keep their paint when resculpted.
function refineColors(p,idx,keys){
 const midpoints=new Map(),result=[]
 function split(a,b){
 const left=Math.min(keys[a],keys[b]),right=Math.max(keys[a],keys[b]),id=(left+1)*G+right
 let j=midpoints.get(id)
 if(j!==undefined)return j
 j=keys.length;midpoints.set(id,j);keys.push(id)
 for(let k=0;k<3;k++)p.push((p[3*a+k]+p[3*b+k])*.5)
 return j
 }
 for(let i=0;i<idx.length;i+=3){
 let a=idx[i],b=idx[i+1],c=idx[i+2],x=split(a,b),y=split(b,c),z=split(a,c)
 result.push(a,x,z,x,b,y,z,y,c,x,y,z)
 }
 return result
}

function rebuild(isRef=false){
 const p=[],idx=[],keys=[],f=isRef?targetField:field,val=new Float32Array(8)
 for(let z=0;z<N-1;z++)for(let y=0;y<N-1;y++){
 let i=z*L+y*N
 for(let x=0;x<N-1;x++,i++){
 const a=f[i]<0,b=f[i+1]<0,c=f[i+N]<0,d=f[i+N+1]<0
 if(a===b&&a===c&&a===d&&a===(f[i+L]<0)&&a===(f[i+L+1]<0)&&a===(f[i+L+N]<0)&&a===(f[i+L+N+1]<0))continue
 let mask=0
 for(let j=0;j<8;j++){let s=f[i+offsets[j]];val[j]=s;if(s<0)mask|=1<<j}
 let X=0,Y=0,Z=0,list=edgeTable[mask]
 for(let k=0;k<list.length;k++){
 const edge=list[k],u=edge[0],t=val[u]/(val[u]-val[edge[1]])
 X+=(u&1)+(edge[2]===0?t:0);Y+=((u>>1)&1)+(edge[2]===1?t:0);Z+=(u>>2)+(edge[2]===2?t:0)
 }
 let j=keys.length;keys.push(i);ids[i]=j
 p.push((x-mid+X/list.length)*cell,(y-bottom+Y/list.length)*cell,(z-mid+Z/list.length)*cell)
 for(let axis=0;axis<3;axis++){
 if(a===(f[i+axes[axis]]<0))continue
 let u=axes[(axis+1)%3],v=axes[(axis+2)%3]
 const B=ids[i-u],D=ids[i-v],E=ids[i-u-v]
 if(a)idx.push(j,B,E,j,E,D);else idx.push(j,D,E,j,E,B)
 }
 }}
 if(!keys.length)return false
 if(!isRef)pointKeys=keys
 const g=new T.BufferGeometry()
 const tris=(phase>=4&&!isRef||isRef&&level>=8)?refineColors(p,idx,keys):idx
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(tris);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.length),3))
 if(isRef)return g
 shape.geometry.dispose();shape.geometry=g
 if(excess){excess.geometry=g;g.setAttribute("over",new T.BufferAttribute(new Float32Array(p.length/3),1))}
 box=g.boundingBox
 surface();return true
}
function surface(){
 const attr=shape.geometry.attributes.color,painted=phase>=4
 const tone=new C(phase===0?'#a26441':phase<3?'#bd805a':phase===3&&!state.dry?'#be865d':'#e1b990')
 shape.material.roughness=phase===0?.48:phase<3?.69:.87
 const dyeColor=new C()
 for(let i=0;i<attr.count;i++){
 let k=painted?inkMap.get(pointKeys[i]):null
 const col=k!=null?dyeColor.setHex(k):tone
 attr.setXYZ(i,col.r,col.g,col.b)
 }
 attr.needsUpdate=true;assess();draw()
}
function encode(){
 let n=0
 for(let i=0;i<G;i++)if(field[i]<band)n++
 let indices=new Uint32Array(n),density=new Float32Array(n)
 for(let i=0,j=0;i<G;i++)if(field[i]<band){indices[j]=i;density[j++]=field[i]}
 return {indices,density}
}
function snapshot(){
 return {subject,phase,state:structuredClone(state),view:[yaw,pitch,zoom,...target.toArray()],paint:[...inkMap],...encode()}
}
function load(v){[yaw,pitch,zoom]=v.view;target.fromArray(v.view,3)}
function hit(x,y,pad=false){
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera({x:(x-b.left)*2/b.width-1,y:1-(y-b.top)*2/b.height},camera)
 if(layer==='demo')return null
 const userHit=ray.intersectObject(shape,false)[0]
 let h=userHit
 if(tool==='follow'&&demo&&layer==='both'){
 let aim=ray.intersectObject(demo,false)[0]
 if(aim&&(!h||aim.distance<h.distance))h=aim
 }
 if(!h&&pad&&(tool==='follow'||tool==='match')&&layer==='both'){
 const offset=Math.min(63,radius*.72/unit)
 for(let [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
 h=hit(x+dx*offset,y+dy*offset)
 if(h)break
 }
 }
 if(h)h.face.normal.copy(h.normal||h.face.normal).normalize()
 return h
}
const ghost=new T.Mesh(new T.SphereGeometry(1,40,28),new T.MeshStandardMaterial({color:0xeeb785,transparent:true,opacity:.62,depthWrite:false}))
const twin=ghost.clone()
scene.add(ghost,twin);ghost.visible=twin.visible=false
function addCenter(h){
 const v=h.face.normal.clone()
 return h.point.clone().addScaledVector(v,radius*.64)
}
function showRing(h){
 ring.visible=!!h&&!!tools[tool][2]&&tool!=='orbit'
 ghost.visible=!!h&&tool==='add'&&!stroke
 twin.visible=false
 if(ghost.visible){
 ghost.position.copy(addCenter(h));ghost.scale.setScalar(radius)
 if(state.pair&&Math.abs(ghost.position.x)>radius*.33){twin.position.copy(ghost.position);twin.position.x*=-1;twin.scale.copy(ghost.scale);twin.visible=true}
 }
 if(ring.visible){
 ring.position.copy(h.point);ring.scale.setScalar(radius)
 ring.quaternion.setFromUnitVectors(new V(0,0,1),h.face.normal)
 ring.material.color.set(tool==='brush'?dye:'#ffefbd')
 }
 draw()
}
function startAction(){
 stroke={weights:new Map(),before:phase<3?field.slice():null,inks:phase>=4?new Map(inkMap):null,stats:structuredClone(state.log),changed:false,mode:tool}
}
function complete(){
 if(!stroke)return
 const s=stroke;stroke=null;lastPoint=null
 if(s.changed){
 let op={stats:s.stats,inks:s.inks}
 if(s.before){
 healJunctions()
 let n=0;for(let i=0;i<G;i++)if(field[i]!==s.before[i])n++
 if(!n)return
 const keys=new Uint32Array(n),values=new Float32Array(n)
 for(let i=0,j=0;i<G;i++)if(field[i]!==s.before[i]){keys[j]=i;values[j++]=s.before[i]}
 op.keys=keys;op.values=values
 }
 undo.push(op);redo.length=0
 while(undo.length>35||undo.length>1&&undo.reduce((n,o)=>n+(o.keys?.length||0)*8+(o.inks?.size||0)*40,0)>76000000)undo.shift()
 state.count++; if(!film&&!modal.classList.contains('movie'))window.practice?.hit(({knead:'揉压',add:'接泥',coil:'接泥',smooth:'抹平',up:'堆泥',down:'压凹',move:'拖拽',cut:'刻线',ridge:'起脊',match:'敷彩',brush:'敷彩'})[s.mode]||(['揉压','随形','细刻','','敷彩'][phase]))
 state.log.push({paired:s.paired,mode:s.mode,lesson:state.lesson,x:s.contact?.x||0,y:s.contact?.y||0,height:box.max.y})
 if(phase<3)state.dry=false
 schedule();coachFeedback()
 }
 controls()
}
function reverse(from,to){
 complete()
 const op=from.pop();if(!op)return
 if(op.keys){
 for(let j=0;j<op.keys.length;j++){let i=op.keys[j],v=field[i];field[i]=op.values[j];op.values[j]=v}
 rebuild()
 }else{const old=inkMap;inkMap=op.inks;op.inks=old;surface()}
 const old=state.log;state.log=op.stats;op.stats=old;state.count=state.log.length
 to.push(op);schedule();controls();coachFeedback()
}
function screenVector(x,y){return new V(x*unit,-y*unit,0).applyQuaternion(camera.quaternion)}
function sample(f,x,y,z){
 let X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z)
 if(X<0||Y<0||Z<0||X>=N-1||Y>=N-1||Z>=N-1)return band
 let i=X+N*Y+L*Z,a=x-X,b=y-Y,c=z-Z
 return (1-c)*((1-b)*((1-a)*f[i]+a*f[i+1])+b*((1-a)*f[i+N]+a*f[i+N+1]))+c*((1-b)*((1-a)*f[i+L]+a*f[i+L+1])+b*((1-a)*f[i+L+N]+a*f[i+L+N+1]))
}
function mixClay(a,b,k){
 const t=Math.max(0,k-Math.abs(a-b))
 return Math.min(a,b)-t*t/(4*k)
}
function grab(h,e){
 stroke.anchor=h.point.clone();stroke.contact=h.point.clone();stroke.start=[e.clientX,e.clientY]
}
function pull(e){
 const delta=screenVector(e.clientX-stroke.start[0],e.clientY-stroke.start[1]).multiplyScalar(.6+power).clampLength(0,radius*.91)
 field.set(stroke.before)
 sculpt(stroke.anchor,stroke.anchor,delta)
}
function paintStroke(h,a){
 const p=shape.geometry.attributes.position,n=shape.geometry.attributes.normal,c=shape.geometry.attributes.color
 const targetColor=new C(dye),v=new V(),normal=new V(),seg=new T.Line3(a,h.point),closest=new V(),pix=new C()
 const wrap=tool==='match'&&state.easy,axis=camera.getWorldDirection(new V()),projected=new V(),sweep=new T.Line3(a.clone().projectOnPlane(axis),h.point.clone().projectOnPlane(axis)),all=tool==='fill',same=a.distanceToSquared(h.point)<1e-10
 for(let i=0;i<p.count;i++){
 v.fromBufferAttribute(p,i)
 if(wrap){projected.copy(v).projectOnPlane(axis);if(sweep.distanceSq()<1e-10)closest.copy(sweep.start);else sweep.closestPointToPoint(projected,true,closest)}else if(!same)seg.closestPointToPoint(v,true,closest)
 let t=all?1:1-(wrap?projected.distanceToSquared(closest):v.distanceToSquared(same?a:closest))/(radius*radius)
 if(t<=0||!all&&!wrap&&normal.fromBufferAttribute(n,i).dot(h.face.normal)<-.08)continue
 if(tool==='erase')inkMap.delete(pointKeys[i])
 else{
 let opacity=all?1:Math.min(1,t*(wrap?3.1:1.68))*Math.min(1,power*pressure*1.7)
 if(opacity<=(stroke.weights.get(i)||0))continue
 stroke.weights.set(i,opacity)
 if(tool==='match')targetColor.setHex(refColor(v.x,v.y,v.z))
 pix.setHex(stroke.inks.get(pointKeys[i])??0xe1b990).lerp(targetColor,opacity)
 inkMap.set(pointKeys[i],pix.getHex())
 }
 stroke.changed=true
 }
 surface()
}
function affect(h,prev){
 const a=prev||h.point
 stroke.contact=h.point.clone()
 if(tool==="follow"){followStroke(a,h.point);return}
 if(phase>=4){paintStroke(h,a);return}
 if(tool==='add'){
 let center=addCenter(h)
 if(Math.abs(center.x)+radius>2.18||Math.abs(center.z)+radius>2.18||center.y+radius>4.31){message('这里超出了转台范围。请缩小泥团，或换个落点。');return}
 sculpt(center,center)
 }else sculpt(a,h.point)
}
// Capsule strokes on the field. Local inverse advection for dragging, smooth union for grafts.
function sculpt(a,b,delta){
 if(state.pair&&(tool==='add'||tool==='coil')&&Math.abs(a.x)>radius*.33){
 const mirror=v=>new V(-v.x,v.y,v.z)
 fieldStroke(mirror(a),mirror(b),delta,true)
 stroke.paired=true
 }
 fieldStroke(a,b,delta,false)
}
function fieldStroke(a,b,delta,defer){
 const add=tool==='add',coil=tool==='coil',move=tool==='move',smooth=tool==='smooth',knead=tool==='knead'
 const r=radius,s=clamp(power*pressure,.04,1),k=Math.max(.022,r*(.12+.52*state.blend))
 const pad=r+((add||coil)?band+.04:0),dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,length2=dx*dx+dy*dy+dz*dz
 const lo=(u,v,o)=>Math.max(2,Math.floor((Math.min(u,v)-pad)/cell+o))
 const hi=(u,v,o)=>Math.min(N-3,Math.ceil((Math.max(u,v)+pad)/cell+o))
 const x0=lo(a.x,b.x,mid),x1=hi(a.x,b.x,mid),y0=Math.max(5,lo(a.y,b.y,bottom)),y1=hi(a.y,b.y,bottom),z0=lo(a.z,b.z,mid),z1=hi(a.z,b.z,mid)
 const src=move?stroke.before:field
 if(smooth||knead)scratch.set(field)
 const mag=({down:.119,up:-.115,cut:.52,ridge:-.295,knead:.058})[tool]||0
 
 for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 const X=(x-mid)*cell-a.x,Y=(y-bottom)*cell-a.y,Z=(z-mid)*cell-a.z
 const t=length2?clamp((X*dx+Y*dy+Z*dz)/length2,0,1):0
 const dd=(X-t*dx)**2+(Y-t*dy)**2+(Z-t*dz)**2
 if(dd>pad*pad)continue
 const i=x+y*N+z*L,old=field[i]
 let value=old
 if(add||coil){
 const dist=Math.sqrt(dd)-r
 value=mixClay(old,dist,k)
 }else{
 const f=1-dd/(r*r),w=f*f*(3-2*f)
 if(move){
 // Integrate backward in short steps to prevent folds on long pulls.
 let xx=X,yy=Y,zz=Z
 for(let j=0;j<5;j++){
 let q=Math.max(0,1-(xx*xx+yy*yy+zz*zz)/(r*r)),u=q*q*(3-2*q)*.2
 xx-=delta.x*u;yy-=delta.y*u;zz-=delta.z*u
 }
 value=sample(src,x+(xx-X)/cell,y+(yy-Y)/cell,z+(zz-Z)/cell)
 }else{
 if(smooth||knead){
 const gap=smooth&&r>.14?2:1
 let m=(scratch[i-gap]+scratch[i+gap]+scratch[i-gap*N]+scratch[i+gap*N]+scratch[i-gap*L]+scratch[i+gap*L])/6
 value+=(m-old)*w*Math.min(.91,s*1.63)
 }
 value+=mag*r*s*f*f
 if(knead)value-=r*.019*s*Math.sin(f*pi)**2
 }
 }
 field[i]=clamp(Math.max(value,.065-(y-bottom)*cell),-band,band)
 }
 if(defer)return
 if(rebuild())stroke.changed=true
 else{field.set(stroke.before);rebuild();message('保留一点泥料再继续。')}
}


let gesture=null,lastStamp=0
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!active)return
 if(film)film.manual=true
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size>1){complete();gesture='pinch';return}
 let h=hit(e.clientX,e.clientY,true)
 gesture=e.shiftKey||e.button===1?'pan':e.button===2||e.altKey||tool==='orbit'||!h?'orbit':'edit'
 ring.visible=false;ghost.visible=twin.visible=false;$('#cue').hidden=true
 if(gesture!=='edit')return
 pressure=e.pointerType==='pen'?clamp(e.pressure*1.65,.18,1.4):1
 startAction()
 if(tool==='move')grab(h,e)
 else affect(h)
 lastPoint=h;lastStamp=performance.now();showRing(h)
 $('#part').textContent=subtitles[subject]
}
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId)
 if(!p){if(e.pointerType!=='touch'&&tool!=='orbit')showRing(hit(e.clientX,e.clientY));return}
 let dx=e.clientX-p[0],dy=e.clientY-p[1]
 if(pointers.size>1){
 const other=[...pointers].find(([id])=>id!==e.pointerId)[1]
 const distance=(a,b)=>Math.hypot(a-other[0],b-other[1])
 zoom=clamp(zoom*distance(e.clientX,e.clientY)/Math.max(1,distance(...p)),.6,5.5)
 target.sub(screenVector(dx*.5,dy*.5));view()
 }else if(gesture==='orbit'){
 yaw-=dx*.009;pitch=clamp(pitch+dy*.009,-1.555,1.555);view()
 }else if(gesture==='pan'){target.sub(screenVector(dx,dy));view()}
 else if(gesture==='edit'&&stroke){
 if(tool==='move')pull(e)
 else if(tool!=='add'&&tool!=='fill'&&Math.hypot(dx,dy)>.6&&performance.now()-lastStamp>9){
 const h=hit(e.clientX,e.clientY,state.easy&&['follow','match'].includes(tool))
 if(h){
 pressure=e.pointerType==='pen'?clamp(e.pressure*1.65,.18,1.4):1
 const from=lastPoint&&lastPoint.object===h.object&&lastPoint.point.distanceTo(h.point)<Math.max(radius*4,.35)?lastPoint.point:null
 affect(h,from);showRing(h)
 }
 lastPoint=h;lastStamp=performance.now()
 }else if(tool!=='add'&&tool!=='fill')return
 }
 pointers.set(e.pointerId,[e.clientX,e.clientY])
}
function finish(e){
 if(!pointers.has(e.pointerId))return
 if(gesture==='edit'&&stroke&&tool!=='move'&&tool!=='add'&&tool!=='fill'&&e.type==='pointerup'){
 const [x,y]=pointers.get(e.pointerId)
 if(Math.hypot(x-e.clientX,y-e.clientY)>1){
 const h=hit(e.clientX,e.clientY)
 if(h)affect(h,lastPoint&&lastPoint.object===h.object&&lastPoint.point.distanceTo(h.point)<.55?lastPoint.point:null)
 }}
 pointers.delete(e.pointerId);complete()
 gesture=pointers.size?'orbit':null
 ring.visible=false;ghost.visible=twin.visible=false;draw()
}
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=finish
canvas.onpointerleave=()=>{ring.visible=false;ghost.visible=twin.visible=false;draw()}
canvas.onwheel=e=>{
 if(film)film.manual=true
 e.preventDefault()
 const b=canvas.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const before=screenVector(x,y)
 zoom=clamp(zoom*Math.exp(-e.deltaY*.0013),.6,5.5);view()
 target.add(before.sub(screenVector(x,y)));view()
}

// IndexedDB preserves typed arrays without rounding strokes or uploading geometry.
const db=new Promise(resolve=>{
 try{
 const req=indexedDB.open('TianjinContinuous_v1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('pieces')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>resolve(null)
 }catch{resolve(null)}
})
async function record(key,value){
 let database=await db
 if(!database)throw Error('storage disabled')
 return new Promise((ok,fail)=>{
 const tx=database.transaction('pieces',value?'readwrite':'readonly'),s=tx.objectStore('pieces')
 const r=value?s.put(value,key):s.get(key)
 tx.oncomplete=()=>ok(r.result);tx.onerror=tx.onabort=()=>fail(tx.error)
 })
}
const ready=Promise.all([record('draft').then(v=>draft=v),record('book').then(v=>book=v||[])]).catch(()=>{})

function message(text){if($('#feedback'))$('#feedback').textContent=text}
function schedule(){dirty=true;clearTimeout(timer);timer=setTimeout(cache,550)}
function cache(){
 clearTimeout(timer)
 if(film||!dirty||!active)return
 if(stroke){schedule();return}
 dirty=false;draft=snapshot()
 storing=record('draft',draft).then(()=>{if($('#saved'))$('#saved').textContent='草稿已保存'}).catch(()=>{if($('#saved'))$('#saved').textContent='仅本次会话可用'})
}

function shot(w=800){
 ring.visible=false;ghost.visible=twin.visible=false
 const image=document.createElement('canvas'),ctx=image.getContext('2d')
 let ar=canvas.width/canvas.height
 image.width=w;image.height=Math.round(w/ar)
 const bg=ctx.createLinearGradient(0,0,0,image.height)
 bg.addColorStop(0,'#f4e9d5');bg.addColorStop(1,'#dcc3a6')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,image.height)
 const oldLayer=layer
 setLayer('mine')
 engine.render(scene,camera)
 setLayer(oldLayer)
 ctx.drawImage(canvas,0,0,w,image.height)
 return image
}
function download(url,file){
 const a=document.createElement('a');a.href=url;a.download=file;a.click()
}
async function collect(){
 complete()
 let id='item'+Date.now(),v=snapshot(),entry={id,name:state.name||subtitles[subject],image:shot(440).toDataURL('image/jpeg',.86),date:new Date().toLocaleDateString('zh-CN')}
 try{
 await record(id,v)
 const updated=[entry,...book]
 await record('book',updated);book=updated
 message('已收藏。可在「我的作品」中重新打开三维泥偶。')
 }catch{message('本机存储不可用，请先导出作品卡或三维模型。')}
}
function postcard(){
 let image=shot(1600),out=document.createElement('canvas')
 out.width=image.width;out.height=image.height+350
 const g=out.getContext('2d')
 g.fillStyle='#fff5e1';g.fillRect(0,0,out.width,out.height);g.drawImage(image,0,0)
 g.textAlign='center';g.fillStyle='#44291f';g.font='95px brush,serif'
 g.fillText(state.name||subtitles[subject],800,image.height+125,1440)
 g.font='40px serif';g.fillText(state.wish,800,image.height+205,1420)
 g.fillStyle=ruby;g.font='36px serif';g.fillText('泥人张 · 云上工坊　'+(state.sign||'我的彩塑习作')+'　'+new Date().toLocaleDateString('zh-CN'),800,image.height+286)
 download(out.toDataURL(),(state.name||'泥塑')+'.png')
}
// Export a self-contained binary glTF with vertex colors and geometry.
function glb(){
 const json={asset:{version:'2.0',generator:'云上工坊'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],bufferViews:[],accessors:[],buffers:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.86}}]}
 let length=0,chunks=[]
 function add(array,type,componentType,target,limits={}){
 let bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
 const view=json.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length,target})-1
 chunks.push(bytes);length+=bytes.length
 if(length%4){chunks.push(new Uint8Array(4-length%4));length+=4-length%4}
 return json.accessors.push({bufferView:view,componentType,count:array.length/(type==='VEC3'?3:1),type,...limits})-1
 }
 for(const m of items()){
 const g=m.geometry,a=g.attributes;g.computeBoundingBox()
 let box=g.boundingBox,i=json.nodes.length
 json.scenes[0].nodes.push(i);json.nodes.push({name:m.name,mesh:i})
 const attrs={POSITION:add(a.position.array,'VEC3',5126,34962,{min:box.min.toArray(),max:box.max.toArray()}),NORMAL:add(a.normal.array,'VEC3',5126,34962),COLOR_0:add(a.color.array,'VEC3',5126,34962)}
 json.meshes.push({primitives:[{attributes:attrs,indices:add(g.index.array,'SCALAR',g.index.array.BYTES_PER_ELEMENT===2?5123:5125,34963),material:0}]})
 }
 json.buffers.push({byteLength:length})
 const bytes=new TextEncoder().encode(JSON.stringify(json)),pad=new Uint8Array((4-bytes.length%4)%4).fill(32),n=bytes.length+pad.length
 const url=URL.createObjectURL(new Blob([new Uint32Array([0x46546c67,2,28+n+length,n,0x4e4f534a]),bytes,pad,new Uint32Array([length,0x004e4942]),...chunks],{type:'model/gltf-binary'}))
 download(url,(state.name||'泥人')+'.glb');setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function controls(){
 if(!active)return
 $('#undo3').disabled=!undo.length;$('#redo3').disabled=!redo.length
 $('#strokes').textContent=state.count+' 笔'
 
}
function select(k){
 if(layer==='demo'&&k!=='orbit'&&demo)setLayer('both')
 if($('#lesson p'))$('#lesson p').textContent=k==='follow'?beginner[state.lesson]:k==='match'?'按住表面拖动，让示范色跟随笔尖落在泥坯上。转到侧面和背面继续画。':lessonText()
 if($('#easyLabel'))$('#easyLabel').hidden=!['match','follow'].includes(k);tool=k;ring.visible=false;ghost.visible=twin.visible=false; if($('#join3'))$('#join3').hidden=k!=='add'&&k!=='coil'
 document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
 $('#pivot').setAttribute('aria-pressed',k==='orbit')
 if(k==='orbit'&&phase!==3&&phase!==5)message(tools.orbit[1])
 else if(phase!==3&&phase!==5)message(tools[k][1])
 if(tools[k][2])radius=tools[k][2]
 if($('#r3')){
 $('#r3').value=radius*100
 $('#r3').parentElement.style.display=tools[k][2]?'block':'none'
 $('#strength').parentElement.style.display=tools[k][2]&&k!=='add'&&k!=='coil'?'block':'none'
 $('#rValue').textContent=Math.round(radius*100)
 }
 canvas.style.cursor=k==='orbit'?'grab':'crosshair'
 draw()
}
function panel(){
 const label=[...names,'题款']
 $('#route').innerHTML=label.map((n,j)=>`<button class="${j===phase?'here':''}" data-stage="${j}"><small>0${j+1}</small> ${n}</button>`).join('')
 let detail=`<div class="toolset">${categories[phase].map(k=>`<button data-tool="${k}">${tools[k][0]}</button>`).join('')}</div>`
 if(phase===1||phase===2)detail+='<div id="join3"><label class="pair"><input type="checkbox" id="pair3"> 双侧添泥</label><label>接缝柔和度 <b id="blendVal">'+Math.round(state.blend*100)+'%</b><input id="blend3" type="range" min="0" max="100" value="'+Math.round(state.blend*100)+'"></label></div>'
 if(phase===4)detail+=`<div id="paints">${[ruby,'#ed6734',gold,ivory,jade,blue,'#578eb3','#95558a',rose,skin,'#633320',carbon].map((c,j)=>`<button data-ink="${c}" aria-label="${['朱砂','橘红','金黄','米白','石绿','花青','天青','紫棠','桃红','肤色','赭石','墨黑'][j]}" style="background:${c}"></button>`).join('')}</div><div class="mix"><label>自选颜色 <input type="color" id="picker" value="${dye}"></label></div>`
 if(phase===3)detail=`<div class="air"><p>阴干时，哪种环境能让水分更均匀地散去？</p><div class="row"><button id="sun" class="chip">阳光直晒</button><button id="air" class="chip">阴凉通风</button></div><progress value="${state.dry?100:0}" max="100"></progress></div>`
 if(phase===5)detail=`<label>作品名<input maxlength="18" id="pieceName" value="${escapeText(state.name)}"></label><label>落款<input maxlength="12" id="artist" placeholder="你的名字" value="${escapeText(state.sign)}"></label><label>题词<input id="motto" maxlength="22" value="${escapeText(state.wish)}"></label><div class="row"><button id="card" class="chip">下载作品卡</button><button id="glb" class="chip">导出 GLB</button></div>`
 $('#tools3').innerHTML=`<div class="phaseTitle"><h2>${['醒泥','捏塑大形','细刻传神','静置阴干','施彩描花','题款收藏'][phase]}</h2><small id="strokes"></small></div>${detail}
 ${categories[phase].length?`<div class="settings"><label>笔头大小 <b id="rValue"></b><input id="r3" min="4" max="95" type="range"></label><label>力度 <b id="pValue">${Math.round(power*100)}%</b><input id="strength" type="range" min="5" max="100" value="${power*100}"></label></div>`:''}
 <p id="feedback" aria-live="polite">${instructions[phase]}</p>
 <button id="mentor3" hidden></button>
 <div class="row bottom">${state.lesson>0?'<button id="back3">上一步</button>':''}<button class="primary" id="next3">${phase===5?'收藏三维作品':'下一步 · '+label[phase+1]+' ⟶'}</button></div>`
 $('#route').querySelectorAll('button').forEach(b=>b.onclick=()=>stage(+b.dataset.stage))
 $('#tools3').querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>select(b.dataset.tool))
 $('#mentor3').onclick=chat

 if($('#r3')){
 $('#r3').oninput=e=>{radius=e.target.value/100;$('#rValue').textContent=e.target.value}
 $('#strength').oninput=e=>{power=e.target.value/100;$('#pValue').textContent=e.target.value+'%'}
 }
 if(phase===4){
 const hue=c=>{dye=c;$('#picker').value=c;document.querySelectorAll('[data-ink]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ink===c));if(tool==='erase'||tool==='orbit'||tool==='match')select('brush')}
 document.querySelectorAll('[data-ink]').forEach(b=>b.onclick=()=>hue(b.dataset.ink))
 $('#picker').oninput=e=>hue(e.target.value)
 hue(dye)
 
 }
 if(phase===3){
 $('#sun').onclick=()=>message('表面干得太快，泥坯容易开裂。换一个位置试试。')
 $('#air').onclick=()=>{
 clearInterval(drying)
 state.dry=false;surface()
 let n=0;message('正在模拟阴干，观察泥色由深变浅。')
 drying=setInterval(()=>{
 n+=2;$('#tools3 progress').value=n
 for(const m of items()){
 const attr=m.geometry.attributes.color,c=new C('#bc835b').lerp(new C('#e0b78c'),n/100)
 for(let j=0;j<attr.count;j++)attr.setXYZ(j,c.r,c.g,c.b)
 attr.needsUpdate=true
 }
 draw()
 if(n>=100){clearInterval(drying);state.dry=true;coachFeedback();schedule();message('泥色变浅，阴干完成。实际制作需要更长时间。')}
 },65)
 }
 }
 if(phase===5){
 for(let [k,id] of [['name','pieceName'],['wish','motto'],['sign','artist']])$('#'+id).oninput=e=>{state[k]=e.target.value;schedule()}
 $('#card').onclick=postcard;$('#glb').onclick=glb
 }
 panelCoach();controls()
 $('#tools3').scrollTop=0
}

const lessons=[
 [0,'醒泥','knead',.51,'在泥团正面按住来回揉压，转到另一侧再揉几下。先让表面平顺，底部坐稳。'],
 [1,'扶起身子','move',.92,'从泥团上半部向上拖约半个手掌。留住下半部的宽度，捏出上窄下宽的坐姿。'],
 [1,'接上头坯','add',.62,'在最高处轻点一次，贴一颗大泥团。半透明球是落点预览。头太大就撤销，调小笔头再试。'],
 [1,'抹合颈肩','smooth',.24,'在头和身子的连接处来回抹几次，转到背面也抹一遍。保留一点颈窝，别把轮廓抹没了。'],
 [1,'盘出双臂','coil',.18,'从左右肩头分别往肚子中间拖一条泥条，像两只手环抱。每只手一笔，留出怀里的位置。'],
 [1,'捏出坐姿','add',.33,'在肚子下方左右各贴一团泥作膝盖。换「捏拉」稍向外带，让双腿撑起身子。'],
 [1,'怀中物件','add',.29,''],
 [2,'鼻尖与双耳','add',.097,'放大脸部，在正中贴小鼻头。转到两侧再给耳朵添泥，换「捏拉」稍向下牵出耳垂。'],
 [2,'刻出眉眼','cut',.064,'从两侧向中间轻划弯弧作笑眼，再刻一条上扬的嘴角。笔头小些、力度轻些，失手就撤销。'],
 [2,'衣纹与细节','ridge',.072,'从肩到胸拖一条凸起的衣襟，换「刻线」顺着手臂压出衣褶。转到背后，把衣纹接起来。'],
 [3,'静置阴干','orbit',0,'沿转台检查一圈，看看有没有太薄的地方。准备好后，选一种环境让泥坯慢慢干透。'],
 [4,'铺底色','brush',.28,'先为脸和手铺肤色，再用大笔给衣服铺色。转动泥偶，照顾背面与腋下。整坯铺色会覆盖原有颜色。'],
 [4,'点睛描花','brush',.066,'换小笔，沿刻过的眉眼描一遍。给衣襟点几朵小花，换低力度在脸颊晕开一点桃红。'],
 [5,'题款留念','orbit',0,'把转台停在最喜欢的角度，给作品取名，写下想说的话。收藏后还能再打开修改。']
]
const giftSteps=[
 '在双手之间贴一团泥，用「捏拉」向一侧拉出鱼身。尾端再贴两小团泥，捏成分开的鱼尾。',
 '在胸前贴花心，调小泥团沿周围逐片加花瓣，再用「捏拉」把瓣尖轻轻向上带。',
 '往怀里添一团圆泥，换「捏拉」从上方拉出桃尖，再用「刻线」顺着桃身刻一道浅沟。',
 '在怀里添一件你熟悉的小物件。先贴泥团定大小，再拉出轮廓。也可以让双手空着。'
]
function lessonText(){return state.lesson===6?giftSteps[subject]:lessons[state.lesson][4]}
function lessonStats(){
 const l=state.lesson,log=state.log.filter(p=>p.lesson===l)
 const count=t=>log.filter(p=>t.includes(p.mode)).length
 const height=box.max.y-box.min.y,width=box.max.x-box.min.x
 const seen=log.length
 if(l===0)return count(['knead','smooth'])<2?'先试两笔，感受按压时表面怎样变化。':'泥面已揉过。换个角度看看，满意就扶起身子。'
 if(l===1)return height<width*1.05?'身子还偏扁，试着从上半部再向上提。':'现在身高约为宽度的 '+(height/width).toFixed(1)+' 倍。留出上方空间接头。'
 if(l===2)return !count(['add'])?'把光圈移到泥坯顶部，轻点接头。':height>3.95?'头顶快到工作区边缘了，后面添泥宜小。':'头坯已接入同一块泥。转到侧面检查重心。'
 if(l===3)return count(['smooth'])?'保持颈部过渡自然，别忘了后颈。':'用抹平沿着接缝走，别只按一个点。'
 if(l===4||l===5){
 const a=log.filter(p=>['coil','add','up'].includes(p.mode)),center=(box.max.x+box.min.x)*.5
 return a.some(p=>p.paired)||a.some(p=>p.x<center)&&a.some(p=>p.x>center)?'左右都添过泥了。侧面看看厚薄，再做微调。':a.length?'在另一边也试试，保留一点不对称更生动。':'先做一侧，换到另一侧再做一遍。'
 }
 if(l===7)return log.some(p=>p.paired)?'已在两侧添泥，转至侧面检查耳朵是否贴合。':count(['add'])<3?'还可打开双侧添泥，在一侧点出两只耳朵。':'可以改用捏拉，调整小部件的轮廓。'
 if(l===8)return count(['cut','ridge'])>=3?'已经落了几笔。从远处看，笑意够不够？':'先刻两条眼线，再刻嘴角。'
 if(l===10)return state.dry?'阴干完成，可以施彩。':'阴干只改变泥色和光泽，造型会保留。'
 if(phase===4){
 let n=0
 for(let p of pointKeys)if(inkMap.has(p))n++
 return '当前表面约 '+Math.round(100*n/pointKeys.length)+'% 已着色。'+(n?'留出素泥色也可以。':'可先调低力度，试一笔。')
 }
 if(phase===5)return '这件泥塑共留下 '+state.count+' 笔操作。'
 return seen?'已亲手完成 '+seen+' 笔，可以继续调整。':'参考图只作观察，按自己的想法下手。'
}
function coachFeedback(){
 if(!active||!$('#coachResponse'))return
 if(demo&&state.lesson===level&&$('#fitLabel')){assess(true);return}
 $('#coachResponse').textContent=lessonStats()
 if($('#dimensions'))$('#dimensions').textContent='高 '+(box.max.y-box.min.y).toFixed(2)+'　宽 '+(box.max.x-box.min.x).toFixed(2)+'　·　相对尺寸'
}
function focusView(face=false){
 let h=box.max.y-box.min.y,w=Math.max(box.max.x-box.min.x,box.max.z-box.min.z)
 const l=state.lesson
 const bonus=l===2?1.11:0
 target.set((box.max.x+box.min.x)/2,face?box.max.y-Math.min(.65,h*.27):(box.min.y+box.max.y+bonus)/2,(box.max.z+box.min.z)/2)
 pitch=l===2?.25:face?.06:.16;yaw=0
 zoom=clamp(3.41/(face?Math.min(1.8,h):Math.max(h+bonus,w+.15)),.66,3)
 if(demo&&layer!=='mine'){let top=Math.max(box.max.y,demo.geometry.boundingBox.max.y);target.set(0,face?2.55:top/2,0);zoom=face?1.64:3.48/Math.max(top,2.13)}
 view()
}
function coachPoint(){
 const l=state.lesson
 if([10,13].includes(l))return
 const g=shape.geometry,p=g.attributes.position,n=g.attributes.normal
 const top=box.max.y,base=box.min.y,h=top-base,w=box.max.x-box.min.x,cx=(box.min.x+box.max.x)/2
 const ratio=[.54,.82,1,.61,.49,.22,.36,.79,.84,.52,0,.35,.85][l]??.5
 let X=cx+([4,5].includes(l)?-.26*w:l===8?-.1*w:0),Y=base+ratio*h
 let best=Infinity,k=0
 for(let j=0;j<p.count;j++){
 const score=(p.getX(j)-X)**2+(p.getY(j)-Y)**2+(l===2?-.42*n.getY(j):-.07*p.getZ(j))
 if(score<best){best=score;k=j}
 }
 let v=new V().fromBufferAttribute(p,k).project(camera),x=(v.x+1)*50,y=(1-v.y)*50
 const mark=$('#cue')
 mark.style.left=x+'%';mark.style.top=y+'%'
 mark.dataset.gesture=l===1?'lift':l===4?'arm':[0,3,8,9,11,12].includes(l)?'slide':'tap'
 mark.hidden=false
 clearTimeout(tip);tip=setTimeout(()=>mark.hidden=true,5200)
}
function setupLesson(){
 const l=state.lesson,rec=lessons[l]
 select(rec[2])
 if(rec[3]){radius=rec[3];$('#r3').value=radius*100;$('#rValue').textContent=Math.round(radius*100)}
 if(l===11||l===12){
 const hex=l===11?skin:carbon
 document.querySelector('[data-ink="'+hex+'"]')?.click()
 }
 if(l===8||l===9||l===1||l===0){
 power=l===8?.47:l===9?.4:l===1?.74:.49
 $('#strength').value=power*100;$('#pValue').textContent=Math.round(power*100)+'%'
 }
 coachFeedback()
}
function panelCoach(){
 const l=state.lesson,rec=lessons[l]
 $('#mentor3').remove()
 $('#tools3').insertAdjacentHTML('afterbegin',`<div id="lesson"><div class="coachHead"><i class="avatar"></i><b>泥师傅带你做</b><button id="ask3">问一问 ↗</button></div><div class="coachTitle"><small>${String(l+1).padStart(2,'0')} / ${lessons.length}</small> ${rec[1]}</div><p>${lessonText()}</p><div id="coachResponse"></div><div id="wholeScore"></div><div class="coachButtons">${l!==10&&l!==13?'<button id="how">看落点</button>':''}<button id="observe">看参考</button><button id="read3" title="使用浏览器中文朗读">朗读</button></div></div>`)
 $('#ask3').onclick=chat
 if($('#how'))$('#how').onclick=()=>{setupLesson();focusView(l===7||l===8||l===12);coachPoint()}
 $('#observe').onclick=()=>{
 helper.innerHTML=`<div class="top"><h2>观察 · ${subtitles[subject]}</h2><button onclick="helper.close()">×</button></div><div class="figure" style="border-radius:16px" data-theme="${subject===3?0:subject}"></div><p>${lessonText()}</p>${shapeClue(subject,l)}<small>图为造型参考，关闭后继续自己的作品。</small>`
 helper.showModal()
 }
 $('#read3').onclick=()=>{
 if(!window.speechSynthesis){message('此浏览器不支持语音，请阅读上方提示。');return}
 speechSynthesis.cancel()
 let u=new SpeechSynthesisUtterance(rec[1]+'。'+$('#lesson p').textContent+'。'+scoreText);u.lang='zh-CN';u.rate=.94
 u.onerror=()=>{if(active&&state.lesson===l)message('当前语音不可用，请阅读上方提示。')}
 speechSynthesis.speak(u)
 }
 const back=$('#back3')
 if(back)back.onclick=()=>lesson(l-1)
 $('#next3').textContent=l===13?'收藏三维作品':'下一步 · '+lessons[l+1][1]+' →'
 $('#next3').onclick=()=>{
 if(l===10&&!state.dry){message('选择阴干方式，等进度条走完再施彩。');return}
 if(l===13)collect();else lesson(l+1)
 }
 if($('#pair3')){
 $('#pair3').checked=!!state.pair
 $('#pair3').onchange=e=>{state.pair=e.target.checked;message(state.pair?'沿转台中线左右同时接泥或盘条。靠近中心时只落一团。':'只在你触碰的位置添泥。');schedule()}
 }
 if($('#blend3'))$('#blend3').oninput=e=>{state.blend=+e.target.value/100;$('#blendVal').textContent=e.target.value+'%';schedule()}
 setupLesson();attachCoach()
}
function lesson(l){
 complete();clearInterval(drying)
 if(window.speechSynthesis)speechSynthesis.cancel()
 $('#cue').hidden=true;ghost.visible=twin.visible=false
 const previous=phase;if(![4,5,7].includes(l))state.pair=false;state.lesson=l;phase=lessons[l][0]
 if((phase>=4)!==(previous>=4))rebuild();else surface();panel();schedule();resize()
 if([1,2,3,4,5,6,7,8,9,10,11,12,13].includes(l))focusView(l===7||l===8||l===12)
 if(matchMedia('(max-width:850px)').matches)modal.scrollTop=0
}
function stage(j){lesson(lessons.findIndex(v=>v[0]===j))}


const observer=new ResizeObserver(resize)
function close(){
 if(!active)return
 if(film){cancelAnimationFrame(film.id);film=null;dirty=false}else dirty=true
 complete();cache();clearInterval(drying);ghost.visible=twin.visible=false;if(window.speechSynthesis)speechSynthesis.cancel();pointers.clear();observer.disconnect();active=false;dispose()
}
modal.addEventListener('close',close)
function open(i=1,t=0,v=null,watch=false){
 close()
 try{initialize()}catch(err){
 console.error(err);openBox('暂时无法启动三维工坊','<p>当前浏览器的 WebGL 不可用。请在启用硬件加速的新版 Edge 或 Chrome 中打开。</p>');return
 }
 active=true;fresh=!v;layer=t===3?'mine':'both';assist=true;opacity=.5;phase=v?v.phase:0;subject=t
 state=v?structuredClone(v.state):{easy:t!==3,name:subtitles[t],sign:'',wish:themes[t]?.wish||'一捧泥土，一份心意',count:0,dry:false,lesson:0,log:[],blend:.61}
 openBox('三维工坊',`<div id="route"></div><div id="layout3"><div id="viewport">
 <div id="compare3"><div class="layerTabs"><button data-layer="mine">我的泥坯</button><button data-layer="both">轮廓叠加</button><button data-layer="demo">只看示范</button></div><label>透明度<input id="fade3" aria-label="示范透明度" type="range" min="5" max="95" value="50"></label><span id="legend"></span></div><div id="cue" hidden></div><div id="bar3"><button id="pivot" title="切换旋转和工具">⟳ 旋转</button><button id="undo3">↶ 撤销</button><button id="redo3">↷ 重做</button><button id="reset3">复位视角</button></div>
 <div class="readout"><span id="part">${subtitles[t]}</span><span id="angle"></span></div><div id="dimensions"></div>
 <div class="angles"><button data-view="0">正面</button><button data-view="1">侧面</button><button data-view="2">背面</button><button data-view="3">俯视</button><button id="less" aria-label="缩小">−</button><button id="more" aria-label="放大">＋</button></div>
 </div><div id="tools3"></div></div><div class="foot3"><span>拖空白处或按右键旋转　·　滚轮缩放　·　Shift 拖动平移　·　触屏双指缩放平移</span><span id="saved">本机草稿</span></div>`,true)
 modal.className='wide atelier'
 $('#viewport').prepend(canvas);canvas.setAttribute('aria-label','可旋转和捏塑的三维泥坯')
 $('.atelier .top h2').textContent='三维工坊 · '+(subtitles[t])
 initField(v);home()
 if(watch){playClay();return}
 if(v)load(v)
 surface();panel();resize();if(!v)focusView();observer.observe($('#viewport'))
 $('#pivot').onclick=()=>{if(tool==='orbit')setupLesson();else select('orbit')}
 $('#undo3').onclick=()=>reverse(undo,redo);$('#redo3').onclick=()=>reverse(redo,undo)
 $('#reset3').onclick=()=>focusView()
 $('#more').onclick=()=>{zoom=Math.min(5.5,zoom*1.22);view()}
 $('#less').onclick=()=>{zoom=Math.max(.6,zoom/1.22);view()}
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{let j=+b.dataset.view;yaw=j===3?0:j*pi/2;pitch=j===3?1.52:.055;view()})
 schedule()
}
document.addEventListener('keydown',e=>{
 if(!active||helper.open||e.target.tagName==='INPUT')return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?reverse(redo,undo):reverse(undo,redo)}
})
window.addEventListener('pagehide',cache)
async function choose(i=0){
 await ready
 openBox('挑一件参考，从一团泥开始',`<div class="row shelf"><span>${'14 步立体示范 · 实时比对泥坯'}</span>${draft?'<button class="chip" id="continue3">继续上次的作品 →</button>':''}</div>
 <div class="choices">${[0,1,2].map(j=>{let k=(current+j)%3;return `<button data-choice="${k}"><div class="figure" data-theme="${k}"></div><h2>${subtitles[k]}</h2><p>${themes[k].wish}</p><span>看故事，挑造型 ⟶</span></button>`}).join('')}</div>

 <button id="watchChoice">▶ 看泥师傅从头做一遍</button><button id="free3"><b>自由泥塑</b><span>不指定题材，也可以跟随泥师傅练习。</span><strong>自由创作 →</strong></button>
 <small>观看示范不影响草稿。新建会替换草稿，收藏会保留。</small>`,true)
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>shapeStory(+b.dataset.choice))
 $('#watchChoice').onclick=()=>open(0,current,null,true)
 $('#free3').onclick=()=>open(0,3)
 if($('#continue3'))$('#continue3').onclick=()=>open(draft.phase,draft.subject,draft)
}
async function gallery(){
 await ready
 openBox('我的三维作品',`<div class="row shelf"><span>本机收藏 · ${book.length} 件</span>${draft?'<button class="chip" id="continue3">继续草稿 →</button>':''}<button class="chip" onclick="choose()">新建作品</button></div><div class="grid">${book.map((v,j)=>`<article><img src="${v.image}" style="width:100%;border-radius:8px"><h3>${escapeText(v.name)}</h3><p>${v.date}</p><button class="chip" data-book="${j}">打开三维作品</button></article>`).join('')}</div>${book.length?'':'<p>完成彩绘后，进入「题款」收藏第一件三维作品。</p>'}`,true)
 if($('#continue3'))$('#continue3').onclick=()=>open(draft.phase,draft.subject,draft)
 document.querySelectorAll('[data-book]').forEach(b=>b.onclick=async()=>{const v=await record(book[+b.dataset.book].id);open(5,v.subject,v)})
}
function guide(){
 openBox('手作指南','<h3>从一团泥到一个人</h3><p>选一件范例，泥师傅会分十四小步陪你做。每一步都延续手里的泥坯。点「轮廓叠加」对照三维示范。青色区域要补泥，橙色区域要收泥。点「定位调整」可转向偏差位置。「随形笔」只在划过的区域按示范修形。开启新手辅助时，笔迹同步作用于前后两面，「随色笔」按范例颜色逐笔上色。贴合度按当前部位的双向表面距离估计，供练习参考。</p><h3>接泥与推抹</h3><p>选择「接泥」时，半透明圆球显示新泥的大小和位置。轻点泥面就能贴合。想做手臂，可用「盘条」沿身子拉出一条新泥。用「抹平」顺着接缝推匀。勾选双侧添泥，会沿转台中线镜像放置。</p><h3>转动和保存</h3><p>右键或拖空白处旋转，滚轮缩放，Shift 拖动平移。触屏可双指缩放平移。切换工序不会换坯，题款后可收藏、下载作品卡和导出 GLB。</p><button class="primary" onclick="choose()">开始手作 ⟶</button>')
}
function answer(q){
 if(/背面|旋转|转到|缩放|翻面/.test(q))return '拖背景或按右键转动。想准确观察，点转台下方的正面、侧面或背面。滚轮可放大，按住 Shift 拖动可平移。'
 if(/接缝|融合|合并|贴泥|连接/.test(q))return '让新泥压进旧泥一点，接泥时会自动融合。想让连接更圆润，先调高接缝柔和度，接好后再用抹平轻扫交界。'
 if(active&&/贴合|青色|橙色|轮廓/.test(q))return '青色表示这里的泥料还不够，橙色表示泥面超过了示范。贴合度按这一环节两层表面的距离估算，反映位置和大小，不评价创意。'+scoreText
 if(active&&/现在|下一步|当前|怎么做|这步|点评|建议|工具/.test(q))return lessons[state.lesson][1]+'。'+(scoreText||lessonStats())+' '+tools[tool][1]
 if(/手臂|胳膊|泥条/.test(q))return '到塑形选择盘条，笔头调到 16 至 20。按住肩头，沿胸口往下划。另一边再来一次，手臂就能环抱住肚子。'
 if(/鼻子|耳朵|眼睛|笑脸/.test(q))return '用小号接泥点出鼻尖和耳朵。换刻线，减小力度，从眼角向中间缓缓划出一条弧线。'
 if(/寓意/.test(q))return themes[subject]?.notes[2][4]||'从日常生活里挑一件你喜欢的东西，放在泥人怀里。'
 if(/收藏|下载|保存/.test(q))return '题款时可以收藏三维作品、导出 GLB 模型或当前角度的作品卡。'
}
let film=null
const movieStyle=document.createElement('style')
movieStyle.textContent=`
.buttons{flex-wrap:wrap;row-gap:8px}
#watchClay,#watchChoice{color:#962d1b;border:1px solid #b26848;background:#fff9eaeb;border-radius:40px;padding:10px 18px;font-weight:600}
#watchChoice{margin:12px 0}
.movie #compare3,.movie #bar3,.movie .angles,.movie .foot3,.movie #dimensions{display:none!important}
.movie #tools3{gap:14px;padding:10px}
.movie #tools3>*{flex-shrink:0}
.movie #tools3 button,.movie select{border:1px solid #d5c1a6;background:#fff9ef;color:#523520;border-radius:24px;padding:8px 13px;font:inherit;cursor:pointer}
.movie #tools3 .hot{background:#9d3522;color:white;border-color:#9d3522}
.movie #tools3 .lineup{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.movie #tools3 .lineup>*{flex:1;padding:8px 4px;font-size:14px;white-space:nowrap}
.movie #tools3 h3{font:32px brush;margin:0}
.movie #tools3 p{line-height:1.75;margin:0;color:#644c36;min-height:3.5em}
.movie #tools3 small{color:#855738}
.movie #progressClay{width:100%;accent-color:#9d3522;cursor:pointer}
.movie #tools3 [aria-pressed=true]{color:#fff;background:#28695c;border-color:#28695c}
.movie #chapters{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.movie #chapters button{font-size:14px;padding:6px}
@media(max-width:850px){.movie #tools3{gap:7px;padding:8px 0}.movie #tools3 h3{font-size:24px}.movie #tools3 p{font-size:14px}.movie #viewport{height:40dvh;min-height:230px}.movie #tools3 .lineup>*{font-size:13px}.buttons #watchClay{padding:0 10px}}
`
document.head.append(movieStyle)
$('.hero .buttons .primary').insertAdjacentHTML('afterend','<button id="watchClay">▶ 看师傅示范</button>')
$('#watchClay').onclick=()=>open(0,current,null,true)
function playClay(){
 modal.classList.add('movie')
 $('.atelier .top h2').textContent='泥师傅示范 · '+subtitles[subject]
 tool='orbit';layer='mine';dirty=false;clearTimeout(timer)
 const f=film={step:-1,playing:true,elapsed:0,last:0,id:0,raw:field.slice(),manual:false}
 const seconds=[3,3,4,3,4,3,4,3,4,4,3,5,5,9]
 const notes=['先揉匀泥料，收平表面，给泥团留一个稳当的底。','掌根托住下半部，向上提泥，收出肩膀。','贴上圆头坯，让下巴略微向前探。','从颈窝向两肩抹开，把两团泥接顺。','沿肩向下盘泥条，再把手腕弯向胸前。','向两侧按出膝头，两只脚丫朝前。',giftSteps[subject],'鼻尖只添一小点泥，两耳贴着脸颊捏薄。','眉弓轻挑，嘴角上扬，笑意就出来了。','添上发饰，收细衣褶，再修怀中物件的纹样。','放在阴凉通风处慢慢干透。这里加快了时间。','先铺衣裤与肤色，让大块颜色相互衬托。','描眉眼，染红脸颊，再用细笔提亮纹样。','转一圈看神态和衣纹。喜欢这个样子，可以接手题款或继续修改。']
 $('#tools3').innerHTML=`<div class="lineup">${subtitles.slice(0,3).map((s,i)=>'<button data-film="'+i+'" aria-pressed="'+(i===subject)+'">'+s+'</button>').join('')}</div>
 <small id="sceneNo"></small><h3 id="sceneName"></h3><p id="sceneNote"></p>
 <input type="range" aria-label="示范进度" id="progressClay" min="0" max="1400" value="0">
 <div class="lineup"><button id="playClay" class="hot">暂停</button><button id="againClay">重播</button><select aria-label="播放速度" id="rateClay"><option value=".5">慢放</option><option value="1" selected>1 倍</option><option value="2">2 倍</option></select><button id="spinClay">复位</button></div>
 <div id="chapters">${['揉泥','塑形','刻画','阴干','彩绘','成品'].map((s,i)=>'<button data-jump="'+[0,1,7,10,11,13][i]+'">'+s+'</button>').join('')}</div>
 <button id="takeClay">从这里接手捏塑 →</button><small>拖动转台看细节，滚轮或双指缩放。观看不会改动草稿。</small>`
 const range=$('#progressClay'),play=$('#playClay'),rate=$('#rateClay')
 function setup(n){
 const before=f.step
 f.step=state.lesson=n;phase=lessons[n][0];state.dry=n>10
 $('#sceneNo').textContent='泥师傅手记　/　'+String(n+1).padStart(2,'0')+' · 14'
 $('#sceneName').textContent=n===13?'彩塑初成':lessons[n][1]
 $('#sceneNote').textContent=notes[n]
 $('#takeClay').textContent=n===13?'为成品题款留念 →':'从这里接手捏塑 →'
 document.querySelectorAll('[data-jump]').forEach((b,i)=>b.setAttribute('aria-pressed',i===phase))
 if(n>=11&&before>=11)return
 if(n<10){
 if(!n)scratch.set(f.raw)
 else{if(before!==n-1)buildDemo(n-1);scratch.set(targetField)}
 level=n;buildDemo(n)
 f.changed=[]
 for(let i=0;i<G;i++)if(scratch[i]!==targetField[i])f.changed.push(i)
 field.set(scratch)
 }else{
 level=9;buildDemo(9);field.set(targetField);rebuild()
 if(n>=11){
 const {position:q,color:c}=shape.geometry.attributes
 f.final=new Float32Array(c.array.length);f.base=f.final.slice();f.timing=new Float32Array(q.count)
 const col=new C()
 for(let i=0;i<q.count;i++){
 const x=q.getX(i),y=q.getY(i),z=q.getZ(i),id=regionMap[regionAt(x,y,z)]
 col.setHex(refColor(x,y,z)).toArray(f.final,i*3)
 if((y>2.1&&y<2.91&&z>.47&&Math.abs(x)<.76)||id===8||id===13)col.setHex(0xf0b486)
 else if(y<1.85&&col.r>.72&&col.g>.44&&col.b<.21)col.setHex([0xb53223,0x287d71,0x233961][subject])
 col.toArray(f.base,i*3)
 f.timing[i]=clamp((y+.12*Math.sin(x*7+z*4))/4.3,0,.9)
 }
 }
 }
 }
 function render(n,t){
 if(n!==f.step)setup(n)
 const u=clamp(t*1.15,0,1),s=u*u*(3-2*u)
 if(n<10){
 for(let j=0;j<f.changed.length;j++){
 const i=f.changed[j],a=scratch[i],b=targetField[i]
 if(!s||s===1){field[i]=s?b:a;continue}
 const y=(Math.floor(i/N)%N-bottom)*cell,x=(i%N-mid)*cell,z=(Math.floor(i/L)-mid)*cell
 if(n===1&&a<b){field[i]=a+(b-a)*s;continue}
 if(n===2||n===1||n===6){
 const cap=n===2?Math.hypot(x,(y-1.77-.815*s)*1.078,z-.035)-1.18*s:n===1?Math.hypot(x,(y-.88-.41*s)*1.08,z)-(.9+.24*s):z-.36-1.54*s
 field[i]=Math.max(b,Math.min(a,cap))
 }else{
 const order=n===4?(.55*(1.8-y)+.45*z)/1.22:n===5?Math.abs(x)/1.55:n===8?(x+.75)/1.5:n===9?y/4:0
 const w=order?clamp((s-.58*clamp(order,0,1))/.42,0,1):s
 field[i]=a+(b-a)*w
 }
 }
 rebuild()
 }else if(n===10){
 const c=new C('#be865d').lerp(new C('#e1b990'),s),attr=shape.geometry.attributes.color
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,c.r,c.g,c.b)
 attr.needsUpdate=true;state.dry=s===1
 }else if(n<13||!f.finished){
 const attr=shape.geometry.attributes.color,a=attr.array,dry=new C('#e1b990').toArray()
 for(let i=0;i<attr.count;i++){
 const w=n===13?1:clamp((u-f.timing[i])/.1,0,1)
 for(let j=0;j<3;j++){const k=i*3+j;a[k]=n===11?dry[j]*(1-w)+f.base[k]*w:f.base[k]*(1-w)+f.final[k]*w}
 }
 attr.needsUpdate=true
 }
 f.finished=n===13
 if(!f.manual){
 const h=clamp((n+t-1.8)/1.15,0,1),face=n>=7&&n<=9?Math.min(1,n+t-7,10-n-t):0
 target.set(0,1.04+.84*h+.73*face,0)
 zoom=1.39-.4*h+.65*face
 yaw=n===13?2*pi*(t*t*(3-2*t)):.36*Math.sin((n+t)*1.38)*(n===12?1-t:1)
 pitch=.16-.09*face;view()
 }else draw()
 range.value=(n+t)*100
 }
 function running(on){f.playing=on;play.textContent=on?'暂停':+range.value===1400?'再看一次':'继续';f.last=performance.now();cancelAnimationFrame(f.id);if(on)f.id=requestAnimationFrame(tick)}
 function seek(v){f.elapsed=v;const n=Math.min(13,Math.floor(v));render(n,v-n);running(f.playing&&v<14)}
 function tick(now){
 if(f!==film||!f.playing)return
 const n=f.step
 const dt=clamp(now-f.last,0,300)*Number(rate.value)/1000
 f.last=now
 f.elapsed=Math.min(n+1,f.elapsed+dt/seconds[n])
 render(n,f.elapsed-n)
 if(f.elapsed>=14){running(false);return}
 if(f.elapsed>=n+1)render(n+1,0)
 f.id=requestAnimationFrame(tick)
 }
 play.onclick=()=>{if(f.elapsed>=14){f.manual=false;seek(0)}running(!f.playing)}
 $('#againClay').onclick=()=>{f.manual=false;seek(0);running(true)}
 $('#spinClay').onclick=()=>{f.manual=false;seek(f.elapsed)}
 range.oninput=()=>{running(false);seek(+range.value/100)}
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{f.manual=false;seek(+b.dataset.jump)})
 document.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>open(0,+b.dataset.film,null,true))
 $('#takeClay').onclick=async()=>{
 running(false);await ready
 if(film!==f||draft&&!confirm('接手会替换当前草稿，已收藏的作品会保留。继续吗？'))return
 if(phase>=4){
 const attr=shape.geometry.attributes.color,c=new C()
 for(let i=0;i<attr.count;i++)inkMap.set(pointKeys[i],c.fromBufferAttribute(attr,i).getHex())
 }
 const v=snapshot();open(phase,subject,v)
 }
 resize();observer.observe($('#viewport'));seek(0);running(true)
}


return {open,choose,gallery,guide,answer,active:()=>active}
})()


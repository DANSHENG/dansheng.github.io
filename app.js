/* 旦生校园 App 产品页：手机演示、时间线、可以拖动的 bot。数据都是示例。 */
{
const $=id=>document.getElementById(id),D=window.Dansheng;

/* rigs here are framed close to the egg; what moves outside the frame still shows */
const rigIn=(host,o)=>{const r=new D(host,o);r.svg.setAttribute('viewBox','30 -4 140 160');return r};

/* phone demo */
const eggs=[['steady','旦生'],['steady','智汇岛'],['curious','小竹'],['gentle','阿暖']];
const wk=[['b',1,1,2,'高等数学'],['m',2,2,2,'程序设计'],['r',3,3,2,'大学物理'],['b',4,1,2,'高等数学'],['m',5,4,2,'英语写作'],['r',2,5,1,'体育'],['b',4,5,2,'程序实验']];
const cells=Array.from({length:30},(_,i)=>`<i style="grid-area:${2+Math.floor(i/5)}/${1+i%5}"></i>`).join('');
const PAGES=[
  ['首页','需要的都在这儿。',`<h3>首页<small>邯郸校区</small></h3>
<div class="pcard on"><small>下一节 · 09:55</small><b>程序设计</b><small>H2115，还有 25 分钟</small></div>
<div class="pair"><div class="pcard"><small>饭卡余额</small><b>¥86.40</b><small>昨天花了 ¥31.5</small></div><div class="pcard"><small>宿舍电费</small><b>12.6 度</b><small>快没电了</small></div></div>
<div class="pcard"><small>食堂现在的人数</small><b class="s">南区食堂 312 人</b><div class="bar"><i style="width:78%"></i></div><b class="s">北区食堂 126 人</b><div class="bar"><i style="width:32%"></i></div></div>
<div class="pair"><div class="pcard"><small>下一班校车</small><b>10:20</b><small>邯郸到江湾</small></div><div class="pcard"><small>空教室</small><b>14 间</b><small>第二教学楼</small></div></div>
<div class="pcard"><small>教务处通知</small><b class="s">关于期末考试安排的通知</b></div>`],
  ['课程','周四有作业要交。',`<h3>课程<small>第 10 周</small></h3><div class="wk">${['一','二','三','四','五'].map(d=>`<span>${d}</span>`).join('')}${cells}${wk.map(([c,d,r,n,t])=>`<b class="${c}" style="grid-area:${r+1}/${d}/span ${n}">${t}</b>`).join('')}</div>
<div class="pcard"><small>周四 23:59 截止</small><b class="s">程序设计 · 实验三</b></div><div class="pcard"><small>周日 23:59 截止</small><b class="s">大学物理 · 第五次作业</b></div>`],
  ['Agent','找我们聊聊？',`<h3>Agent</h3><div class="bubl">有作业卡住了？我来帮你解。</div><div class="peggs">${eggs.map(([k,n])=>`<div><div class="egghost" data-k="${k}"></div>${n}</div>`).join('')}</div>`],
  ['树洞','今天在聊什么呢。',`<h3>树洞<small>最新</small></h3>${[['二教自习室的暖气也太舒服了，差点睡着','24 条回复'],['求推荐好吃的夜宵，江湾这边的','61 条回复'],['期末周互相打气楼，进来报个到','108 条回复'],['捡到一把蓝色雨伞，在图书馆前台','7 条回复']].map(([t,n])=>`<div class="post">${t}<br><small>${n}</small></div>`).join('')}`],
  ['邮箱','有两封新邮件。',`<h3>收件箱<small>2 封未读</small></h3>${[['图书馆','您预约的图书已到馆'],['课程助教','实验三的补充说明'],['研究生院','讲座报名确认'],['教务处','考试时间调整提醒']].map(([a,b],i)=>`<div class="post"><b>${a}</b>${i<2?' ·':''}<br><small>${b}</small></div>`).join('')}`]
];
const pal=rigIn($('pal')),screen=$('screen'),tabs=$('tabs');
let phoneRigs=[];
tabs.innerHTML=PAGES.map(([n],i)=>`<button type="button" role="tab" id="tab${i}" data-i="${i}" aria-controls="screen">${n}</button>`).join('');
screen.setAttribute('role','tabpanel');
const rest=()=>$('palSay').textContent=PAGES[tab][1];
let tab=0;
function show(i,react){
  tab=i;for(const r of phoneRigs)r.dispose();
  screen.innerHTML=PAGES[i][2];screen.setAttribute('aria-labelledby','tab'+i);rest();
  phoneRigs=[...screen.querySelectorAll('[data-k]')].map(e=>rigIn(e,{persona:e.dataset.k}));
  for(const b of tabs.children){const on=+b.dataset.i===i;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1}
  if(react){pal.play(['nod','tilt','jump','hi'][i%4])}
}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,true)});
tabs.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const i=(tab+d+PAGES.length)%PAGES.length;show(i,true);tabs.children[i].focus()});
show(0);

/* the course page beside the list: rendered like the phone demo, not a screenshot */
const learn=$('learnScreen');
if(learn)learn.innerHTML=PAGES[1][2].split('<div class="pcard">')[0]+`<p class="lbl">今天 · 周二</p>
<div class="pcard on"><small>第 3–4 节 · H2115</small><b class="s">程序设计</b></div>
<div class="pcard"><small>第 6 节 · 正大体育馆</small><b class="s">体育</b></div>
<p class="lbl">截止作业</p>
<div class="pcard"><small>周四 23:59 截止</small><b class="s">程序设计 · 实验三</b></div>
<div class="pcard"><small>周日 23:59 截止</small><b class="s">大学物理 · 第五次作业</b></div>`;

/* 旦生 beside the phone: tap it, or lift it; it falls back to its spot */
pal.hatch(300);
pal.draggable({start(){$('palSay').textContent='哎，慢点慢点！'},end(){setTimeout(rest,1400)}});
const pokes=[];
$('pal').addEventListener('click',()=>{
  const now=performance.now();pokes.push(now);while(now-pokes[0]>3000)pokes.shift();pal.poke();
  if(pokes.length>=8){pokes.length=0;pal.flash('dizzy',2600)}else if(pokes.length>=5)pal.flash('angry',1800);else{pal.flash('happy',1200);pal.play('jump')}
});
addEventListener('pointermove',e=>{for(const r of [pal,guard]){const b=r.host.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)continue;const c=v=>Math.max(-1,Math.min(1,v));r.look(c((e.clientX-b.left-b.width/2)/(b.width*.8)),c((e.clientY-b.top-b.height*.4)/(b.height*.8)))}},{passive:true});

/* a day */
$('dayList').innerHTML=[
  ['07:40','上课提醒','上课前发送提醒，课表中显示教室和任课教师。','高等数学 · H3108'],
  ['10:10','校车时刻','显示邯郸、江湾、枫林、张江各校区之间的班次及下一班发车时间。','下一班 10:20'],
  ['11:45','食堂和图书馆人数','显示食堂和图书馆的实时人数。','北区食堂人少'],
  ['14:00','空教室查询','按教学楼查询空闲教室及座位数。','第二教学楼空 14 间'],
  ['17:30','通知汇总','汇总教务处、研究生院及各院系通知，附件可直接下载。','3 条新通知'],
  ['22:50','电费和饭卡','宿舍电量不足时发送提醒，同时记录校园卡消费。','还剩 12.6 度']
].map(([t,h,p,s])=>`<li><time>${t}</time><h3>${h}</h3><p>${p}</p><strong>${s}</strong></li>`).join('');

/* the yard: drag any bot, it stays where it is put. Positions are fractions of the yard */
const dark=matchMedia('(prefers-color-scheme:dark)');
const PAL={zhd:['#0B6477','#3C9DB0','#E3F5F8','#93CFDB'],fudan:['#0E419C','#3B6FC4','#FFFFFF','#A9C2EA'],jade:['#0B6E4F','#3FA37C','#E8F7F0','#8FD3B6'],coral:['#B23A48','#E07A5F','#FDEDEA','#F3A99A'],violet:['#5B3A9E','#8E6CCF','#F1EBFC','#C2AEEE'],amber:['#9A5200','#D98E1F','#FFF4E0','#F2C77A']};
const BOTS=[
  ['旦生','steady','fudan',[.5,.36],[.5,.3],1.5,'有作业卡住了？我来帮你解。','happy'],
  ['智汇岛','steady','zhd',[.27,.34],[.2,.55],1,'想查点什么？','proud'],
  ['小竹','curious','jade',[.73,.34],[.8,.55],1,'诶，最近有什么新鲜事？','surprised'],
  ['阿暖','gentle','coral',[.13,.74],[.2,.84],1,'累了就来跟我说说。','shy'],
  ['拆拆','geek','violet',[.87,.74],[.8,.84],1,'有问题就贴过来，我来拆。','proud'],
  ['小橙','genki','amber',[.5,.8],[.5,.78],1,'嘿！今天想干点什么？','happy']
];
const yard=$('yard'),note=$('yardNote'),clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
let talking=0;
const bots=BOTS.map(([name,persona,color,wide,narrow,k,line,mood])=>{
  const el=document.createElement('div');el.className='bot';
  el.innerHTML='<div class="egghost"></div><span></span>';el.lastChild.textContent=name;yard.append(el);
  const rig=rigIn(el.firstChild,{persona}),b={el,rig,k,wide,narrow,color,at:null};
  let from;
  rig.draggable({
    start(){hush();from=pos(b);el.classList.add('up');note.textContent=name+'被提起来了。'},
    move(dx,dy){const w=yard.clientWidth,h=yard.clientHeight;b.at=[from[0]+dx/w,from[1]+dy/h];place(b)},
    end(){el.classList.remove('up');note.textContent=name+'就待在这儿了。'}
  });
  el.firstChild.addEventListener('click',()=>{rig.poke();rig.flash(mood,1600);speak(b,line)});
  b.say=()=>speak(b,line);
  return b;
});
function pos(b){return b.at||(yard.clientWidth<620?b.narrow:b.wide)}
function place(b){
  const w=yard.clientWidth,h=yard.clientHeight,s=clamp(w*.125,76,136)*b.k;
  b.el.style.width=s+'px';
  const [x,y]=pos(b),X=clamp(x*w,s*.5,w-s*.5),Y=clamp(y*h,s*.58+16,h-s*.58-20);
  if(b.at)b.at=[X/w,Y/h];
  b.el.style.left=X+'px';b.el.style.top=Y+'px';
}
function hush(){clearTimeout(talking);yard.querySelector('q')?.remove()}
function speak(b,line){
  hush();const q=document.createElement('q');q.textContent=line;b.el.append(q);
  // keep the bubble inside the yard
  const r=q.getBoundingClientRect(),y=yard.getBoundingClientRect(),d=Math.max(0,y.left+8-r.left)-Math.max(0,r.right-y.right+8);
  q.style.marginLeft=d+'px';if(r.top<y.top+6)q.style.marginBottom=(r.top-y.top-6)+'px';
  talking=setTimeout(hush,3600);
}
function paint(){
  // the yard sits in an inverted band: light colours when the page is dark
  const t=document.documentElement.dataset.theme,page=t?t==='dark':dark.matches,o=page?0:2;
  for(const b of bots){const c=PAL[b.color];b.el.style.setProperty('--up',c[o]);b.el.style.setProperty('--lo',c[o+1])}
}
paint();dark.addEventListener('change',paint);
const themeWatch=new MutationObserver(paint);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const yardSize=new ResizeObserver(()=>{hush();bots.forEach(place)});yardSize.observe(yard);
$('tidy').addEventListener('click',()=>{hush();for(const b of bots){b.at=null;place(b);b.rig.squash()}note.textContent='都站回原位了。'});
bots.forEach(place);
// 旦生 opens the conversation, once the yard has its size
setTimeout(()=>{if(!yard.querySelector("q")){bots[0].say();clearTimeout(talking)}},700);

const guard=rigIn($('guard'),{persona:'cool'});
const bye=rigIn($('bye'),{mood:'happy'});
$('bye').addEventListener('click',()=>{bye.poke();bye.play('jump')});bye.draggable();

D.start();
}

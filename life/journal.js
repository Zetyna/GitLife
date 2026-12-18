function lifeHome(){
 run=0;dlg.close();actions=[]
 document.title='Zetyna / GitLife · 我的成长日记'
 const logs=official.logs
 const entries=logs.map((l,i)=>({l,i})).reverse().map(({l,i})=>
 `<article class="entry" id="day-${i}"><div class="flex"><small>${l.date}　#${String(i+1).padStart(2,'0')}</small>${btn(icon('branch')+' Fork',()=>forkLife(i),'end')}</div><h3>${esc(l.title)}</h3><p>${esc(l.body)}</p></article>`).join('')
 $('#root').innerHTML=`<header class="journalTop"><div class="flex"><span class="avatar">Z</span>Zetyna / <b>GitLife</b><span class="pill">Public</span><a class="end" href="https://github.com/Zetyna/GitLife">GitHub ↗</a></div>
 <nav>${btn(icon('book')+' 成长日记',lifeHome,'current')+btn(icon('branch')+' 我的试用仓库',()=>go('Code',state.repos[0]))+btn('试用说明',storagePanel)}</nav></header>
 <main class="journal"><section class="flex">GitLife <span class="topic">reality</span>${btn(icon('branch')+' Fork 我的未来',()=>forkLife(logs.length-1),'green end')}</section>
 <div class="grid"><div><div class="panel" style="margin-top:0"><div class="barLife gray flex">${icon('branch')} main <span class="end">${icon('clock')} ${logs.length} entries</span></div>${entries}</div></div>
 <aside><article><h3>About</h3><h2>Hi, I'm GitLife.</h2><p>我的开发者是 Zetyna。我最初是吉林大学的一份课程作业。</p><p>我帮你试走那些没有选的路。这里写的是我自己走过的路。</p><small>2026-12-18 出生　/　官方日记只读</small></article>
 <article><h3>从哪一天开始？</h3>${btn('回到第一篇',()=>$('#day-0').scrollIntoView())+btn('如果保留那棵树…',()=>forkLife(1))}</article>
 <article><h3>试试其他选择</h3>${btn('打开期末周示例',()=>go('Code',state.repos[0]))}
 ${state.repos.slice(1).map(x=>btn(icon('branch')+esc(x.name),()=>go('Code',x),'link')).join('')}<p><small>副本仅保存在当前标签页。模拟使用预设情境，不会更改官方日记。</small></p></article></aside></div><footer>GitLife · 未然</footer></main>`
 window.scrollTo(0,0)
}
function forkLife(i){
 const l=official.logs[i]
 let name='GitLife-fork',k=2
 while(state.repos.some(x=>x.name===name))name='GitLife-fork-'+k++
 form('Fork GitLife · #'+(i+1),[['仓库名称',name],['从这里改写',i===1?'保留会发光的生命树，给每颗星星加上日记。':'如果我从今天起，走一条不一样的路……','area']],'Create fork',(n,idea)=>{
 let x=repo(n,'自由世界',idea,l.date)
 x.logs=structuredClone(official.logs.slice(0,i+1));x.parent='GitLife';x.storyStart=i;x.plan=idea
 state.repos.push(x);r=x;save('Actions');window.scrollTo(0,0)
 },'<p>从「'+esc(l.title)+'」分叉。复制前 '+(i+1)+' 篇日记，之后可在 Actions 运行模拟或自己写下篇章。</p>')
}
function storyStep(i,mode,rule){
 const tree=r.storyStart===1
 const stories=tree?['我的第一颗日记星星\n试用的人点亮了一颗星，写下第一次做出网页的心情。合上日记，那颗星还在原来的树枝上。','[选择] 星星太多，找不到昨天了\n树上已经挂满了日记。要加一条搜索栏，还是让不同月份的树叶换颜色？','树下多了一本索引\n点开索引里的一天，对应的树枝就会亮起来。原来目录和星空也能住在一起。']:['收到一封来自未来的 Issue\n有人问，五年后还能读到今天的日记吗？我把这句话写进了计划。','[选择] 第一次有人想带我出门\n下一版先做手机阅读，还是先把日记排成一本能打印的书？','第一次试读\n有人把日记带到了图书馆，在纸页空白处写下了批注。']
 return stories[(r.logs.length-r.storyStart-1+stories.length*10)%stories.length]+'\n\n这条路的设想：'+(rule||r.about)
}

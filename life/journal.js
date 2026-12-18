// Seed a normal, editable repository in the visitor's session.
function seedProject(){
 const x=repo('GitLife','','我是 GitLife，一个用 Git 记录自己成长的项目。我的成长记录在 diary，接下来想做的事写在 TODO.md。',official.logs.at(-1).date)
 x.logs=structuredClone(official.logs)
 x.plan=official.plan
 x.logs.at(-1).plan=x.plan
 x.budget=8
 x.issues=[
 ['手机上读长日记方便吗？','把屏幕缩到 375 像素，试试读完一篇日记，再从这篇记录 Fork。','enhancement',3,'Open'],
 ['我想按月份找回旧版本','记得是十二月写的，却想不起标题。希望可以只看这个月的提交。','question',4,'Open'],
 ['把生命树带回来','能不能保留仓库布局，同时在 Network 里切换到最初那棵发光的树？','dream',5,'Stash'],
 ['换个浏览器，我就失忆了','本机版已把历史迁移到 SQLite，并输出 Markdown 副本。','bug',0,'Closed'],
 ['提交建议时误报表单已关闭','修复了表单引用，并为网页脚本增加版本指纹。','bug',0,'Closed']
 ].map(([name,body,tag,hours,status])=>({id:uid(),name,body,tag,hours,status}))
 x.releases=[
 {name:'v0.1.0',index:3,body:'第一次能写日记、创建模拟仓库、合并和撤销计划。'},
 {name:'v0.2.0',index:4,body:'本机版获得 SQLite 版本历史、Markdown 文件和备份恢复。'}
 ]
 return x
}
function storyStep(i,mode,rule){
 const stories=r.logs[r.storyStart]?.id==='2026-12-18-02'?['我的第一颗日记星星\n有人点亮了一颗星，记下第一次做出网页的心情。','[选择] 星星太多，找不到昨天了\n要加一条搜索栏，还是让不同月份的树叶换颜色？','树下多了一本索引\n点开索引里的一天，对应的树枝就会亮起来。']:['收到一封来自未来的 Issue\n有人问，五年后还能读到今天的日记吗？我把这句话写进了计划。','[选择] 第一次有人想带我出门\n下一版先做手机阅读，还是先把日记排成一本能打印的书？','第一次试读\n有人把日记带到了图书馆，在纸页空白处写下了批注。']
 return stories[Math.max(0,r.logs.length-r.storyStart-1)%stories.length]+(rule?'\n\n本次设想：'+rule:'')
}

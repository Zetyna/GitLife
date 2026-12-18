import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
const dest='dist/'
mkdirSync(dest,{recursive:true})
let js=readFileSync('app.js','utf8').replaceAll('\r','')
function replace(start,end,value){
 const a=js.indexOf(start),b=js.indexOf(end,a+1)
 if(a<0||b<0)throw Error(start+' missing')
 js=js.slice(0,a)+value+'\n'+js.slice(b)
}
replace('const demo=', 'function btn(',`
const demo=true,trial='GitLife-project-'+official.logs.at(-1).id
let state=JSON.parse(sessionStorage.getItem(trial)||'null')||{user:'Zetyna',repos:[],provider:'离线演示'},r=state.repos[0],page='Code',actions=[],run=0,tree=false,saved=null
function persist(){saved=JSON.stringify(state);sessionStorage.setItem(trial,saved)}
async function boot(){
 if(!r){r=seedProject();state.repos.push(r);persist()}
 else if(r.name==='GitLife'){
  const hash=s=>[...s].reduce((h,c)=>Math.imul(31,h)+c.codePointAt(0)|0,0)
  if(hash(r.about)===-548641406)r.about='我是 GitLife，一个用 Git 记录自己成长的项目。我的成长记录在 diary，接下来想做的事写在 TODO.md。'
  if(!state.updatedDiary){
   const removed=l=>l.id==='2026-12-18-01'&&[1424933913,1131469413].includes(hash(l.body))&&hash(l.title)===1950043974&&!l.file
   for(const x of state.repos){
    if(removed(x.logs[0]||{})){
     x.logs.shift()
     if(Number.isInteger(x.storyStart))x.storyStart=Math.max(0,x.storyStart-1)
     for(const release of x.releases)release.index=Math.max(0,release.index-1)
    }
    x.trash=x.trash.filter(t=>!removed(t.l))
    for(const entry of x.logs)if(entry.id==='2026-12-19-03'&&hash(entry.body)===-1445864426)entry.body=official.logs.find(l=>l.id===entry.id)?.body||entry.body
   }
   state.updatedDiary=true
  }
  persist()
 }
 render()
}
function resetTrial(){if(confirm('清空本标签页试用记录并重置示例？')){sessionStorage.removeItem(trial);location.reload()}}
function storagePanel(){modal('试用说明','<p>仅在当前标签页临时保存，关闭后不保证保留。请勿输入真实隐私。AI 建议和模拟使用预设示例。下载本机版可使用 SQLite、Markdown 与在线 AI。</p>'+btn('重置示例',resetTrial)+'<a href="https://github.com/Zetyna/GitLife">查看源码</a>')}
`)
replace('async function post(', 'function context()', `
function settings(){storagePanel()}
async function ask(task,context,example){return example}
`)
replace('async function restore(', 'document.onkeydown=', '')
js=js.replace("db='gitlife-v1',","").replace("state.provider==='API'?state.url:state.provider","'离线示例，不发送资料'").replace("查看将发送的资料","查看示例上下文").replace('日记保存在本机 SQLite 和 Markdown 文件中。','仅供本页临时体验。').replace("$('#root').innerHTML=`<header>", "$('#root').innerHTML=`<div class=\"trial\"><strong>GitLife 试用版</strong>　这是项目仓库的临时副本，修改仅在本标签页生效。AI 使用预设内容。 ${btn('试试合并建议',()=>generate(r.issues.find(x=>x.status==='Open')))} ${btn('重置示例',resetTrial)} <a href=\"https://github.com/Zetyna/GitLife\">GitHub ↗</a></div><header>")

.replaceAll('AI connections','试用说明').replaceAll('Backups and versions','试用说明').replaceAll('可能产生费用','仅演示预设情境')
const logs=readdirSync('life/diary').filter(n=>/^\d{4}-\d{2}-\d{2}-\d{2}\.md$/.test(n)).sort().map(n=>{
 const [heading,...lines]=readFileSync('life/diary/'+n,'utf8').trim().split('\n')
 if(!heading.startsWith('# ')||!lines.join('').trim())throw Error(n)
 return {date:n.slice(0,10),id:n.slice(0,-3),title:heading.slice(2).trim(),body:lines.join('\n').trim(),private:false,plan:'',file:''}
})
if(logs.length<2)throw Error('Missing journal')
js='const official='+JSON.stringify({logs,plan:readFileSync('life/TODO.md','utf8').trim()})+';\n'+js+'\n'+readFileSync('life/journal.js','utf8')
js=js
 .replace("let out=await ask('模拟'","let out=Number.isInteger(r.storyStart)?storyStep(i,mode,rule):await ask('模拟'")

 .replace("function go(p='Code',dest=r){","function go(p='Code',dest=r){window.scrollTo(0,0);")
js=js.replace("state.repos.push(x);r=x;save('Code')","if(base===state.repos[0]||Number.isInteger(base.storyStart))x.storyStart=i;state.repos.push(x);r=x;save('Code')")
 .replace("base.name+'-fork'","base.name+'-fork-'+(state.repos.length)")
 .replace("['设定',base.about","['设定',base.logs[i]?.id==='2026-12-18-02'?'如果保留发光的生命树？':base.about")
 .replace("['TODO.md','Projects','Current plans']","['TODO.md','Projects',r.plan.split('\\n')[0]||'Current plans']")
 .replace("['goals','Issues','Issues and goals']","['goals','Issues',r.issues.filter(x=>x.status==='Open').length+' open issues']")
 .replace("['releases','Releases','Life milestones']","['releases','Releases',r.releases.at(-1)?.name||'Life milestones']")
 .replace("name,()=>go(p),'link'","name,()=>name==='TODO.md'?plan():go(p),'link'")
 .replace("title+'：本周预留 2 小时完成一次尝试，周日复盘。'","title+' '+(x?.body||'先做一个可供试用的小版本，记录一次反馈。')")
 .replace("prev+'\\n- '+title","prev+'\\n- [ ] '+title")
if(/fetch\(|XMLHttpRequest|localStorage|API Key/.test(js))throw Error('Unexpected online code')
writeFileSync(dest+'app.js',js)
writeFileSync(dest+'style.css',readFileSync('style.css','utf8')+'\n.trial{padding:9px 3%;background:#ddf4ff;color:#1f2328;font-size:13px}.trial button,.trial a{display:inline-block;margin:3px;font-size:13px;padding:4px 9px}')
writeFileSync(dest+'style.css',readFileSync(dest+'style.css','utf8')+readFileSync('life/journal.css','utf8'))
writeFileSync(dest+'index.html',readFileSync('index.html','utf8').replace('<title>GitLife</title>',`<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; object-src 'none'; img-src data:; style-src 'self' 'unsafe-inline'; base-uri 'none'"><title>GitLife 在线试用</title>`))



// Version the static asset so browsers revalidate the trial after releases.
import {createHash} from 'node:crypto'
js=js.replace("function guard(e){alert(", "function guard(e){const notice=document.createElement('p');notice.setAttribute('role','alert');notice.textContent=(").replace("e.message)}\ndocument.addEventListener", "e.message);(dlg.open?dlg:document.body).prepend(notice)}\ndocument.addEventListener")
const revision=createHash('sha256').update(js).update(readFileSync(dest+'style.css')).digest('hex').slice(0,10)
writeFileSync(dest+'app.js',js)
writeFileSync(dest+'index.html',readFileSync(dest+'index.html','utf8').replace('style.css','style.css?v='+revision).replace('src="app.js"','src="app.js?v='+revision+'"'))

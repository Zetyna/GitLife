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
const demo=true,trial='GitLife-public-trial-v2'
let state=JSON.parse(sessionStorage.getItem(trial)||'null')||{user:'Demo',repos:[],provider:'离线演示'},r=state.repos[0],page='Code',actions=[],run=0,tree=false,saved=null
function persist(){saved=JSON.stringify(state);sessionStorage.setItem(trial,saved)}
async function boot(){
 if(!r){
 r=repo('MyLife','','期末周只有 15 小时。怎么在复习和独立开发之间做选择？')
 state.repos.push(r)
 r.plan='复习高数 12 小时，开发登录功能 8 小时。'
 commit('原型的第一个页面跑通了','想趁热打铁做完登录功能，可高数还有两章没有看。')
 r.issues.push({id:uid(),name:'期末周调整开发计划',tag:'question',hours:8,status:'Open',body:'先完成原型试用，推迟登录功能。'})
 persist()
 }
 lifeHome()
}
function resetTrial(){if(confirm('清空本标签页试用记录并重置示例？')){sessionStorage.removeItem(trial);location.reload()}}
function storagePanel(){modal('试用说明','<p>仅在当前标签页临时保存，关闭后不保证保留。请勿输入真实隐私。AI 建议和模拟使用预设示例。下载本机版可使用 SQLite、Markdown 与在线 AI。</p>'+btn('重置示例',resetTrial)+'<a href="https://github.com/Zetyna/GitLife">查看源码</a>')}
`)
replace('async function post(', 'function context()', `
function settings(){storagePanel()}
async function ask(task,context,example){return example}
`)
replace('async function restore(', 'document.onkeydown=', '')
js=js.replace("db='gitlife-v1',","").replace("state.provider==='API'?state.url:state.provider","'离线示例，不发送资料'").replace("查看将发送的资料","查看示例上下文").replace('日记保存在本机 SQLite 和 Markdown 文件中。','仅供本页临时体验。').replace("$('#root').innerHTML=`<header>", "$('#root').innerHTML=`<div class=\"trial\"><strong>GitLife 试用版</strong>　仅当前标签页保存，请勿填写隐私。AI 使用预设内容。 ${btn('试试合并建议',()=>generate())} ${btn('重置示例',resetTrial)} <a href=\"https://github.com/Zetyna/GitLife\">GitHub ↗</a></div><header>")
.replace("prev+'\\n- '+title","(prev.includes('登录功能 8 小时')?'复习高数 12 小时，保留 1 小时机动时间。':prev)+'\\n- '+title")
.replaceAll('AI connections','试用说明').replaceAll('Backups and versions','试用说明').replaceAll('可能产生费用','仅演示预设情境')
const logs=readdirSync('life/diary').filter(n=>/^\d{4}-\d{2}-\d{2}-\d{2}\.md$/.test(n)).sort().map(n=>{
 const [heading,...lines]=readFileSync('life/diary/'+n,'utf8').trim().split('\n')
 if(!heading.startsWith('# ')||!lines.join('').trim())throw Error(n)
 return {date:n.slice(0,10),id:n.slice(0,-3),title:heading.slice(2).trim(),body:lines.join('\n').trim(),private:false,plan:'',file:''}
})
if(logs.length<2)throw Error('Missing journal')
js='const official='+JSON.stringify({logs})+';\n'+js+'\n'+readFileSync('life/journal.js','utf8')
js=js.replace('<strong>GitLife 试用版</strong>',"${btn('← GitLife 成长日记',lifeHome)} <strong>试用版</strong>")
 .replace("let out=await ask('模拟'","let out=Number.isInteger(r.storyStart)?storyStep(i,mode,rule):await ask('模拟'")
 .replace("document.onkeydown=e=>{if(!r)return","document.onkeydown=e=>{if(!r||document.querySelector('.journal'))return")
 .replace("function go(p='Code',dest=r){","function go(p='Code',dest=r){window.scrollTo(0,0);")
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

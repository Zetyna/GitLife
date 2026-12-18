import {store,secret} from './store.mjs'
import http from 'node:http'
import {spawn} from 'node:child_process'
import {readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
const port=Number(process.env.GITLIFE_PORT||4179), origin='http://127.0.0.1:'+port
let login=false
function cli(args,input=''){
 const home=join(process.env.LOCALAPPDATA||homedir(),'GitLife','codex'),cwd=join(home,'empty')
 mkdirSync(cwd,{recursive:true})
 return new Promise((ok,no)=>{
 const child=spawn('codex',args,{cwd,windowsHide:true,timeout:180000,env:{...process.env,CODEX_HOME:home,OPENAI_API_KEY:'',CODEX_API_KEY:''}})
 let out='',err=''
 child.stdout.setEncoding('utf8').on('data',d=>out+=d)
 child.stderr.setEncoding('utf8').on('data',d=>err+=d)
 child.on('error',()=>no(Error('请先安装 Codex CLI 并加入 PATH')))
 child.on('close',code=>code?no(Error('Codex 未登录或运行失败，请检查登录、额度及网络')):ok(out||err))
 child.stdin.on('error',()=>{});child.stdin.end(input)
 })
}
http.createServer(async(req,res)=>{
 const send=x=>res.end(JSON.stringify(x))
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'")
 try{
 if('http://'+req.headers.host!==origin)throw Error('Host')
 if(req.method==='GET'){
 let file={'/':'index.html','/app.js':'app.js','/style.css':'style.css'}[req.url]
 if(!file){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'/':'text/html','/style.css':'text/css','/app.js':'text/javascript'})[req.url]+';charset=utf-8')
 return res.end(readFileSync(new URL(file,import.meta.url)))
 }
 if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')throw Error('Origin')
 let body='';req.setEncoding('utf8');for await(const d of req){body+=d;if(body.length>64000000)throw Error('上下文过长')}
 const data=JSON.parse(body);if(!['/ask','/login','/logout','/status'].includes(req.url))return send(store(req.url,data));let {text,url,key,model,provider}=data
 if(req.url==='/login'){
 if(!login){login=true;cli(['login']).catch(()=>{}).finally(()=>login=false)}
 return send('请在系统浏览器完成 ChatGPT 登录，随后检查状态')
 }
 if(req.url==='/status'){if(login)return send('等待浏览器授权');await cli(['login','status']);return send('已登录 Codex')}
 if(req.url==='/logout'){await cli(['logout']);return send('已退出')}
 if(req.url!=='/ask'||!text)throw Error('请求无效')
 if(provider==='ChatGPT'){
 let result=await cli(['exec','--ignore-user-config','--ephemeral','--skip-git-repo-check','--sandbox','read-only','-c','features.shell_tool=false','-'],text)
 return send(result)
 }
 if(!key)key=secret(url);const u=new URL(url.replace(/\/+$/,'')+'/chat/completions')
 if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('请使用 HTTPS 或本机地址')
 const resp=await fetch(u,{method:'POST',redirect:'error',signal:AbortSignal.timeout(90000),headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify({model,messages:[{role:'user',content:text}],max_tokens:1200})})
 if(!resp.ok)throw Error('API 返回 '+resp.status)
 send((await resp.json()).choices[0].message.content)
 }catch(e){res.statusCode=400;send(e.message)}
}).listen(port,'127.0.0.1',()=>console.log(origin))

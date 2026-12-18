import {DatabaseSync} from 'node:sqlite'
import {createHash,randomUUID} from 'node:crypto'
import {join,dirname} from 'node:path'
import {homedir} from 'node:os'
import * as fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const hash=x=>createHash('sha256').update(x).digest('hex')
export const root=process.env.GITLIFE_DATA||join(process.env.LOCALAPPDATA||homedir(),'GitLife','data')
const backups=join(root,'backups'),files=join(root,'Repositories')
fs.mkdirSync(backups,{recursive:true,mode:0o700})
const db=new DatabaseSync(join(root,'gitlife.db'))
db.exec('PRAGMA synchronous=FULL; PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS objects(hash TEXT PRIMARY KEY, data TEXT); CREATE TABLE IF NOT EXISTS revisions(id INTEGER PRIMARY KEY, parent INTEGER, stamp TEXT, label TEXT, data TEXT); CREATE TABLE IF NOT EXISTS mirror(path TEXT PRIMARY KEY, digest TEXT); CREATE TABLE IF NOT EXISTS vault(endpoint TEXT PRIMARY KEY, secret TEXT)')
const query=(sql,...args)=>db.prepare(sql).get(...args)
const head=()=>query('SELECT max(id) AS id FROM revisions').id||0
function check(ok){if(!ok)throw Error('Invalid GitLife data')}
const str=v=>typeof v==='string',safe=v=>str(v)&&/^[\w-]{1,80}$/.test(v),day=v=>str(v)&&/^\d{4}-\d\d-\d\d$/.test(v)
export function validate(s){
 check(str(s.user)&&s.user&&Array.isArray(s.repos)&&s.repos.length&&str(s.url)&&str(s.model)&&['离线演示','ChatGPT','API','DeepSeek'].includes(s.provider))
 const ids=new Set()
 for(let [i,r] of s.repos.entries()){
 check(safe(r.id)&&!ids.has(r.id)&&str(r.name)&&str(r.world)&&!!r.world===!!i&&day(r.date)&&str(r.about)&&str(r.plan)&&Number.isFinite(r.budget))
 ids.add(r.id)
 for(let k of ['logs','issues','prs','trash','releases'])check(Array.isArray(r[k]))
 for(let l of [...r.logs,...r.trash.map(t=>t.l)])check(safe(l.id)&&day(l.date)&&str(l.title)&&str(l.body)&&(!l.file||/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(l.file)))
 for(let x of r.issues)check(str(x.name)&&str(x.body)&&safe(x.id)&&Number.isFinite(x.hours)&&['Open','Closed','Stash'].includes(x.status)&&str(x.tag))
 for(let p of r.prs)check(safe(p.id)&&str(p.title)&&str(p.base)&&str(p.status)&&str(p.author)&&str(p.source)&&p.changes.length&&p.changes.every(c=>safe(c.id)&&str(c.text)))
 for(let x of r.releases)check(str(x.name)&&str(x.body))
 }
}
function pack(s){
 const add=db.prepare('INSERT OR IGNORE INTO objects VALUES(?,?)')
 function put(obj){let data=JSON.stringify(obj),id=hash(data);add.run(id,data);return id}
 return JSON.stringify({...s,repos:s.repos.map(r=>{
 let parent=null
 let logs=r.logs.map(l=>{
 let data=put(l)
 parent=put({parent,data})
 return parent
 })
 return {...r,logs,trash:r.trash.map(t=>({...t,l:put(t.l)}))}
 })})
}
function read(id){
 let row=query('SELECT data FROM revisions WHERE id=?',id)
 if(!row)throw Error('Revision unavailable')
 let s=JSON.parse(row.data),get=id=>JSON.parse(query('SELECT data FROM objects WHERE hash=?',id).data)
 for(let r of s.repos){r.logs=r.logs.map(h=>get(get(h).data));for(let t of r.trash)t.l=get(t.l)}
 return s
}
function atomic(path,bytes){
 fs.mkdirSync(dirname(path),{recursive:true})
 let tmp=path+'.'+randomUUID()+'.tmp'
 fs.writeFileSync(tmp,bytes,{mode:0o600,flush:true})
 fs.renameSync(tmp,path)
}
function mirror(s){
 let old=new Map(db.prepare('SELECT * FROM mirror').all().map(x=>[x.path,x.digest]))
 function write(path,bytes){
 let dest=join(files,path),digest=hash(bytes)
 if(fs.existsSync(dest)){
 let prev=fs.readFileSync(dest)
 if(hash(prev)!==digest&&hash(prev)!==old.get(path))atomic(join(root,'external-edits',String(Date.now()),path),prev)
 if(hash(prev)!==digest)atomic(dest,bytes)
 }else atomic(dest,bytes)
 old.delete(path);db.prepare('INSERT OR REPLACE INTO mirror VALUES(?,?)').run(path,digest)
 }
 for(let r of s.repos){
 let dir='repo-'+r.name.replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,40)+'-'+r.id
 let md=(name,txt)=>write(join(dir,name+'.md'),txt+'\n')
 md('README','# '+r.name+'\n\n'+r.about);md('TODO',r.plan)
 for(let l of r.logs){
 let attachment=''
 if(l.file){
 let img='attachments/'+l.id+'.'+l.file.split(';')[0].split('/')[1]
 write(join(dir,img),Buffer.from(l.file.split(',')[1],'base64'))
 attachment='\n\n![attachment](../../../'+img+')'
 }
 md('diary/'+l.date.slice(0,4)+'/'+l.date.slice(5,7)+'/'+l.date.slice(8)+'-'+l.id,'# '+l.title+'\n\n'+l.date+(l.private?' · Private':'')+'\n\n'+l.body+attachment)
 }
 for(let x of r.issues)md('goals/'+x.id,'# '+x.name+'\n\n'+x.status+' · '+x.tag+'\n\n'+x.body)
 r.releases.forEach((x,i)=>md('releases/'+(i+1),'# '+x.name+'\n\n'+x.body))
 }
 for(let [path,digest] of old){
 let dest=join(files,path)
 if(fs.existsSync(dest)&&hash(fs.readFileSync(dest))===digest)fs.unlinkSync(dest)
 db.prepare('DELETE FROM mirror WHERE path=?').run(path)
 }
}
function backup(label){
 let name=label+'-'+Date.now()+'.json'
 atomic(join(backups,name),JSON.stringify(read(head())))
 return name
}
const list=()=>fs.readdirSync(backups).filter(x=>/^[a-z]+-\d+\.json$/.test(x)).sort((a,b)=>Number(b.split('-')[1].split('.')[0])-Number(a.split('-')[1].split('.')[0]))
function save({state,version,label,parent}){
 validate(state)
 const v=head()
 if(v!==version)throw Error('其他页面已更新，请刷新后重试')
 if(v&&!list().some(x=>x.startsWith('daily-')&&new Date(+x.slice(6,-5)).toDateString()===new Date().toDateString()))backup('daily')
 db.exec('BEGIN IMMEDIATE')
 try{
 db.prepare('INSERT INTO revisions(parent,stamp,label,data) VALUES(?,?,?,?)').run(parent??v,new Date().toISOString(),label||'Save',pack(state))
 db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 let warning=''
 try{mirror(state)}catch(e){warning='SQLite 已保存，Markdown 同步失败：'+e.message}
 return {version:head(),warning}
}
function protect(value,reverse=false){
 if(process.platform!=='win32')throw Error('仅 Windows 支持保存密钥')
 const cmd='Add-Type -AssemblyName System.Security; $ErrorActionPreference="Stop"; $b=[Convert]::FromBase64String([Console]::In.ReadToEnd()); [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::'+(reverse?'Unprotect':'Protect')+'($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))'
 let p=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',cmd],{windowsHide:true,input:reverse?value:Buffer.from(value).toString('base64'),encoding:'utf8'})
 if(p.status!==0)throw Error('Windows 密钥保护失败')
 return reverse?Buffer.from(p.stdout.trim(),'base64').toString():p.stdout.trim()
}
export function secret(url){let x=query('SELECT secret FROM vault WHERE endpoint=?',url);return x?protect(x.secret,true):''}
export function store(path,b){
 if(path==='/load')return {state:head()?read(head()):null,version:head(),root}
 if(path==='/save')return save(b)
 if(path==='/backup')return backup('manual')
 if(path==='/versions')return {versions:db.prepare('SELECT id,parent,stamp,label FROM revisions ORDER BY id DESC').all(),backups:list()}
 if(path==='/restore'){
 if(head()!==b.version)throw Error('Refresh required')
 let s=b.state
 if(b.id)s=read(b.id)
 if(b.file){check(list().includes(b.file));s=JSON.parse(fs.readFileSync(join(backups,b.file),'utf8'))}
 validate(s);if(head())backup('restore')
 return {...save({state:s,version:b.version,parent:b.id,label:'Restore'}),state:s}
 }
 if(path==='/vault'){
 if(b.key)db.prepare('INSERT OR REPLACE INTO vault VALUES(?,?)').run(b.url,protect(b.key))
 else db.prepare('DELETE FROM vault WHERE endpoint=?').run(b.url)
 return true
 }
 if(path==='/has-key')return !!query('SELECT endpoint FROM vault WHERE endpoint=?',b.url)
 throw Error('Unknown request')
}


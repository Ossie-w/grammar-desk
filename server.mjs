import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve,basename} from 'node:path'
import {randomUUID} from 'node:crypto'
const test=process.argv.includes('--test'), root=test?'cache/test-'+randomUUID():'.',port=test?Number(process.env.TEST_PORT||49832):49831,host='127.0.0.1:'+port
for(const d of ['data','backups','config','exports'])fs.mkdirSync(join(root,d),{recursive:true})
const dir=join(root,'backups'),path=join(root,'data/learning.db'),secret=join(root,'config/key.bin')
function verify(db){
 if(db.prepare('pragma quick_check').get().quick_check!=='ok')throw Error('数据库损坏，已停止写入')
 for(const r of db.prepare('select value from items').iterate())JSON.parse(r.value)
}
if(!fs.existsSync(path)&&fs.readdirSync(dir).some(x=>x.endsWith('.db')))throw Error('数据文件缺失，请先从备份恢复')
const fresh=!fs.existsSync(path),db=new DatabaseSync(path)
if(fresh)db.exec('create table items(id text primary key,value text not null);pragma user_version=1')
verify(db)
const all=()=>Object.fromEntries(db.prepare('select * from items').all().map(r=>[r.id,JSON.parse(r.value)]))
const put=db.prepare('insert or replace into items values(?,?)')
let rev=randomUUID(),dirty=!fresh&&!fs.readdirSync(dir).some(f=>f.endsWith('.db')&&fs.statSync(join(dir,f)).mtimeMs>=fs.statSync(path).mtimeMs),timer,backupError=''
function day(){return new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)}
function list(){return fs.readdirSync(dir).filter(f=>/^(auto|manual|before)-[\d-]+\.db$/.test(f)).sort().reverse()}
function snapshot(type){
 const name=type+'-'+day()+'-'+Date.now()+'.db',file=join(dir,name)
 db.prepare('vacuum into ?').run(resolve(file+'.tmp'))
 const check=new DatabaseSync(file+'.tmp',{readOnly:true})
 try{verify(check)}finally{check.close()}
 fs.renameSync(file+'.tmp',file)
 if(type==='auto'){
 const sets=[new Set(),new Set(),new Set()]
 for(const f of list().filter(f=>f.startsWith('auto-'))){
 const date=f.slice(5,15),keys=[date,Math.floor((Date.parse(date)/86400000+3)/7),date.slice(0,7)]
 let keep=false
 keys.forEach((k,i)=>{if(sets[i].size<[7,4,6][i]&&!sets[i].has(k)){sets[i].add(k);keep=true}})
 if(!keep)fs.unlinkSync(join(dir,f))
 }}
}
function auto(){
 if(!dirty||list().some(f=>f.startsWith('auto-'+day())))return
 try{snapshot('auto');dirty=false;backupError=''}catch{backupError='自动备份失败，请检查磁盘空间并手动备份'}
}
function update(changes,restore=false){
 db.exec('begin immediate')
 try{
 if(restore)db.exec('delete from items')
 for(const [k,v] of Object.entries(changes)){
 if(!/^[a-zA-Z0-9_-]{1,100}$/.test(k)||['__proto__','constructor'].includes(k))throw Error('无效数据')
 if(restore)JSON.parse(v)
 put.run(k,restore?v:JSON.stringify(v))
 }
 db.exec('commit')
 }catch(e){db.exec('rollback');throw e}
 rev=randomUUID();dirty=true;clearTimeout(timer);timer=setTimeout(auto,45000)
}
function crypt(s,enc){
 const command='Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String([Console]::ReadToEnd());[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::'+(enc?'Protect':'Unprotect')+'($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))'
 return Buffer.from(execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],{input:Buffer.from(s).toString('base64'),windowsHide:true,env:{...process.env,TEMP:resolve('cache'),TMP:resolve('cache')}}).toString().trim(),'base64')
}
const books=[0,1,2].map(i=>JSON.parse(fs.readFileSync('content/book'+i+'.json')))
const profileFile=join(root,'config/profile.txt')
const profile=fs.existsSync(profileFile)?fs.readFileSync(profileFile,'utf8').trim():''
const meta=()=>({profile,rev,backups:list(),backupError,key:fs.existsSync(secret),books:books.map(b=>b.pages.length)})
let exitTimer,clients=0
function idle(delay=test?Number(process.env.TEST_IDLE||30000):30000){clearTimeout(exitTimer);exitTimer=setTimeout(()=>{if(!clients)stop()},delay)}
function stop(){auto();clearTimeout(timer);db.close();process.exit()}
process.on('SIGINT',stop)
process.on('SIGTERM',stop)
const server=createServer(async(req,res)=>{
 const send=(x,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(x))}
 try{
 if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host||req.headers['sec-fetch-site']==='cross-site')return send({},403)
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'")
 const url=new URL(req.url,'http://'+host),p=url.pathname
 if(p==='/live'){
 clients++;clearTimeout(exitTimer);res.writeHead(200,{'Content-Type':'text/event-stream'});res.write('data: ok\n\n')
 res.on('close',()=>{if(!--clients)idle()});return
 }
 if(p==='/state')return send({...meta(),data:all()})
 if(p==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(p==='/search'){
 const q=url.searchParams.get('q')?.trim().toLowerCase().slice(0,100),results=[]
 if(q)books.forEach(({pages},i)=>pages.forEach((t,j)=>{t=t.replace(/\s+/g,' ');const n=t.toLowerCase().indexOf(q);if(n>=0)results.push([i,j+1,t.slice(Math.max(n-38,0),n+65)])}))
 return send(results)
 }
 if(req.method==='POST'&&req.headers['x-local']==='1'&&req.headers.origin==='http://'+host){
 const chunks=[];let size=0
 for await(const c of req){if((size+=c.length)>10000000)throw Error('内容过大');chunks.push(c)}
 const a=JSON.parse(Buffer.concat(chunks))
 if(a.rev!==rev&&p!=='/export')return send({error:'其他窗口已更改数据，请复制未保存内容后刷新'},409)
 if(p==='/save')update(a.changes)
 else if(p==='/export'){
 if(!/^[^\\/:*?"<>|]{1,70}\.(md|json)$/.test(a.name)||typeof a.text!=='string')throw Error('导出名称无效')
 const file=Date.now()+'-'+a.name
 fs.writeFileSync(join(root,'exports',file),a.text,{flag:'wx'})
 return send({file})
 }
 else if(p==='/backup')snapshot('manual')
 else if(p==='/restore'){
 if(!list().includes(a.file))throw Error('备份不存在')
 const orig=new DatabaseSync(join(dir,a.file),{readOnly:true})
 try{verify(orig);snapshot('before');update(Object.fromEntries(orig.prepare('select * from items').all().map(r=>[r.id,r.value])),true)}finally{orig.close()}
 }else if(p==='/key'){
 if(a.key)fs.writeFileSync(secret,crypt(a.key,true))
 else if(fs.existsSync(secret))fs.unlinkSync(secret)
 }else if(p==='/ask'){
 const opts=JSON.parse(db.prepare("select value from items where id='prefs'").get()?.value||'{}')
 if(!opts.online||!fs.existsSync(secret)||test)throw Error('请先在设置中启用 AI 并配置密钥')
 const base=opts.base||'https://api.deepseek.com',u=new URL(base)
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('接口须使用 HTTPS')
 const credential=JSON.parse(crypt(fs.readFileSync(secret),false).toString())
 if(credential.base!==base)throw Error('接口已更改，请为此地址重新保存密钥')
 const r=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+credential.token,'Content-Type':'application/json'},body:JSON.stringify({model:opts.model||'deepseek-flash',messages:[{role:'user',content:a.text.slice(0,16000)}],max_tokens:1800}),signal:AbortSignal.timeout(60000)})
 if(!r.ok)throw Error('接口返回 '+r.status+'，请检查模型、额度和密钥')
 const b=await r.json();return send({reply:b.choices[0].message.content,usage:b.usage?.total_tokens||0})
 }else return send({},404)
 return send(meta())
 }
 const pdf=/^\/pdf\/[012]$/.test(p),file=pdf?basename(books[+p.at(-1)].name):p==='/'?'dist/index.html':/^\/assets\/[\w.-]+$/.test(p)?'dist'+p:''
 if(!file||!fs.existsSync(file))return send({},404)
 const size=fs.statSync(file).size,m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||''),start=m?+m[1]:0,end=m?.[2]?Math.min(size-1,+m[2]):size-1
 if(start>end)return send({},416)
 if(m)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 res.writeHead(m?206:200,{'Accept-Ranges':'bytes','Content-Length':end-start+1,'Content-Type':pdf?'application/pdf':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'})
 fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }catch(e){send({error:e.message.includes('Command failed')?'系统密钥保护失败':e.message},400)}
})
server.on('error',e=>{if(e.code==='EADDRINUSE'&&process.argv.includes('--open'))open();else throw e})
function open(){execFileSync('rundll32.exe',['url.dll,FileProtocolHandler','http://'+host],{windowsHide:true})}
server.listen(port,'127.0.0.1',()=>{console.log('http://'+host,root);if(process.argv.includes('--open')){idle(120000);open()}})







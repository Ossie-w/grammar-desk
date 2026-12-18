import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import {once} from 'node:events'
import {lessons,role,sequence,step,diagnostics} from './content/course.ts'
import {related} from './content/pairings.ts'
import {variants} from './content/variants.ts'
const exerciseIndex=JSON.parse(fs.readFileSync('content/exercises.json'))
assert.equal(exerciseIndex.length,445)
assert.equal(new Set(exerciseIndex.map(([b,n])=>b+'_'+n)).size,445)
for(const [b,n,pg,key] of exerciseIndex){
 assert.ok(n>0&&n<=[145,200,100][b])
 assert.ok(pg>0&&pg<key&&key<=[394,146,306][b])
}
const catalog=JSON.parse(fs.readFileSync('content/web-catalog.json'))
assert.equal(lessons.length,100)
assert.equal(lessons.length,variants.length)
assert.equal(diagnostics.length,23)
assert.equal(new Set(sequence.map(l=>l.id)).size,lessons.length)
for(const [i,l] of sequence.entries()){
 assert.equal(lessons[l.id],l)
 const [pair,extra]=related(l.unit)
 assert.ok(pair*l.unit<0)
 assert.ok(exerciseIndex.some(([b,n])=>b===(pair>0?0:2)&&n===Math.abs(pair)))
 if(extra)assert.ok(catalog.some(x=>x.b===1&&parseInt(x.label.match(/\d+/)[0])===extra))
 assert.equal(step(l.id),sequence[i+1])
 assert.equal(step(l.id,-1),sequence[i-1])
 assert.ok(l.g>=(sequence[i-1]?.g??0))
 assert.equal(new Set([l.answer,l.b,l.c]).size,3)
 assert.ok(l.parts.every(([r,w])=>role[r]&&w))
 assert.ok([l.title,l.intro,l.en,l.deep,l.detail,l.word,l.task,l.output,l.why,l.q,l.answer,l.b,l.c,...variants[l.id]].every(x=>x?.trim()))
 assert.ok(exerciseIndex.some(([b,n])=>b===(l.unit>0?0:2)&&n===Math.abs(l.unit)))
}
console.log('Verified 100 microcourses, 23 diagnostic IDs and 445 workbook links')
assert.ok(variants.every(x=>x.length===6))
const child=spawn(process.execPath,['server.mjs','--test'],{env:{...process.env,TEST_PORT:'49834',TEST_IDLE:'1000'},windowsHide:true})
child.stderr.pipe(process.stderr)
try{
const [buf]=await once(child.stdout,'data'),[base,dir]=buf.toString().trim().split(' ')
let rev=(await (await fetch(base+'/state')).json()).rev
const send=async (path,data,origin=base)=>fetch(base+'/'+path,{method:'POST',headers:{Origin:origin,'X-Local':'1'},body:JSON.stringify({rev,...data})})
assert.equal((await send('save',{changes:{note1:'no'}},'https://example.org')).status,403)
let r=await send('save',{changes:{note1:'local-only'}})
assert.equal(r.status,200)
assert.equal((await send('save',{changes:{note1:'stale'}})).status,409)
rev=(await r.json()).rev
assert.equal((await send('ask',{text:'do not send'})).status,400)
const out=await send('export',{name:'测试.md',text:'测试'})
assert.equal(fs.readFileSync(dir+'/exports/'+(await out.json()).file,'utf8'),'测试')
assert.equal((await send('export',{name:'../测试.md',text:'测试'})).status,400)
const range=await fetch(base+'/pdf/2',{headers:{range:'bytes=0-3'}})
assert.equal(range.status,206);assert.equal(await range.text(),'%PDF')
const live=await fetch(base+'/live')
await live.body.cancel()
const exit=await once(child,'exit');assert.equal(exit[0],0)
const files=fs.readdirSync(dir+'/backups')
assert.equal(files.length,1)
const db=new DatabaseSync(dir+'/backups/'+files[0],{readOnly:true})
assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
assert.equal(db.prepare('select value from items').get().value,'"local-only"')
db.close()
console.log('Verified: offline, origin, concurrency, range, shutdown backup and SQLite integrity')
}finally{child.kill()}




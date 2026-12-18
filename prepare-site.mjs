import fs from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const base='cache/pages'
const valid=/^(?:study\.svg|(?:pdf(?:\.worker\.min)?|index)-[\w-]+\.(?:css|js|mjs))$/
const files=fs.readdirSync(join(base,'assets'))
if(fs.readdirSync(base).some(x=>!['index.html','assets'].includes(x))||files.some(x=>!valid.test(x)))throw Error('Unexpected public asset')
const digest=b=>createHash('sha256').update(b).digest('hex')
const manifest='cache/site-manifest.json'
const old=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest)): {}
const next={}
fs.mkdirSync('docs/assets',{recursive:true})
for(const name of files){
 const content=fs.readFileSync(join(base,'assets',name))
 const dest=join('docs/assets',name)
 next[name]=digest(content)
 if(!fs.existsSync(dest)||digest(fs.readFileSync(dest))!==next[name])fs.writeFileSync(dest,content)
}
fs.copyFileSync(join(base,'index.html'),'docs/index.html')
fs.writeFileSync('docs/.nojekyll','')
for(const [name,hash] of Object.entries(old)){
 if(!valid.test(name)||next[name])continue
 const f=join('docs/assets',name)
 if(fs.existsSync(f)&&digest(fs.readFileSync(f))===hash)fs.unlinkSync(f)
}
fs.writeFileSync(manifest,JSON.stringify(next))


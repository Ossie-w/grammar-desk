import {readdirSync,statSync,readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const files=readdirSync('.').filter(x=>x.endsWith('.pdf')).sort((a,b)=>order(a)-order(b))
function order(x){return x.includes('Advanced')?2:x.includes('Supp')?1:0}
for(let i=0;i<files.length;i++){
 const name=files[i],path='content/book'+i+'.json',stamp=statSync(name).mtimeMs
 if(existsSync(path)&&JSON.parse(readFileSync(path)).stamp===stamp)continue
 const task=getDocument({data:new Uint8Array(readFileSync(name)),useSystemFonts:true,verbosity:0});const doc=await task.promise
 const pages=[]
 for(let j=1;j<=doc.numPages;j++){
 const p=await doc.getPage(j),t=await p.getTextContent()
 pages.push(t.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').replace(/[ \t]+/g,' '))
 p.cleanup()
 }
 console.log(i,pages.length,pages.filter(x=>x.length<60).length)
 writeFileSync(path+'.tmp',JSON.stringify({name,stamp,pages}));renameSync(path+'.tmp',path)
 await task.destroy()
}
await import('./catalog.mjs')



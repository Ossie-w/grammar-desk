import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('cache',{recursive:true})
process.env.TEMP=process.env.TMP=resolve('cache')
const configured=existsSync('config/git-path.txt')?readFileSync('config/git-path.txt','utf8').trim():''
const exe=configured&&existsSync(configured)?configured:'git'
const git=(...args)=>execFileSync(exe,args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim()
const repo='https://github.com/Ossie-w/grammar-desk.git'
if(git('branch','--show-current')!=='main'||git('remote','get-url','--push','origin')!==repo)throw Error('Check branch or remote URL')
if(git('diff','--cached','--name-only'))throw Error('Review staged files before publishing.')
if(!process.env.HTTPS_PROXY && process.platform==='win32'){
 const proxy=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"$uri=[uri]'https://github.com/Ossie-w/grammar-desk.git'; $proxy=[System.Net.WebRequest]::GetSystemWebProxy().GetProxy($uri); if($proxy -ne $uri -and $proxy.IsLoopback){$proxy.GetLeftPart('Authority')}"],{encoding:'utf8'}).trim()
 if(proxy)process.env.HTTPS_PROXY=proxy
}
execFileSync(process.execPath,['node_modules/vite/bin/vite.js','build','--mode','pages','--logLevel','error'],{stdio:'inherit'})
await import('./prepare-site.mjs')
git('add','-u')
const assets=['docs/index.html','docs/.nojekyll','docs/assets/study.svg']
for(const name of Object.keys(JSON.parse(readFileSync('cache/site-manifest.json','utf8'))))assets.push('docs/assets/'+name)
git('add','--',...assets)
const diff=git('diff','--cached','--name-only')
if(diff){
 if(/^(data|logs|cache|exports|backups|config)\/|\.pdf$|\.db|\.env|content\/(book\d+|catalog)\.json/im.test(diff))throw Error('Private file detected')
 console.log(git('diff','--cached','--stat'))
 console.log(git('commit','-m','Update Grammar Desk and rebuild Pages'))
}
git('push','origin','main')
console.log('Published '+git('rev-parse','--short','HEAD')+' to main. Pages: https://ossie-w.github.io/grammar-desk/')


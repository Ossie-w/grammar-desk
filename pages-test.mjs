import {createServer} from 'node:http'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {once} from 'node:events'
const srv=createServer((req,res)=>{
 const file=req.url.replace(/^\/grammar-desk\//,'')||'index.html'
 if(!/^(index\.html|assets\/[\w.-]+)$/.test(file)||!fs.existsSync('cache/pages/'+file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('html')?'text/html':file.endsWith('svg')?'image/svg+xml':file.endsWith('css')?'text/css':'application/javascript')
 fs.createReadStream('cache/pages/'+file).pipe(res)
})
srv.listen(0,'127.0.0.1')
await once(srv,'listening')
let browser
try{
 browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--disable-gpu','--disable-background-networking','--disable-sync','--disable-extensions','--disable-breakpad','--disk-cache-size=1048576']})
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http')&&(!r.url().includes('/grammar-desk/')||r.method()!=='GET'))errors.push(r.url())})
 p.on('dialog',d=>d.accept())
 p.setDefaultTimeout(6000)
 await p.addInitScript(()=>{
 const h={getFile:async()=>({lastModified:1,text:()=>window.saved}),requestPermission:async()=>'granted',createWritable:async()=>({write:async t=>window.saved=t,close:async()=>{}})}
 window.showSaveFilePicker=async()=>h
 window.showOpenFilePicker=async()=>[h]
 })
 await p.goto('http://127.0.0.1:'+srv.address().port+'/grammar-desk/')
 const nav=t=>p.locator('nav button').filter({hasText:t}).click()
 const click=t=>p.getByText(t,{exact:true}).first().click()
 await p.locator('img').waitFor()
 await p.waitForFunction(()=>document.images[0].naturalWidth>0)
 await nav('设置与数据');assert.equal(await p.locator('[type=password]').count(),0)
 await click('新建 / 另存档案');await p.getByText('档案已连接').waitFor()
 await nav('学习首页');await click('开始学习');await click('学完并练习')
 await click('确定');await p.locator('.option').filter({hasText:'language'}).click()
 await nav('研习笔记');await p.locator('textarea').fill('pages-only-test')
 await p.waitForFunction(()=>window.saved.includes('pages-only-test'))
 const saved=await p.evaluate(()=>window.saved)
 assert.ok(Object.keys(JSON.parse(saved).data).some(k=>k.startsWith('log_')))
 await p.reload();await p.evaluate(t=>window.saved=t,saved)
 await nav('设置与数据');await click('打开已有档案');await nav('研习笔记')
 assert.equal(await p.locator('textarea').inputValue(),'pages-only-test')
 await nav('知识体系')
 await p.locator('input[type=search]').fill('混合条件句')
 await p.locator('main .task').first().click()
 assert.equal(await p.locator('article h1').textContent(),'混合条件句的两个时间点')
 await click('动手练 · 重组句子')
 for(const w of 'If we had left earlier, we would be home now.'.split(' '))await p.locator('.tiles:not(.answer)').getByRole('button',{name:w,exact:true,disabled:false}).first().click()
 await click('核对词序')
 await p.getByText('已还原原句',{exact:false}).first().waitFor()
 await click('下一课')
 assert.equal(await p.locator('article h1').textContent(),'并列与对照')
 await nav('教材中心')
 await p.locator('input[type=file]').setInputFiles(fs.readdirSync('.').find(x=>x.includes('Intermediate')&&!x.includes('Supp')&&x.endsWith('.pdf')))
 await click('目录')
 await p.locator('canvas:visible').waitFor({timeout:15000})
 await click('打开练习本')
 await p.locator('[aria-label="选择原书练习"]').selectOption('145')
 await p.locator('[aria-label="原书作答"]').fill('review unit 145')
 await click('核对答案 p.379')
 await click('待复习')
 await p.waitForFunction(()=>window.saved.includes('review unit 145'))
 await nav('复习与错题')
 await p.getByText('中级语法 · 第五版 · Unit 145').click()
 assert.equal(await p.locator('[aria-label="原书作答"]').inputValue(),'review unit 145')
 await nav('学习首页');await p.setViewportSize({width:390,height:844})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390)
 assert.deepEqual(errors,[])
 console.log('Passed: Pages path, quiz, notes, file persistence (mock picker), local PDF, no outbound requests, mobile width')
}finally{await browser?.close();srv.close()}



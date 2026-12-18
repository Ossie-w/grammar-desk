import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
const child=spawn(process.execPath,['server.mjs','--test'],{env:{...process.env,TEST_PORT:'49833'},windowsHide:true})
process.on('exit',()=>child.kill());child.stderr.pipe(process.stderr);await new Promise(r=>child.stdout.once('data',r))
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--disable-gpu','--disable-background-networking','--disable-sync','--disable-extensions','--disable-breakpad','--disk-cache-size=1048576']})
try{
const p=await browser.newPage({viewport:{width:1360,height:920}})
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.log('ERROR',e.message)})
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,160))})
p.setDefaultTimeout(5000)
const nav=s=>p.locator('nav button').filter({hasText:s}).click(),click=s=>p.getByText(s,{exact:true}).first().click(),wait=()=>p.getByText('已保存').waitFor()
await p.goto('http://127.0.0.1:49833')
await nav('学习首页');await wait()
assert.ok(await p.locator('.hero img').evaluate(x=>x.naturalWidth>0))
await p.screenshot({path:'cache/home.png'})
await click('开始学习');await click('学完并练习');await click('确定');await p.locator('.option').filter({hasText:'language'}).click()
await wait();console.log('quiz',await p.locator('blockquote').innerText())
await nav('研习笔记');await p.locator('textarea').fill('test-record');await wait()
await p.reload();assert.equal(await p.locator('textarea').inputValue(),'test-record')
await nav('设置与数据');await click('立即备份');await p.getByText('操作完成').waitFor()
await nav('研习笔记');await p.locator('textarea').fill('edited');await wait()
await nav('设置与数据');p.on('dialog',d=>d.accept());await p.getByText('恢复',{exact:true}).first().click()
await p.waitForLoadState('load');await p.waitForTimeout(500);await nav('研习笔记');assert.equal(await p.locator('textarea').inputValue(),'test-record');console.log('restore ok')
for(const s of ['自动化训练','知识体系','词汇与语块','复习与错题','句法分析','AI 私教','学习分析','教材中心']){await nav(s);console.log(s,await p.locator('main h1').first().textContent())}
for(const s of ['中级语法 · 第五版','中级补充练习','高级语法 · 第三版']){
await click(s);await click('目录');await p.locator('canvas:visible').waitFor({timeout:10000});console.log(s,'rendered')}
await p.locator('[name=query]').fill('object complement');await click('检索');await p.locator('.results .task').first().click();await p.locator('canvas:visible').waitFor()
await p.locator('[name=query]').fill('relative clauses');await click('检索');await p.locator('.results .task').last().click();await p.locator('canvas:visible').waitFor()
await nav('语法课程')
await p.locator('[aria-label="选择微课"]').selectOption('7')
await click('下一课')
assert.equal(await p.locator('article h1').textContent(),'名词后面的介词短语')
await click('做本单元原书练习')
await p.locator('.drawer canvas:visible').waitFor()
await click('核对答案 p.276')
await p.locator('.drawer [aria-label="原书作答"]').fill('local test')
await click('待复习')
await wait()
await p.reload()
await nav('复习与错题');await p.getByText('高级语法 · 第三版 · Unit 57').click()
assert.equal(await p.locator('[aria-label="原书作答"]').inputValue(),'local test')
await click('中级补充练习')
await p.locator('[aria-label="选择原书练习"]').selectOption('200')
await click('核对答案 p.146')
await p.locator('canvas:visible').waitFor()
await nav('句法分析');await click('句法层次与词性');assert.ok(await p.locator('.branch').count()>0)
await nav('学习首页');await p.setViewportSize({width:390,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390)
assert.equal(errors.length,0);console.log('passed')
}finally{await browser.close();child.kill()}






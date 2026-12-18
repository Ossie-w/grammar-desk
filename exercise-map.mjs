import fs from 'node:fs'
import assert from 'node:assert/strict'
// Last exercise that starts on each PDF page, 10–128. Ex.143 spans three pages.
const ends=[2,4,6,8,10,12,13,15,17,19,21,22,24,25,27,28,30,31,33,34,36,39,40,41,42,44,45,46,48,50,51,53,55,57,58,60,61,63,64,66,68,70,72,74,76,78,80,82,84,85,87,89,91,93,95,96,97,99,100,101,102,103,104,106,108,109,110,112,113,115,117,118,120,121,123,124,125,127,129,131,132,134,135,137,140,141,142,143,143,143,146,148,149,151,154,156,158,159,160,162,163,165,167,168,170,172,174,175,177,179,182,183,186,189,191,193,195,198,200]
assert.equal(ends.length,119)
const catalog=JSON.parse(fs.readFileSync('content/web-catalog.json'))
const index=[]
for(const [b,a,z,count] of [[0,348,379,145],[1,129,146,200],[2,262,287,100]]){
 const pages=JSON.parse(fs.readFileSync('content/book'+b+'.json')).pages
 const keys=[]
 for(let page=a;page<=z;page++){
  const body=b!==1?pages[page-1]:pages[page-1].replace(/^[\s\S]*?Key\s*/,'')
  for(const m of body.matchAll(b===1?/^ *(\d{1,3}) *$/gm:/\b(?:UNIT\s*|Unit\s*)(\d{1,3})\b|\b(\d{1,3})\.1\b/g)){
   const number=+(m[1]||m[2])
   if(number<=count)keys[number-1]??=page
  }
 }
 for(let n=1;n<=count;n++){
  assert.ok(keys[n-1]&&(!keys[n-2]||keys[n-2]<=keys[n-1]),b+' key '+n)
  const ex=b===1?10+ends.findIndex(x=>x>=n):n*2+(b===0?13:12)
  if(b===1&&!new RegExp('\\b'+n+'\\b').test(pages[ex-1])) console.log('verify',n,ex)
  const item=catalog.find(x=>x.b===b&&parseInt(x.label.match(/\d+/)[0])===n)
  if(item)assert.equal(item.n,ex-(b===1?0:1),'start '+n)
  index.push([b,n,ex,keys[n-1]])
 }
}
const file='content/exercises.json',str=JSON.stringify(index)
if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==str)fs.writeFileSync(file,str)
console.log(index.length,'page links')



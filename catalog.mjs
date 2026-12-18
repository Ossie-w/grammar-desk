import fs from 'node:fs'
// Ranges end at the indicated unit / exercise number, assigned to the nearest study topic.
const groups=[
 [[25,3],[37,4],[41,11],[46,4],[50,8],[52,1],[68,7],[91,2],[96,9],[97,7],[108,5],[110,0],[112,14],[116,10],[120,12],[136,6],[145,1]],
 [[64,3],[87,4],[102,11],[115,4],[131,8],[143,7],[159,2],[163,9],[168,5],[172,0],[182,6],[200,1]],
 [[14,3],[20,4],[21,0],[25,4],[27,1],[28,0],[29,1],[31,7],[39,8],[52,2],[57,9],[59,7],[60,2],[65,13],[79,5],[82,10],[86,11],[87,12],[94,6],[98,14],[100,13]]
]
const catalog=groups.flatMap((ranges,b)=>{
 const {pages}=JSON.parse(fs.readFileSync('content/book'+b+'.json'))
 const rows=pages.slice(b===2?3:4,b===0?8:6).join('\n').replace(/^SO Much/m,'50 Much').split('\n')
 let next=1
 const out=[]
 for(const row of rows){
 const m=(b===1?/^(\d+)(?:–(\d+))? (.+) (\d+)$/:/^(\d+)() (.+)$/).exec(row.trim())
 if(!m)continue
 if(+m[1]!==next)throw Error('toc '+row+' expected '+next)
 const end=+(m[2]||m[1]),print=b===1?+m[4]:next*2
 const g=ranges.find(([limit])=>limit>=next)[1]
 out.push({b,g,n:print+[12,8,11][b],print,label:(b===1?'Ex. ':'Unit ')+next+(m[2]?'–'+end:'')+' · '+m[3]})
 next=end+1
 }
 if(next!==[146,201,101][b])throw Error('missing units')
 return out
})
console.log('Catalog entries:',catalog.length)
const target='content/catalog.json',text=JSON.stringify(catalog)
if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==text)fs.writeFileSync(target,text)


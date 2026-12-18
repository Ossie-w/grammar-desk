import {pages,bookFiles,choosePDF,linked} from './web'
import {profile} from './store'
import React,{useEffect,useRef,useState} from 'react'
import{Check,ArrowRight,BookOpen,PenLine,MessagesSquare,Star,ChevronRight,ChevronLeft,Search,Download,Bookmark,ArrowUpRight}from'lucide-react'
import{state,save,pref,go,post,flush,schedule,logs,today,download}from'./store'
import{books,lessons,Lesson,topics,source,role,sequence,step,position}from'../content/course'
import {Tree} from './syntax'
import {related} from '../content/pairings'
import {Workbook,startExercise,Reconstruction,CoursePicker} from './practice'
import full from '../content/web-catalog.json'
const catalog=full
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
type Props={l:Lesson}
const open=(b:number,n:number)=>save({book:b,['page'+b]:n},200)
function Pick({l}:{l:Lesson}){return <CoursePicker l={l} onPick={id=>go(state.data.page,id)}/>}
function Source({l,side}:{l:Lesson,side?:(s:string)=>void}){
 const [b,n]=source(l.unit)
 return <button className="link" onClick={()=>{save({workbook:false},200);open(b,n);side?side('教材原文'):go('教材中心')}}>{books[b]} · Unit {Math.abs(l.unit)} · 书页 {Math.abs(l.unit)*2} / PDF {n}<ArrowUpRight/></button>
}
function Connections({l,side}:Props&{side:(s:string)=>void}){
 const [companion,first]=related(l.unit)
 const [b,n]=source(companion)
 const group=first&&catalog.find(x=>x.b===1&&parseInt(x.label.match(/\d+/)![0])===first)
 return <div className="connections"><small>对照阅读 · 例句为原创，以下为主题相关单元</small>
 <Source l={l} side={side}/>
 <button className="link" onClick={()=>{save({workbook:false},200);open(b,n);side('教材原文')}}>{books[b]} · Unit {Math.abs(companion)} · 书页 {Math.abs(companion)*2} / PDF {n}<ArrowUpRight/></button>
 {group&&<button className="link" onClick={()=>{startExercise(1,first!);side('教材原文')}}>相关补充练习 · {group.label.split(' · ')[0]}<ArrowUpRight/></button>}
 </div>
}
function Catalog({topic,book,side}:{topic?:number,book?:number,side?:(s:string)=>void}){
 const list=catalog.filter(x=>(topic==null||x.g===topic)&&(book==null||x.b===book))
 return <details><summary>原书索引 · {list.length} 个单元或练习组</summary>{list.map(x=><button key={x.b+'-'+x.n} className="task" onClick={()=>{save({workbook:false},200);open(x.b,x.n);side?side('教材原文'):go('教材中心')}}><span>{x.label}<small>{books[x.b]} · 书页 {x.print} / PDF {x.n}</small></span><ChevronRight/></button>)}</details>
}
export function Reader({l,side}:Props&{side:(s:string)=>void}){
 const d=state.data,p=d.prefs||{},id=l.id
 useEffect(()=>{save({resume:id},500)},[id])
 function finish(){save({['read'+id]:today(),resume:null});go('专项训练',id,{mode:'自由'})}
 return <><div className="row"><h1>语法课程</h1><button onClick={()=>go('专项训练',sequence.find(x=>x.g===l.g)!.id,{mode:'专题前测'})}>专题前测</button><button onClick={()=>go('知识体系')}>全部专题 <ChevronRight/></button></div>
 <div className="tabs"><Pick l={l}/><select value={p.lang||'双语'} onChange={e=>pref({lang:e.target.value})}>{['双语','中文讲解','英文优先'].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>pref({size:Math.max(15,(p.size||18)-1)})}>A−</button><button onClick={()=>pref({size:Math.min(28,(p.size||18)+1)})}>A+</button><button onClick={()=>pref({space:p.space===2.25?1.85:2.25})}>行距</button><button onClick={()=>pref({wide:!p.wide})}>宽度</button><button onClick={()=>side('研习笔记')}><PenLine/>笔记</button>{!pages&&<button onClick={()=>side('AI 助教')}>提问</button>}</div>
 <article className="card" style={{fontSize:p.size||18,lineHeight:p.space||1.85,maxWidth:p.wide?1000:800}}>
 <small>专题 {l.g+1}　/　{topics[l.g]}　·　原创讲解　·　约 5 分钟</small><h1>{l.title}</h1><em>{l.en}</em>
 <blockquote><div className="english">{l.sentence}</div>{p.lang!=='英文优先'&&l.zh}<div><button className="link" onClick={()=>go('句法分析',id)}>逐层分析 <ArrowRight/></button></div></blockquote>
 <h3>直观理解</h3>{p.lang!=='中文讲解'&&<p className="english">{l.english}</p>}{p.lang==='英文优先'?<details><summary>中文解释</summary>{l.intro}</details>:l.intro}
 <h3>结构与辨析</h3>{l.detail}
 <details><summary>深入一层 · 用法与边界</summary>{l.deep}</details>
 <div className="row line"><span>{l.word}　{l.meaning}</span><button onClick={()=>save({['fav'+id]:!d['fav'+id]})}><Star fill={d['fav'+id]?'currentColor':'none'}/>收藏</button></div>
 <Reconstruction l={l}/><Connections l={l} side={side}/>
 <div><button className="link" onClick={()=>{startExercise(source(l.unit)[0],Math.abs(l.unit));side('教材原文')}}>做本单元原书练习 <ArrowRight/></button></div><Catalog topic={l.g} side={side}/><div className="tabs"><button onClick={()=>{const excerpt=window.getSelection()?.toString().trim()||l.sentence;save({['note'+id]:(d['note'+id]||'')+'\n> '+excerpt+'\n'});side('研习笔记')}}>摘录选中内容</button><button onClick={()=>save({['flag'+id]:!d['flag'+id]})}>{d['flag'+id]?'已标记存疑 · 取消':'标记存疑'}</button></div>
 <div className="row line"><button disabled={!step(id,-1)} onClick={()=>go('语法课程',step(id,-1).id)}>上一课</button><button className="primary" onClick={finish}>学完并练习 <ArrowRight/></button><button disabled={!step(id)} onClick={()=>go('语法课程',step(id).id)}>下一课</button></div></article></>
}
export function MapView(){
 const [query,filter]=useState('')
 const matches=sequence.filter(x=>[x.title,x.en,x.word,x.sentence,x.intro].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const [view,set]=useState('知识树'),d=state.data,sc=schedule(),l=lessons[d.id||0]
 const node=(x:Lesson)=><button className="task" key={x.id} onClick={()=>go('语法课程',x.id)}><i>{d['read'+x.id]?<Check/>:position(x.id)+1}</i><span>{x.title}<small>{x.en}</small></span><small>{sc[x.id].mastery?'已掌握':sc[x.id].weak?'需巩固':d['read'+x.id]?'已学':'未学'}</small><ChevronRight/></button>
 return <><div className="row"><h1>知识体系</h1><input type="search" value={query} onChange={e=>filter(e.target.value)} placeholder="搜索中英文概念、例句或语块"/></div><small>{topics.length} 个专题 · {sequence.length} 节原创微课</small><div className="tabs">{['知识树','关联图谱','学习路线','教材目录'].map(x=><button key={x} className={view===x?'sel':''} onClick={()=>{filter('');set(x)}}>{x}</button>)}</div><section className="card">
 {query.trim()?<><small>找到 {matches.length} 节课</small>{matches.map(node)}</>:view==='知识树'?topics.map((t,i)=><details key={t} open={i===l.g}><summary>{String(i+1).padStart(2,'0')}　{t}　·　{sequence.filter(x=>x.g===i).length} 节</summary>{sequence.filter(x=>x.g===i).map(node)}<Catalog topic={i}/></details>):view==='学习路线'?<><h2>先巩固薄弱点，再按专题推进</h2>{[...sequence].sort((a,b)=>Number(sc[b.id].weak)-Number(sc[a.id].weak)).map(node)}</>:view==='教材目录'?books.map((x,i)=><button className="task" key={x} onClick={()=>{open(i,i===2?4:5);go('教材中心')}}>{x}<ArrowRight/></button>):<><Pick l={l}/><div className="graph"><small>学习路线中的上一课</small>{step(l.id,-1)?node(step(l.id,-1)):'起点'}<div>↓</div>{node(l)}<div>↙　　　↘</div><small>相关知识</small>{lessons.filter(x=>x.id!==l.id&&(x.unit===l.unit||x.g===l.g||x.id===step(l.id)?.id||x.id===0)).slice(-5).map(node)}</div></>}
 </section></>
}
export function Analysis({l}:Props){
 const [selected,select]=useState(0),[core,setCore]=useState(false),[test,tryIt]=useState(false),[guess,g]=useState<any>({}),[text,write]=useState('')
 const parts=l.parts.map(([r,w],i)=>[l.id===3&&i===2?'Det':r,w]),name=(r:string)=>r==='Det'?'限定词':role[r]
 const [r,w]=parts[selected]
 const jump:any={S:1,V:1,O:2,M:3,A:4,C:parts.some(x=>x[0]==='O')?6:5,I:8,D:8,Det:10,N:10,L:20}
 return <><div className="row"><h1>句法分析</h1><Pick l={l}/></div>
 <div className="card"><div className="tabs"><button onClick={()=>{setCore(!core);select(0)}}>{core?'还原整句':'隐藏可选修饰语'}</button><button onClick={()=>tryIt(!test)}>{test?'对照答案':'自主标注'}</button></div>
 <div className="parse">{parts.map(([k,v],i)=>core&&['A','M'].includes(k)?null:<div key={i}><button className={'part '+(test?'':k)+(i===selected?' chosen':'')+(!test&&((r==='C'&&k===(parts.some(p=>p[0]==='O')?'O':'S'))||(r==='M'&&['N','S'].includes(k))||(r==='A'&&k==='V'))?' linked':'')} onClick={()=>select(i)}>{v}</button>{test?<select value={guess[i]||''} onChange={e=>g({...guess,[i]:e.target.value})}><option value="">选成分</option>{Object.keys({...role,Det:'限定词'}).map(n=><option value={n} key={n}>{name(n)}</option>)}</select>:<small>{name(k)} {guess[i]?(guess[i]===k?'✓':'×'):''}</small>}</div>)}</div>
 {!test&&<><p>{l.zh}</p><blockquote><b>{w}　·　{name(r)}</b><p>{l.intro} {l.detail}</p><button className="link" onClick={()=>go('语法课程',jump[r]??l.id)}>相关课程<ChevronRight/></button></blockquote><details><summary>句法层次与词性</summary><Tree l={l}/><p>{l.deep}</p></details></>}</div>
 {!pages&&<div className="card"><h2>分析自己的句子</h2><textarea placeholder="粘贴英文句子，交给 AI 分析前可以检查发送内容" value={text} onChange={e=>write(e.target.value)}/><button disabled={!text.trim()} onClick={()=>go('AI 私教',l.id,{draft:'请按词性、短语结构、主干、修饰关系与可能的歧义逐层分析这句话：'+text})}>准备 AI 分析</button></div>}</>
}
function Pdf({b,n,scale}:{b:number,n:number,scale:number}){
 const ref=useRef<HTMLCanvasElement>(null),[message,msg]=useState('正在加载原页…')
 const [doc,set]=useState<any>()
 useEffect(()=>{let task:any,off=false
 import('pdfjs-dist').then(async lib=>{
 if(off)return
 lib.GlobalWorkerOptions.workerSrc=worker
 task=lib.getDocument({url:pages?bookFiles[b]:'/pdf/'+b,disableAutoFetch:true,disableStream:true,useSystemFonts:true})
 const pdf=await task.promise;if(!off)set(pdf)
 }).catch(()=>{if(!off)msg('无法打开此书，请检查原始 PDF 文件。')})
 return ()=>{off=true;task?.destroy()}},[b])
 useEffect(()=>{if(!doc)return
 let off=false,job:any;msg('加载中…')
 doc.getPage(n).then(async(p:any)=>{if(off)return
 const c=ref.current!,viewport=p.getViewport({scale:Math.min(3,1450*scale/p.getViewport({scale:1}).width)})
 c.width=viewport.width;c.height=viewport.height
 job=p.render({canvas:c,viewport});await job.promise;if(!off){msg('');p.cleanup()}
 }).catch(()=>{if(!off)msg('渲染失败，请切换页码重试')})
 return()=>{off=true;job?.cancel()}},[doc,n,scale])
 return <div style={{overflow:'auto'}}>{message}<canvas ref={ref} style={{width:100*scale+'%',display:message?'none':'block'}}/></div>
}
export function Books(){
 const [,refresh]=useState(0)
 const d=state.data,b=d.book||0,n=d['page'+b]||1,total=state.books[b], [query,setQuery]=useState(""),[results,set]=useState<any[]>(),[scale,zoom]=useState(1)
 return <><h1>教材中心</h1><div className="tabs">{books.map((x,i)=><button key={i} className={b===i?'sel':''} onClick={()=>save({book:i})}>{x}</button>)}</div>
 {pages?<section className="card"><h2>在本机打开《{books[b]}》</h2><p>选择自己持有的 PDF，仅在本次会话中阅读，不上传。请使用对应版本以匹配页码。跨书全文检索请使用本地版。</p><input key={b} type="file" accept="application/pdf" onChange={e=>{const f=e.target.files?.[0];if(f){choosePDF(b,f);refresh(x=>x+1)}}}/></section>:<form className="tabs" onSubmit={async e=>{e.preventDefault();setQuery(e.currentTarget.query.value.trim().toLowerCase());set(await(await fetch('/search?q='+encodeURIComponent(e.currentTarget.query.value))).json())}}><input name="query" required placeholder="检索三本教材中的英文…"/><button><Search/>检索</button></form>}
 {results&&<section className="card results"><div className="row">{results.length} 页匹配 · OCR 可能有误<button onClick={()=>set(undefined)}>关闭</button></div>{query&&lessons.filter(x=>(x.en+' '+x.title+' '+x.sentence+' '+x.detail).toLowerCase().includes(query)).map(x=><button className="task" key={x.id} onClick={()=>{const [i,j]=source(x.unit);open(i,j);set(undefined)}}>关联阅读 · {x.title} / {books[source(x.unit)[0]]} · Unit {Math.abs(x.unit)}</button>)}{results.map(([i,j,t])=><button className="task" key={i+'-'+j} onClick={()=>{open(i,j);set(undefined)}}><span>{books[i]} · PDF {j}<small>{t}</small></span></button>)}</section>}
 <Workbook b={b} n={n}/><div className="tabs"><button onClick={()=>open(b,b===2?4:5)}>目录</button><button disabled={n===1} onClick={()=>open(b,n-1)}><ChevronLeft/></button><form key={b+'-'+n} onSubmit={e=>{e.preventDefault();open(b,+e.currentTarget.num.value)}}><input name="num" type="number" min="1" max={total} defaultValue={n} required/> / {total} <button>跳转</button></form><button disabled={n===total} onClick={()=>open(b,n+1)}><ChevronRight/></button><button onClick={()=>zoom(scale>=2?1:scale+.25)}>{scale*100}% ＋</button><button onClick={()=>save({['mark'+b+'_'+n]:!d['mark'+b+'_'+n]})}><Bookmark fill={d['mark'+b+'_'+n]?'currentColor':'none'}/></button></div>
 {Object.keys(d).filter(k=>k.startsWith('mark'+b+'_')&&d[k]).map(k=><button key={k} onClick={()=>open(b,+k.split('_')[1])}>第 {k.split('_')[1]} 页</button>)}
 <Catalog book={b}/>{(!pages||bookFiles[b])&&<Pdf key={bookFiles[b]||b} b={b} n={n} scale={scale}/>} </>
}
function markdown(x:Lesson){return '# '+x.title+'\n\n'+x.sentence+'\n\n'+x.intro+'\n\n'+x.detail+'\n\n'+(state.data['note'+x.id]||'')}
export function Notes({l}:Props){
 const d=state.data,key='note'+l.id,[q,search]=useState('')
 const val=d[key]||''
 return <><h1>研习笔记</h1><div className="tabs"><Pick l={l}/><input placeholder="全文搜索笔记" value={q} onChange={e=>search(e.target.value)}/></div>
 {q&&lessons.filter(x=>markdown(x).toLowerCase().includes(q.toLowerCase())).map(x=><button key={x.id} onClick={()=>{search('');go('研习笔记',x.id)}}>{x.title}</button>)}
 {lessons.filter(x=>d['flag'+x.id]).map(x=><button key={x.id} onClick={()=>go('语法课程',x.id)}>存疑 · {x.title}</button>)}<section className="card"><h2>{l.title}</h2><details><summary>课程笔记</summary>{l.intro}<p>{l.detail}</p><Source l={l}/></details>
 <details><summary>错题记录</summary>{logs().filter(e=>e.id===l.id&&!e.ok).map(e=><p key={e.t}>{today(e.t)} · {e.kind} · {e.confidence}</p>)}{l.why}</details>
 <h3>个人笔记</h3><textarea rows={9} placeholder="记录你的理解与疑问… 支持 Markdown，用 [[课程名]] 建立关联。" value={val} onChange={e=>save({[key]:e.target.value},900)} onBlur={()=>flush()}/>
 <div className="tabs"><button onClick={()=>save({[key]:val+'\n> '+l.sentence+'\n'+l.zh+'\n'})}>摘录例句</button><button onClick={()=>download(l.title+'.md',markdown(l))}>导出本篇</button><button onClick={()=>download('语法笔记.md',lessons.map(markdown).join('\n\n---\n\n'))}>全部导出</button></div>
 <select value="" onChange={e=>save({[key]:val+' [['+e.target.value+']] '})}><option value="" disabled>关联其他课程</option>{lessons.filter(x=>x.id!==l.id).map(x=><option key={x.id}>{x.title}</option>)}</select>
 {lessons.filter(x=>val.includes('[['+x.title+']]')||d['note'+x.id]?.includes('[['+l.title+']]')).map(x=><button key={x.id} onClick={()=>go('研习笔记',x.id)}>{x.title}</button>)}
 {!pages&&<details><summary>AI 学习总结</summary><p className="pre">{d['summary'+l.id]||'可在私教对话中选择一条回复保存为总结。'}</p><button onClick={()=>go('AI 私教',l.id,{draft:'请为本课整理三条复习要点和一个自测问题。'})}>准备生成总结</button></details>}
 </section></>
}

const base='https://api.deepseek.com'
export function Teacher({l}:Props){
 if(pages)return <p>DeepSeek 仅在本地版提供。</p>
 const d=state.data,p=d.prefs||{},[q,write]=useState(d.draft||''),[busy,set]=useState(false),[err,msg]=useState(''),[mem,useMem]=useState(false),[context,useCtx]=useState(true),[thread,remember]=useState(false),[filter,search]=useState('')
 const history=Object.keys(d).filter(k=>k.startsWith('chat_'+l.id+'_')&&d[k]).sort()
 const text=['你是双语语法教师。用简明中文和英文例句回答。区分语法、风格、不同分析，说明不确定之处，不要编造教材出处。',context?l.title+' '+l.sentence+' '+l.detail:'',mem?d.memory:'',thread?history.slice(-2).map(k=>d[k].join('\n')).join('\n'):'',q].filter(Boolean).join('\n')
 async function ask(){
 set(true);msg('')
 try{await flush();const res=await post('ask',{text})
 const now=Date.now()
 save({['chat_'+l.id+'_'+now]:[q,res.reply],tokens:(state.data.tokens||0)+res.usage,draft:''});write('')}
 catch(e){msg(String(e))}finally{set(false)}
 }
 return <><h1>AI 私教</h1><Pick l={l}/><p>当前对话归入「{l.title}」。AI 回答仅供参考，请对照教材核实。</p>
 {(!state.key||!p.online)&&<button className="primary" onClick={()=>go('设置与数据')}>配置在线接口</button>}
 <div className="tabs">{['拆解例句','对比易混结构','生成三道变式题','用问题引导我理解'].map(x=><button key={x} onClick={()=>write(x)}>{x}</button>)}</div>
 <textarea value={q} rows={4} placeholder="输入问题或粘贴你希望批改的答案" onChange={e=>write(e.target.value)}/>
 <div className="tabs"><label><input type="checkbox" checked={context} onChange={()=>useCtx(!context)}/>本课摘要</label><label><input type="checkbox" checked={mem} onChange={()=>useMem(!mem)}/>个人记忆</label><label><input type="checkbox" checked={thread} onChange={()=>remember(!thread)}/>最近两轮</label></div>
 <details><summary>检查发送内容 · {p.base||base}</summary><p className="pre">{text}</p></details>
 <button className="primary" disabled={busy||!p.online||!state.key||!q.trim()||text.length>16000} onClick={ask}>{busy?'正在请求…':'发送给 AI'}</button>{err&&<p>{err}</p>}
 <h3>本课对话 · 仅在本地保存</h3><input placeholder="搜索对话" value={filter} onChange={e=>search(e.target.value)}/>
 {history.reverse().filter(k=>d[k].join(' ').includes(filter)).map(k=><section className="card" key={k}><b>{d[k][0]}</b><p className="pre">{d[k][1]}</p><div className="tabs"><button onClick={()=>save({['note'+l.id]:(d['note'+l.id]||'')+'\n\nAI 摘录\n'+d[k][1]})}>摘录到笔记</button><button onClick={()=>save({['summary'+l.id]:d[k][1]})}>存为总结</button><button onClick={()=>save({[k]:null})}>删除</button></div></section>)}</>
}
export function SettingsPage(){
 const d=state.data,p=d.prefs||{},[status,msg]=useState(''),[busy,set]=useState(false)
 async function run(path:string,data:any={}){
 set(true);msg('')
 try{await flush();if(state.error)throw Error(state.error)
 await post(path,data);if(path==='restore')location.reload();else msg('操作完成')}
 catch(e){msg(String(e))}finally{set(false)}
 }
 return <><h1>设置与数据</h1>{status&&<p role="status">{status}</p>}
 <section className="card"><h2>外观与阅读</h2><div className="tabs">{['浅色','深色','纸张'].map((x,i)=><button key={x} className={(p.theme||'')===['','dark','paper'][i]?'sel':''} onClick={()=>pref({theme:['','dark','paper'][i]})}>{x}</button>)}</div></section>
 {pages?<section className="card"><h2>学习档案 · {linked()?'已连接，自动保存':'当前为临时会话'}</h2><p>网页版没有云端数据库。使用 Edge 或 Chrome，在项目目录新建 JSON 档案，之后每次访问请重新打开它。笔记和学习进度会合并写入所选文件，请勿在多个页面同时编辑。</p>
 <div className="tabs">{(window as any).showSaveFilePicker?<><button className="primary" onClick={()=>profile(true)}>新建 / 另存档案</button><button onClick={()=>profile()}>打开已有档案</button></>:<input type="file" accept=".json" onChange={e=>{if(e.target.files?.[0])profile(false,e.target.files[0])}}/>}<button onClick={()=>download('学习档案-'+today()+'.json',JSON.stringify({format:'grammar-desk-v1',data:d}))}>导出副本</button></div>
 <p>打开本地版导出的 JSON 或使用不支持自动保存的浏览器时，需另存档案或手动导出副本。网页版不包含 DeepSeek、SQLite 备份和教材原文件。</p></section>:<><section className="card"><div className="row"><h2>DeepSeek 与隐私</h2><label><input type="checkbox" checked={!!p.online} onChange={()=>pref({online:!p.online})}/>允许手动发送</label></div>
 <p>默认离线。只在点击发送时访问以下接口。请核对服务商域名，密钥通过 Windows 当前用户加密，备份不含密钥。</p>
 <form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;run('key',{key:JSON.stringify({base:p.base||base,token:f.token.value.trim()})});f.reset()}}>
 <label>接口地址 <input type="url" value={p.base??base} onChange={e=>pref({base:e.target.value})}/></label> <label>模型 <input value={p.model??'deepseek-flash'} onChange={e=>pref({model:e.target.value})}/></label>
 <div className="tabs"><input type="password" name="token" required autoComplete="off" placeholder={state.key?'已保存，输入新密钥替换':'API Key'}/><button disabled={busy}>加密保存</button><button type="button" disabled={!state.key||busy} onClick={()=>run('key',{key:''})}>移除密钥</button></div></form>
 <small>累计用量 {d.tokens||0} tokens · 以服务商账单为准</small>
 <h3>可编辑的长期记忆</h3><p>只有在对话中勾选「个人记忆」才会发送。学习记录与笔记默认保留在本地。</p>
 <textarea value={d.memory||''} placeholder="例如：口译专业，想多练习定语、状语和补语的区分。" onChange={e=>save({memory:e.target.value},800)}/><div className="tabs"><button onClick={()=>save({memory:(d.memory||'')+'\n'+today()+' 需要巩固：'+(schedule().filter(x=>x.weak).map(x=>lessons[x.id].title).join('、')||'待评估')})}>加入当前薄弱点</button><button onClick={()=>save({memory:''})}>清空记忆</button></div></section>
 <section className="card"><h2>本地备份与恢复</h2><p>数据位于项目的 data 目录。自动备份按日、周、月保留 7 / 4 / 6 份，手动备份长期保留。导出文件写入项目下的 exports 目录。</p>
 <div className="tabs"><button className="primary" disabled={busy} onClick={()=>run('backup')}>立即备份</button><button onClick={()=>download('学习档案-'+today()+'.json',JSON.stringify(d))}><Download/>导出学习档案</button></div>
 {state.backups.map((f:string)=><div className="row line" key={f}><small>{f}</small><button disabled={busy} onClick={()=>confirm('恢复 '+f+'？当前数据会先另存为独立备份。')&&run('restore',{file:f})}>恢复</button></div>)}</section></>}</>
}
export function Stats(){
 const [range,set]=useState(0),all=logs(),rows=all.filter(x=>!range||Date.now()-x.t<range*86400000),sc=schedule()
 function ratio(a:number,b:number){return b?Math.round(100*a/b)+'%':'待评估'}
 const score=(kind:string)=>{const r=rows.filter(x=>x.kind===kind);return ratio(r.filter(x=>x.ok).length,r.length)}
 const rep=rows.filter(x=>!x.ok&&all.some(y=>y.id===x.id&&y.t<x.t&&!y.ok))
 return <><div className="row"><h1>学习分析</h1><select value={range} onChange={e=>set(+e.target.value)}><option value={0}>全部记录</option><option value={7}>近一周</option><option value={30}>近一月</option></select></div>
 <div className="card"><h2>课程概览 · 累计</h2><p>已读 {lessons.filter(x=>state.data['read'+x.id]).length} / {lessons.length}　已掌握 {sc.filter(x=>x.mastery).length}　待巩固 {sc.filter(x=>x.weak).length}</p><small>掌握要求跨两天至少连续三次答对且有一次标记确定，包含一次组句输出。</small></div>
 <div className="card"><h2>表现 · {rows.length} 次作答</h2>{[['正确率',ratio(rows.filter(x=>x.ok).length,rows.length)],['凭语感作答占比',ratio(rows.filter(x=>x.confidence==='凭语感').length,rows.filter(x=>x.confidence!=='未标记').length)],['语法辨析',score('选择')],['组句自评',score('输出')],['自动化自评',score('自动化')],['语块自评',score('词汇')],['重复错误占错误比例',ratio(rep.length,rows.filter(x=>!x.ok).length)]].map(([title,val])=><div className="row line" key={title}>{title}<b>{val}</b></div>)}</div>
 <div className="card"><h2>每日趋势</h2>{[...new Set(rows.map(x=>today(x.t)))].reverse().map(k=>{const day=rows.filter(x=>today(x.t)===k);return <div className="row line" key={k}>{k}<progress value={day.filter(x=>x.ok).length} max={day.length}/>{day.length} 次</div>})}
 <h3>自动化用时 · 含自评</h3>{[1,2,3,4,5].map(i=>{const a=rows.filter(x=>x.kind==='自动化'&&x.level===i);return a.length?<p key={i}>Lv.{i}　平均 {(a.reduce((n,x)=>n+x.ms,0)/a.length/1000).toFixed(1)} 秒 · {a.length} 次</p>:null})}
 {!rows.length&&<small>完成训练后显示数据</small>}</div></>
}














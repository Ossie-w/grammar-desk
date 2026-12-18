import {pages,linked} from './web'
import React,{useState,useEffect} from 'react'
import{createRoot}from'react-dom/client'
import{BookOpen,LibraryBig,House,Network,PenLine,Timer,Languages,NotebookPen,History,ChartNoAxesCombined,Settings,PanelLeft,MessagesSquare,ArrowRight,ChevronRight,Clock3,Check,ScanText,BookMarked,Sun,Moon,Expand,Shrink,GraduationCap,Target,Brain,CalendarDays,X,CheckCheck,Feather,AudioLines,Search}from'lucide-react'
import{topics,lessons,drills,books,source,Lesson,sequence,step,diagnostics}from'../content/course'
import{watch,state,init,save,pref,go,logs,schedule,today,record}from'./store'
import{Reader,Notes,Teacher,SettingsPage,Analysis,Books,Stats,MapView}from'./tools'
import './style.css'
import {ExerciseSummary,CoursePicker} from './practice'
import {variants,drillFor} from '../content/variants'
const nav:any[]=[['学习首页',House],['语法课程',BookOpen],['知识体系',Network],['教材中心',LibraryBig],['专项训练',Target],['自动化训练',Timer],['句法分析',ScanText],['词汇与语块',Languages],['复习与错题',History],['研习笔记',NotebookPen],['AI 私教',MessagesSquare],['学习分析',ChartNoAxesCombined],['设置与数据',Settings]]
const route=()=>{const sc=schedule();return sc.find(s=>s.ready)?.id??sc.find(s=>s.weak)?.id??sequence.find(l=>!state.data['read'+l.id]&&!sc[l.id].mastery)?.id??sc.slice().sort((a,b)=>a.due-b.due)[0].id}
function Home(){
 const d=state.data,p=d.prefs||{},min=p.minutes||15,sc=schedule(),due=sc.filter(x=>x.ready),weak=sc.filter(x=>x.weak),id=d.resume??route(),l=lessons[id]
 const recent=logs().filter(e=>today(e.t)===today()),done=lessons.filter(x=>d['read'+x.id]).length
 const wordId=lessons.find(x=>d['wordDue'+x.id]&&d['wordDue'+x.id]<=Date.now())?.id??id
 const tasks:any[]=[[BookOpen,'微课精读',l.title,5,()=>go('语法课程',id),lessons.some(x=>d['read'+x.id]===today())],[Target,'理解与辨析','检验语法依据，标记信心',3,()=>go('专项训练',id,{mode:'自由'}),recent.some(x=>['选择','诊断'].includes(x.kind))],[History,'间隔复习',due.length?due.length+' 项到期':'用新句子检验理解',3,()=>go('专项训练',due[0]?.id??id,{mode:'复习'}),recent.some(x=>x.kind==='输出')],[Timer,'自动化训练','快速组句与替换',3,()=>go('自动化训练',id),recent.some(x=>x.kind==='自动化')],[Languages,'语块提取',lessons[wordId].word,1,()=>go('词汇与语块',wordId),recent.some(x=>x.kind==='词汇')]]
 return <><div className="row title"><div><h1>今日学习</h1><small>{new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}　·　{tasks.filter(t=>t[5]).length} / 5 项完成</small></div><div className="switch">{[15,30].map(n=><button key={n} className={min===n?'sel':''} onClick={()=>pref({minutes:n})}>{n} 分钟</button>)}<button className={![15,30].includes(min)?'sel':''} onClick={()=>{let n=Number(prompt('计划学习多少分钟？','20'));if(n>=5&&n<=120)pref({minutes:Math.round(n)})}}>{[15,30].includes(min)?'自定义':min+' 分钟'}</button></div></div>
 {pages&&!linked()&&<p className="webnotice">当前仅在本次会话学习。要保留进度，请先<button className="link" onClick={()=>go('设置与数据')}>打开或新建学习档案</button>。</p>}
 <section className="hero"><img src={import.meta.env.BASE_URL+'assets/study.svg'}/><div><span className="tag"><BookOpen size={15}/> 专题 {String(l.g+1).padStart(2,'0')}　·　{topics[l.g]}</span><h2>{l.title}</h2><em>{l.sentence}</em><button className="primary" onClick={()=>go('语法课程',id)}>{d.resume!=null?'继续学习':'开始学习'} <ArrowRight/></button></div></section>
 <div className="grid"><section className="card"><div className="row"><h2>今日计划</h2><small><Clock3/> 约 {min} 分钟</small></div>{tasks.map(([Icon,title,sub,m,click,ok],i)=><button className="task" key={title} onClick={click}><i className={ok?'done':''}>{ok?<Check/>:<Icon/>}</i><span><b>{title}</b><small>{sub}</small></span><small>{Math.round(m*min/15)} 分钟</small><ChevronRight/></button>)}</section>
 <aside><section className="card"><div className="row"><h2>学习进度</h2><button className="link" onClick={()=>go('学习分析')}>详情 <ChevronRight/></button></div><div className="row"><strong>{done} <small>/ {lessons.length} 节</small></strong><button className="link" onClick={()=>go('知识体系')}>全部微课 <ChevronRight/></button></div><progress value={done} max={lessons.length}/><div className="row counts"><span>待复习 <b>{due.length}</b></span><span>薄弱点 <b>{weak.length}</b></span></div></section>
 <section className="card hint"><GraduationCap/><h2>{d.diag>=23?'诊断回顾':'基础诊断'}</h2><p>{d.diag>=23?'查看薄弱点，安排针对性训练。':'用 23 道题找到学习起点，可随时暂停。'}</p><button className="link" onClick={()=>d.diag>=23?go('复习与错题'):go('专项训练',d.diag||0,{mode:'诊断'})}>{d.diag>=23?'查看结果':d.diag?'继续诊断 · '+d.diag+'/23':'开始诊断'}<ArrowRight/></button></section></aside></div></>
}
function Quiz({l,drill=false,vocab=false}:{l:Lesson,drill?:boolean,vocab?:boolean}){
 const d=state.data,mode=drill?'自动化':vocab?'词汇':d.mode||'自由',diag=mode==='诊断',sc=schedule(),s=sc[l.id],idx=d.drill||0
 const [result,set]=useState<any>(),[show,reveal]=useState(false),[conf,confidence]=useState('未标记'),[time]=useState(Date.now),[round,again]=useState(0)
 const pre=mode==='专题前测',[initialLevel]=useState(s.level),level=d['level'+l.id]||initialLevel,output=mode==='复习'||(!diag&&!pre&&level>=2)||drill||vocab
 const [parallel,cn,change,changed,reason,explain]=variants[l.id]
 const advanced=level===2?['结构解释',parallel+' '+reason,explain,l.detail]:level===4?['语法转换',parallel+' '+change,changed,explain]:level===5?['综合迁移',cn+' '+change+' 请解释你的选择。',parallel+' → '+changed,explain]:['快速组句',l.task,l.output,l.detail]
 const [initialStreak]=useState(s.streak)
 const review=initialStreak%2===0?['迁移复习',cn,parallel,explain]:['迁移复习',l.task,l.output,l.detail]
 const options=[l.answer,l.b,l.c],n=(l.id+1+round)%3;options.push(...options.splice(0,n))
 const [label,question,answer,why]=vocab?['语块回忆',l.meaning,l.word,l.sentence]:drill?(idx&&l.id===0?drills[idx]:drillFor(l.id,idx)):output?(mode==='复习'?review:advanced):['辨析',l.q,l.answer,l.why]
 function grade(ok:boolean,choice=''){
 if(result)return
 const t=Date.now()-time
 const extra:any=diag?{diag:l.id+1}:vocab?{['wordDue'+l.id]:Date.now()+(ok?3:1)*86400000}:{}
 record(l.id,ok,conf,t,drill||vocab||diag?mode:output?'输出':'选择',level,{...extra,['attempt'+l.id]:{question,answer,choice,why},...(!ok&&!diag&&!drill&&!vocab?{resume:l.id}:{})});set({ok,choice,t});reveal(true)
 }
 function next(){
 let id=diag?l.id+1:(step(l.id)?.id??sequence[0].id)
 if(pre&&lessons[id]?.g!==l.g)return go('复习与错题',l.id,{mode:'自由'})
 if(diag&&l.id===diagnostics.length-1)return go('复习与错题',l.id,{mode:'自由'})
 if(mode==='复习')id=sc.find(x=>x.ready&&x.id!==l.id)?.id??id
 if(mode==='自由'){const r=Math.random();if(r<.1)id=sc.find(x=>x.weak)?.id??id;else if(r<.3)id=sequence.find(x=>x.g>l.g)?.id??id;else if(!result.ok&&s.misses>=2)id=step(l.id,-1)?.id??l.id}
 set(null);reveal(false);confidence('未标记');again(round+1)
 go(d.page,id,drill?{drill:(idx+1)%6}:{})
 }
 return <><div className="row"><h1>{diag?'基础诊断':pre?'专题前测':drill?'自动化训练':vocab?'词汇与语块':'专项训练'}</h1><CoursePicker l={l} onPick={id=>go(d.page,id,{mode:'自由'})}/></div>
 {drill&&<Countdown start={time} seconds={Math.max(10,40-level*5)} stopped={show}/>}
 {drill?<div className="tabs">{drills.map(([title],i)=><button key={i} className={idx===i?'sel':''} onClick={()=>save({drill:i})}>{title}</button>)}</div>:!vocab&&<div className="tabs">{['自由','诊断','复习'].map(m=><button key={m} className={mode===m?'sel':''} onClick={()=>go(d.page,m==='诊断'?(d.diag>=23?0:d.diag||0):l.id,{mode:m})}>{m}</button>)}{!diag&&!pre&&<select value={d['level'+l.id]||0} onChange={e=>save({['level'+l.id]:+e.target.value})}><option value="0">自动 · Lv.{s.level}</option>{[1,2,3,4,5].map(i=><option key={i} value={i}>Lv.{i}</option>)}</select>}</div>}
 <section className="card question"><small>{pre?'专题前测 · '+topics[l.g]+' · 第 '+(sequence.filter(x=>x.g===l.g).findIndex(x=>x.id===l.id)+1)+' / '+sequence.filter(x=>x.g===l.g).length+' 题':diag?'第 '+(l.id+1)+' / 23 题，可离开后继续':label+'　·　'+(output?'先开口作答，再对照参考':'选出最合适的答案')}</small>
 <h2>{question}</h2>
 {output&&<p>{level===1&&!vocab&&idx===0&&!drill?'提示词　'+l.word:level>=4?'请同时解释结构，并尝试换一种说法。':'留意词序和动词形式。'}</p>}
 {!result&&<div className="tabs"><small>作答信心</small>{['确定','说不清','凭语感','猜测','不会'].map(c=><button key={c} className={conf===c?'sel':''} onClick={()=>confidence(c)}>{c}</button>)}</div>}
 {!output?options.map((o,i)=><button disabled={!!result} className={'option '+(result?o===answer?'right':result.choice===o?'wrong':'':'')} key={o} onClick={()=>grade(o===answer,o)}>{'ABC'[i]}　{o}</button>):!show&&<button className="primary" onClick={()=>reveal(true)}>查看参考答案</button>}
 {show&&<blockquote>{result&&<small>{result.ok?'回答正确':'需要巩固'} · {(result.t/1000).toFixed(1)} 秒</small>}<h3>{answer}</h3>{why}{!result&&<div className="tabs"><button onClick={()=>grade(false)}>需要巩固</button><button className="primary" onClick={()=>grade(true)}>表达正确</button></div>}</blockquote>}
 {result&&<div className="row"><button onClick={()=>go('语法课程',l.id)}>回看课程</button><button className="primary" onClick={next}>{(diag&&l.id===diagnostics.length-1||pre&&step(l.id)?.g!==l.g)?'查看结果':'下一题'} <ArrowRight/></button></div>}</section>
 {vocab&&<section className="card"><h2>个人词库</h2><form className="tabs" onSubmit={e=>{e.preventDefault();const f=e.currentTarget;save({['custom'+Date.now()]:[f.term.value,f.def.value]});f.reset()}}><input name="term" placeholder="英文语块" required/><input name="def" placeholder="中文释义" required/><button>添加</button></form>{Object.keys(d).filter(k=>k.startsWith('custom')&&d[k]).map(k=><div className="row" key={k}>{d[k].join(' · ')}<button onClick={()=>save({[k]:null})}>移除</button></div>)}{[...lessons].sort((a,b)=>Number(!!d['fav'+b.id])-Number(!!d['fav'+a.id])).map(x=><div key={x.id} className="row line"><button onClick={()=>save({['fav'+x.id]:!d['fav'+x.id]})}>{d['fav'+x.id]?'★':'☆'}</button><button onClick={()=>go(d.page,x.id)}>{x.word}</button><small>{x.meaning}　{d['wordDue'+x.id]?today(d['wordDue'+x.id])+' 复习':''}</small></div>)}</section>}</>
}
function Countdown({start,seconds,stopped}:any){
 const [left,tick]=useState(seconds)
 useEffect(()=>{if(stopped||left<=0)return;const t=setInterval(()=>tick(Math.max(0,seconds-Math.floor((Date.now()-start)/1000))),1000);return()=>clearInterval(t)},[start,seconds,stopped,left<=0])
 return <small>建议作答时间　{left>0?left+' 秒':'时间到，可继续练习'}</small>
}
function Review(){
 const sc=schedule().filter(x=>x.last).sort((a,b)=>Number(b.weak)-Number(a.weak))
 return <><h1>复习与错题</h1><ExerciseSummary/><section className="card"><h2>微课复习队列</h2><p>错误题 10 分钟后重现，信心不足次日复习。连续确定答对，间隔逐步延长。</p>{!sc.length&&<button className="primary" onClick={()=>go('专项训练',0,{mode:'诊断'})}>开始诊断</button>}{sc.map(x=><div key={x.id} className="row line"><button onClick={()=>go('语法课程',x.id)}>{lessons[x.id].title}</button><small>{x.mastery?'已掌握':x.weak?'待巩固':'巩固中'} · 错 {x.misses} 次 · {x.last?.confidence}</small><button onClick={()=>go('专项训练',x.id,{mode:'复习'})}>{x.ready?'立即复习':today(x.due)+' 复习'}</button></div>)}</section><section className="card"><h2>错误与不确定记录</h2>{logs().reverse().filter(e=>!e.ok||e.confidence!=='确定').slice(0,100).map(e=><details key={e.t}><summary>{today(e.t)}　{lessons[e.id].title} · {e.kind} · {e.ok?'正确':'错误'} · {e.confidence}</summary><p>{(e as any).question||lessons[e.id].q}</p><p>{(e as any).choice?'你的选择：'+(e as any).choice+'　':''}{(e as any).answer||lessons[e.id].answer} · {(e as any).why||lessons[e.id].why}</p><button onClick={()=>go('研习笔记',e.id)}>记录反思</button></details>)}</section></>
}
function App(){
 watch()
 const d=state.data,p=d.prefs||{},page=d.page||nav[0][0],l=lessons[d.id||0]
 const [collapsed,collapse]=useState(false),[focus,zoom]=useState(false),[panel,side]=useState(''),[mobile,toggle]=useState(false)
 useEffect(()=>{toggle(false);side('');zoom(false)},[page])
 const key=[page,l.id,d.mode,d.drill,d['level'+l.id]].join(':')
 const screen:any={'学习首页':<Home/>,'语法课程':<Reader l={l} key={l.id} side={side}/>,'知识体系':<MapView/>,'教材中心':<Books/>,'专项训练':<Quiz key={key} l={l}/>,'自动化训练':<Quiz key={key} l={l} drill/>,'词汇与语块':<Quiz key={key} l={l} vocab/>,'复习与错题':<Review/>,'研习笔记':<Notes l={l}/>,'句法分析':<Analysis key={l.id} l={l}/>,'AI 私教':<Teacher l={l}/>,'设置与数据':<SettingsPage/>,'学习分析':<Stats/>}
 return <div className={'shell '+(focus?'focus ':'')+(collapsed?'mini ':'')+(mobile?'mobile ':'')+(p.theme||'')}><nav><div className="brand"><i><BookOpen/></i><span>语法研习室<small>Grammar Desk</small></span></div>{nav.map(([name,Icon],i)=>pages&&name==='AI 私教'?null:<React.Fragment key={name}>{[0,4,9].includes(i)&&<small className="label">{i===0?'学习':i===4?'训练':'个人'}</small>}<button title={name} className={page===name?'active':''} onClick={()=>{go(name,name==='专项训练'&&d.mode==='诊断'?Math.min(diagnostics.length-1,d.diag||0):undefined);toggle(false)}}><Icon/><span>{name}</span></button></React.Fragment>)}<footer><i>A</i><span>{pages?'个人研习':(state.profile||'个人研习')}<small>{pages?'网页版':'本地学习档案'}</small></span></footer></nav>
 <div className="workspace"><header><button title="切换导航" onClick={()=>innerWidth<=820?toggle(!mobile):collapse(!collapsed)}><PanelLeft/></button><span>{page}</span><small>{state.busy?'保存中…':pages?<button className="link" onClick={()=>go('设置与数据')}>{linked()?'档案已连接':state.unsaved?'未保存 · 保存档案':'打开 / 新建档案'}</button>:<><CheckCheck/> 已保存</>}</small><button title="切换主题" onClick={()=>pref({theme:p.theme==='dark'?'':'dark'})}>{p.theme==='dark'?<Sun/>:<Moon/>}</button><button title="专注模式" onClick={()=>zoom(!focus)}>{focus?<Shrink/>:<Expand/>}</button>{!pages&&<button className="assistant" onClick={()=>side(panel?'':'AI 助教')}><MessagesSquare/> AI 助教</button>}</header>
 {(state.error||state.backupError)&&<div className="error">{state.error||state.backupError}<button onClick={()=>go('设置与数据')}>数据管理</button></div>}
 <main>{screen[page]}</main></div>
 {panel&&<div className="drawer"><div className="row"><b>{panel}</b><button onClick={()=>side('')}><X/></button></div>{panel==='研习笔记'?<Notes l={l}/>:panel==='教材原文'?<Books/>:<Teacher l={l}/>}</div>}</div>
}
init().then(()=>createRoot(document.getElementById('root')!).render(<App/>)).catch(e=>document.body.textContent=String(e))









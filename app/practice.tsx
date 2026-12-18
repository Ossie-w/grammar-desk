import React,{useState} from 'react'
import exercises from '../content/exercises.json'
import {books,Lesson,source,sequence,topics} from '../content/course'
import {go,save,flush,state,record,today} from './store'
import {bookFiles,pages} from './web'
import {ArrowRight,Check,RotateCcw} from 'lucide-react'

const byBook=books.map((_,i)=>exercises.filter(row=>row[0]===i))
const code=(b:number,n:number)=>'exercise_'+b+'_'+n
function label(b:number,n:number){return (b===1?'练习 ':'Unit ')+n}
export function startExercise(b:number,num:number){
 const [,n,ex]=byBook[b][num-1]
 save({book:b,workbook:true,['unit'+b]:n,['page'+b]:ex})
}
export function Workbook({b,n}:{b:number,n:number}){
 const d=state.data,rows=byBook[b]
 const done=rows.filter(([,num])=>d[code(b,num)]?.status==='已完成').length
 const todo=rows.filter(([,num])=>d[code(b,num)]?.status==='待复习')
 const current=rows.find(([,num,ex])=>num===d['unit'+b])||rows.find(([,num,ex])=>ex===n||b!==1&&ex===n+1)||rows[0]
 const [,num,ex,key]=current,k=code(b,num)
 const answer=d[k]||{}
 const write=(patch:any,delay=0)=>save({[k]:{...state.data[k],...patch}},delay)
 const related=sequence.filter(l=>source(l.unit)[0]===b&&Math.abs(l.unit)===num)
 const jump=(p:number)=>save({['page'+b]:p},200)
 const select=(unit:number)=>startExercise(b,unit)
 const usable=!pages||bookFiles[b]
 return <section className="workbook card">
 <div className="row"><h2>原书练习</h2><small>已完成 {done} / {rows.length}　待复习 {todo.length}</small>
 <button className="link" onClick={()=>d.workbook?save({workbook:false}):select((rows.find(([,i,p])=>p===n||b!==1&&p===n+1)||current)[1])}>{d.workbook?'收起练习':'打开练习本'}</button></div>
 {d.workbook&&<>
 <div className="tabs"><select aria-label="选择原书练习" value={num} onChange={e=>select(+e.target.value)}>{rows.map(([,i])=><option value={i} key={i}>{label(b,i)}　{d[code(b,i)]?.status||''}</option>)}</select>
 <button disabled={num===1} onClick={()=>select(num-1)}>上一组</button><button disabled={num===rows.length} onClick={()=>select(num+1)}>下一组</button>
 {todo.length>0&&<button onClick={()=>select((todo.find(x=>x[1]>num)||todo[0])[1])}>复习标记项</button>}</div>
 <div className="tabs">{b!==1&&<button className={n===ex-1?'sel':''} onClick={()=>jump(ex-1)}>讲解 p.{ex-1}</button>}
 <button className={n===ex?'sel':''} onClick={()=>jump(ex)}>题目 p.{ex}</button>
 <button className={n===key?'sel':''} onClick={()=>jump(key)}>核对答案 p.{key}</button></div>
 <small>页码为 PDF 起始页，跨页时请翻页。对照原书自行核对，每组单独保存。{!usable?'请先选择对应的 PDF。':''}</small>
 <textarea key={k} rows={3} aria-label="原书作答" placeholder="按题号写答案和疑问，例如 1.1 …" value={answer.text||''} onChange={e=>write({text:e.target.value,status:answer.status==='已完成'?'待复习':answer.status||'练习中'},900)} onBlur={()=>flush()}/>
 <div className="tabs">{['待复习','已完成'].map(s=><button key={s} disabled={!usable} className={answer.status===s?'sel':''} onClick={()=>write({status:s,date:today()})}>{answer.status===s&&<Check/>}{s}</button>)}<small>{answer.date||''} {answer.status}</small>
 {related.map(l=><button className="link" key={l.id} onClick={()=>go('语法课程',l.id)}>{l.title}<ArrowRight/></button>)}</div></>}
 </section>
}

export function ExerciseSummary(){
 const d=state.data,marked=exercises.filter(([b,n])=>d[code(b,n)]?.status==='待复习')
 const done=exercises.filter(([b,n])=>d[code(b,n)]?.status==='已完成')
 return <section className="card"><div className="row"><h2>原书自评</h2><small>已完成 {done.length} / {exercises.length}　待复习 {marked.length}</small></div>
 {marked.map(([b,n])=><button className="task" key={code(b,n)} onClick={()=>{startExercise(b,n);go('教材中心')}}>{books[b]} · {label(b,n)}<ArrowRight/></button>)}
 {!marked.length&&<button className="link" onClick={()=>go('教材中心')}>前往教材中心练习 <ArrowRight/></button>}</section>
}

export function Reconstruction({l}:{l:Lesson}){
 const words=l.output.split(/\s+/)
 const [picked,pick]=useState<number[]>([]),[graded,grade]=useState<boolean>(),[time,start]=useState(Date.now)
 const [order]=useState(()=>{
 const indices=words.map((_,i)=>i)
 for(let i=indices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]]}
 if(indices.every((k,i)=>k===i))indices.reverse()
 return indices
 })
 const actual=picked.map(i=>words[i]).join(' ')
 function submit(){
 if(graded!==undefined||picked.length!==words.length)return
 const ok=actual===l.output;grade(ok)
 record(l.id,ok,'未标记',Date.now()-time,'重组',2,{['attempt'+l.id]:{question:l.task,choice:actual,answer:l.output,why:l.intro}})
 }
 return <details className="reconstruct"><summary>动手练 · 重组句子</summary>
 <p>{l.task}</p><small>点选词块复原指定例句。点击已选词块可撤回。此题只匹配原句，其他合理译法不计入本题。</small>
 <div className="tiles answer">{picked.length?picked.map(i=><button disabled={graded!==undefined} onClick={()=>pick(picked.filter(k=>k!==i))} key={i}>{words[i]}</button>):<small>在下方选择第一个词</small>}</div>
 <div className="tiles">{order.map(i=><button key={i} disabled={picked.includes(i)||graded!==undefined} onClick={()=>pick([...picked,i])}>{words[i]}</button>)}</div>
 {graded!==undefined&&<blockquote>{graded?'已还原原句':'对照一下词序'}<div className="english">{l.output}</div>{l.intro}</blockquote>}
 <div className="tabs"><button disabled={picked.length!==words.length||graded!==undefined} className="primary" onClick={submit}>核对词序</button><button onClick={()=>{pick([]);grade(undefined);start(Date.now())}}><RotateCcw/>重来</button></div>
 </details>
}

export function CoursePicker({l,onPick}:{l:Lesson,onPick:(n:number)=>void}){
 return <select aria-label="选择微课" value={l.id} onChange={e=>onPick(+e.target.value)}>{topics.map((topic,i)=><optgroup label={topic} key={i}>{sequence.filter(x=>x.g===i).map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</optgroup>)}</select>
}


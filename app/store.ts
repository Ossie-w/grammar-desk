import {pages,connect,exportText,linked,saveFile} from './web'
import {useSyncExternalStore} from 'react'
import {lessons} from '../content/course'
export type Log={id:number,t:number,ok:boolean,confidence:string,ms:number,kind:string,level:number}
export const state:any={}
let version=0,chain=Promise.resolve(),pending:any={},timer:number,blocked=false
const listeners=new Set<()=>void>()
function render(){version++;listeners.forEach(f=>f())}
export function watch(){useSyncExternalStore(f=>{listeners.add(f);return ()=>{listeners.delete(f)}},()=>version)}
export async function init(){
 if(pages){
 Object.assign(state,{data:{},books:[394,146,306],backups:[]})
 window.addEventListener('beforeunload',e=>{if(state.busy||state.unsaved){e.preventDefault();e.returnValue=true}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 return
 }
 const r=await fetch('/state');if(!r.ok)throw Error('数据读取失败')
 Object.assign(state,await r.json())
 const live=new EventSource('/live')
 live.onerror=()=>{state.error='与本地服务断开，请重新启动并刷新';render()}
 live.onopen=()=>{if(!blocked){state.error='';render()}}
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 window.addEventListener('beforeunload',e=>{if(state.busy||blocked){e.preventDefault();e.returnValue=true}})
}
export async function post(path:string,payload:any={}){
 if(pages)throw Error('仅本地版支持')
 const r=await fetch('/'+path,{method:'POST',headers:{'X-Local':'1','Content-Type':'application/json'},body:JSON.stringify({...payload,rev:state.rev}),keepalive:path==='save'&&JSON.stringify(payload).length<15000})
 const b=await r.json();if(!r.ok)throw Error(b.error||'请求失败')
 if(b.rev){Object.assign(state,b);render()}
 return b
}
export function flush(){
 clearTimeout(timer)
 if(Object.keys(pending).length&&!blocked){
 const changes=pending;pending={}
 chain=chain.then(async()=>{if(blocked)return
 try{if(pages){await saveFile(state.data);if(linked())state.unsaved=false}else await post('save',{changes})}catch(e){blocked=true;state.error='保存失败，保留此窗口并导出数据。'+e}
 if(!blocked&&!Object.keys(pending).length&&state.seq===seq)state.busy=false
 render()})
 const seq=state.seq
 }
 return chain
}
export function save(changes:any,delay=0){
 Object.assign(state.data,changes)
 if(pages){
 const meaningful=Object.keys(changes).some(k=>!['page','id','mode','resume','book','drill'].includes(k))
 if(!meaningful||!linked()){
 if(meaningful)state.unsaved=true
 render();return
 }
 delay=Math.max(delay,1200)
 }
 Object.assign(pending,changes)
 state.seq=(state.seq||0)+1;state.busy=true;render();clearTimeout(timer)
 if(delay)timer=window.setTimeout(flush,delay);else flush()
}
export function pref(p:any){save({prefs:{...state.data.prefs,...p}},400)}
export function go(page:string,id?:number,extra:any={}){
 save({page,...(id===undefined?{}:{id}),...extra},200);window.scrollTo(0,0)
}
export const today=(t=Date.now())=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,10)
export const logs=():Log[]=>(Object.entries(state.data).filter(([k])=>k.startsWith('log_')).map(([,v])=>v as Log)).sort((a,b)=>a.t-b.t)
export function schedule(){
 const events=logs()
 const buckets=lessons.map(()=>[] as Log[])
 for(const e of events)if(e.kind!=='词汇')buckets[e.id]?.push(e)
 return lessons.map(({id})=>{
 let streak=0,due=0,last:Log|undefined,level=1,misses=0
 const rows=buckets[id]
 for(const e of rows){
 if(!e.ok||!['未标记','确定'].includes(e.confidence)){streak=0;if(!e.ok)misses++;level=Math.max(1,level-Number(!e.ok));due=e.t+(e.ok?86400000:600000)}
 else{streak++;if(streak%2===0)level=Math.min(5,level+1)
 due=e.t+86400000*[0,1,3,7,14,30,60][Math.min(streak,6)]}
 last=e
 }
 const mastery=streak>=3&&new Set(rows.slice(-streak).map(x=>today(x.t))).size>=2&&rows.slice(-streak).some(e=>e.kind==='输出')&&rows.slice(-streak).some(e=>e.confidence==='确定')
 return {id,due,last,level,streak,misses,mastery,weak:!!last&&(!streak||!!misses&&streak<2),ready:!!due&&due<=Date.now()}
 })
}
export function record(id:number,ok:boolean,confidence:string,ms:number,kind:string,level:number,changes:any={}){
 const t=Date.now(),attempt=changes['attempt'+id];delete changes['attempt'+id];save({['log_'+t]:{id,t,ok,confidence,ms,kind,level,...attempt},...changes})
}
export async function profile(create=false,file?:File){
 try{
 await flush()
 const before=state.data
 const next=await connect(before,create,file)
 if(!create&&before===next)return
 state.data=next;state.unsaved=false;state.error='';state.busy=false;blocked=false;pending={};render()
 }catch(e:any){if(e.name!=='AbortError')alert('档案操作失败 '+e.message)}
}
export function download(name:string,text:string){
 if(pages)return exportText(name,text)
 flush().then(()=>post('export',{name,text})).then(r=>alert('已保存到项目目录 exports/'+r.file)).catch(e=>alert('导出失败 '+e))
}






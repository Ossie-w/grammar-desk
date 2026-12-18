import {lessons} from '../content/course'
export const pages=import.meta.env.MODE==='pages'
export const bookFiles:string[]=[]
export function choosePDF(b:number,file:File){
 if(bookFiles[b])URL.revokeObjectURL(bookFiles[b])
 bookFiles[b]=URL.createObjectURL(file)
}
let handle:any,version=0
export async function exportText(name:string,text:string){
 try{
 if((window as any).showSaveFilePicker){
 const out=await (window as any).showSaveFilePicker({suggestedName:name})
 await write(out,text)
 }else{
 if(!confirm('当前浏览器可能自动保存到默认下载目录。请确认下载位置后继续。'))return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }catch(e:any){if(e.name!=='AbortError')alert('导出失败 '+e.message)}
}
async function write(h:any,text:string){
 const stream=await h.createWritable()
 await stream.write(text)
 await stream.close()
}
export function linked(){return !!handle}
export async function saveFile(data:any){
 if(!handle)return
 if((await handle.getFile()).lastModified!==version)throw Error('档案已在其他窗口修改，请另存副本。')
 await write(handle,JSON.stringify({format:'grammar-desk-v1',data}))
 version=(await handle.getFile()).lastModified
}
export async function connect(data:any,create:boolean,file?:File){
 const types=[{description:'语法研习室档案',accept:{'application/json':['.json']}}]
 if(create){
 const next=await (window as any).showSaveFilePicker({suggestedName:'grammar-desk.json',types})
 await write(next,JSON.stringify({format:'grammar-desk-v1',data}))
 handle=next;version=(await handle.getFile()).lastModified
 return data
 }
 const next=file?null:(await (window as any).showOpenFilePicker({types}))[0]
 const f=file||await next.getFile()
 const parsed=JSON.parse(await f.text())
 const imported=parsed.format==='grammar-desk-v1'?parsed.data:parsed
 if(!imported||Array.isArray(imported)||typeof imported!=='object'||Object.keys(imported).some(k=>!/^([a-zA-Z0-9_-]+)$/.test(k)||['constructor','__proto__','prototype'].includes(k)))throw Error('无法识别学习档案')
 if(parsed.format!=='grammar-desk-v1'&&!Object.keys(imported).some(k=>/^(page$|prefs$|log_|note\d)/.test(k)))throw Error('请使用学习档案 JSON 文件')
 if(imported.id!=null&&(!Number.isInteger(imported.id)||imported.id<0||imported.id>=lessons.length))throw Error('课程编号不兼容')
 if(!confirm('用所选文件打开进度？未保存的本次学习将被替换。'))return data
 handle=next&&parsed.format==='grammar-desk-v1'&&await next.requestPermission({mode:'readwrite'})==='granted'?next:null
 version=f.lastModified
 return {...imported,page:'学习首页',prefs:{...imported.prefs,online:false}}
}



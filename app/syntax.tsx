import React,{useState} from 'react'
import {lessons,Lesson,role} from '../content/course'
// Selected phrases with expandable phrase structure. Unlisted surface forms stay unclassified.
const families:Record<string,string>={
 the:'限定词',a:'限定词',an:'限定词',new:'形容词',policy:'名词',affects:'动词',everyone:'代词',words:'名词',shape:'动词',thought:'名词',we:'代词',discussed:'动词',proposal:'名词',yesterday:'副词',she:'代词',chose:'动词',quiet:'形容词',room:'名词',answered:'动词',calmly:'副词',during:'介词',interview:'名词',explanation:'名词',seems:'系动词',reasonable:'形容词',i:'代词',found:'动词',argument:'名词',convincing:'形容词',empty:'形容词',made:'动词',him:'代词',sandwich:'名词',my:'物主限定词',students:'名词',laughed:'动词',loudly:'副词',need:'动词',evidence:'名词',prices:'名词',have:'助动词',risen:'动词过去分词',since:'介词',may:'专有名词',was:'助动词',approved:'动词过去分词',he:'代词',explained:'动词',rule:'名词',clearly:'副词',met:'动词',on:'介词',monday:'专有名词',at:'介词',noon:'名词',they:'代词',avoided:'动词',making:'动词 -ing 形式',assumptions:'名词',wonder:'动词',where:'疑问副词',lives:'动词',student:'名词',who:'关系代词',called:'动词',left:'动词',although:'从属连词',it:'代词',rained:'动词',continued:'动词',if:'从属连词',had:'动词',time:'名词',would:'情态动词',travel:'动词',sales:'名词',rose:'动词',but:'并列连词',profits:'名词',fell:'动词',never:'副词',seen:'动词过去分词',such:'限定成分',change:'名词',samples:'名词',were:'助动词',collected:'动词过去分词',in:'介词',june:'专有名词',more:'数量限定词'}
export function Tree({l}:{l:Lesson}){
 const [picked,set]=useState('')
 function phrase(text:string,label:string){
 if(l.id>=23)return <p><small>{label}</small>　{ text }</p>
 return <details key={text+label} open><summary>{label} · {text}</summary><div className="tabs">{text.replace(/[,.]/g,'').split(' ').map((t,i)=><button key={i} className={picked===t?'sel':''} onClick={()=>set(t)}>{t}　<small>{l.id>=23?'':families[t.toLowerCase()]||'待分析'}</small></button>)}</div></details>
 }
 const render=([r,w]:string[])=>phrase(w,role[r])
 const groups=l.id===3?[['S','She'],['V','chose'],['O','a quiet room']]:l.id===17?[['S','The student who called'],['V','left']]:l.parts
 if(l.id>=23)return <div className="branch">{groups.map(([r,w],i)=><div key={i}>{phrase(w,role[r])}</div>)}<small>按原句顺序展示短语分组。</small></div>
 return <div className="branch">{l.id===20?<>{phrase('Sales rose','第一分句')}{phrase('but','连接词')}{phrase('profits fell','第二分句')}</>:<>
 {groups.filter(([r])=>r==='S').map(render)}
 <details open><summary>谓语及附加成分</summary><div className="branch">{groups.filter(([r])=>r!=='S').map(render)}</div></details></>}
 {l.id<23&&picked&&<p>当前词　{picked} · {families[picked.toLowerCase()]}</p>}</div>
}



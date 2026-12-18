// Parallel examples for application, contrast and delayed recall.
import {expansion} from './expansion.ts'
export const variants=`Students challenge ideas.|学生质疑观点。|把主语改成“一位学生”。|A student challenges ideas.|idea 在这里充当什么成分？|ideas 是宾语，单数主语要求 challenges。
The price of books has fallen.|书价下降了。|把价格改为复数。|The prices of books have fallen.|为什么不用 have？|中心词 price 为单数，of books 不控制一致。
We reviewed the draft carefully.|我们仔细审阅了草稿。|把 carefully 移到动词前。|We carefully reviewed the draft.|草稿和仔细分别承担什么功能？|the draft 是宾语，carefully 是方式状语。
I chose the seat by the window.|我选了靠窗的座位。|用定语从句明确地点修饰 seat。|I chose the seat that was by the window.|by the window 可以修饰谁？|通常说明座位位置，特定语境也可描述选择发生的地点。
The speaker paused briefly.|发言人短暂停顿了一下。|把动作改写成名词短语。|The speaker took a brief pause.|briefly 为什么不能直接修饰 pause 这个名词？|briefly 是方式或时长副词，名词前用形容词 brief。
The plan sounds risky.|这个计划听起来有风险。|换成 seem 表达相近意思。|The plan seems risky.|risky 描述谁？|描述主语 plan，作表语。
The news made us anxious.|这条消息让我们焦虑。|用被动表达情绪来源，改用 worry。|We were worried by the news.|us 与 anxious 是什么关系？|anxious 表示 us 的状态，是宾语补足语。
She carefully wiped the wet table dry.|她小心地把湿桌子擦干。|只保留擦干桌子的核心意思。|She wiped the table dry.|找出定语、状语和结果补语。|wet 修饰 table，carefully 修饰动作，dry 描述桌子最终状态。
He bought me a dictionary.|他给我买了一本词典。|用 for 改写。|He bought a dictionary for me.|a dictionary 是宾补吗？|me 是接收者，词典是物品，后者是直接宾语。
They kept the room warm.|他们让房间保持温暖。|改写成以 room 为主语的被动句。|The room was kept warm.|这是什么句型？|SVOC。warm 描述宾语的状态。
We received useful feedback.|我们收到了有用的反馈。|指出收到两条反馈。|We received two pieces of useful feedback.|可以用 feedbacks 吗？|一般反馈义常作不可数，用 pieces 计数。
Demand has increased since April.|自四月以来需求增加了。|把时间换成去年四月。|Demand increased last April.|为什么时态有变化？|last April 是封闭过去时段。
The results will be announced tomorrow.|结果将于明天公布。|改为委员会作主语。|The committee will announce the results tomorrow.|为什么是 be announced？|will 后接原形 be，过去分词表示被动。
The speaker sounded nervous.|这位发言人听起来很紧张。|改用 speak 描述说话方式。|The speaker spoke nervously.|两个句子为什么词尾不同？|形容词描述主语，副词说明说话方式。
The meeting starts at nine on Friday.|会议周五九点开始。|把时间改为下周五。|The meeting starts at nine next Friday.|何时省略 on？|next Friday 前通常不加 on。
She enjoys reading novels.|她喜欢读小说。|改为“她计划读一本小说”。|She plans to read a novel.|两个动词后的形式有何不同？|enjoy 常接 doing，plan 常接 to do。
I know why he left.|我知道他离开的原因。|把嵌入部分改为直接提问。|Why did he leave?|为什么原句没有 did？|嵌入句用陈述语序，过去时标记在 left。
The person who called is waiting.|来过电话的那个人正在等。|改为“我打过电话的那个人正在等”。|The person I called is waiting.|什么时候可以省略 who？|限定性关系从句里作宾语时可以省略。
Although it was cold, we went out.|虽然很冷，我们还是出门了。|用 despite 开头。|Despite the cold, we went out.|为什么换成名词短语？|despite 通常接名词性成分。
If I lived closer, I would walk.|如果我住得近些，我就会走路去。|改写成对过去的假设。|If I had lived closer, I would have walked.|原句 lived 表示过去吗？|原句表达现在的非现实假设，改写后才是过去。
The test was short, but it was hard.|测试很短，却很难。|用 although 改写。|Although the test was short, it was hard.|改写后 but 为什么消失？|although 已引出让步从句。
Rarely do we see such precision.|我们很少见到这样的精确度。|改成普通语序。|We rarely see such precision.|do 是从哪里来的？|否定意义副词前置引发倒装，需要 do 支持。
The interviews were recorded in May.|访谈录制于五月。|改用研究人员作主语。|The researchers recorded the interviews in May.|如果上文在讲访谈，哪一句衔接更好？|被动句以访谈为话题，更容易承接。`.split('\n').map(x=>x.split('|'))
variants.push(...expansion.map(x=>x.variant))
export function drillFor(id:number,index:number){
 const [sentence,zh,change,changed,q,why]=variants[id]
 return [['快速组句',zh,sentence,why],['句型替换',sentence+' '+change,changed,why],['语法转换',changed+' 还原为“'+zh+'”',sentence,why],['渐进扩句',sentence+' 补充原因或背景，再加一个细节。',sentence+' '+ '（先保留主干，再尝试加入 because 或 when 引导的从句。）',why],['语感校准',sentence+' '+q,why,change+' '+changed],['一意多译',zh+' 请尝试两种说法。',sentence,'参考一种译法，另一种可换用近义词或改变句子结构。'+why]][index]
}


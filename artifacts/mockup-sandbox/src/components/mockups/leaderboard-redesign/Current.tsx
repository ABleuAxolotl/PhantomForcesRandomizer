import './_group.css';
import { Trophy, Zap, ArrowUp, X } from 'lucide-react';
const rows = [
  ['M17','50','#ff4650'],['MP-9','50','#24e0e7'],['M60E6','49','#b248ef'],['MG91','65','#b248ef'],['G18C','47','#f4c52f'],['UAR A1','47','#ff4650'],['CS/LR-3','46','#ed56b4']
];
function Row({r,i,main}:{r:string[],i:number,main?:boolean}) { return <div className={'row '+(main?'main':'')} style={{'--c':r[2]} as React.CSSProperties}><div className="rank">{main?'49':String(i+40)}</div><div className="body"><div className="name">{r[0]} {main&&<span className="up">▲</span>}</div><div className="bar"><i style={{width:(i===3?'65':'50')+'%'}} /></div></div><strong>{r[1]}</strong></div> }
export function Current(){ return <main className="current"><div className="dialog"><header><div className="eyebrow"><Zap size={14}/> KILL COUNT UPDATED <Zap size={14}/></div><h1>MG91</h1><small>LMG</small><div className="counter">65 <em>KILLS</em></div><div className="rankline"><Trophy size={14}/> #19 on the leaderboard</div></header><section><div className="listhead"><span><Trophy size={13}/> LIVE RANKINGS</span><span>#19 / 54</span></div><div>{rows.map((r,i)=><Row key={r[0]} r={r} i={i} main={i===3}/>)}</div><p>54 weapons tracked total</p></section><button className="close"><X size={17}/></button></div></main> }

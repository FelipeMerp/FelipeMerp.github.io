import {useState,useEffect} from 'react'
import {useLanguage} from './Language'
type Props={win:()=>void}
const draw=(n:number)=>Math.floor(Math.random()*n)
function Melody({win,notes}:{notes:boolean}&Props){
 const es=useLanguage()==='es'
 const labels=notes?['Do','Re','Mi','Fa','Sol']:['🎭','😢','😮','😄']
 const [seq]=useState(()=>Array.from({length:notes?8:5},()=>draw(labels.length)))
 const [show,reveal]=useState(!notes),[step,set]=useState(0),[miss,warn]=useState(false)
 function hit(i:number){
   if(i!==seq[step]){set(0);warn(true);reveal(!notes);return}
   warn(false);set(step+1)
   if(notes){
    // Use the game's audio bus.
    window.dispatchEvent(new CustomEvent('reef-note',{detail:i}))
   }
   if(step+1===seq.length)win()
 }
 return <><div className="pattern">{seq.map((n,i)=><b key={i} style={{opacity:i<step?.4:1}}>{show||notes||i<step?labels[n]:'?'}</b>)}</div>
 {show?<button className="confirm" onClick={()=>reveal(false)}>{es?'Listo':'Ready'}</button>:<div className="oceanKeys">{labels.map((n,i)=><button key={i} style={{borderBottomColor:['#eb977b','#edd76d','#69dfa7','#56bae4','#b999ef'][i]}} onClick={()=>hit(i)}>{n}</button>)}</div>}
 <small role="status">{miss?(es?'Inténtalo desde el principio':'Try again from the start'):step+' / '+seq.length}</small></>
}
function Mechanism({id,win}:{id:number}&Props){
 const n=id===19?8:id===20?3:4
 const target=id===19?Array(8).fill(1):id===20?[3,1,4]:[2,3,1,0]
 function adjust(a:number[],i:number){
   return a.map((v,j)=>id===19? (j===i||j===(i+1)%8||j===(i+7)%8?1-v:v)
    :id===20?(j===i||j===(i+1)%3?(v+1)%5:v):j===i?(v+1)%4:v)
 }
 const solved=(a:number[])=>a.every((v,i)=>v===target[i])
 const [start]=useState(()=>{
  let a=target
  for(let i=0;i<9;i++)a=adjust(a,draw(n))
  return solved(a)?adjust(a,0):a
 })
 const [state,set]=useState(start)
 const es=useLanguage()==='es'
 const pos=[1,2,3,6,9,8,7,4]
 return <><div className={'gear g'+id}>{state.map((v,i)=>
 <button key={i} className={v===target[i]?'matched':''} style={id===19?{gridArea:Math.ceil(pos[i]/3)+' / '+((pos[i]-1)%3+1)}:undefined}
 onClick={()=>{const a=adjust(state,i);set(a);if(solved(a))win()}}>
 {id===19?(v?'✓':'○'):id===20?v+' → '+target[i]:['↖','↗','↘','↙'][v]}</button>)}
 {id===19&&<span style={{gridArea:'2 / 2'}}>🐙</span>}</div>
 <button onClick={()=>set(start)}>{es?'Reiniciar':'Reset'}</button></>
}
function Trident({win}:Props){
 const es=useLanguage()==='es'
 const [order]=useState(()=>[[2,1,3],[3,1,2],[1,3,2],[3,2,1],[2,3,1]][draw(5)])
 const [next,set]=useState(1),[miss,warn]=useState(false)
 return <><div className="gear">{order.map(n=><button key={n} className={n<next?"matched":""} disabled={n<next} onClick={()=>{
   warn(next!==n)
   if(next===n){set(n+1);if(n===3)win()}
 }}>{n<next?"✓":n}</button>)}</div><p role="status">{miss?(es?"Prueba con el ":"Try number "):(es?"Pulsa el ":"Tap number ")}{next}</p></>
}
export function OceanGame({id,win}:{id:number}&Props){
 if(id>=23)return <Neighbourhood id={id} win={win}/>
 if(id===20)return <Trident win={win}/>
 return id===15||id===21?<Melody notes={id===21} win={win}/>:<Mechanism id={id} win={win}/>
}
function Neighbourhood({id,win}:{id:number}&Props){
 const es=useLanguage()==="es"
 const [pieces]=useState(()=>Array.from({length:12},(_,i)=>({i,r:Math.random()})).sort((a,b)=>a.r-b.r))
 const [order]=useState(()=>['🍞',...Array.from({length:4},()=>['🥬','🍅','🧀','🥩'][draw(4)]),'🍞'])
 const [n,set]=useState(0),[miss,warn]=useState(false),[taken,take]=useState<number[]>([])
 const [moves]=useState(()=>[draw(3),1+draw(2),1+draw(2),1+draw(2)])
 const [round,tick]=useState(0)
 useEffect(()=>{
   if(id!==23||round>=4)return
   const t=setTimeout(()=>tick(round+1),round===0?1250:830)
   return ()=>clearTimeout(t)
 },[round,id])
 const shift=moves.slice(0,Math.max(1,round)).reduce((a,b)=>a+b,0)%3
 return <><p role="status">{miss?(es?'Inténtalo de nuevo':'Try again'):id===24?taken.length+' / 6':id===26?n+' / 11':id===25?order.map((x,i)=>i<n?'✓':x).join(' '):'⭐'}</p>
 {id===23?<div style={{position:'relative',height:80}}>{[0,1,2].map(i=><button key={i} style={{position:'absolute',transition:'left .65s ease',width:'29%',left:(i+shift)%3*33+'%',fontSize:26}} disabled={round<4} onClick={()=>{if(!i)win();else{warn(true);tick(0)}}}>{!i&&!round?'⭐':'🪨'}</button>)}</div>:
 id===24?<div className="harvest">{pieces.map(({i})=><button key={i} disabled={taken.includes(i)} onClick={()=>{warn(i>=6);if(i>=6)take([]);else{take([...taken,i]);if(taken.length===5)win()}}}>{taken.includes(i)?'✓':i<6?'🍍':'🐡'}</button>)}</div>:
 id===25?<div className="gear">{['🍅','🍞','🧀','🥩','🥬'].map(x=><button key={x} onClick={()=>{warn(x!==order[n]);if(x===order[n]){set(n+1);if(n===5)win()}else set(0)}}>{x}</button>)}</div>:
 <><progress max={11} value={n}/><div className="gear">{[3,4,6].map(x=><button key={x} onClick={()=>{warn(n+x>11);set(n+x>11?0:n+x);if(n+x===11)win()}}>+{x}</button>)}</div></>}
 </>
}

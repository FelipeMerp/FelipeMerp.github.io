import {version} from "./challenges"
import {tr,useLanguage} from "./Language"
import {useState} from "react"
type Props={win:()=>void}
export function Wreck({win}:Props){
  useLanguage();
 const [turns,set]=useState([2,1,3]),[bad,warn]=useState(false)
 const bearing=["N","E","S","W"]
 return <><small>{tr("CAPTAIN’S LOG　 /　 FINAL BEARINGS")}</small>
 <pre>{tr("North → East → South")}</pre>
 <div className="locks">{turns.map((v,i)=><button key={i} onClick={()=>{warn(false);set(turns.map((a,j)=>j===i?(a+1)%4:a))}}><span style={{transform:"rotate("+90*v+"deg)"}}>↑</span>{tr(bearing[v])}</button>)}</div>
 <button className="confirm" onClick={()=>turns.join("")==="012"?win():warn(true)}>{tr("Open the captain’s chest")}</button>
 {bad&&<p role="alert">{tr("Read the bearings from left to right.")}</p>}</>
}

export function Treasure({win}:Props){
  useLanguage();
 const [digits,set]=useState([0,0,0]),[error,warn]=useState(false)
 const [key]=useState(()=>Array.from({length:3},()=>1+Math.floor(Math.random()*7)))
 return <><pre>{["Pearls","Rubies","Coins"].map((n,i)=>tr(n)+"   "+["●","◆","◉"][i].repeat(key[i])).join("\n")}</pre>
 <div className="locks">{digits.map((v,i)=><button key={i} onClick={()=>{warn(false);set(previous=>previous.map((a,j)=>j===i?(a+1)%8:a))}}>{tr(["◆","◉","●"][i])} {tr(v)}</button>)}</div>
 <button className="confirm" onClick={()=>digits.every((x,i)=>x===key[(i+1)%3])?win():warn(true)}>{tr("Unlock treasure")}</button>
 {error&&<p role="alert">{tr("Check the symbols on the lock.")}</p>}</>
}
export function Bones({win}:Props){
  useLanguage();
 const [cards]=useState(()=>[["Femur","Tibia","Radius","Ulna"],["Fibula","Clavicle","Scapula","Patella"],["Humerus","Femur","Radius","Patella"],["Tibia","Clavicle","Ulna","Humerus"],["Scapula","Fibula","Femur","Ulna"]][version("bones")].flatMap(x=>[x,x]).map(name=>({name,r:Math.random()})).sort((a,b)=>a.r-b.r))
 const [open,show]=useState<number[]>([]),[done,keep]=useState<number[]>([])
 function turn(i:number){
 if(open.length!==1){show([i]);return}
 const j=open[0]
 if(cards[j].name!==cards[i].name){show([j,i]);return}
 keep([...done,i,j]);show([]);if(done.length===6)win()
 }
 return <><small>{tr("PAIRS　")}{tr(done.length/2)} / 4</small><div className="choices">{cards.map(({name},i)=><button key={i} disabled={done.includes(i)||(open.length===1&&open.includes(i))} onClick={()=>turn(i)}>{done.includes(i)?"✓ "+tr(name):open.includes(i)?tr(name):"?  "+(i+1)}</button>)}</div></>
}

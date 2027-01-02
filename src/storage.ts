// Access to the Storage object itself may throw. Failed writes shadow stale
// values only for the current page. Never clear unrelated keys on this origin.
import {useSyncExternalStore} from 'react'
const pending=new Map<string,string|null>()
const observers=new Set<()=>void>()
let limited=false
function failed(){
  if(limited)return
  limited=true
  queueMicrotask(()=>observers.forEach(fn=>fn()))
}
export function useSessionOnly(){
  return useSyncExternalStore(fn=>{observers.add(fn);return ()=>{observers.delete(fn)}},()=>limited)
}
export const storage={
 getItem(key:string){
   if(pending.has(key))return pending.get(key)??null
   try{return localStorage.getItem(key)}catch{failed();return null}
 },
 setItem(key:string,value:string){
   try{localStorage.setItem(key,value);pending.delete(key);return true}
   catch{pending.set(key,value);failed();return false}
 },
 removeItem(key:string){
   try{localStorage.removeItem(key);pending.delete(key);return true}
   catch{pending.set(key,null);failed();return false}
 }
}
export function bounded(key:string,fallback:number,max:number){
 const raw=storage.getItem(key)
 const n=Number(raw)
 return raw?.trim()&&Number.isFinite(n)&&n>=0&&n<=max?n:fallback
}
export function readJSON(key:string,limit=16384):unknown{
 const raw=storage.getItem(key)
 if(!raw||raw.length>limit)return null
 try{return JSON.parse(raw)}catch{return null}
}

// Read the persistent value even if a failed write was cached for this tab.
export function persistent(key:string){
 try{return localStorage.getItem(key)}catch{failed();return undefined}
}
export function clearProgress(keys:string[]){
 const before=keys.map(persistent)
 if(before.includes(undefined))return false
 try{
  for(const key of keys){
   localStorage.removeItem(key)
   if(localStorage.getItem(key)!==null)throw Error('Storage did not clear')
  }
  keys.forEach(key=>pending.delete(key))
  return true
 }catch{
  keys.forEach((key,i)=>{
   const value=before[i]
   try{if(value!=null&&localStorage.getItem(key)===null)localStorage.setItem(key,value)}catch{failed()}
  })
  return false
 }
}

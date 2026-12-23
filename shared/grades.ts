export const labels = ['수업지도안', '강의 PT', '자기 피드백 · 잘된 점', '자기 피드백 · 개선할 점']
export type Exam = {course:string; id:string; name:string; mid:number; final:number; absences?:string[]}
export type Grade = {mid:number; final:number; presented:boolean|null; done:boolean[]; absences?:string[]}
export function valid(g:Grade) {
  return !!g && (g.absences===undefined || (Array.isArray(g.absences) && new Set(g.absences).size===g.absences.length && g.absences.every(d=>typeof d==='string' && /^(?:9\/(?:[1-9]|[12]\d|30)|1[012]\/(?:[1-9]|[12]\d|30|31))$/.test(d) && d!=='11/31'))) && [g.mid,g.final].every(v=>Number.isInteger(v)&&v>=0&&v<=20)
    && [true,false,null].includes(g.presented) && Array.isArray(g.done) && g.done.length===4 && g.done.every(v=>typeof v==='boolean')
}
export function scores(g:Grade) {
  const missing=labels.filter((_,i)=>!g.done[i])
  const prep=20-2*missing.length
  const talk=g.presented===null?null:g.presented?20:0
  const attendance=g.absences===undefined?null:Math.max(0,20-2*g.absences.length)
  const total=attendance===null||talk===null?null:g.mid+g.final+attendance+talk+prep
  return {missing,prep,talk,attendance,total}
}
export function permitted(uid:string,email:string|null,domain:string,record:{uid:string; id:string; published:boolean}) {
  return !!record && record.published===true && record.uid===uid && /^\d{10}$/.test(record.id)
    && email===record.id+'@'+domain
}

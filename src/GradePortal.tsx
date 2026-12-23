import {useEffect,useRef,useState} from 'react'
import {useLocation} from 'react-router-dom'
import {collection,doc,getDocsFromServer,writeBatch} from 'firebase/firestore'
import {useAuth,needsSetup} from '@/lib/auth'
import {getDb} from '@/lib/firebase'
import {apiPost} from '@/lib/api'
import {courseOf} from '@/lib/lesson-data'
import {scores,labels,valid,type Exam,type Grade} from '@shared/grades'
import './grades.css'

type Row=Exam & Grade & {uid:string;video:boolean;roster:string}
export function GradePortal(){
 const {user,loading,isInstructor,classId,classes,myClassIds}=useAuth()
 const path=useLocation().pathname
 const admin=path.match(/^\/instructor\/class\/([^/]+)\/students\/?$/)
 const cid=isInstructor?admin?.[1]:classId
 const cls=classes.find(c=>c.id===cid)
 if(loading||!user||needsSetup(user)||!cid||!cls||String(cls.year)!=='2026'||!['2','2학기'].includes(cls.term)||path==='/login'||path==='/reset-password')return null
 return <Grades key={user.uid+':'+cid+':'+isInstructor} admin={isInstructor} cid={cid} course={courseOf(cls)} title={cls.courseTitle} enrolled={myClassIds.includes(cid)}/>
}
function Grades({admin,cid,course,title,enrolled}:{admin:boolean;cid:string;course:string;title:string;enrolled:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 const [grade,setGrade]=useState<Grade>()
 const [rows,setRows]=useState<Row[]>([])
 const [msg,setMsg]=useState('')
 const [busy,setBusy]=useState(false)
 const [skip,setSkip]=useState('')
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  if(admin||!enrolled)return
  let live=true
  void apiPost<{ok:boolean;grade?:Grade}>('/api/my-grades',{classId:cid}).then(r=>{
   if(!live)return
   setMsg(r.ok?'':'성적 조회 재시도')
   if(r.grade)setGrade(r.grade)
  })
  return ()=>{live=false}
 },[admin,cid,enrolled,retry])
 useEffect(()=>{
  if(!admin&&enrolled&&grade&&ref.current&&!ref.current.open)ref.current.showModal()
 },[admin,enrolled,grade])
 async function preview(file:File){
  setBusy(true);setRows([]);setMsg('제출 기록을 확인하고 있습니다.')
  try{
   const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
   const exams:Exam[]=data.rows.filter((x:Exam)=>x.course===course)
   if(data.term!=='2026-2'||!exams.length||new Set(exams.map(x=>x.id)).size!==exams.length)throw Error()
   const db=getDb()
   if(!db)throw Error()
   const [members,apps,roster]=await Promise.all(['enrollments','mtApplications','roster'].map(async k=>
     (await getDocsFromServer(collection(db,'classes',cid,k))).docs))
   const active=members.filter(x=>x.data().status==='active')
   const list:Row[]=[]
   const skipped:string[]=[]
   for(const exam of exams){
    const found=active.filter(x=>x.data().studentId===exam.id)
    if(found.length!==1){skipped.push(exam.id);continue}
    const uid=found[0].id
    const a=apps.find(x=>x.id===uid)?.data()
    const r=roster.find(x=>x.id===uid)?.data()
    const saved=JSON.parse(r?.examGrade2026B||'null')
    const video=!!a?.video?.key
    const row={...exam,uid,video,roster:r?.rosterName||'명단 이름 없음',presented:video?true:saved?.presented??null,
      done:[!!a?.plan?.key,!!a?.slides?.key,!!a?.reflectionGood?.text?.trim(),!!a?.reflectionBad?.text?.trim()]}
    if(!valid(row)||!/^\d{10}$/.test(row.id))throw Error()
    list.push(row)
   }
   setRows(list);setSkip(skipped.join(', '))
   setMsg('수강생 '+active.length+'명 중 '+list.length+'명 연결 · 체크되지 않은 준비 항목은 각 2점 감점됩니다. 영상이 없으면 발표 여부를 선택하세요. 다시 불러오면 준비 항목은 현재 제출 기록으로 갱신됩니다.')
  }catch{setMsg('파일 형식과 강사 권한, 연결 상태를 확인해 주세요.')}
  finally{setBusy(false)}
 }
 async function publish(visible:boolean){
  if(!rows.length||!confirm(title+' '+rows.length+'명의 성적을 '+(visible?'공개':'비공개로 변경')+'하시겠습니까?'))return
  setBusy(true)
  try{
   const db=getDb()
   if(!db)throw Error()
   const batch=writeBatch(db)
   for(const {id,uid,mid,final,presented,done,absences} of rows){
    batch.set(doc(db,'classes',cid,'roster',uid),{uid,examGrade2026B:JSON.stringify({id,uid,mid,final,presented,done,absences,published:visible})},{merge:true})
   }
   await batch.commit()
   setMsg(visible?'저장했습니다. 학생이 다시 로그인하면 본인 점수가 표시됩니다.':'비공개로 저장했습니다.')
  }catch{setMsg('저장 실패 · 연결과 강사 권한을 확인해 주세요.')}
  finally{setBusy(false)}
 }
 function change(i:number,patch:Partial<Grade>){
  setRows(rows.map((r,j)=>i===j?{...r,...patch}:r));setMsg('변경한 내용을 저장해 주세요.')
 }
 const s=grade&&scores(grade)
 if(!admin&&(!enrolled||(!grade&&!msg)))return null
 return <>
 <button className="gr-launch" onClick={()=>admin||grade?ref.current?.showModal():setRetry(retry+1)}>{admin?'성적 관리':grade?'내 성적':msg}</button>
 <dialog ref={ref} className={'gr-box'+(admin?' gr-wide':'')} aria-label="성적 확인">
 <header><div><small>2026학년도 2학기 · {title}</small><h2>{admin?'성적 관리':'내 성적'}</h2></div><button onClick={()=>ref.current?.close()} aria-label="닫기">✕</button></header>
 {admin?<fieldset disabled={busy}>
 <label>중간·기말 채점 파일 선택 <input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void preview(f);e.target.value=''}}/></label>
 <p role="status">{msg}</p>
 {skip&&<p>미연결 학번(저장 제외) · {skip}</p>}
 {!!rows.length&&<><div style={{overflow:'auto',maxHeight:'48vh'}}><table><thead><tr>{['학번 / 명단','중간','기말','발표',...labels,'준비','출결','결석일','총점'].map(t=><th key={t}>{t}</th>)}</tr></thead>
 <tbody>{rows.map((r,i)=><tr key={r.uid}><td>{r.id} {r.name}<br/>{r.roster}</td>
 {(['mid','final'] as const).map(k=><td key={k}><input type="number" min={0} max={20} aria-label={r.id+k} value={Number.isNaN(r[k])?'':r[k]} onChange={e=>change(i,{[k]:e.target.valueAsNumber})}/></td>)}
 <td><select aria-label={r.id+' 발표'} value={String(r.presented)} onChange={e=>change(i,{presented:JSON.parse(e.target.value)})}><option value="null">확인 중</option><option value="true">발표 20</option><option value="false">미발표 0</option></select>{r.video?' 영상 있음':''}</td>
 {r.done.map((v,j)=><td key={j}><input type="checkbox" aria-label={r.id+labels[j]} checked={v} onChange={()=>change(i,{done:r.done.map((b,k)=>k===j?!b:b)})}/></td>)}<td>{scores(r).prep}</td><td>{scores(r).attendance??"집계중"}</td><td>{r.absences?.join(", ")||"—"}</td><td>{scores(r).total??"—"}</td></tr>)}</tbody></table></div>
 <footer><button disabled={!rows.every(valid)} onClick={()=>void publish(false)}>비공개 저장</button><button disabled={!rows.every(valid)} onClick={()=>void publish(true)}>저장하고 공개</button></footer></>}
 </fieldset>:grade&&s&&<>
 {Object.entries({'중간':grade.mid,'기말':grade.final,'출결':s.attendance,'발표':s.talk,'발표 준비':s.prep}).map(([key,v])=><div key={key} className="gr-line"><span>{key}</span><b>{v===null?(key==='출결'?'집계중':'확인 중'):v+'점'} <small>/ 20점</small></b></div>)}
 {grade.presented===false&&<p>발표 · 마이크로티칭 미발표 (−20점)</p>}
 {s.missing.length>0&&<section><strong>발표 준비 감점 사유</strong>{s.missing.map(t=><p key={t}>{t} 미제출 (−2점)</p>)}</section>}
  {!!grade.absences?.length&&<section><strong>결석 {grade.absences.length}회 · −{2*grade.absences.length}점</strong><p>결석일 {grade.absences.join(', ')}</p></section>}
 {s.total===null?<p>집계가 끝나면 총점을 확인할 수 있습니다.</p>:<div className="gr-line"><strong>총점</strong><b>{s.total}점 <small>/ 100점</small></b></div>}
 <footer><button onClick={()=>ref.current?.close()}>확인</button></footer></>}
 </dialog></>
}

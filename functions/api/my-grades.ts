import {verifyIdToken} from './_lib/auth'
import {firestoreRest} from './_lib/lumi'
import {permitted, valid} from '../../shared/grades'
type Env={ FIREBASE_PROJECT_ID?:string; GCP_SERVICE_ACCOUNT?:string; STUDENT_EMAIL_DOMAIN?:string }
const reply=(body:unknown)=>Response.json(body,{headers:{'Cache-Control':'private, no-store', Vary:'Authorization'}})
export const onRequestPost:PagesFunction<Env>=async ({env,request})=>{
  try {
    if(!env.FIREBASE_PROJECT_ID) throw Error()
    const user=await verifyIdToken(request.headers.get('authorization'),env.FIREBASE_PROJECT_ID)
    if(!user || !/^[a-zA-Z0-9_-]+$/.test(user.uid)) throw Error()
    const {classId}=await request.json() as {classId:string}
    if(typeof classId!=='string'|| !/^[a-zA-Z0-9_-]{1,64}$/.test(classId)) throw Error()
    const rest=await firestoreRest(env)
    if('error' in rest) throw Error()
    async function read(url:string,headers:Record<string,string>){
      const res=await fetch(url,{headers})
      if(res.status===404)return null
      if(!res.ok)throw Error()
      return (await res.json() as {fields:Record<string,{stringValue?:string}>}).fields
    }
    const base=rest.docs+'/classes/'+classId
    const [cls,enr,roster]=await Promise.all(['','/enrollments/'+user.uid,'/roster/'+user.uid].map(path=>read(base+path,rest.headers)))
    const raw=roster?.examGrade2026B?.stringValue
    if(!raw||cls?.status?.stringValue!=='active'||enr?.status?.stringValue!=='active')return reply({ok:true})
    const row=JSON.parse(raw)
    if(!permitted(user.uid,user.email,env.STUDENT_EMAIL_DOMAIN||'students.slstudio.local',row)||!valid(row))return reply({ok:true})
    const {mid,final,presented,done,absences}=row
    return reply({ok:true,grade:{mid,final,presented,done,absences}})
  }catch{return reply({ok:false,message:'성적을 불러오지 못했습니다.'})}
}

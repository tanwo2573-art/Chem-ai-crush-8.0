/* CHEM AI CRUSH 8.1 — Supabase connection. Public key only. */
const BASE='https://skmdphfeyrqdmjlzyspe.supabase.co';
const KEY='sb_publishable_FTMwRrptfPTP7qEwCTZ3Rw_MGaZhox_';
const rawFetch=window.fetch.bind(window);
export type ChemUser={id:string;fullName:string;email:string;role:'teacher'|'student';grade?:number;createdAt:string;isAdmin?:boolean;adminExists?:boolean;teacherRequest?:'pending'|'approved'|'rejected'|null};
type Session={access_token:string;refresh_token:string;expires_at?:number;expires_in?:number;user?:{id:string;email?:string}};
let session:Session|null=null;
let currentUser:ChemUser|null=null;
let refreshing:Promise<Session|null>|null=null;

export const getCurrentUser=()=>currentUser;
async function request(path:string,method='GET',body?:unknown,token?:string,extra:Record<string,string>={}){
 const headers:Record<string,string>={apikey:KEY,...extra};
 if(token)headers.Authorization=`Bearer ${token}`;
 if(body!==undefined)headers['Content-Type']='application/json';
 const r=await rawFetch(`${BASE}${path}`,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 const t=await r.text();let data:any=null;try{data=t?JSON.parse(t):null}catch{data=t}
 if(!r.ok)throw new Error(data?.msg||data?.message||data?.error_description||data?.error||`Supabase: ${r.status}`);
 return data;
}
const storageKey = 'chem81.session';
function clearAuth(){
 session=null;
 currentUser=null;
 try { sessionStorage.removeItem(storageKey); } catch { /* storage disabled */ }
 window.dispatchEvent(new Event('chem81:logout'));
}
function setAuth(s: Session){
 if (!s?.access_token || !s.refresh_token) throw Error('Сессия жарамсыз.');
 session={...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600)};
 const {access_token,refresh_token,expires_at}=session;
 try { sessionStorage.setItem(storageKey, JSON.stringify({access_token,refresh_token,expires_at})); } catch { /* memory only */ }
 return session;
}
async function access(){
 if(!session)throw new Error('Алдымен аккаунтқа кіріңіз.');
 if((session.expires_at||0)>Date.now()/1000+60)return session.access_token;
 if(!refreshing){const prior=session;refreshing=(async()=>{try{const next=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:prior.refresh_token});return session===prior?setAuth(next):session}catch{if(session===prior)clearAuth();return null}finally{refreshing=null}})()}
 const s=await refreshing;if(!s)throw new Error('Сессия аяқталды. Қайта кіріңіз.');return s.access_token;
}
export async function db(table:string,query='',method='GET',body?:unknown,prefer?:string){return request(`/rest/v1/${table}${query?'?'+query:''}`,method,body,await access(),prefer?{Prefer:prefer}:{})}
export async function rpc(name:string,args:Record<string,unknown>){return db('rpc/'+name,'','POST',args)}
export async function rows(table:string,query='select=*'):Promise<any[]>{const all:any[]=[];for(let offset=0;;offset+=500){const data=await request(`/rest/v1/${table}?${query}&limit=500&offset=${offset}`,'GET',undefined,await access());if(!Array.isArray(data))throw Error('Деректер форматы қате');all.push(...data);if(data.length<500)return all;}}
const eq=(x:string)=>encodeURIComponent(x);
const iso=()=>new Date().toISOString();
export async function loadUser():Promise<ChemUser>{const token=await access();const u=await request('/auth/v1/user','GET',undefined,token);const p=(await db('profiles',`id=eq.${eq(u.id)}&select=*`))[0];if(!p)throw Error('Профиль табылмады.');if(p.id!==u.id || !['teacher','student'].includes(p.role))throw Error('Профиль рөлі жарамсыз.');
 const status=await rpc('chem81_account_status',{});
 if(session?.access_token!==token)throw Error('Сессия өзгерді.');
 currentUser={id:p.id,fullName:p.full_name,email:u.email||'',role:p.role,grade:p.grade??undefined,createdAt:p.created_at,isAdmin:!!status.isAdmin,adminExists:!!status.adminExists,teacherRequest:status.teacherRequest??null};return currentUser;}
export async function activateTeacher(code:string){await rpc('chem81_activate_teacher',{p_code:code});return loadUser();}
let restoring: Promise<{token:string;user:ChemUser}|null> | undefined;
export function restoreEmailSession(){
 return restoring ??= restore().finally(()=>{restoring=undefined});
}
async function restore(){
 const hash=new URLSearchParams(location.hash.slice(1));
 let prior:Session|null=null;
 try {
   if(hash.get('access_token') && hash.get('refresh_token')){
     prior=setAuth({access_token:hash.get('access_token')!,refresh_token:hash.get('refresh_token')!,expires_in:Number(hash.get('expires_in')||3600)});
     history.replaceState(history.state,'',location.pathname+location.search);
   } else {
     const saved=sessionStorage.getItem(storageKey);
     if(!saved)return null;
     prior=setAuth(JSON.parse(saved));
   }
   const user=await loadUser();
   return {token:await access(),user};
 } catch {
   if(session===prior)clearAuth();
   return null;
 }
}
export async function logoutChem(){
 const token=session?.access_token;
 clearAuth();
 if(token)try{await request('/auth/v1/logout?scope=local','POST',undefined,token)}catch{}
}
async function completeLogin(result: Session){
 const prior=setAuth(result);
 currentUser=null;
 try {
   const user=await loadUser();
   return {token:await access(),user};
 } catch(error){
   if(session===prior)clearAuth();
   throw error;
 }
}
export async function signIn(email:string,password:string){
 return completeLogin(await request('/auth/v1/token?grant_type=password','POST',{email:email.trim().toLowerCase(),password}));
}
export async function verifySignupCode(email:string,code:string){
 const token=code.replace(/\s/g,'');if(!/^\d{6,8}$/.test(token))throw Error('Поштадағы 6–8 таңбалы кодты енгізіңіз.');
 const result=await request('/auth/v1/verify','POST',{email:email.trim().toLowerCase(),token,type:'email'});
 if(!result?.access_token||!result?.refresh_token)throw Error('Растау сессиясы алынбады. Жүйеге қайта кіріңіз.');
 return completeLogin(result);
}
export async function resendSignupCode(email:string){
 await request('/auth/v1/resend','POST',{type:'signup',email:email.trim().toLowerCase()});
}
export async function signUp(body:any,teacher:boolean){
 const email=String(body.email||'').trim().toLowerCase(),password=String(body.password||''),fullName=String(body.fullName||'').trim(),school=String(body.school||'').trim();
 if(password.length<8)throw Error('Құпиясөз кемінде 8 таңба болуы керек.');
 if(fullName.length<2||fullName.length>180)throw Error('Аты-жөніңізді дұрыс енгізіңіз.');
 if(teacher&&(school.length<2||school.length>200))throw Error('Мектеп атауын енгізіңіз.');
 const redirect=location.origin+location.pathname;
 const data=await request('/auth/v1/signup?redirect_to='+eq(redirect),'POST',{email,password,data:{full_name:fullName,preferred_language:'kk',grade:teacher?null:body.grade,requested_role:teacher?'teacher':'student',school:teacher?school:''}});
 if(!data?.access_token)return {token:null,user:null,confirmationRequired:true};
 return {...await completeLogin(data),confirmationRequired:false};
}
const mapClass=(c:any)=>({id:c.id,nameKk:c.class_name,grade:c.grade,joinCode:c.join_code});
const mapAssignment=(a:any)=>({id:a.id,classId:a.class_id,titleKk:a.title,moduleType:a.module_type,dueDate:a.due_at||'',instructionsKk:a.instructions,createdAt:a.created_at});
const mapFeedback=(f:any)=>({id:f.id,classId:f.class_id,studentId:f.student_id,commentKk:f.comment_kk,scoreLabel:f.score_label,createdAt:f.created_at});
function progressFrom(data:any[]){const p:any={academy:{},unt:[],olympiad:{},labsCompleted:0,labResults:{}};for(const r of data){if(r.module_type==='academy')p.academy[r.activity_id]=r.result;else if(r.module_type==='unt')p.unt.push(r.result);else if(r.module_type==='olympiad')p.olympiad[r.activity_id]=!!r.result.solved;else if(r.module_type==='lab3d')p.labResults[r.activity_id]=r.result;}p.unt.sort((a:any,b:any)=>String(b.createdAt).localeCompare(String(a.createdAt)));p.labsCompleted=Object.keys(p.labResults).length;return p;}
async function overview(){const u=currentUser||await loadUser();if(u.role!=='teacher')throw Error('Мұғалім рұқсаты қажет.');const [cs,ms,ps,as,fs,pr]=await Promise.all([rows('classes','select=*&order=created_at.desc'),rows('class_students'),rows('profiles'),rows('teacher_assignments','select=*&order=created_at.desc'),rows('chem81_feedback','select=*&order=created_at.desc'),rows('chem81_practice_progress')]);const classes=cs.filter(c=>c.teacher_id===u.id).map(c=>({...mapClass(c),students:ms.filter(m=>m.class_id===c.id&&m.status==='approved').flatMap(m=>{const p=ps.find(p=>p.id===m.student_id);if(!p)return[];const progress=progressFrom(pr.filter(r=>r.student_id===p.id));const ac:any[]=Object.values(progress.academy);return [{id:p.id,fullName:p.full_name,email:'',grade:p.grade??c.grade,metrics:{academyCompleted:ac.filter(a=>a.completed).length,academyAvgScore:ac.length?Number((ac.reduce((s,a)=>s+Number(a.bestScore||0),0)/ac.length).toFixed(1)):0,untAttempts:progress.unt.length,untLatestPct:progress.unt[0]?.accuracyPct||0,olympiadSolved:Object.values(progress.olympiad).filter(Boolean).length,feedbackCount:fs.filter(f=>f.student_id===p.id&&f.class_id===c.id).length}}]})}));return {classes,assignments:as.filter(a=>a.teacher_id===u.id).map(mapAssignment),feedbacks:fs.filter(f=>f.teacher_id===u.id).map(mapFeedback)};}
async function studentDashboard(){const u=currentUser||await loadUser();const [cs,as,fs,pr]=await Promise.all([rows('classes'),rows('teacher_assignments','select=*&order=created_at.desc'),rows('chem81_feedback','select=*&order=created_at.desc'),rows('chem81_practice_progress',`student_id=eq.${eq(u.id)}&select=*`)]);return {classes:cs.map(mapClass),assignments:as.map(mapAssignment),feedbacks:fs.map(mapFeedback),progress:progressFrom(pr)};}
async function saveProgress(kind:string,b:any){const u=currentUser||await loadUser();let module=kind,id='',result:any;const now=iso();if(kind==='academy'){id=String(b.lessonId||'');const s=Number(b.score),total=Number(b.totalQuestions||10);if(!id||!Number.isFinite(s)||total<=0||s<0||s>total)throw Error('Баға жарамсыз');const old=(await db('chem81_practice_progress',`student_id=eq.${eq(u.id)}&module_type=eq.academy&activity_id=eq.${eq(id)}&select=result`))[0]?.result;const best=Math.max(s,Number(old?.bestScore||0));result={lessonId:id,bestScore:best,totalQuestions:total,completed:best>=Math.ceil(total*.7),updatedAt:now};}else if(kind==='unt'){id=crypto.randomUUID();const score=Number(b.score),total=Number(b.total);if(!Number.isFinite(score)||total<=0||score<0||score>total)throw Error('ҰБТ нәтижесі жарамсыз');result={id,modeKk:String(b.modeKk||'ҰБТ').slice(0,80),score,total,accuracyPct:Math.round(100*score/total),weakestTopicKk:b.weakestTopicKk||null,createdAt:now};}else if(kind==='olympiad'){id=String(b.problemId||'');result={solved:true};}else if(kind==='lab'){module='lab3d';id=String(b.labId||'');const score=Number(b.score),max=Number(b.maxScore||10);if(!Number.isFinite(score)||max<=0||score<0||score>max)throw Error('Зертхана нәтижесі жарамсыз');const old=(await db('chem81_practice_progress',`student_id=eq.${eq(u.id)}&module_type=eq.lab3d&activity_id=eq.${eq(id)}&select=result`))[0]?.result;result={labId:id,titleKk:String(b.titleKk||id),score:Math.max(score,Number(old?.score||0)),maxScore:max,completedAt:now};}else throw Error('Белгісіз оқу модулі');if(!id||id.length>200)throw Error('Оқу тапсырмасының идентификаторы жарамсыз');await db('chem81_practice_progress','on_conflict=student_id,module_type,activity_id','POST',{student_id:u.id,module_type:module,activity_id:id,result,updated_at:now},'resolution=merge-duplicates,return=minimal');return {ok:true,entry:result};}
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
function csvCell(v:unknown){let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
const routes=/^\/api\/(?:auth\/(?:bootstrap-status|bootstrap-teacher|register|login|me)|teacher\/(?:overview|classes(?:\/[^/]+\/enroll)?|assignments|feedback|export\.csv)|student\/(?:dashboard|join-class)|progress(?:\/(?:academy|unt|olympiad|lab))?)$/;
export function installChem81Api(){window.fetch=async(input,init)=>{const address=typeof input==='string'?input:input instanceof URL?input.href:input.url;const url=new URL(address,location.href);const path=url.pathname;if(url.origin!==location.origin||!routes.test(path))return rawFetch(input,init);try{const method=(init?.method||(input instanceof Request?input.method:'GET')).toUpperCase();const raw=init?.body??(input instanceof Request&&method!=='GET'?await input.clone().text():null);const b:any=typeof raw==='string'&&raw?JSON.parse(raw):{};
 if(path==='/api/auth/bootstrap-status')return json({needsTeacherBootstrap:false,requiresSetupCode:false});
 if(path==='/api/auth/login')return json(await signIn(b.email,b.password));
 if(path==='/api/auth/register'||path==='/api/auth/bootstrap-teacher'){const result=await signUp(b,path.endsWith('bootstrap-teacher'));return result.confirmationRequired?json({error:'Поштаңызды тексеріңіз. Растау сілтемесін ашқан соң жүйеге кіріңіз.'},400):json(result);}
 const u=currentUser||await loadUser();if(path==='/api/auth/me')return json({user:u});
 if(path.startsWith('/api/student/')&&u.role!=='student')return json({error:'Оқушы рұқсаты қажет.'},403);
 if(path.startsWith('/api/teacher/')&&u.role!=='teacher')return json({error:'Мұғалім рұқсаты қажет.'},403);
 if(path==='/api/teacher/overview')return json(await overview());
 if(path==='/api/teacher/classes'){const c=(await db('classes','select=*','POST',{teacher_id:u.id,class_name:String(b.nameKk||'').trim(),grade:b.grade},'return=representation'))[0];return json({classroom:mapClass(c)},201);}
 if(path.endsWith('/enroll')){const classId=path.split('/')[4];await rpc('add_student_to_class_by_email',{p_class_id:classId,p_student_email:String(b.email||'').trim()});return json({student:{fullName:'Тіркелген оқушы'}},201);}
 if(path==='/api/teacher/assignments'){const a=(await db('teacher_assignments','select=*','POST',{teacher_id:u.id,class_id:b.classId,title:String(b.titleKk||'').trim(),instructions:String(b.instructionsKk||''),module_type:b.moduleType,due_at:b.dueDate?new Date(b.dueDate+'T23:59:59+05:00').toISOString():null,status:'published'},'return=representation'))[0];return json({assignment:mapAssignment(a)},201);}
 if(path==='/api/teacher/feedback'){const f=(await db('chem81_feedback','select=*','POST',{teacher_id:u.id,class_id:b.classId,student_id:b.studentId,comment_kk:String(b.commentKk||'').trim(),score_label:String(b.scoreLabel||'')},'return=representation'))[0];return json({feedback:mapFeedback(f)},201);}
 if(path==='/api/teacher/export.csv'){const data=await overview();const out:any[][]=[['Сынып','Оқушы','Академия (орындалған)','Орташа балл','ҰБТ саны','ҰБТ %','Олимпиада','Кері байланыс']];for(const c of data.classes)for(const s of c.students)out.push([c.nameKk,s.fullName,s.metrics.academyCompleted,s.metrics.academyAvgScore,s.metrics.untAttempts,s.metrics.untLatestPct,s.metrics.olympiadSolved,s.metrics.feedbackCount]);return new Response('\uFEFF'+out.map(r=>r.map(csvCell).join(',')).join('\r\n'),{headers:{'Content-Type':'text/csv;charset=utf-8'}});}
 if(path==='/api/student/dashboard')return json(await studentDashboard());
 if(path==='/api/student/join-class'){await rpc('join_class_by_code',{p_code:String(b.joinCode||'').trim()});const classes=await rows('classes');const c=classes.find(x=>x.join_code?.toUpperCase()===String(b.joinCode).trim().toUpperCase());return json({ok:true,classroomName:c?.class_name||'Сынып'});}
 if(path==='/api/progress')return json(progressFrom(await rows('chem81_practice_progress',`student_id=eq.${eq(u.id)}&select=*`)));
 if(path.startsWith('/api/progress/'))return json(await saveProgress(path.split('/').pop()!,b));
 return json({error:'Маршрут табылмады'},404);
 }catch(e){return json({error:e instanceof Error?e.message:'Сервермен байланыс қатесі.'},400)}};}

// Public project configuration. Access tokens are refreshed through the existing session.
export async function watchRoom(room:string, refresh:()=>void){
 const {RealtimeClient}=await import('@supabase/realtime-js');
 const client=new RealtimeClient(BASE.replace('https:', 'wss:')+'/realtime/v1',{
   params:{apikey:KEY},accessToken:access
 });
 await client.setAuth();
 client.channel('chem9-'+room).on('postgres_changes',{
   event:'UPDATE',schema:'public',table:'chem9_signal',filter:'room=eq.'+room
 },refresh).subscribe();
 return ()=>{void client.removeAllChannels().finally(()=>client.disconnect())};
}

export async function conceptHint(lesson:string,lang:'kk'|'ru'){
 const result=await request('/functions/v1/chem9-tutor','POST',{lesson,lang},await access());
 if(typeof result?.answer!=='string')throw Error('AI');
 return result.answer as string;
}

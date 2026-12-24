// 이백쌉: 아티팩트 기능(db·user·assets·downloads)을 Firebase와 Supabase Storage로 연결
(()=>{
const FB={apiKey:"AIzaSyDrR5ys2iiW5VzUrNHr98IQLSh-oSpDMFc",authDomain:"ibakssap.firebaseapp.com",projectId:"ibakssap",storageBucket:"ibakssap.firebasestorage.app",messagingSenderId:"147472437343",appId:"1:147472437343:web:cfac1700fa593497d94bea"}
const SB_URL="https://gjghknsesjdmxrsfggms.supabase.co",SB_KEY="sb_publishable_2LA66QEuf57_TKPL5ugMNQ_sOD365MF",BK="files"
firebase.initializeApp(FB)
const auth=firebase.auth(),fs=firebase.firestore()
fs.settings({ignoreUndefinedProperties:true,merge:true})
let ok;const rp=new Promise(r=>ok=r)

// 보이지 않는 자동 로그인(익명): 화면은 아티팩트와 같고, 사이트 계정으로 로그인해 씀
auth.onAuthStateChanged(u=>{if(u)ok(u);else auth.signInAnonymously().catch(()=>setTimeout(()=>auth.signInAnonymously().catch(()=>{}),3000))})
// 사이트 계정(ibs-session)을 기준으로 한 본인 공간 id
const acc=()=>{for(const st of[localStorage,sessionStorage]){try{const v=JSON.parse(st.getItem('ibs-session')||'null');if(v&&v.id)return 'a_'+String(v.id).toLowerCase()}catch{}}return null}

// db: 아티팩트 db와 같은 모양으로
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const flat=(o,p,out)=>{for(const k of Object.keys(o)){const v=o[k],q=[...p,k];if(plain(v)&&Object.keys(v).length)flat(v,q,out);else out.push(new firebase.firestore.FieldPath(...q),v===undefined?firebase.firestore.FieldValue.delete():v)}}
const snap=s=>({id:s.id,exists:s.exists,data:()=>s.exists?s.data():undefined,ref:wd(s.ref)})
const wd=r=>({id:r.id,get:async()=>{await rp;return snap(await r.get())},set:async d=>{await rp;return r.set(d)},update:async d=>{await rp;const a=[];flat(d,[],a);if(a.length)return r.update(...a)},delete:async()=>{await rp;return r.delete()}})
const wq=(q,c)=>({doc:id=>wd(id?c.doc(id):c.doc()),where:(a,b,v)=>wq(q.where(a,b,v),c),orderBy:(a,b)=>wq(q.orderBy(a,b),c),limit:n=>wq(q.limit(n),c),get:async()=>{await rp;const r=await q.get();return{docs:r.docs.map(snap),size:r.size,empty:r.empty}}})
const db=Object.freeze({doc:p=>wd(fs.doc(p)),collection:p=>{const c=fs.collection(p);return wq(c,c)}})

// user: id = 사이트 계정 기준 id(로그인 전에는 기기 id), canEdit = 이 기기가 admins/<기기 uid>에 등록돼 있으면 관리자
let adm=null
const user=Object.freeze({id:async()=>{const u=await rp;return acc()||u.uid},canEdit:async()=>{const u=await rp;if(adm!==null)return adm;try{adm=(await fs.doc('admins/'+u.uid).get()).exists}catch{adm=false}return adm}})

// assets: Supabase Storage (Firebase 자동 로그인 토큰으로 접근)
const sb=supabase.createClient(SB_URL,SB_KEY,{accessToken:async()=>auth.currentUser?await auth.currentUser.getIdToken():null})
const rnd=()=>Date.now().toString(36)+crypto.getRandomValues(new Uint32Array(2)).join('').slice(0,10)
const assets=Object.freeze({upload:async f=>{const u=await rp,ext=(String(f.name||'').match(/\.[A-Za-z0-9]{1,8}$/)||[''])[0].toLowerCase(),id=u.uid+'/'+rnd()+ext
const{error}=await sb.storage.from(BK).upload(id,f,{contentType:f.type||'application/octet-stream',upsert:false});if(error)throw new Error(/size|large/i.test(error.message)?'50MB를 넘는 파일은 올릴 수 없어요.':'파일을 올리지 못했어요.');return{id,sizeBytes:f.size,contentType:f.type}},
delete:async id=>{await rp;const{error}=await sb.storage.from(BK).remove([id]);if(error)throw new Error(error.message)}})
window.__blobUrl=id=>sb.storage.from(BK).getPublicUrl(id).data.publicUrl

// downloads: 브라우저 다운로드
const downloads=Object.freeze({save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename||'download';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}})

const NS={db,user,assets,downloads}
window.claude=Object.freeze({use:async n=>NS[n]??null})
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
})()

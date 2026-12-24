// 이백쌉: 아티팩트 기능(db·user·assets·downloads)을 Firebase와 Supabase Storage로 연결
(()=>{
const FB={apiKey:"AIzaSyDrR5ys2iiW5VzUrNHr98IQLSh-oSpDMFc",authDomain:"ibakssap.firebaseapp.com",projectId:"ibakssap",storageBucket:"ibakssap.firebasestorage.app",messagingSenderId:"147472437343",appId:"1:147472437343:web:cfac1700fa593497d94bea"}
const SB_URL="https://gjghknsesjdmxrsfggms.supabase.co",SB_KEY="sb_publishable_2LA66QEuf57_TKPL5ugMNQ_sOD365MF",BK="files"
firebase.initializeApp(FB)
const auth=firebase.auth(),fs=firebase.firestore()
fs.settings({ignoreUndefinedProperties:true,merge:true})
let ok;const rp=new Promise(r=>ok=r)

// Google 로그인 안내 화면
const css=document.createElement('style')
css.textContent='#ibs-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:#FFFFFF;color:#111111;font-family:inherit}#ibs-gate[hidden]{display:none}#ibs-gate div{width:100%;max-width:360px;text-align:center}#ibs-gate h1{margin:0 0 8px;font-size:40px}#ibs-gate p{margin:0 0 28px;color:#71717A;font-size:15px;line-height:1.6}#ibs-gate button{width:100%;height:52px;border:1px solid #D4D4D8;border-radius:10px;background:#FFFFFF;font:inherit;font-size:16px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}#ibs-gate button:hover{background:#F4F4F5}#ibs-gate small{display:block;margin-top:14px;min-height:20px;color:#E11D48;font-size:13px}'
document.head.append(css)
const g=document.createElement('div');g.id='ibs-gate';g.hidden=true
g.innerHTML='<div><h1>이백쌉</h1><p>이것만 공부하면 백점 쌉가능<br>학교 Google 계정(gs학번@gs.hs.kr)으로 시작해 주세요.</p><button type="button"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Google 계정으로 시작하기</button><small role="status"></small></div>'
const show=v=>{if(document.body){if(!g.isConnected)document.body.append(g);g.hidden=!v}else addEventListener('DOMContentLoaded',()=>show(v),{once:true})}
g.querySelector('button').onclick=async()=>{const m=g.querySelector('small');m.textContent='';const gp=new firebase.auth.GoogleAuthProvider();gp.setCustomParameters({prompt:'select_account'});try{await auth.signInWithPopup(gp)}catch(e){if(e?.code==='auth/popup-blocked'||e?.code==='auth/operation-not-supported-in-this-environment'){try{await auth.signInWithRedirect(gp)}catch{m.textContent='로그인하지 못했어요. 다시 시도해 주세요.'}}else if(e?.code!=='auth/popup-closed-by-user'&&e?.code!=='auth/cancelled-popup-request')m.textContent='로그인하지 못했어요. 다시 시도해 주세요.'}}
let first=true
auth.onAuthStateChanged(u=>{if(u){show(false);ok(u)}else{show(true);if(!first)location.reload()}first=false})
window.ibsFB=Object.freeze({ready:rp,signOut:()=>auth.signOut()})

// db: 아티팩트 db와 같은 모양으로
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const flat=(o,p,out)=>{for(const k of Object.keys(o)){const v=o[k],q=[...p,k];if(plain(v)&&Object.keys(v).length)flat(v,q,out);else out.push(new firebase.firestore.FieldPath(...q),v===undefined?firebase.firestore.FieldValue.delete():v)}}
const snap=s=>({id:s.id,exists:s.exists,data:()=>s.exists?s.data():undefined,ref:wd(s.ref)})
const wd=r=>({id:r.id,get:async()=>{await rp;return snap(await r.get())},set:async d=>{await rp;return r.set(d)},update:async d=>{await rp;const a=[];flat(d,[],a);if(a.length)return r.update(...a)},delete:async()=>{await rp;return r.delete()}})
const wq=(q,c)=>({doc:id=>wd(id?c.doc(id):c.doc()),where:(a,b,v)=>wq(q.where(a,b,v),c),orderBy:(a,b)=>wq(q.orderBy(a,b),c),limit:n=>wq(q.limit(n),c),get:async()=>{await rp;const r=await q.get();return{docs:r.docs.map(snap),size:r.size,empty:r.empty}}})
const db=Object.freeze({doc:p=>wd(fs.doc(p)),collection:p=>{const c=fs.collection(p);return wq(c,c)}})

// user: id = Google 계정의 Firebase uid, canEdit = admins/<uid> 문서가 있으면 관리자
let adm=null
const user=Object.freeze({id:async()=>(await rp).uid,canEdit:async()=>{const u=await rp;if(adm!==null)return adm;try{adm=(await fs.doc('admins/'+u.uid).get()).exists}catch{adm=false}return adm}})

// assets: Supabase Storage (Firebase 로그인 토큰으로 접근)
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

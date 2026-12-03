import { useEffect, useMemo, useState } from 'react'
import {
  RecaptchaVerifier, ConfirmationResult, signInWithPhoneNumber,
  onAuthStateChanged, signOut, User
} from 'firebase/auth'
import {
  addDoc, collection, doc, getDoc, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, where
} from 'firebase/firestore'
import { auth, db } from './firebase'
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, Droplets, GraduationCap,
  HeartPulse, Home, Leaf, LogIn, LogOut, Menu, Search, Send,
  ShieldCheck, Zap, PlusCircle, ClipboardList, Clock
} from 'lucide-react'

type Update = { id:string; title:string; message:string; category:string; createdAt?:any; author?:string }
type Service = { title:string; category:string; description:string; icon:any; color:string }
const services:Service[] = [
  {title:'Electricity',category:'Electricity',description:'Power cuts, restoration and maintenance notices',icon:Zap,color:'amber'},
  {title:'Water Supply',category:'Water Supply',description:'Water schedules and supply notices',icon:Droplets,color:'blue'},
  {title:'Agriculture',category:'Agriculture',description:'Farming news and crop information',icon:Leaf,color:'green'},
  {title:'Health',category:'Health',description:'Healthcare and medical information',icon:HeartPulse,color:'rose'},
  {title:'Education',category:'Education',description:'Schools, scholarships and notices',icon:GraduationCap,color:'violet'},
  {title:'Government Schemes',category:'Government Schemes',description:'Government schemes and benefits',icon:ShieldCheck,color:'orange'},
]
const fmt=(v:any)=>v?.toDate?v.toDate().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'Just now'

export default function App(){
  const [user,setUser]=useState<User|null>(null)
  const [role,setRole]=useState('citizen')
  const [authReady,setAuthReady]=useState(false)
  const [tab,setTab]=useState<'Home'|'Explore'|'Complaints'|'Admin'>('Home')
  const [selected,setSelected]=useState<Service|null>(null)
  const [updates,setUpdates]=useState<Update[]>([])
  const [complaints,setComplaints]=useState<any[]>([])
  const [search,setSearch]=useState('')
  const [otpPhone,setOtpPhone]=useState('+91')
  const [otp,setOtp]=useState('')
  const [confirmation,setConfirmation]=useState<ConfirmationResult|null>(null)
  const [captcha,setCaptcha]=useState<RecaptchaVerifier|null>(null)
  const [authError,setAuthError]=useState('')
  const [authBusy,setAuthBusy]=useState(false)
  const [title,setTitle]=useState('')
  const [message,setMessage]=useState('')
  const [category,setCategory]=useState('Electricity')
  const [notice,setNotice]=useState('')
  const [complaintText,setComplaintText]=useState('')
  const [complaintCategory,setComplaintCategory]=useState('Electricity')
  const [installPrompt,setInstallPrompt]=useState<any>(null)

  useEffect(()=>onAuthStateChanged(auth,async u=>{
    setUser(u); setAuthReady(true)
    if(u){
      const ref=doc(db,'users',u.uid); const snap=await getDoc(ref)
      if(!snap.exists()) await setDoc(ref,{phone:u.phoneNumber||'',role:'citizen',createdAt:serverTimestamp()})
      const fresh=await getDoc(ref); setRole((fresh.data()?.role as string)||'citizen')
    } else setRole('citizen')
  }),[])
  useEffect(()=>{
    const q=query(collection(db,'serviceUpdates'),orderBy('createdAt','desc'))
    return onSnapshot(q,s=>setUpdates(s.docs.map(d=>({id:d.id,...d.data()} as Update))),e=>console.error(e))
  },[])
  useEffect(()=>{
  if(!user)return

  const admin = role === 'admin' || role === 'panchayat'

  const q = admin
    ? query(collection(db,'complaints'),orderBy('createdAt','desc'))
    : query(collection(db,'complaints'),where('userId','==',user.uid),orderBy('createdAt','desc'))

  return onSnapshot(q,s=>{
    setComplaints(s.docs.map(d=>({id:d.id,...d.data()})))
  },e=>console.error(e))

},[user,role])
  useEffect(()=>{
    const h=(e:Event)=>{e.preventDefault();setInstallPrompt(e)}
    window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)
  },[])
  const isAdmin=role==='admin'||role==='panchayat'
  const filtered=useMemo(()=>updates.filter(u=>(!selected||u.category===selected.category)),[updates,selected])
  const visibleServices=services.filter(s=>s.title.toLowerCase().includes(search.toLowerCase()))
  const sendOtp=async()=>{
    setAuthError('');setAuthBusy(true)
    try{
      const verifier=captcha||new RecaptchaVerifier(auth,'recaptcha-container',{size:'normal'})
      setCaptcha(verifier)
      const result=await signInWithPhoneNumber(auth,otpPhone,verifier);setConfirmation(result)
    }catch(e:any){setAuthError(e.message||'OTP could not be sent. Check phone number and Firebase settings.')}
    finally{setAuthBusy(false)}
  }
  const verifyOtp=async()=>{
    if(!confirmation)return
    setAuthBusy(true);setAuthError('')
    try{await confirmation.confirm(otp)}catch(e:any){setAuthError(e.message||'Invalid OTP. Please try again.')}finally{setAuthBusy(false)}
  }
  const publish=async()=>{
    if(!title.trim()||!message.trim())return
    try{
      await addDoc(collection(db,'serviceUpdates'),{title:title.trim(),message:message.trim(),category,author:user?.phoneNumber||'GramConnect Admin',createdAt:serverTimestamp()})
      setTitle('');setMessage('');setNotice('Update published successfully.')
    }catch(e:any){setNotice('Could not publish: '+e.message)}
  }
  const submitComplaint=async()=>{
    if(!user||!complaintText.trim())return
    try{
      await addDoc(collection(db,'complaints'),{userId:user.uid,phone:user.phoneNumber||'',category:complaintCategory,message:complaintText.trim(),status:'Submitted',createdAt:serverTimestamp()})
      setComplaintText('');setNotice('Your request has been submitted.')
    }catch(e:any){setNotice('Could not submit: '+e.message)}
  }
  const install=async()=>{if(installPrompt){await installPrompt.prompt();setInstallPrompt(null)}}

  if(!authReady)return <div className="auth-screen"><div className="auth-card">Loading GramConnect…</div></div>
  if(!user)return <div className="auth-screen"><div className="auth-card">
    <div className="brand-mark"><Leaf size={25}/></div><h1>GramConnect</h1><p>Sign in to connect with your village.</p>
    {!confirmation?<><label>Mobile number with country code</label><input value={otpPhone} onChange={e=>setOtpPhone(e.target.value)} placeholder="+919876543210"/><div id="recaptcha-container"/><button className="primary-btn full" disabled={authBusy} onClick={sendOtp}>{authBusy?'Sending…':'Send OTP'} <ArrowRight size={17}/></button></>:<><label>Enter the OTP sent to {otpPhone}</label><input value={otp} onChange={e=>setOtp(e.target.value)} inputMode="numeric" placeholder="6-digit OTP"/><button className="primary-btn full" disabled={authBusy} onClick={verifyOtp}>{authBusy?'Verifying…':'Verify & Sign in'}</button><button className="text-btn" onClick={()=>{setConfirmation(null);setOtp('')}}>Change number</button></>}
    {authError&&<p className="error-text">{authError}</p>}<small>Secure sign-in • Your number is used for account access.</small>
  </div></div>

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#" onClick={()=>{setTab('Home');setSelected(null)}}><span className="brand-mark"><Leaf size={22}/></span><span>Gram<span>Connect</span><small>YOUR VILLAGE, CONNECTED</small></span></a>
      <nav className="desktop-nav"><button className={tab==='Home'?'nav-link active':'nav-link'} onClick={()=>{setTab('Home');setSelected(null)}}>Home</button><button className={tab==='Explore'?'nav-link active':'nav-link'} onClick={()=>{setTab('Explore');setSelected(null)}}>Explore</button><button className="nav-link" onClick={()=>setTab('Complaints')}>My Requests</button>{isAdmin&&<button className="nav-link" onClick={()=>setTab('Admin')}>Admin Panel</button>}</nav>
      <div className="top-actions">{installPrompt&&<button className="install-btn" onClick={install}>Install App</button>}<span className="signed-user">{user.phoneNumber}</span><button className="menu-btn" aria-label="Sign out" onClick={()=>signOut(auth)}><LogOut/></button></div>
    </header>
    {notice&&<div className="notice-bar" onClick={()=>setNotice('')}>{notice} ×</div>}
    <main>{tab==='Admin'&&<section className="section panel-page">
  <div className="page-intro">
    <span className="eyebrow">AUTHORIZED ACCESS</span>
    <h1>Admin Panel</h1>
    <p>Publish live service updates and manage citizen requests.</p>
  </div>

  {isAdmin ? <>
    <div className="form-card">
      <label>Service category</label>
      <select value={category} onChange={e=>setCategory(e.target.value)}>
        {services.map(s=><option key={s.title}>{s.category}</option>)}
      </select>

      <label>Update title</label>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Electricity supply interruption"/>

      <label>Details</label>
      <textarea rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Add date, affected area, expected restoration time and other details…"/>

      <button className="primary-btn" onClick={publish}>
        <Send size={16}/> Publish update
      </button>
    </div>

    <div className="section-heading">
      <h2>All Citizen Complaints</h2>
    </div>

    {complaints.map(c=><article className="announcement" key={c.id}>
      <div className="announcement-icon"><ClipboardList/></div>
      <div className="announcement-body">
        <span className="tag">{c.category} • {c.status||'Pending'}</span>
        <p>{c.message}</p>
        <small>{fmt(c.createdAt)}</small>
      </div>
    </article>)}

    {!complaints.length&&<p>No citizen complaints yet.</p>}
  </> : <div className="empty-state">
    <ShieldCheck/>
    <b>Admin access required</b>
    <span>Your account must be authorized by the project owner.</span>
  </div>}
</section>}
    </main>
    <footer><div className="footer-brand"><span className="brand-mark"><Leaf size={20}/></span><b>GramConnect</b></div><p>Connecting people. Empowering villages.</p><small>MADE FOR THE COMMUNITY ♥</small></footer>
    <div className="mobile-bottom"><button className={tab==='Home'?'bottom-active':''} onClick={()=>{setTab('Home');setSelected(null)}}><Home size={19}/>Home</button><button className={tab==='Explore'?'bottom-active':''} onClick={()=>{setTab('Explore');setSelected(null)}}><Search size={19}/>Explore</button><button className={tab==='Complaints'?'bottom-active':''} onClick={()=>setTab('Complaints')}><ClipboardList size={19}/>Requests</button>{isAdmin&&<button className={tab==='Admin'?'bottom-active':''} onClick={()=>setTab('Admin')}><ShieldCheck size={19}/>Admin</button>}</div>
  </div>
}
function UpdateList({items,onSelect}:{items:Update[];onSelect?:(u:Update)=>void}){
  if(!items.length)return <div className="empty-state"><Bell/><b>No updates yet</b><span>New service notices will appear here as soon as an administrator publishes them.</span></div>
  return <div className="announcement-list">{items.map(u=><article className="announcement" key={u.id} onClick={()=>onSelect?.(u)}><div className="announcement-icon"><Bell size={20}/></div><div className="announcement-body"><span className="tag">{u.category||'VILLAGE UPDATE'}</span><h3>{u.title}</h3><p>{u.message}</p><small><Clock size={12}/> {fmt(u.createdAt)} • {u.author||'GramConnect Admin'}</small></div></article>)}</div>
}

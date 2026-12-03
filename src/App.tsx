import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore'
import { db } from './firebase'
import {
  ArrowRight, Bell, BookOpen, Droplets, GraduationCap, HeartPulse,
  Home, Leaf, MapPin, Menu, Search, ShieldCheck, Sparkles, Zap
} from 'lucide-react'

type Announcement = {
  id: string
  title?: string
  message?: string
  createdAt?: Timestamp
}

const categories = ['All', 'Utilities', 'Agriculture', 'Health', 'Education']
const services = [
  { title: 'Electricity', category: 'Utilities', description: 'Power supply updates and complaints', icon: Zap, color: 'amber' },
  { title: 'Water Supply', category: 'Utilities', description: 'Water schedules and supply notices', icon: Droplets, color: 'blue' },
  { title: 'Agriculture', category: 'Agriculture', description: 'Farming news and crop information', icon: Leaf, color: 'green' },
  { title: 'Health', category: 'Health', description: 'Healthcare and medical information', icon: HeartPulse, color: 'rose' },
  { title: 'Education', category: 'Education', description: 'Schools, scholarships and notices', icon: GraduationCap, color: 'violet' },
  { title: 'Government Schemes', category: 'All', description: 'Government schemes and benefits', icon: ShieldCheck, color: 'orange' },
]

export default function App() {
  const [tab, setTab] = useState<'Home' | 'Explore'>('Home')
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [announcementError, setAnnouncementError] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, snap => {
      setAnnouncements(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Announcement[])
      setAnnouncementError(false)
    }, err => {
      console.error('Announcements error:', err)
      setAnnouncementError(true)
    })
  }, [])

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    setInstallPrompt(null)
  }

  const filtered = services.filter(s =>
    (category === 'All' || s.category === category) &&
    (s.title.toLowerCase().includes(search.toLowerCase()) ||
     s.description.toLowerCase().includes(search.toLowerCase()))
  )

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={() => setTab('Home')}>
        <span className="brand-mark"><Leaf size={22}/></span>
        <span>Gram<span>Connect</span><small>YOUR VILLAGE, CONNECTED</small></span>
      </a>
      <nav className="desktop-nav">
        <button className={tab === 'Home' ? 'nav-link active' : 'nav-link'} onClick={() => setTab('Home')}>Home</button>
        <button className={tab === 'Explore' ? 'nav-link active' : 'nav-link'} onClick={() => setTab('Explore')}>Explore</button>
        <a className="nav-link" href="#community">Community</a>
      </nav>
      <div className="top-actions">
        {installPrompt && <button className="install-btn" onClick={install}>Install App</button>}
        <button className="menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Menu/></button>
      </div>
    </header>

    {menuOpen && <div className="mobile-menu">
      <button onClick={() => {setTab('Home');setMenuOpen(false)}}>Home</button>
      <button onClick={() => {setTab('Explore');setMenuOpen(false)}}>Explore</button>
      {installPrompt && <button onClick={install}>Install GramConnect</button>}
    </div>}

    {tab === 'Home' ? <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15}/> ONE COMMUNITY. ONE CONNECTION.</div>
          <h1>Your Village,<br/><em>At Your Fingertips.</em></h1>
          <p>Stay connected with your community. Discover local services, important updates and opportunities — all in one place.</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => setTab('Explore')}>Explore Services <ArrowRight size={17}/></button>
            {installPrompt && <button className="secondary-btn" onClick={install}>Install App</button>}
          </div>
          <div className="hero-note"><MapPin size={16}/> Made for the community</div>
        </div>
        <div className="hero-art">
          <div className="sun"></div><div className="hill hill-back"></div><div className="hill hill-front"></div>
          <div className="village-card"><div className="house">⌂</div><div><b>One connected village</b><small>Updates • Services • Community</small></div></div>
          <div className="floating-leaf"><Leaf size={34}/></div>
        </div>
      </section>
      <section className="stats">
        <div><b>One place</b><span>for village updates</span></div>
        <div><b>Easy access</b><span>to local services</span></div>
        <div><b>Connected</b><span>community living</span></div>
      </section>
      <section className="section" id="community">
        <div className="section-heading"><div><span className="eyebrow">STAY INFORMED</span><h2>Community Board</h2><p>Important information and latest village updates</p></div><button className="text-btn" onClick={() => setTab('Explore')}>View all <ArrowRight size={16}/></button></div>
        <AnnouncementList items={announcements.slice(0, 3)} error={announcementError}/>
      </section>
      <section className="cta"><div><span className="eyebrow">GRAMCONNECT SERVICES</span><h2>Everything your village needs,<br/>closer than ever.</h2></div><button className="primary-btn" onClick={() => setTab('Explore')}>Discover Services <ArrowRight size={17}/></button></section>
    </main> : <main className="explore-page">
      <div className="page-intro"><span className="eyebrow">DISCOVER YOUR VILLAGE</span><h1>Explore</h1><p>Everything your village has to offer.</p></div>
      <div className="search-wrap"><Search size={19}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search village services..."/></div>
      <div className="category-row">{categories.map(c => <button key={c} className={category === c ? 'chip selected' : 'chip'} onClick={() => setCategory(c)}>{c}</button>)}</div>
      <div className="section-heading"><div><h2>Village Services</h2><p>Essential services for everyone</p></div><span className="count">{filtered.length} SERVICES</span></div>
      <div className="service-grid">{filtered.map(s => {const Icon=s.icon;return <article className="service-card" key={s.title}><div className={`service-icon ${s.color}`}><Icon size={25}/></div><h3>{s.title}</h3><p>{s.description}</p><span className="service-more">Explore <ArrowRight size={14}/></span></article>})}</div>
      <section className="section board-section"><div className="section-heading"><div><h2>Community Board</h2><p>Important information for villagers</p></div><span className="live-label"><i/> LIVE UPDATES</span></div><AnnouncementList items={announcements} error={announcementError}/></section>
    </main>}

    <footer><div className="footer-brand"><span className="brand-mark"><Leaf size={20}/></span><b>GramConnect</b></div><p>Connecting people. Empowering villages.</p><small>MADE FOR THE COMMUNITY ♥</small></footer>
    <div className="mobile-bottom">
      <button className={tab === 'Home' ? 'bottom-active' : ''} onClick={() => setTab('Home')}><Home size={19}/>Home</button>
      <button className={tab === 'Explore' ? 'bottom-active' : ''} onClick={() => setTab('Explore')}><Search size={19}/>Explore</button>
      <a href="#community"><Bell size={19}/>Updates</a>
    </div>
  </div>
}

function AnnouncementList({items, error}:{items:Announcement[], error:boolean}) {
  if (error) return <div className="empty-state"><Bell/><b>Could not load updates</b><span>Check your internet connection and Firebase settings.</span></div>
  if (!items.length) return <div className="empty-state"><Bell/><b>No announcements yet</b><span>Village updates will appear here when published.</span></div>
  return <div className="announcement-list">{items.map(item => <article className="announcement" key={item.id}><div className="announcement-icon"><Bell size={20}/></div><div className="announcement-body"><span className="tag">VILLAGE UPDATE</span><h3>{item.title || 'Village update'}</h3><p>{item.message || ''}</p><small>{item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : 'Recently posted'}</small></div></article>)}</div>
}

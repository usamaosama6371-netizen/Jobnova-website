import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, MapPin, Banknote, FileCheck2, CalendarClock, ShieldAlert, ShieldCheck,
  Bell, Mail, X, Briefcase, Globe2, MousePointerClick, BadgeCheck, ChevronRight,
  Menu, Building2, Clock3, Sparkles, Bookmark, Share2, ArrowUp, TrendingUp,
  SlidersHorizontal, CheckCircle2, ChevronDown, Star, Zap, Heart, Eye, Flame,
} from 'lucide-react'
import { jobs, countries } from './data/jobs.js'

const Youtube = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.6A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.6 8.9.6 8.9.6s7 0 8.9-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2ZM9.8 15.5v-7l6 3.5-6 3.5Z"/></svg>
)
const Facebook = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z"/></svg>
)
const YOUTUBE = 'https://www.youtube.com/@JobnovaJobs'
const FACEBOOK = 'https://www.facebook.com/profile.php?id=61598262268734'
const PAGES = ['home', 'about', 'contact', 'privacy', 'disclaimer']
const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function useHashPage() {
  const get = () => { const h = window.location.hash.replace('#/', '').replace('#', ''); return PAGES.includes(h) ? h : 'home' }
  const [page, setPage] = useState(get)
  useEffect(() => {
    const on = () => { setPage(get()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on)
  }, [])
  return page
}
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (reduced) { el.textContent = to + suffix; return }
    let raf; const t0 = performance.now()
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix; if (p < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [to, suffix])
  return <span ref={ref}>0{suffix}</span>
}

export default function App() {
  const page = useHashPage()
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('All countries')
  const [category, setCategory] = useState('All categories')
  const [sort, setSort] = useState('newest')
  const [minSalary, setMinSalary] = useState(0)
  const [selected, setSelected] = useState(null)
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [savedIds, setSavedIds] = useState(() => load('jobnova-saved', []))
  const [savedOnly, setSavedOnly] = useState(false)
  const [recent, setRecent] = useState(() => load('jobnova-recent', []))
  const [toasts, setToasts] = useState([])
  const firstFilter = useRef(true)

  const toast = useCallback((msg) => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t.slice(-2), { id, msg }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
  }, [])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // GSAP hero word reveal (lazy-loaded chunk) + scroll reveals
  useEffect(() => {
    if (page !== 'home') return
    let ctx
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach(el => io.observe(el))
    if (!reduced) {
      import('gsap').then(({ gsap }) => {
        ctx = gsap.context(() => {
          gsap.fromTo('.word-inner', { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.09, ease: 'power4.out', delay: 0.1 })
          gsap.fromTo('.hero-chip', { opacity: 0, y: 24, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.13, ease: 'back.out(1.7)', delay: 0.55 })
        })
      }).catch(() => {})
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'))
    }
    return () => { io.disconnect(); ctx?.revert() }
  }, [page])

  // Skeleton shimmer on filter change
  useEffect(() => {
    if (firstFilter.current) { firstFilter.current = false; return }
    setLoading(true)
    const t = setTimeout(() => setLoading(false), reduced ? 60 : 420)
    return () => clearTimeout(t)
  }, [query, country, category, sort, minSalary, savedOnly])

  const countryOptions = useMemo(() => ['All countries', ...new Set(jobs.map(j => j.country))], [])
  const categoryOptions = useMemo(() => ['All categories', ...new Set(jobs.map(j => j.category))], [])
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase(); if (!q) return []
    const pool = [...jobs.map(j => `${j.title} — ${j.country}`), ...jobs.map(j => j.country), ...jobs.map(j => j.category), ...jobs.map(j => j.city)]
    return [...new Set(pool)].filter(s => s.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = jobs.filter(j =>
      (country === 'All countries' || j.country === country) &&
      (category === 'All categories' || j.category === category) &&
      (!savedOnly || savedIds.includes(j.id)) &&
      (j.salaryMax ?? 0) >= minSalary &&
      (!q || [j.title, j.company, j.city, j.country, j.category].join(' ').toLowerCase().includes(q.split(' — ')[0]))
    )
    if (sort === 'salary') list = [...list].sort((a, b) => (b.salaryMax ?? 0) - (a.salaryMax ?? 0))
    else if (sort === 'deadline') list = [...list].sort((a, b) => (a.deadlineInDays ?? 99) - (b.deadlineInDays ?? 99))
    else list = [...list].sort((a, b) => (a.postedDaysAgo ?? 99) - (b.postedDaysAgo ?? 99))
    return list
  }, [query, country, category, sort, minSalary, savedOnly, savedIds])

  const toggleSave = (job, e) => {
    e?.stopPropagation()
    setSavedIds(prev => {
      const next = prev.includes(job.id) ? prev.filter(id => id !== job.id) : [...prev, job.id]
      save('jobnova-saved', next)
      toast(prev.includes(job.id) ? 'Removed from saved jobs' : `Saved: ${job.title} (${job.country})`)
      return next
    })
  }
  const openJob = (job) => {
    setSelected(job)
    setRecent(prev => { const next = [job.id, ...prev.filter(id => id !== job.id)].slice(0, 4); save('jobnova-recent', next); return next })
  }
  const shareJob = async (job, e) => {
    e?.stopPropagation()
    const text = `${job.title} — ${job.city}, ${job.country} | ${job.salary} | Jobnova — Jobs Worldwide (sample listing)`
    try {
      if (navigator.share) { await navigator.share({ title: 'Jobnova', text, url: location.href }); toast('Shared successfully') }
      else { await navigator.clipboard.writeText(`${text}\n${location.href}`); toast('Job link copied — paste anywhere to share') }
    } catch { /* user cancelled */ }
  }
  const pickCountry = (name) => { setCountry(name); setQuery(''); document.getElementById('jobs')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) }
  const resetFilters = () => { setQuery(''); setCountry('All countries'); setCategory('All categories'); setMinSalary(0); setSavedOnly(false); setSort('newest') }
  const recentJobs = recent.map(id => jobs.find(j => j.id === id)).filter(Boolean)

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className={`sticky top-0 z-40 text-white transition-all duration-300 ${scrolled ? 'bg-[#0A1F44]/92 backdrop-blur-xl shadow-xl shadow-black/25' : 'bg-[#0A1F44]'}`}>
        <div className={`mx-auto max-w-6xl px-4 flex items-center gap-3 transition-all duration-300 ${scrolled ? 'h-14' : 'h-[72px]'}`}>
          <a href="#/" className="flex items-center gap-2.5 shrink-0 group" aria-label="Jobnova home">
            <img src="./logo.svg" alt="Jobnova logo" width="44" height="44" className="w-11 h-11 rounded-xl object-cover ring-1 ring-white/25 group-hover:scale-105 transition-transform" />
            <span className="leading-none">
              <span className="block text-[22px] font-black tracking-tight">Job<span className="text-[#FF7A00]">nova</span></span>
              <span className="block text-[10px] font-bold tracking-[0.24em] text-white/65">JOBS WORLDWIDE</span>
            </span>
          </a>
          <nav className="ml-auto hidden lg:flex items-center gap-7 text-sm font-semibold">
            {[['Latest Jobs', '#jobs'], ['Countries', '#countries'], ['How it works', '#how'], ['FAQ', '#faq'], ['About', '#/about'], ['Contact', '#/contact']].map(([t, h]) => (
              <a key={t} href={h} className="relative py-1 text-white/85 hover:text-white after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-0 after:bg-[#FF7A00] after:transition-all hover:after:w-full">{t}</a>
            ))}
          </nav>
          <button onClick={() => { setSavedOnly(s => !s); document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' }) }}
            className={`ml-auto lg:ml-5 relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${savedOnly ? 'bg-white text-[#0A1F44]' : 'bg-white/10 hover:bg-white/20'}`} aria-label="Saved jobs">
            <Bookmark size={16} /> <span className="hidden sm:inline">Saved</span>
            {savedIds.length > 0 && <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-[#FF7A00] text-[11px] font-black">{savedIds.length}</span>}
          </button>
          <a href="#alerts" className="btn-shine inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF7A00] to-[#FF4D6D] px-4 py-2 text-sm font-extrabold">
            <Bell size={16} /> <span className="hidden sm:inline">Job Alerts</span><span className="sm:hidden">Alerts</span>
          </a>
          <button className="lg:hidden p-2 -mr-2" onClick={() => setMenu(!menu)} aria-label="Menu"><Menu size={22} /></button>
        </div>
        {menu && (
          <nav className="lg:hidden border-t border-white/10 px-4 py-3 flex flex-col text-sm font-semibold fade-in" onClick={() => setMenu(false)}>
            {[['Latest Jobs', '#jobs'], ['Countries', '#countries'], ['How it works', '#how'], ['FAQ', '#faq'], ['About', '#/about'], ['Contact', '#/contact']].map(([t, h]) => <a key={t} className="py-2.5 border-b border-white/5 last:border-0" href={h}>{t}</a>)}
          </nav>
        )}
      </header>

      {page === 'home' ? (
        <main className="flex-1">
          {/* Hero */}
          <section className="relative overflow-hidden bg-[#071633] text-white">
            <div className="aurora" aria-hidden /><div className="grid-overlay" aria-hidden />
            <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 md:pt-24 md:pb-24 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
              <div>
                <p className="glass inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-3.5 py-1.5 text-[11px] sm:text-xs font-extrabold tracking-wider">
                  <span className="live-dot w-2 h-2 rounded-full bg-emerald-400" /> NEW VERIFIED JOBS DAILY
                  <span className="text-[#FFB25E]">· SAMPLE PREVIEW LIVE</span>
                </p>
                <h1 className="mt-5 text-[44px] leading-[1.02] md:text-7xl font-black tracking-tight">
                  {['Find', 'your', 'next'].map(w => <span key={w} className="word-mask mr-3"><span className="word-inner">{w}</span></span>)}
                  <br />
                  <span className="word-mask mr-3"><span className="word-inner grad-text">job</span></span>
                  <span className="word-mask"><span className="word-inner">worldwide.</span></span>
                </h1>
                <p className="mt-5 text-base md:text-lg text-white/85 max-w-xl leading-relaxed">
                  Verified jobs with <strong className="text-white">salary</strong>, <strong className="text-white">work permit</strong> info and
                  <strong className="text-white"> official apply links</strong> — Europe, the Gulf and beyond.
                  <span className="text-[#FFB25E] font-bold"> No fake jobs. No agent fees.</span>
                </p>

                {/* Search */}
                <div className="relative mt-8 max-w-2xl">
                  <div className="rounded-[1.4rem] bg-white/95 backdrop-blur p-2 shadow-2xl shadow-black/40 grid gap-2 sm:grid-cols-[1.5fr_1fr_1fr]">
                    <label className="flex items-center gap-2 rounded-2xl bg-slate-100 px-3.5 py-3 text-slate-800 focus-within:ring-2 focus-within:ring-[#FF7A00]">
                      <Search size={19} className="text-[#FF7A00] shrink-0" />
                      <input value={query} aria-label="Search jobs"
                        onChange={e => { setQuery(e.target.value); setSuggestOpen(true) }}
                        onFocus={() => setSuggestOpen(true)} onBlur={() => setTimeout(() => setSuggestOpen(false), 160)}
                        placeholder="Search job, city, country…"
                        className="w-full bg-transparent outline-none text-sm font-semibold placeholder:text-slate-500" />
                      {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="text-slate-400 hover:text-slate-700"><X size={16} /></button>}
                    </label>
                    <select value={country} onChange={e => setCountry(e.target.value)} aria-label="Country" className="rounded-2xl bg-slate-100 px-3 py-3 text-sm font-bold text-slate-800 outline-none cursor-pointer">
                      {countryOptions.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Category" className="rounded-2xl bg-slate-100 px-3 py-3 text-sm font-bold text-slate-800 outline-none cursor-pointer">
                      {categoryOptions.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <AnimatePresence>
                    {suggestOpen && suggestions.length > 0 && (
                      <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
                        className="absolute z-20 left-0 right-0 sm:right-auto sm:min-w-80 mt-2 rounded-2xl bg-white text-slate-800 shadow-2xl shadow-black/30 overflow-hidden border border-slate-100">
                        {suggestions.map(s => (
                          <li key={s}><button className="w-full text-left px-4 py-3 text-sm font-semibold hover:bg-orange-50 flex items-center gap-2.5"
                            onMouseDown={() => { setQuery(s); setSuggestOpen(false); document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' }) }}>
                            <TrendingUp size={15} className="text-[#FF7A00]" />{s}</button></li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="text-white/60 inline-flex items-center gap-1"><Flame size={13} className="text-[#FF7A00]" /> Trending:</span>
                  {['Malta', 'Hotel', 'Warehouse', 'Restaurant Supervisor', 'UAE'].map(t => (
                    <button key={t} onClick={() => { setQuery(t); document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' }) }}
                      className="chip glass rounded-full px-3 py-1.5 hover:bg-[#FF7A00] hover:border-[#FF7A00]">{t}</button>
                  ))}
                </div>

                {/* Counters */}
                <div className="mt-10 grid grid-cols-3 max-w-lg divide-x divide-white/15">
                  {[[jobs.length, '', 'Sample jobs shown'], [countries.length, '', 'Countries covered'], [100, '%', 'Free to apply']].map(([n, suf, label], i) => (
                    <div key={label} className={i ? 'pl-5' : ''}>
                      <p className="text-3xl md:text-4xl font-black"><Counter to={n} suffix={suf} /></p>
                      <p className="text-[11px] md:text-xs font-bold tracking-wide text-white/65 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating chips */}
              <div className="relative hidden lg:block h-[420px]" aria-hidden>
                <img src="./logo.svg" alt="" width="300" height="300" className="floaty absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-[2.2rem] object-cover shadow-2xl shadow-black/50 ring-1 ring-white/25" />
                {[
                  { cls: 'left-0 top-2', r: '-3deg', d: '0s', icon: '🇲🇹', t: 'Hotel Supervisor', s: 'Malta · €1,400–1,800' },
                  { cls: 'right-0 top-16', r: '2.5deg', d: '.7s', icon: '🛡️', t: 'Work Permit', s: 'Employer-supported' },
                  { cls: 'left-2 bottom-14', r: '2deg', d: '1.3s', icon: '✅', t: 'Free Apply', s: 'Official website only' },
                  { cls: 'right-2 bottom-0', r: '-2deg', d: '.4s', icon: '🇦🇪', t: 'Hotel Receptionist', s: 'Dubai · AED 2,500+' },
                ].map(c => (
                  <div key={c.t} className={`hero-chip floaty glass absolute ${c.cls} rounded-2xl px-4 py-3 shadow-xl shadow-black/30 flex items-center gap-3`} style={{ '--r': c.r, animationDelay: c.d }}>
                    <span className="text-2xl">{c.icon}</span>
                    <span><span className="block text-sm font-extrabold leading-tight">{c.t}</span><span className="block text-xs text-white/70 font-semibold">{c.s}</span></span>
                  </div>
                ))}
              </div>
            </div>
            {/* Marquee */}
            <div className="relative border-t border-white/10 bg-black/20 py-3 marquee-wrap overflow-hidden" aria-hidden>
              <div className="marquee-track px-2">
                {[...countries, ...countries].map((c, i) => (
                  <span key={i} className="glass shrink-0 rounded-full px-4 py-1.5 text-sm font-bold">{c.flag} {c.name} <span className="text-white/55 font-semibold">· {c.note}</span></span>
                ))}
              </div>
            </div>
          </section>

          {/* Trust strip */}
          <section className="bg-white border-b border-slate-200">
            <div className="mx-auto max-w-6xl px-4 py-4 flex gap-6 overflow-x-auto no-scrollbar text-sm font-bold text-[#0A1F44] whitespace-nowrap">
              {[[BadgeCheck, 'Official apply links only'], [Banknote, 'Salary shown upfront'], [FileCheck2, 'Work permit info on every job'], [ShieldCheck, 'Scam warning on every listing'], [Zap, 'New jobs daily'], [Heart, 'Never charges job seekers']].map(([Icon, t]) => (
                <span key={t} className="inline-flex items-center gap-2"><Icon size={17} className="text-[#FF7A00]" />{t}</span>
              ))}
            </div>
          </section>

          {/* Scam banner */}
          <section className="mx-auto max-w-6xl px-4 mt-6 reveal">
            <div className="flex gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-3.5 text-amber-900 shadow-sm">
              <ShieldAlert className="shrink-0 mt-0.5 text-amber-600" size={22} />
              <p className="text-sm leading-relaxed"><strong>Stay safe:</strong> real companies let you apply <strong>free</strong> on their official website.
                If anyone asks for money first — visa fees, processing fees or a “guaranteed job” — it is most likely a scam.
                Never hand your passport or money to an agent. <strong>Jobnova never charges job seekers.</strong></p>
            </div>
          </section>

          {/* Recently viewed */}
          {recentJobs.length > 0 && (
            <section className="mx-auto max-w-6xl px-4 pt-8">
              <h2 className="text-sm font-black tracking-wider text-slate-500 inline-flex items-center gap-2"><Eye size={16} className="text-[#FF7A00]" /> RECENTLY VIEWED</h2>
              <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {recentJobs.map(j => (
                  <button key={j.id} onClick={() => openJob(j)} className="chip shrink-0 rounded-2xl bg-white border border-slate-200 px-4 py-3 text-left shadow-sm hover:border-[#FF7A00]">
                    <span className="font-extrabold text-[#0A1F44] text-sm">{j.flag} {j.title}</span>
                    <span className="block text-xs font-semibold text-slate-500 mt-0.5">{j.city}, {j.country} · {j.salary}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Jobs */}
          <section id="jobs" className="mx-auto max-w-6xl px-4 pt-10 pb-4 scroll-mt-24">
            <div className="reveal flex flex-wrap items-end gap-2">
              <h2 className="text-3xl md:text-4xl font-black tracking-tight text-[#0A1F44]">Latest Jobs</h2>
              <span className="mb-1.5 rounded-full bg-[#0A1F44] text-white text-xs font-extrabold px-2.5 py-1">{filtered.length} shown</span>
              <span className="mb-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-xs font-extrabold px-2.5 py-1">SAMPLE listings — real jobs coming daily</span>
              {savedOnly && <button onClick={() => setSavedOnly(false)} className="mb-1.5 rounded-full bg-[#FF7A00] text-white text-xs font-extrabold px-2.5 py-1 inline-flex items-center gap-1"><Bookmark size={12} /> Saved only <X size={12} /></button>}
            </div>

            {/* Toolbar: sort + salary slider */}
            <div className="reveal mt-5 rounded-2xl bg-white border border-slate-200 shadow-sm px-4 py-3.5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <label className="inline-flex items-center gap-2 text-sm font-bold text-[#0A1F44]">
                <SlidersHorizontal size={16} className="text-[#FF7A00]" /> Sort
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort jobs" className="rounded-xl bg-slate-100 px-2.5 py-2 text-sm font-bold outline-none cursor-pointer">
                  <option value="newest">Newest first</option>
                  <option value="salary">Highest salary</option>
                  <option value="deadline">Deadline soonest</option>
                </select>
              </label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0A1F44] flex-1 min-w-56">
                <Banknote size={16} className="text-[#FF7A00] shrink-0" />
                <span className="whitespace-nowrap">Min. salary <span className="text-[#FF7A00]">{minSalary ? minSalary.toLocaleString() : 'Any'}</span></span>
                <input type="range" min="0" max="6000" step="100" value={minSalary} onChange={e => setMinSalary(+e.target.value)}
                  aria-label="Minimum salary" className="w-full max-w-52 cursor-pointer" />
              </label>
              {(query || country !== 'All countries' || category !== 'All categories' || minSalary > 0 || savedOnly) && (
                <button onClick={resetFilters} className="text-sm font-extrabold text-[#FF7A00] hover:underline">Reset all</button>
              )}
            </div>

            {loading ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading jobs">
                {[0, 1, 2].map(i => (
                  <div key={i} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                    <div className="skel h-10 w-12" /><div className="skel h-5 w-3/4" /><div className="skel h-4 w-1/2" />
                    <div className="skel h-4 w-full" /><div className="skel h-4 w-5/6" /><div className="skel h-10 w-full !rounded-full" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-8 rounded-3xl bg-white border border-slate-200 p-10 text-center reveal in">
                <Briefcase className="mx-auto text-slate-300" size={44} />
                <p className="mt-3 text-lg font-extrabold text-[#0A1F44]">No jobs match your filters yet.</p>
                <p className="text-sm text-slate-500 mt-1">Try a different country, lower the salary filter — new verified jobs are added daily.</p>
                <button onClick={resetFilters} className="btn-shine mt-5 rounded-full bg-[#FF7A00] text-white font-extrabold px-6 py-3 text-sm">Show all jobs</button>
              </div>
            ) : (
              <motion.div layout className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filtered.map((job, idx) => (
                    <JobCard key={job.id} job={job} idx={idx} saved={savedIds.includes(job.id)}
                      onOpen={() => openJob(job)} onSave={e => toggleSave(job, e)} onShare={e => shareJob(job, e)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Countries */}
          <section id="countries" className="mx-auto max-w-6xl px-4 pt-12 scroll-mt-24">
            <h2 className="reveal text-3xl md:text-4xl font-black tracking-tight text-[#0A1F44] inline-flex items-center gap-2.5"><Globe2 className="text-[#FF7A00]" size={30} /> Jobs by Country</h2>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
              {countries.map((c, i) => (
                <button key={c.name} onClick={() => pickCountry(c.name)} style={{ transitionDelay: `${i * 60}ms` }}
                  className={`reveal job-card text-left rounded-3xl border p-5 bg-white ${country === c.name ? 'border-[#FF7A00] ring-2 ring-[#FF7A00]/30' : 'border-slate-200'}`}>
                  <span className="text-4xl" aria-hidden>{c.flag}</span>
                  <span className="block mt-3 text-lg font-black text-[#0A1F44]">{c.name}</span>
                  <span className="block text-xs font-semibold text-slate-500 mt-0.5">{c.note}</span>
                  <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-orange-50 text-[#E56E00] text-xs font-extrabold px-2.5 py-1">
                    {jobs.filter(j => j.country === c.name).length} sample job(s) <ChevronRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section id="how" className="mx-auto max-w-6xl px-4 pt-14 scroll-mt-24">
            <h2 className="reveal text-3xl md:text-4xl font-black tracking-tight text-[#0A1F44]">How Jobnova Works</h2>
            <div className="mt-6 grid md:grid-cols-3 gap-5">
              {[
                { icon: Search, t: '1. Find a verified job', d: 'Every Jobnova listing shows the salary, work permit information and deadline upfront — checked against the employer’s official posting.' },
                { icon: MousePointerClick, t: '2. Apply free, officially', d: 'Tap Apply and go straight to the company’s official website. Applying is always free. No agents, no middlemen, no fees.' },
                { icon: ShieldCheck, t: '3. Stay scam-safe', d: 'If anyone asks for money before a job, walk away. Jobnova warns you on every listing and never charges job seekers.' },
              ].map((s, i) => (
                <div key={s.t} className="reveal job-card rounded-3xl bg-white border border-slate-200 p-6" style={{ transitionDelay: `${i * 90}ms` }}>
                  <span className="inline-flex rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#1B3A75] text-[#FF7A00] p-3 shadow-lg shadow-[#0A1F44]/25"><s.icon size={24} /></span>
                  <h3 className="mt-4 text-lg font-black text-[#0A1F44]">{s.t}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{s.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="mx-auto max-w-3xl px-4 pt-14 scroll-mt-24">
            <h2 className="reveal text-3xl md:text-4xl font-black tracking-tight text-[#0A1F44] text-center">Common Questions</h2>
            <p className="reveal mt-2 text-center text-sm font-semibold text-slate-500">Honest answers — the way job hunting should work.</p>
            <div className="mt-7 space-y-3">
              {FAQ.map((f, i) => <FaqItem key={f.q} {...f} delay={i * 70} />)}
            </div>
          </section>

          <section id="alerts" className="mx-auto max-w-6xl px-4 py-14 scroll-mt-24">
            <AlertsBox toast={toast} />
          </section>
        </main>
      ) : (
        <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10"><InfoPage page={page} /></main>
      )}

      {/* Footer */}
      <footer className="relative overflow-hidden bg-[#071633] text-white">
        <div className="aurora opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 py-12 grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <img src="./logo.svg" alt="Jobnova logo" width="40" height="40" loading="lazy" className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/25" />
              <span className="text-xl font-black">Job<span className="text-[#FF7A00]">nova</span></span>
            </div>
            <p className="mt-3 text-sm text-white/75 leading-relaxed">Jobs Worldwide — verified jobs with salary, work permit &amp; official apply links. New jobs daily. No fake jobs. No agent fees.</p>
            <div className="mt-5 flex gap-3">
              <a href={YOUTUBE} target="_blank" rel="noreferrer" aria-label="Jobnova on YouTube" className="btn-shine inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-extrabold hover:bg-[#FF7A00]"><Youtube size={17} /> YouTube</a>
              <a href={FACEBOOK} target="_blank" rel="noreferrer" aria-label="Jobnova on Facebook" className="btn-shine inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-extrabold hover:bg-[#FF7A00]"><Facebook size={17} /> Facebook</a>
            </div>
          </div>
          <nav className="text-sm">
            <h3 className="font-black tracking-wider text-white/90">EXPLORE</h3>
            <ul className="mt-4 space-y-2.5 font-semibold text-white/70">
              {[['Latest Jobs', '#jobs'], ['Jobs by Country', '#countries'], ['How it works', '#how'], ['FAQ', '#faq'], ['Job Alerts', '#alerts']].map(([t, h]) => <li key={t}><a className="hover:text-[#FF7A00]" href={h}>{t}</a></li>)}
            </ul>
          </nav>
          <nav className="text-sm">
            <h3 className="font-black tracking-wider text-white/90">COMPANY</h3>
            <ul className="mt-4 space-y-2.5 font-semibold text-white/70">
              {[['About Jobnova', '#/about'], ['Contact', '#/contact'], ['Privacy Policy', '#/privacy'], ['Disclaimer', '#/disclaimer']].map(([t, h]) => <li key={t}><a className="hover:text-[#FF7A00]" href={h}>{t}</a></li>)}
            </ul>
          </nav>
        </div>
        <div className="relative border-t border-white/10">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/55">© {new Date().getFullYear()} Jobnova — Jobs Worldwide. Jobnova is an information service, not an employer or recruitment agency. Always apply through the employer’s official website and never pay anyone for a job.</p>
        </div>
      </footer>

      {/* Back to top */}
      <AnimatePresence>
        {scrolled && (
          <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })} aria-label="Back to top"
            className="btn-shine fixed bottom-5 right-5 z-40 grid place-items-center w-12 h-12 rounded-full bg-gradient-to-br from-[#FF7A00] to-[#FF4D6D] text-white shadow-2xl shadow-orange-500/40">
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Toasts */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 px-4 w-full max-w-md pointer-events-none" aria-live="polite">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.p key={t.id} layout initial={{ opacity: 0, y: 18, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
              className="toast-in pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#0A1F44] text-white text-sm font-bold pl-3 pr-5 py-3 shadow-2xl shadow-black/35">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />{t.msg}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selected && <JobModal job={selected} saved={savedIds.includes(selected.id)} onClose={() => setSelected(null)}
          onSave={e => toggleSave(selected, e)} onShare={e => shareJob(selected, e)} />}
      </AnimatePresence>
    </div>
  )
}

const FAQ = [
  { q: 'Is applying through Jobnova really free?', a: 'Yes — always. Jobnova links you to the employer’s official website, where applying costs nothing. We never charge job seekers for listings, applications or “processing”. If anyone asks you for money in Jobnova’s name, it is a scam.' },
  { q: 'Why do agents charge lakhs for Europe jobs?', a: 'Because many people do not know that real companies post vacancies publicly and accept free applications. Some agents exploit that gap; others sell fake jobs entirely. Before paying anyone, search the company’s official careers page — if the job is real, it is usually listed there for free.' },
  { q: 'How does the work permit usually work?', a: 'For most Europe and Gulf roles, the employer sponsors your work permit or visa after selecting you — you do not buy a permit yourself. The exact process differs by country (for example Malta’s Single Permit, or a Gulf employer-sponsored visa/Iqama), so every Jobnova listing states the permit information given in the official posting.' },
  { q: 'Are the jobs on this page real right now?', a: 'The listings currently shown are clearly labelled SAMPLE — they preview the Jobnova format (salary, permit, deadline, official apply link). Real verified jobs are being added daily; sample cards have their Apply button disabled so nobody is misled.' },
  { q: 'What should I check before applying anywhere?', a: 'Check that the vacancy exists on the company’s official website, the salary and contract terms are written down, and nobody asks for payment, your passport, or one-time codes. Keep copies of everything you submit, and apply only through official links.' },
]

function FaqItem({ q, a, delay }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="reveal rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm" style={{ transitionDelay: `${delay}ms` }}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="w-full flex items-center justify-between gap-3 text-left px-5 py-4 font-extrabold text-[#0A1F44]">
        {q}
        <span className={`shrink-0 grid place-items-center w-8 h-8 rounded-full transition-all duration-300 ${open ? 'bg-[#FF7A00] text-white rotate-180' : 'bg-orange-50 text-[#FF7A00]'}`}><ChevronDown size={17} /></span>
      </button>
      <div className={`faq-body ${open ? 'open' : ''}`}><div><p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{a}</p></div></div>
    </div>
  )
}

function deadlineInfo(job) {
  if (!job.deadlineInDays) return job.deadline
  const d = new Date(Date.now() + job.deadlineInDays * 86400000)
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${job.deadlineInDays} days left${job.sample ? ' (sample)' : ''}`
}

function JobCard({ job, idx, saved, onOpen, onSave, onShare }) {
  const ref = useRef(null)
  const tilt = (e) => {
    if (reduced || !ref.current || e.pointerType === 'touch') return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`
  }
  const untilt = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <motion.article ref={ref} layout initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: Math.min(idx, 8) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onClick={onOpen} onPointerMove={tilt} onPointerLeave={untilt}
      className="job-card cursor-pointer rounded-3xl bg-white border border-slate-200 p-5 flex flex-col shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0A1F44] via-[#FF7A00] to-[#FF4D6D]" aria-hidden />
      <div className="flex items-start justify-between gap-2 pt-1">
        <span className="grid place-items-center w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50 border border-slate-100 text-3xl" aria-hidden>{job.flag}</span>
        <div className="flex items-center gap-1.5">
          {job.sample && <span className="rounded-md bg-amber-400 text-amber-950 text-[11px] font-black tracking-wider px-2 py-1">SAMPLE</span>}
          <button onClick={onShare} aria-label={`Share ${job.title}`} className="grid place-items-center w-9 h-9 rounded-full bg-slate-100 text-slate-600 hover:bg-[#0A1F44] hover:text-white transition-colors"><Share2 size={16} /></button>
          <button onClick={onSave} aria-label={saved ? 'Remove from saved' : 'Save job'} aria-pressed={saved}
            className={`grid place-items-center w-9 h-9 rounded-full transition-all ${saved ? 'bg-[#FF7A00] text-white scale-105' : 'bg-slate-100 text-slate-600 hover:bg-orange-100 hover:text-[#FF7A00]'}`}>
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
      <h3 className="mt-4 text-xl font-black text-[#0A1F44] leading-snug">{job.title}</h3>
      <p className="mt-1 text-sm font-bold text-slate-500 inline-flex items-center gap-1.5"><Building2 size={15} /> {job.company}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(job.badges ?? []).map(b => (
          <span key={b} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold px-2 py-0.5">
            <BadgeCheck size={11} />{b}
          </span>
        ))}
        <span className="rounded-full bg-slate-100 text-slate-600 text-[11px] font-extrabold px-2 py-0.5">{job.category}</span>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-slate-700 font-medium">
        <li className="flex gap-2"><MapPin size={16} className="text-[#FF7A00] shrink-0 mt-0.5" />{job.city}, {job.country} · {job.type}</li>
        <li className="flex gap-2 font-extrabold text-[#0A1F44]"><Banknote size={16} className="text-[#FF7A00] shrink-0 mt-0.5" />{job.salary}</li>
        <li className="flex gap-2"><FileCheck2 size={16} className="text-[#FF7A00] shrink-0 mt-0.5" />{job.workPermit}</li>
        <li className="flex gap-2"><CalendarClock size={16} className="text-[#FF7A00] shrink-0 mt-0.5" />
          <span>Deadline: {deadlineInfo(job)}{job.deadlineInDays <= 14 && <span className="ml-1.5 text-[#FF4D6D] font-extrabold">· Hurry!</span>}</span></li>
      </ul>
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
        <span className="text-xs font-bold text-slate-400 inline-flex items-center gap-1"><Clock3 size={13} />{job.postedDaysAgo != null ? `${job.postedDaysAgo}d ago` : job.posted}{job.sample ? ' · sample' : ''}</span>
        <span className="btn-shine inline-flex items-center gap-1 rounded-full bg-[#0A1F44] text-white text-sm font-extrabold px-4 py-2.5">View job <ChevronRight size={15} /></span>
      </div>
    </motion.article>
  )
}

function AlertsBox({ toast }) {
  const [email, setEmail] = useState(() => localStorage.getItem('jobnova-alert-email') || '')
  const [saved, setSaved] = useState(false)
  const [note, setNote] = useState('')
  const subscribe = (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setNote('Please enter a valid email address.'); return }
    localStorage.setItem('jobnova-alert-email', email); setSaved(true); setNote(''); toast?.('Subscribed — job alerts coming your way')
  }
  const notify = async () => {
    if (!('Notification' in window)) { setNote('Notifications are not supported in this browser. On iPhone, add Jobnova to your Home Screen first.'); return }
    const perm = await Notification.requestPermission()
    if (perm === 'granted') {
      localStorage.setItem('jobnova-alert-notifications', 'on')
      new Notification('Jobnova job alerts are on 🔔', { body: 'You will be notified about new verified jobs. No fake jobs. No agent fees.' })
      setNote('Notifications on for this device.'); toast?.('Phone notifications turned on')
    } else setNote('Notification permission was not granted. You can enable it later in your browser settings.')
  }
  return (
    <div className="reveal relative overflow-hidden rounded-[2rem] bg-[#071633] text-white p-6 md:p-12 shadow-2xl shadow-[#0A1F44]/30">
      <div className="aurora" aria-hidden /><div className="grid-overlay" aria-hidden />
      <div className="relative grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-black tracking-wider"><Star size={12} className="text-[#FFB25E]" /> FREE FOREVER</p>
          <h2 className="mt-4 text-3xl md:text-4xl font-black tracking-tight inline-flex items-center gap-2.5"><Bell className="text-[#FF7A00]" size={32} /> New Job Alerts</h2>
          <p className="mt-3 text-white/85 text-sm md:text-base leading-relaxed">Be first to apply. Get alerted when a new verified job is posted — salary, work permit and official apply link included. No spam, max 1–2 alerts a day.</p>
        </div>
        <div>
          {saved ? (
            <p className="glass rounded-2xl p-5 font-bold text-sm">✅ You’re on the list for <span className="text-[#FFB25E]">{email}</span>. Job alerts will start as soon as daily postings go live.</p>
          ) : (
            <form onSubmit={subscribe} className="flex flex-col sm:flex-row gap-2.5">
              <label className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-3.5 text-slate-800 focus-within:ring-2 focus-within:ring-[#FF7A00]">
                <Mail size={17} className="text-slate-500 shrink-0" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" className="w-full outline-none text-sm font-semibold" />
              </label>
              <button className="btn-shine rounded-full bg-gradient-to-r from-[#FF7A00] to-[#FF4D6D] px-7 py-3.5 font-black text-sm">Subscribe Free</button>
            </form>
          )}
          <button onClick={notify} className="btn-shine mt-3 w-full sm:w-auto inline-flex justify-center items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-extrabold text-sm hover:bg-white/10">
            <Bell size={16} /> Turn on phone notifications
          </button>
          {note && <p className="mt-3 text-sm font-semibold text-amber-200">{note}</p>}
          <p className="mt-3 text-xs text-white/55">Your email is stored only on this device for now — no account, no spam, unsubscribe anytime.</p>
        </div>
      </div>
    </div>
  )
}

function JobModal({ job, saved, onClose, onSave, onShare }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label={job.title}>
      <motion.button aria-label="Close" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#071633]/75 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, y: 60, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-[1.8rem] sm:rounded-[1.8rem] bg-white shadow-2xl">
        <div className="relative overflow-hidden bg-[#071633] text-white px-6 pt-7 pb-6">
          <div className="aurora" aria-hidden />
          <div className="relative flex items-start gap-4">
            <span className="grid place-items-center w-16 h-16 rounded-2xl glass text-4xl shrink-0" aria-hidden>{job.flag}</span>
            <div className="min-w-0">
              <h3 className="text-2xl font-black leading-tight pr-16">{job.title}</h3>
              <p className="text-sm font-bold text-white/75 mt-1">{job.company} · {job.city}, {job.country}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(job.badges ?? []).map(b => <span key={b} className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[11px] font-extrabold px-2 py-0.5"><BadgeCheck size={11} />{b}</span>)}
                {job.sample && <span className="rounded-full bg-amber-400 text-amber-950 text-[11px] font-black px-2 py-0.5">SAMPLE</span>}
              </div>
            </div>
          </div>
          <div className="absolute top-4 right-4 flex gap-1.5">
            <button onClick={onShare} aria-label="Share job" className="grid place-items-center w-9 h-9 rounded-full glass hover:bg-[#FF7A00] transition-colors"><Share2 size={16} /></button>
            <button onClick={onSave} aria-label={saved ? 'Remove from saved' : 'Save job'} className={`grid place-items-center w-9 h-9 rounded-full transition-colors ${saved ? 'bg-[#FF7A00]' : 'glass hover:bg-[#FF7A00]'}`}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /></button>
            <button onClick={onClose} aria-label="Close job details" className="grid place-items-center w-9 h-9 rounded-full glass hover:bg-white/25 transition-colors"><X size={17} /></button>
          </div>
        </div>
        <div className="p-6">
          {job.sample && <p className="rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm font-bold px-3.5 py-2.5">⚠️ SAMPLE listing — shown to preview the Jobnova format. This is not a real vacancy and there is nothing to apply for yet.</p>}
          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[['Salary', job.salary], ['Work permit', job.workPermit], ['Job type', job.type], ['Category', job.category], ['Deadline', deadlineInfo(job)], ['Posted', job.postedDaysAgo != null ? `${job.postedDaysAgo} day(s) ago${job.sample ? ' (sample)' : ''}` : job.posted]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5">
                <dt className="text-[11px] font-black tracking-wider text-slate-400 uppercase">{k}</dt>
                <dd className="mt-0.5 font-bold text-slate-800">{v}</dd>
              </div>
            ))}
          </dl>
          <h4 className="mt-6 font-black text-[#0A1F44]">About this job</h4>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{job.description}</p>
          <h4 className="mt-5 font-black text-[#0A1F44]">Requirements</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700 font-medium">
            {job.requirements.map(r => <li key={r} className="flex gap-2"><BadgeCheck size={16} className="text-[#FF7A00] shrink-0 mt-0.5" />{r}</li>)}
          </ul>
          <div className="mt-6 flex gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-amber-900">
            <ShieldAlert size={20} className="shrink-0 text-amber-600" />
            <p className="text-[13px] leading-relaxed"><strong>Scam warning:</strong> apply only on the employer’s official website and never pay anyone — agent, consultant or “visa fee” — to get this job. Jobnova never charges job seekers.</p>
          </div>
          {job.sample || !job.applyUrl ? (
            <button disabled className="mt-5 w-full rounded-full bg-slate-200 text-slate-500 font-black py-4 cursor-not-allowed">Apply — sample only, not a real vacancy</button>
          ) : (
            <a href={job.applyUrl} target="_blank" rel="noreferrer" className="btn-shine mt-5 block text-center w-full rounded-full bg-gradient-to-r from-[#FF7A00] to-[#FF4D6D] text-white font-black py-4">Apply on official website →</a>
          )}
        </div>
      </motion.div>
    </div>
  )
}

const INFO = {
  about: {
    title: 'About Jobnova',
    body: [
      ['Jobs Worldwide, honestly.', 'Jobnova helps job seekers — especially hospitality professionals from Pakistan, the Gulf and beyond — find real jobs around the world. Every listing shows the salary, work permit or visa information, deadline and the employer’s official apply link upfront, so you can decide with full information before you apply.'],
      ['Why we started', 'Too many hardworking people lose their savings to agents who charge lakhs for “guaranteed” Europe or Gulf jobs that do not exist. Real companies let you apply free on their official website. Jobnova exists to point you to those official doors — and to warn you about the fake ones.'],
      ['Our promise', 'No fake jobs. No agent fees. We only share jobs we can trace to an employer’s official source, we say clearly when a listing is a sample or demo, and we never charge job seekers for information, applications or “processing”. Jobnova is an information and media service, not an employer and not a recruitment agency; hiring decisions are always made by the employer.'],
      ['Follow Jobnova', 'New job videos are posted daily on our YouTube channel and Facebook page, with the full details and official apply links here on the website.'],
    ],
  },
  contact: {
    title: 'Contact Jobnova',
    body: [
      ['Get in touch', 'Questions about a listing, spotted a job that looks fake, or an employer who wants a verified vacancy shared? Reach Jobnova through our official channels below — we read every message.'],
      ['Official channels', 'YouTube: youtube.com/@JobnovaJobs · Facebook: Jobnova page (linked in the footer of this site). Please only trust messages from these official accounts.'],
      ['Stay safe', 'Jobnova will never ask you for money, your passport, bank details or one-time codes — by message, call or email. If anyone claiming to be Jobnova asks for payment, it is a scam: do not pay, and report the account.'],
      ['Response time', 'We are a small, growing team. We reply as quickly as we can, usually within a few working days. For job applications themselves, always use the employer’s official apply link on the listing — we cannot accept CVs on an employer’s behalf.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      ['What we collect', 'Jobnova is a job-information website. Browsing job listings does not require an account. If you subscribe to job alerts, your email address is stored only in your own browser on this device at this stage; it is not sent to or stored on our servers. If you enable phone notifications, your browser manages that permission and you can revoke it anytime in browser settings.'],
      ['Cookies & analytics', 'We may use privacy-respecting analytics and, in future, advertising services such as Google AdSense. Those providers may use cookies to measure visits and show relevant ads, under their own privacy policies. You can control cookies through your browser settings at any time.'],
      ['External links', 'Job listings link to employers’ official websites. Once you leave Jobnova, the employer’s privacy policy applies. We never sell your personal information, and we never ask for passwords, payment details or identity documents.'],
      ['Your choices', 'You can clear your saved alert email anytime by clearing this site’s browser storage, turn off notifications in your browser settings, and contact us through our official channels with any privacy question. This policy will be updated here if our data practices change.'],
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    body: [
      ['Information service only', 'Jobnova shares job information gathered from employers’ official postings for general information purposes. Jobnova is not an employer, recruitment agency or visa consultant, does not guarantee any job, interview, salary, work permit or visa, and is not involved in hiring decisions.'],
      ['Verify before you apply', 'Salaries, deadlines and permit details can change or close without notice. Always confirm the details on the employer’s official website before applying, and never pay any person or agent for a job, visa or “processing”. Listings marked SAMPLE are demos only and are not real vacancies.'],
      ['No liability', 'To the fullest extent permitted by law, Jobnova is not liable for losses arising from relying on listing information, from third-party websites linked from this site, or from dealings with any person claiming to offer jobs. If a listing looks incorrect or fraudulent, please tell us through our official channels so we can review and remove it.'],
      ['Trademarks', 'Company names, logos and trademarks mentioned in listings belong to their respective owners and are used only to identify the employer offering the vacancy.'],
    ],
  },
}

function InfoPage({ page }) {
  const info = INFO[page]
  useEffect(() => { document.title = `${info.title} — Jobnova Jobs Worldwide` }, [info.title])
  return (
    <article className="rise rounded-3xl bg-white border border-slate-200 p-6 md:p-10">
      <h1 className="text-3xl font-extrabold text-[#0A1F44]">{info.title}</h1>
      <p className="mt-2 text-sm font-semibold text-[#FF7A00]">Jobnova — Jobs Worldwide · No fake jobs. No agent fees.</p>
      {info.body.map(([h, p]) => (
        <section key={h} className="mt-7">
          <h2 className="text-lg font-extrabold text-[#0A1F44]">{h}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-slate-700">{p}</p>
        </section>
      ))}
      {page === 'contact' && (
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={YOUTUBE} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0A1F44] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#FF7A00]"><Youtube size={16} /> YouTube @JobnovaJobs</a>
          <a href={FACEBOOK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0A1F44] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#FF7A00]"><Facebook size={16} /> Facebook Page</a>
        </div>
      )}
      <a href="#/" className="mt-10 inline-flex items-center gap-1 font-bold text-[#FF7A00] hover:underline">← Back to latest jobs</a>
    </article>
  )
}

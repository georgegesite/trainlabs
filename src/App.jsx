import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import PaceGenerator from './pages/PaceGenerator.jsx'
import HeartRateZones from './pages/HeartRateZones.jsx'
import TrainingPlan from './pages/TrainingPlan.jsx'
import TDEECalculator from './pages/TDEECalculator.jsx'
import FuelingCalculator from './pages/FuelingCalculator.jsx'
import StravaStats from './pages/StravaStats.jsx'
import Dashboard from './pages/Dashboard.jsx'

const NAV_ITEMS = [
  { to: '/',           label: 'Dashboard',       icon: '⬡', end: true },
  { to: '/pace',       label: 'Pace Generator',  icon: '⏱' },
  { to: '/heart-rate', label: 'Heart Rate Zones',icon: '♥' },
  { to: '/tdee',       label: 'TDEE Calculator', icon: '🔥' },
  { to: '/fueling',    label: 'Fueling Calculator', icon: '⛽' },
  { to: '/training',   label: 'Training Plan',   icon: '📋' },
  { to: '/strava',     label: 'Strava Stats',    icon: '⚡' },
]

function Brand({ onClose }) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-5 pb-5 pt-6">
      <span className="text-[28px] leading-none text-accent drop-shadow-[0_0_8px_rgba(0,229,160,0.35)]">
        ◈
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display text-lg font-extrabold tracking-[0.05em] text-ink">
          TrainLab
        </div>
        <div className="font-display text-[11px] uppercase tracking-[0.06em] text-ink-3">
          Training Laboratory
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-md p-1.5 text-lg leading-none text-ink-2 transition hover:bg-panel hover:text-ink lg:hidden"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Lock background scrolling while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="flex min-h-full">
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation"
          aria-expanded={menuOpen}
          className="rounded-md p-2 text-ink-2 transition hover:bg-panel hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
        <span className="text-lg leading-none text-accent">◈</span>
        <span className="font-display text-base font-extrabold tracking-[0.05em] text-ink">
          TrainLab
        </span>
      </header>

      {/* Drawer backdrop */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar / mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto border-r border-line bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Brand onClose={() => setMenuOpen(false)} />

        <nav className="flex flex-1 flex-col gap-0.5 p-3">
          <div className="px-2 pb-2 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">
            Navigation
          </div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-accent/10 font-semibold text-accent before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r before:bg-accent'
                    : 'font-medium text-ink-2 hover:bg-panel hover:text-ink'
                }`
              }
            >
              <span className="w-5 text-center text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line px-5 py-4 text-[11px] italic text-ink-3">
          <div>Built for runners &amp; triathletes</div>
          <div>Created by George Gesite</div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 pt-14 lg:pt-0">
        <div aria-hidden="true" className="grid-texture pointer-events-none fixed inset-0 z-0" />
        <div
          key={location.pathname}
          className="relative z-10 mx-auto w-full max-w-[900px] animate-fade-up px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/pace"       element={<PaceGenerator />} />
            <Route path="/heart-rate" element={<HeartRateZones />} />
            <Route path="/training"   element={<TrainingPlan />} />
            <Route path="/tdee"       element={<TDEECalculator />} />
            <Route path="/fueling"    element={<FuelingCalculator />} />
            <Route path="/strava"     element={<StravaStats />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

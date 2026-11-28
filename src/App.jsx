import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import { TOOLS } from './tools.js'

const HOME = { path: '/', title: 'Dashboard', icon: '⬡', end: true }
const NAV_ITEMS = [HOME, ...TOOLS]
const DESKTOP_QUERY = '(min-width: 64rem)' // Tailwind's lg breakpoint

function Brand({ closeButtonRef, onClose }) {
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
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-md p-1.5 text-lg leading-none text-ink-2 transition hover:bg-panel hover:text-ink"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const [openedFor, setOpenedFor] = useState(null)
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches)
  const menuOpen = !isDesktop && openedFor === pathname
  const openerRef = useRef(null)
  const closeButtonRef = useRef(null)
  const sidebarRef = useRef(null)
  const mainRef = useRef(null)
  const dismissalFocus = useRef(null)
  const focusDesktopLink = useRef(false)

  function dismissDrawer() {
    dismissalFocus.current = openerRef.current
    setOpenedFor(null)
  }

  function handleCurrentToolSelection(event) {
    if (
      !menuOpen ||
      event.defaultPrevented ||
      event.currentTarget.pathname !== pathname ||
      event.button !== 0 ||
      event.metaKey || event.altKey || event.ctrlKey || event.shiftKey
    ) return

    dismissalFocus.current = mainRef.current
    setOpenedFor(null)
  }

  function handleDrawerKeyDown(event) {
    if (!menuOpen) return

    if (event.key === 'Escape') {
      event.preventDefault()
      dismissDrawer()
    }

    if (event.key === 'Tab') {
      const first = closeButtonRef.current
      const links = event.currentTarget.querySelectorAll('nav a[href]')
      const last = links.item(links.length - 1) ?? first

      if (event.shiftKey && event.target === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && event.target === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  function keepDrawerFocus(event) {
    if (menuOpen && !event.currentTarget.contains(document.activeElement)) {
      closeButtonRef.current.focus()
    }
  }

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY)
    const updateLayout = () => {
      // Capture focus before the mobile buttons disappear from the layout.
      const focused = document.activeElement
      focusDesktopLink.current = media.matches &&
        (focused === openerRef.current || focused === closeButtonRef.current)
      setIsDesktop(media.matches)
    }
    updateLayout()
    media.addEventListener('change', updateLayout)
    return () => media.removeEventListener('change', updateLayout)
  }, [])

  useLayoutEffect(() => {
    const pathChanged = openedFor !== null && openedFor !== pathname
    if (pathChanged || dismissalFocus.current === mainRef.current) {
      if (pathChanged) setOpenedFor(null)
      mainRef.current.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    } else if (isDesktop) {
      if (openedFor !== null) setOpenedFor(null)
      if (focusDesktopLink.current) {
        const sidebar = sidebarRef.current
        const link = sidebar.querySelector('a[aria-current="page"]') ?? sidebar.querySelector('a')
        link.focus()
      }
    } else if (dismissalFocus.current) {
      dismissalFocus.current.focus()
    }
    dismissalFocus.current = null
    focusDesktopLink.current = false
  }, [isDesktop, openedFor, pathname])

  useLayoutEffect(() => {
    if (!menuOpen) return

    closeButtonRef.current.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <div className="flex min-h-full">
      {/* Mobile top bar */}
      <header
        inert={menuOpen ? '' : undefined}
        className={`fixed inset-x-0 top-0 z-30 h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur ${isDesktop ? 'hidden' : 'flex'}`}
      >
        <button
          type="button"
          ref={openerRef}
          onClick={() => setOpenedFor(pathname)}
          aria-label="Open navigation"
          aria-controls="app-navigation"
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
          onClick={dismissDrawer}
          aria-hidden="true"
        />
      )}

      {/* Sidebar / mobile drawer */}
      <aside
        id="app-navigation"
        ref={sidebarRef}
        inert={!isDesktop && !menuOpen ? '' : undefined}
        role={menuOpen ? 'dialog' : undefined}
        aria-modal={menuOpen ? true : undefined}
        aria-label={menuOpen ? 'Navigation' : undefined}
        onClick={keepDrawerFocus}
        onKeyDown={handleDrawerKeyDown}
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto border-r border-line bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Brand closeButtonRef={closeButtonRef} onClose={isDesktop ? undefined : dismissDrawer} />

        <nav className="flex flex-1 flex-col gap-0.5 p-3">
          <div className="px-2 pb-2 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">
            Navigation
          </div>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={handleCurrentToolSelection}
              className={({ isActive }) =>
                `relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-accent/10 font-semibold text-accent before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r before:bg-accent'
                    : 'font-medium text-ink-2 hover:bg-panel hover:text-ink'
                }`
              }
            >
              <span className="w-5 text-center text-base">{item.icon}</span>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line px-5 py-4 text-[11px] italic text-ink-3">
          <div>Built for runners &amp; triathletes</div>
          <div>Created by George Gesite</div>
        </div>
      </aside>

      {/* Main content */}
      <main
        ref={mainRef}
        tabIndex={-1}
        inert={menuOpen ? '' : undefined}
        className="min-w-0 flex-1 pt-14 lg:pt-0"
      >
        <div aria-hidden="true" className="grid-texture pointer-events-none fixed inset-0 z-0" />
        <div
          key={pathname}
          className="relative z-10 mx-auto w-full max-w-[900px] animate-fade-up px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          <Routes>
            <Route path={HOME.path} element={<Dashboard />} />
            {TOOLS.map(({ path, Page, title, icon }) => (
              <Route key={path} path={path} element={<Page title={title} icon={icon} />} />
            ))}
          </Routes>
        </div>
      </main>
    </div>
  )
}

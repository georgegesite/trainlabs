import { Link } from 'react-router-dom'

const TOOLS = [
  {
    to: '/pace',
    icon: '⏱',
    title: 'Pace Generator',
    desc: "Jack Daniels' formula — VDOT-based training paces for every intensity zone.",
    color: '#00e5a0',
  },
  {
    to: '/heart-rate',
    icon: '♥',
    title: 'Heart Rate Zones',
    desc: 'MyProCoach HR Zones for personalised aerobic & anaerobic zones.',
    color: '#f87171',
  },
  {
    to: '/tdee',
    icon: '🔥',
    title: 'TDEE Calculator',
    desc: 'Total Daily Energy Expenditure — fuelling your training and recovery.',
    color: '#fb923c',
  },
  {
    to: '/fueling',
    icon: '⛽',
    title: 'Fueling Calculator',
    desc: 'Hour-by-hour carbohydrate, sodium and fluid targets for cycling, running and swimming.',
    color: '#3b82f6',
  },
  {
    to: '/training',
    icon: '📋',
    title: 'Training Plan',
    desc: 'Structured weekly plans tailored to your goal race and fitness level.',
    color: '#fbbf24',
    badge: 'Coming Soon',
  },
  {
    to: '/strava',
    icon: '⚡',
    title: 'Strava Stats',
    desc: 'Connect your Strava account and visualise your training load over time.',
    color: '#fc4c02',
    badge: 'Coming Soon',
  },
]

export default function Dashboard() {
  return (
    <div>
      <header className="mb-8">
        <div className="mb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-accent">
          Welcome to
        </div>
        <h1 className="font-display text-4xl font-extrabold leading-none tracking-tight text-ink sm:text-5xl lg:text-[56px]">
          TrainLab
          <br />
          Training Hub
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-2 sm:text-[15px]">
          Your all-in-one toolkit for running and triathlon performance. Pick a
          tool below to get started.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <Link
            key={tool.to}
            to={tool.to}
            style={{ '--card-color': tool.color }}
            className="group relative flex flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-surface p-5 text-ink transition hover:-translate-y-0.5 hover:[border-color:var(--card-color)] sm:p-6"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-0.5 opacity-0 transition-opacity group-hover:opacity-100"
              style={{ backgroundColor: tool.color }}
            />
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-2xl leading-none">{tool.icon}</span>
              {tool.badge && (
                <span className="rounded-full border border-line bg-panel px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.1em] text-ink-3">
                  {tool.badge}
                </span>
              )}
            </div>
            <h3
              className="font-display text-xl font-bold tracking-[0.02em]"
              style={{ color: tool.color }}
            >
              {tool.title}
            </h3>
            <p className="flex-1 text-[13px] leading-relaxed text-ink-2">{tool.desc}</p>
            <div
              aria-hidden="true"
              className="-translate-x-1 text-lg opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
              style={{ color: tool.color }}
            >
              →
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

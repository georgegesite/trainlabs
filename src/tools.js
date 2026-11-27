import PaceGenerator from './pages/PaceGenerator.jsx'
import HeartRateZones from './pages/HeartRateZones.jsx'
import TDEECalculator from './pages/TDEECalculator.jsx'
import FuelingCalculator from './pages/FuelingCalculator.jsx'
import TrainingPlan from './pages/TrainingPlan.jsx'
import StravaStats from './pages/StravaStats.jsx'

export const TOOLS = [
  {
    path: '/pace',
    Page: PaceGenerator,
    icon: '⏱',
    title: 'Pace Generator',
    description: "Jack Daniels' formula — VDOT-based training paces for every intensity zone.",
    color: 'var(--color-accent)',
  },
  {
    path: '/heart-rate',
    Page: HeartRateZones,
    icon: '♥',
    title: 'Heart Rate Zones',
    description: 'MyProCoach HR Zones for personalised aerobic & anaerobic zones.',
    color: 'var(--color-red-soft)',
  },
  {
    path: '/tdee',
    Page: TDEECalculator,
    icon: '🔥',
    title: 'TDEE Calculator',
    description: 'Total Daily Energy Expenditure — fuelling your training and recovery.',
    color: 'var(--color-orange)',
  },
  {
    path: '/fueling',
    Page: FuelingCalculator,
    icon: '⛽',
    title: 'Fueling Calculator',
    description: 'Hour-by-hour carbohydrate, sodium and fluid targets for cycling, running and swimming.',
    color: 'var(--color-blue)',
  },
  {
    path: '/training',
    Page: TrainingPlan,
    icon: '📋',
    title: 'Training Plan',
    description: 'Structured weekly plans tailored to your goal race and fitness level.',
    color: 'var(--color-amber)',
    badge: 'Coming Soon',
  },
  {
    path: '/strava',
    Page: StravaStats,
    icon: '⚡',
    title: 'Strava Stats',
    description: 'Connect your Strava account and visualise your training load over time.',
    color: 'var(--color-strava)',
    badge: 'Coming Soon',
  },
]

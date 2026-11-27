import { useState } from 'react'
import CalculatorForm from '../components/CalculatorForm.jsx'
import {
  Card,
  Field,
  Label,
  PageHeader,
  Segment,
  SegmentedControl,
  Select,
  TextInput,
} from '../components/ui.jsx'

/**
 * TDEE Calculator
 * BMR: Mifflin-St Jeor equation (most accurate for general population)
 * TDEE: BMR × activity multiplier
 * Macro split options following standard performance nutrition guidelines
 */

const ACTIVITY_LEVELS = [
  { value: 1.2,   label: 'Sedentary',         desc: 'Little or no exercise' },
  { value: 1.375, label: 'Lightly Active',    desc: '1–3 days/week light exercise' },
  { value: 1.55,  label: 'Moderately Active', desc: '3–5 days/week moderate exercise' },
  { value: 1.725, label: 'Very Active',       desc: '6–7 days/week hard exercise' },
  { value: 1.9,   label: 'Extra Active',      desc: 'Very hard exercise + physical job' },
]

const GOALS = [
  { id: 'cut',      label: '🔻 Cut',         adj: -500, desc: 'Lose ~0.5kg/week' },
  { id: 'maintain', label: '⚖️ Maintain',    adj: 0,    desc: 'Maintain weight' },
  { id: 'bulk',     label: '📈 Bulk',        adj: 300,  desc: 'Lean gain ~0.25kg/week' },
  { id: 'perf',     label: '⚡ Performance', adj: 200,  desc: 'Optimise for endurance' },
]

function calcBMR(weight, height, age, sex) {
  // Mifflin-St Jeor
  const base = 10 * weight + 6.25 * height - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

function calcMacros(calories, goal) {
  // Endurance athlete macro ratios
  const ratios = {
    cut:      { p: 0.35, f: 0.25, c: 0.40 },
    maintain: { p: 0.25, f: 0.25, c: 0.50 },
    bulk:     { p: 0.25, f: 0.25, c: 0.50 },
    perf:     { p: 0.20, f: 0.25, c: 0.55 },
  }
  const r = ratios[goal]
  return {
    protein: Math.round((calories * r.p) / 4),
    fat:     Math.round((calories * r.f) / 9),
    carbs:   Math.round((calories * r.c) / 4),
  }
}

const OPTION_BASE =
  'rounded-lg border p-3 text-left transition'
const OPTION_ACTIVE = 'border-accent bg-accent/10 text-ink'
const OPTION_IDLE = 'border-line bg-panel text-ink-2 hover:border-ink-3'

export default function TDEECalculator({ title }) {
  const [weight, setWeight]   = useState('')
  const [height, setHeight]   = useState('')
  const [age, setAge]         = useState('')
  const [sex, setSex]         = useState('male')
  const [activity, setActivity] = useState(1.55)
  const [goal, setGoal]       = useState('maintain')
  const [unit, setUnit]       = useState('metric')  // metric | imperial
  const [results, setResults] = useState(null)
  const [error, setError]     = useState('')

  function calculate() {
    setError('')
    let wKg, hCm

    if (unit === 'metric') {
      wKg = parseFloat(weight)
      hCm = parseFloat(height)
    } else {
      wKg = parseFloat(weight) * 0.453592      // lbs → kg
      hCm = parseFloat(height) * 2.54          // inches → cm
    }

    const a = parseInt(age)

    if (!wKg || wKg < 30 || wKg > 300) { setError('Enter a valid weight.'); return }
    if (!hCm || hCm < 100 || hCm > 250) { setError('Enter a valid height.'); return }
    if (!a || a < 15 || a > 100)         { setError('Enter a valid age.'); return }

    const bmr  = calcBMR(wKg, hCm, a, sex)
    const tdee = Math.round(bmr * activity)
    const goalObj = GOALS.find(g => g.id === goal)
    const targetCal = tdee + goalObj.adj
    const macros = calcMacros(targetCal, goal)

    setResults({ bmr: Math.round(bmr), tdee, targetCal, macros, goalLabel: goalObj.label })
  }

  return (
    <div>
      <PageHeader
        title={title}
        description="Total Daily Energy Expenditure — know your calories to fuel training, recovery, and your goals."
      />

      <CalculatorForm
        onCalculate={calculate}
        submitLabel="Calculate TDEE"
        error={error}
        className="gap-6"
      >
        <SegmentedControl label="Unit system">
          <Segment active={unit === 'metric'} onClick={() => setUnit('metric')}>
            Metric (kg / cm)
          </Segment>
          <Segment active={unit === 'imperial'} onClick={() => setUnit('imperial')}>
            Imperial (lbs / in)
          </Segment>
        </SegmentedControl>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={`Weight (${unit === 'metric' ? 'kg' : 'lbs'})`}>
            <TextInput
              type="number"
              placeholder={unit === 'metric' ? '70' : '154'}
              value={weight}
              onChange={e => setWeight(e.target.value)}
            />
          </Field>
          <Field label={`Height (${unit === 'metric' ? 'cm' : 'inches'})`}>
            <TextInput
              type="number"
              placeholder={unit === 'metric' ? '175' : '69'}
              value={height}
              onChange={e => setHeight(e.target.value)}
            />
          </Field>
          <Field label="Age">
            <TextInput
              type="number"
              placeholder="30"
              value={age}
              onChange={e => setAge(e.target.value)}
            />
          </Field>
          <Field label="Biological Sex">
            <Select value={sex} onChange={e => setSex(e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
          </Field>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label as="span">Activity Level</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ACTIVITY_LEVELS.map(a => (
              <button
                key={a.value}
                type="button"
                onClick={() => setActivity(a.value)}
                aria-pressed={activity === a.value}
                className={`${OPTION_BASE} ${activity === a.value ? OPTION_ACTIVE : OPTION_IDLE}`}
              >
                <div className="font-display text-sm font-bold tracking-[0.04em]">
                  {a.label}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-3">{a.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label as="span">Goal</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GOALS.map(g => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGoal(g.id)}
                aria-pressed={goal === g.id}
                className={`${OPTION_BASE} ${goal === g.id ? OPTION_ACTIVE : OPTION_IDLE}`}
              >
                <div className="font-display text-sm font-bold tracking-[0.04em]">
                  {g.label}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-3">{g.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </CalculatorForm>

      {results && (
        <div className="mt-6 flex animate-fade-up flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card variant="inset" className="flex flex-col gap-1">
              <Label>BMR</Label>
              <div className="font-display text-3xl font-bold text-accent">
                {results.bmr}
                <span className="text-base font-normal text-ink-2"> kcal</span>
              </div>
              <div className="text-xs text-ink-3">Basal Metabolic Rate — calories at rest</div>
            </Card>
            <Card variant="inset" className="flex flex-col gap-1">
              <Label>TDEE</Label>
              <div className="font-display text-3xl font-bold text-blue">
                {results.tdee}
                <span className="text-base font-normal text-ink-2"> kcal</span>
              </div>
              <div className="text-xs text-ink-3">Total daily expenditure</div>
            </Card>
            <Card variant="inset" className="flex flex-col gap-1">
              <Label>Target {results.goalLabel}</Label>
              <div className="font-display text-3xl font-bold text-warn">
                {results.targetCal}
                <span className="text-base font-normal text-ink-2"> kcal</span>
              </div>
              <div className="text-xs text-ink-3">Adjusted for your goal</div>
            </Card>
          </div>

          <Card>
            <Label className="mb-4">Recommended Macros</Label>
            <div className="flex flex-col gap-3.5">
              {[
                { name: 'Carbs',   g: results.macros.carbs,   color: '#fbbf24', pct: results.macros.carbs * 4 },
                { name: 'Protein', g: results.macros.protein, color: '#34d399', pct: results.macros.protein * 4 },
                { name: 'Fat',     g: results.macros.fat,     color: '#fb923c', pct: results.macros.fat * 9 },
              ].map(m => {
                const pctLabel = Math.round(m.pct / results.targetCal * 100)
                return (
                  <div
                    key={m.name}
                    className="grid grid-cols-[64px_1fr_auto] items-center gap-3"
                  >
                    <div
                      className="font-display text-sm font-bold tracking-[0.04em]"
                      style={{ color: m.color }}
                    >
                      {m.name}
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-panel">
                      <div
                        className="h-full rounded-full transition-[width] duration-700"
                        style={{ width: `${pctLabel}%`, backgroundColor: m.color }}
                      />
                    </div>
                    <div className="text-sm text-ink">
                      <strong>{m.g}g</strong>
                      <span className="ml-1 text-xs text-ink-3">{pctLabel}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 border-t border-line pt-3.5 text-xs text-ink-3">
              Endurance-optimised split. Adjust protein if doing strength work.
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

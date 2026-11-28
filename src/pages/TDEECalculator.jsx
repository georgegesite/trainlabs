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
import { calculateTdeeResult, GOALS } from '../utils/tdeeResult.js'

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

const MACRO_COLORS = {
  carbs: 'var(--color-amber)',
  protein: 'var(--color-green)',
  fat: 'var(--color-orange)',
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
    const { result, error } = calculateTdeeResult({ weight, height, age, sex, activity, goal, unit })
    setError(error ?? '')
    if (result) setResults(result)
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
              {results.macros.map(({ id, name, grams, percent }) => {
                const color = MACRO_COLORS[id]
                return (
                  <div
                    key={id}
                    className="grid grid-cols-[64px_1fr_auto] items-center gap-3"
                  >
                    <div
                      className="font-display text-sm font-bold tracking-[0.04em]"
                      style={{ color }}
                    >
                      {name}
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-panel">
                      <div
                        className="h-full rounded-full transition-[width] duration-700"
                        style={{ width: `${percent}%`, backgroundColor: color }}
                      />
                    </div>
                    <div className="text-sm text-ink">
                      <strong>{grams}g</strong>
                      <span className="ml-1 text-xs text-ink-3">{percent}%</span>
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

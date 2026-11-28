import { useId, useState } from 'react'
import CalculatorForm from '../components/CalculatorForm.jsx'
import FuelingPlanDisplay from '../components/FuelingPlanDisplay.jsx'
import {
  DEFAULT_SODIUM_CONCENTRATION,
  EFFORTS,
  EFFORT_LABELS,
  FuelingValidationError,
  LIMITS,
  SPORTS,
  SPORT_LABELS,
  SWIM_LABELS,
  SWIM_TYPES,
  buildFuelingPlan,
  formatDuration,
} from '../utils/fueling.js'
import { formatFuelingPlanDisplay } from '../utils/fuelingPlanDisplay.js'
import {
  Card,
  Field,
  Label,
  PageHeader,
  Segment,
  SegmentedControl,
  TextInput,
} from '../components/ui.jsx'

function readOptionalNumber(input) {
  return input.value === '' && !input.validity.badInput ? null : input.valueAsNumber
}

function Metric({ label, value, unit, color, children }) {
  return (
    <Card variant="inset" className="flex flex-col gap-1">
      <Label>{label}</Label>
      <div className={`font-display text-3xl font-bold ${color}`}>
        {value}
        <span className="text-base font-normal text-ink-2"> {unit}</span>
      </div>
      {children}
    </Card>
  )
}

export default function FuelingCalculator({ title }) {
  const effortHintId = useId()
  const [sport, setSport] = useState('cycling')
  const [swimType, setSwimType] = useState('pool')
  const [effort, setEffort] = useState('moderate')
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const planDisplay = results && formatFuelingPlanDisplay(results)

  function calculate(form) {
    const { duration, sweatRate, sweatSodium } = form.elements

    try {
      const plan = buildFuelingPlan({
        sport,
        swimType,
        durationHours: duration.valueAsNumber,
        effort,
        sweatRate: readOptionalNumber(sweatRate),
        sweatSodium: readOptionalNumber(sweatSodium),
      })
      setResults(plan)
      setError('')
    } catch (validationError) {
      if (!(validationError instanceof FuelingValidationError)) throw validationError
      setResults(null)
      setError(validationError.message)
    }
  }

  return (
    <div>
      <PageHeader
        title={title}
        description="Hour-by-hour carbohydrate, sodium and fluid targets for cycling, running or swimming."
      />

      <CalculatorForm onCalculate={calculate} submitLabel="Build Fueling Plan" error={error}>
        <SegmentedControl label="Sport">
          {SPORTS.map((item) => (
            <Segment key={item.id} active={sport === item.id} onClick={() => setSport(item.id)}>
              {item.label}
            </Segment>
          ))}
        </SegmentedControl>

        {sport === 'swimming' && (
          <SegmentedControl label="Swim setting">
            {SWIM_TYPES.map((item) => (
              <Segment key={item.id} active={swimType === item.id} onClick={() => setSwimType(item.id)}>
                {item.label}
              </Segment>
            ))}
          </SegmentedControl>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Session duration (hours)" hint="Decimal hours, e.g. 1.5 = 1 h 30 min.">
            <TextInput
              name="duration"
              type="number"
              inputMode="decimal"
              min={LIMITS.durationMin}
              max={LIMITS.durationMax}
              step="0.25"
              placeholder="2"
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <Label as="span">Effort</Label>
            <SegmentedControl label="Effort" aria-describedby={effortHintId}>
              {EFFORTS.map((item) => (
                <Segment key={item.id} active={effort === item.id} onClick={() => setEffort(item.id)}>
                  {item.label}
                </Segment>
              ))}
            </SegmentedControl>
            <p id={effortHintId} className="text-xs leading-relaxed text-ink-3">
              Easy = conversational, Moderate = steady, Hard = race effort.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-panel/40">
          <button
            type="button"
            onClick={() => setAdvancedOpen((open) => !open)}
            aria-expanded={advancedOpen}
            aria-controls="advanced-sweat-panel"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <span>
              <span className="block font-display text-sm font-bold tracking-[0.04em] text-ink">
                Advanced: personal sweat data
              </span>
              <span className="mt-0.5 block text-xs text-ink-3">
                Optional — overrides the population defaults.
              </span>
            </span>
            <span aria-hidden="true" className="text-lg leading-none text-ink-2">
              {advancedOpen ? '−' : '+'}
            </span>
          </button>

          <div
            id="advanced-sweat-panel"
            hidden={!advancedOpen}
            className="grid grid-cols-1 gap-4 border-t border-line p-4 sm:grid-cols-2"
          >
            <Field
              label="Sweat rate (L/h)"
              hint="Weigh in before and after a 1 h session: 1 kg lost ≈ 1 L sweat. Add the fluid you drank before weighing."
            >
              <TextInput
                name="sweatRate"
                type="number"
                inputMode="decimal"
                min={LIMITS.sweatRateMin}
                max={LIMITS.sweatRateMax}
                step="0.1"
                placeholder="e.g. 1.2"
              />
            </Field>

            <Field
              label="Sweat sodium concentration (mg/L)"
              hint={`From a lab sweat test. Typical 500–1000 mg/L; use ${DEFAULT_SODIUM_CONCENTRATION} if unsure.`}
            >
              <TextInput
                name="sweatSodium"
                type="number"
                inputMode="decimal"
                min={LIMITS.sweatSodiumMin}
                max={LIMITS.sweatSodiumMax}
                step="10"
                placeholder="e.g. 900"
              />
            </Field>
          </div>
        </div>
      </CalculatorForm>

      {results && (
        <div className="mt-6 flex animate-fade-up flex-col gap-4">
          <Card variant="inset" className="flex flex-col gap-1.5">
            <Label>Session</Label>
            <div className="font-display text-xl font-bold tracking-tight text-ink">
              {[
                SPORT_LABELS[results.sport],
                SWIM_LABELS[results.swimType],
                formatDuration(results.durationHours),
                EFFORT_LABELS[results.effort],
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
            <p className="text-xs leading-relaxed text-ink-3">
              Starting estimates, not a prescription. Test this plan in training.
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Metric
              label="Carbohydrate"
              value={results.carb.perHour}
              unit="g/h"
              color="text-accent"
            >
              <div className="text-xs text-ink-3">
                {results.carb.lo === 0 && results.carb.hi === 0
                  ? 'No carbohydrate needed'
                  : `Guideline ${results.carb.lo}–${results.carb.hi} g/h`}
              </div>
              <div className="text-xs text-ink-3">
                {results.carb.kcalPerHour} kcal/h · {results.carb.total} g total
              </div>
            </Metric>

            <Metric
              label="Sodium"
              value={results.sodium.perHour}
              unit="mg/h"
              color="text-warn"
            >
              <div className="text-xs text-ink-3">
                {results.sodium.concentration} mg/L × {results.fluid.perHour} ml/h
              </div>
              <div className="text-xs text-ink-3">
                {results.sodium.total} mg total{results.sodium.capped ? ' · capped' : ''}
              </div>
            </Metric>

            <Metric
              label="Fluid"
              value={results.fluid.perHour}
              unit="ml/h"
              color="text-blue"
            >
              <div className="text-xs text-ink-3">
                {planDisplay.fluidTotalLitres} total
              </div>
              <div className="text-xs text-ink-3">
                {results.fluid.measured ? 'From your sweat test' : 'Population default'}
              </div>
            </Metric>
          </div>

          {results.warnings.length > 0 && (
            <div className="rounded-lg border border-warn/30 bg-warn/5 px-4 py-4 sm:px-5">
              <div className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-warn">
                Heads up
              </div>
              <ul className="mt-2 flex flex-col gap-1.5 text-xs leading-relaxed text-ink-2">
                {results.warnings.map((warning) => (
                  <li key={warning} className="flex gap-2">
                    <span aria-hidden="true" className="text-warn">
                      •
                    </span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <FuelingPlanDisplay {...planDisplay} />

          <Card>
            <Label className="mb-3">Plan notes</Label>
            <ul className="flex flex-col gap-2 text-xs leading-relaxed text-ink-2">
              {results.notes.map((note) => (
                <li key={note} className="flex gap-2">
                  <span aria-hidden="true" className="text-accent">
                    •
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card as="details">
            <summary className="cursor-pointer font-display text-sm font-bold uppercase tracking-[0.06em] text-ink-2 transition hover:text-ink">
              Safety: sodium, fluid and hyponatremia
            </summary>
            <div className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-ink-2">
              <p>
                Do not drink beyond thirst to the point of gaining weight during exercise; that is the
                main warning sign of exercise-associated hyponatremia (low blood sodium).
              </p>
              <p>
                Seek urgent medical care for headache, nausea, bloating, confusion or seizure during or
                after exercise.
              </p>
              <p>
                Salt capsules and tablets do not prevent hyponatremia and can encourage over-drinking.
              </p>
              <p>
                Kidney or heart disease, high blood pressure, pregnancy, or medication affecting sodium
                or fluid balance: talk to a clinician before following a high-sodium plan.
              </p>
              <p>
                If you get GI distress, reduce the concentration and volume, then step carbohydrate down.
              </p>
            </div>
          </Card>

          <Card as="details">
            <summary className="cursor-pointer font-display text-sm font-bold uppercase tracking-[0.06em] text-ink-2 transition hover:text-ink">
              Where these numbers come from
            </summary>
            <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-xs leading-relaxed text-ink-3">
              {results.sources.map((source) => (
                <li key={source.url}>
                  {source.label}{' '}
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent hover:underline"
                  >
                    Link
                  </a>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </div>
  )
}

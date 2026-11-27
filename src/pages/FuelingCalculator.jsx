import { useState } from 'react'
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
import {
  Button,
  Card,
  ErrorMsg,
  Field,
  Label,
  PageHeader,
  Segment,
  SegmentedControl,
  TextInput,
} from '../components/ui.jsx'

const litresFormatter = new Intl.NumberFormat('en', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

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

export default function FuelingCalculator() {
  const [sport, setSport] = useState('cycling')
  const [swimType, setSwimType] = useState('pool')
  const [duration, setDuration] = useState('')
  const [effort, setEffort] = useState('moderate')
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [sweatRate, setSweatRate] = useState('')
  const [sweatSodium, setSweatSodium] = useState('')
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const fluidTotalLitres = results && litresFormatter.format(results.fluid.total / 1000)

  function calculate() {
    try {
      const plan = buildFuelingPlan({
        sport,
        swimType,
        durationHours: parseFloat(duration),
        effort,
        sweatRate: sweatRate.trim() === '' ? null : parseFloat(sweatRate),
        sweatSodium: sweatSodium.trim() === '' ? null : parseFloat(sweatSodium),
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
        title="Fueling Calculator"
        description="Hour-by-hour carbohydrate, sodium and fluid targets for cycling, running or swimming."
      />

      <Card className="flex flex-col gap-5">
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
              type="number"
              inputMode="decimal"
              min={LIMITS.durationMin}
              max={LIMITS.durationMax}
              step="0.25"
              placeholder="2"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && calculate()}
            />
          </Field>

          <div className="flex flex-col gap-1.5">
            <Label as="span">Effort</Label>
            <SegmentedControl label="Effort">
              {EFFORTS.map((item) => (
                <Segment key={item.id} active={effort === item.id} onClick={() => setEffort(item.id)}>
                  {item.label}
                </Segment>
              ))}
            </SegmentedControl>
            <p className="text-xs leading-relaxed text-ink-3">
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

          {advancedOpen && (
            <div id="advanced-sweat-panel" className="grid grid-cols-1 gap-4 border-t border-line p-4 sm:grid-cols-2">
              <Field
                label="Sweat rate (L/h)"
                hint="Weigh in before and after a 1 h session: 1 kg lost ≈ 1 L sweat. Add the fluid you drank before weighing."
              >
                <TextInput
                  type="number"
                  inputMode="decimal"
                  min={LIMITS.sweatRateMin}
                  max={LIMITS.sweatRateMax}
                  step="0.1"
                  placeholder="e.g. 1.2"
                  value={sweatRate}
                  onChange={(e) => setSweatRate(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && calculate()}
                />
              </Field>

              <Field
                label="Sweat sodium concentration (mg/L)"
                hint={`From a lab sweat test. Typical 500–1000 mg/L; use ${DEFAULT_SODIUM_CONCENTRATION} if unsure.`}
              >
                <TextInput
                  type="number"
                  inputMode="decimal"
                  min={LIMITS.sweatSodiumMin}
                  max={LIMITS.sweatSodiumMax}
                  step="10"
                  placeholder="e.g. 900"
                  value={sweatSodium}
                  onChange={(e) => setSweatSodium(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && calculate()}
                />
              </Field>
            </div>
          )}
        </div>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <div>
          <Button onClick={calculate}>Build Fueling Plan</Button>
        </div>
      </Card>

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
                {fluidTotalLitres} L total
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

          <Card>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <Label>Hour-by-hour plan</Label>
              <span className="text-xs text-ink-3">
                {results.blocks.length} hour block{results.blocks.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Hourly carbohydrate, sodium and fluid targets
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    {['Hour', 'Carbs', 'Sodium', 'Fluid', 'Notes'].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="pb-2 pr-3 text-left font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2 last:pr-0"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {results.blocks.map((block) => (
                    <tr key={block.index}>
                      <td className="py-2.5 pr-3 align-top">
                        <div className="font-display text-sm font-bold text-ink">{block.label}</div>
                        <div className="text-[11px] text-ink-3">{block.time}</div>
                      </td>
                      <td className="py-2.5 pr-3 align-top text-ink">{block.carb} g</td>
                      <td className="py-2.5 pr-3 align-top text-ink">{block.sodium} mg</td>
                      <td className="py-2.5 pr-3 align-top text-ink">{block.fluid} ml</td>
                      <td className="py-2.5 align-top text-xs leading-relaxed text-ink-3">
                        {block.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-line">
                    <td className="pt-2.5 pr-3 font-display text-sm font-bold text-ink">
                      Session total
                    </td>
                    <td className="pt-2.5 pr-3 font-semibold text-ink">{results.carb.total} g</td>
                    <td className="pt-2.5 pr-3 font-semibold text-ink">{results.sodium.total} mg</td>
                    <td className="pt-2.5 pr-3 font-semibold text-ink">{results.fluid.total} ml</td>
                    <td className="pt-2.5 text-xs text-ink-3">
                      {fluidTotalLitres} L fluid
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex flex-col gap-2.5 sm:hidden">
              {results.blocks.map((block) => (
                <div key={block.index} className="rounded-lg border border-line bg-panel p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="font-display text-sm font-bold text-ink">{block.label}</div>
                      <div className="text-[11px] text-ink-3">{block.time}</div>
                    </div>
                    {block.hours < 1 && (
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-ink-3">
                        Partial
                      </span>
                    )}
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      { label: 'Carbs', value: `${block.carb} g` },
                      { label: 'Sodium', value: `${block.sodium} mg` },
                      { label: 'Fluid', value: `${block.fluid} ml` },
                    ].map((metric) => (
                      <div key={metric.label}>
                        <div className="text-[10px] uppercase tracking-[0.08em] text-ink-3">
                          {metric.label}
                        </div>
                        <div className="text-sm font-semibold text-ink">{metric.value}</div>
                      </div>
                    ))}
                  </div>

                  {block.note && (
                    <p className="mt-2 text-[11px] leading-relaxed text-ink-3">{block.note}</p>
                  )}
                </div>
              ))}

              <div className="rounded-lg border border-accent/30 bg-accent/5 p-3">
                <div className="font-display text-sm font-bold text-accent">Session total</div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Carbs', value: `${results.carb.total} g` },
                    { label: 'Sodium', value: `${results.sodium.total} mg` },
                    { label: 'Fluid', value: `${fluidTotalLitres} L` },
                  ].map((metric) => (
                    <div key={metric.label}>
                      <div className="text-[10px] uppercase tracking-[0.08em] text-ink-3">
                        {metric.label}
                      </div>
                      <div className="text-sm font-semibold text-ink">{metric.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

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

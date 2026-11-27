import { useState } from 'react'
import { calculateRaceResult, formatTrainingPaces, RACE_DISTANCES } from '../utils/jackDaniels.js'
import {
  Button,
  Card,
  ErrorMsg,
  Field,
  Label,
  PageHeader,
  Select,
  TextInput,
} from '../components/ui.jsx'

const ZONE_TEXT = [
  'text-[#60a5fa]',
  'text-[#34d399]',
  'text-[#fbbf24]',
  'text-[#fb923c]',
  'text-[#f87171]',
]

export default function PaceGenerator({ title }) {
  const [distance, setDistance] = useState('5K')
  const [timeInput, setTimeInput] = useState('')
  const [unit, setUnit] = useState('km')
  const [raceResult, setRaceResult] = useState(null)
  const [error, setError] = useState('')

  function calculate() {
    const result = calculateRaceResult(distance, timeInput)
    setError(result.error ?? '')
    if (!result.error) setRaceResult(result)
  }

  return (
    <div>
      <PageHeader
        title={title}
        description="Enter a recent race result to calculate your VDOT and Jack Daniels training paces."
      />

      <Card className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Race Distance">
            <Select value={distance} onChange={(e) => setDistance(e.target.value)}>
              {RACE_DISTANCES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
          </Field>

          <Field label="Finish Time">
            <TextInput
              type="text"
              inputMode="numeric"
              placeholder={distance === '1 Mile' ? 'mm:ss' : 'h:mm:ss'}
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && calculate()}
            />
          </Field>

          <Field label="Pace Unit">
            <Select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="km">per km</option>
              <option value="mile">per mile</option>
            </Select>
          </Field>
        </div>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <div>
          <Button onClick={calculate}>Calculate Paces</Button>
        </div>
      </Card>

      {raceResult && (
        <div className="mt-6 flex animate-fade-up flex-col gap-4">
          <Card variant="inset" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <div className="shrink-0">
              <Label>Estimated VDOT</Label>
              <div className="font-display text-3xl font-bold tracking-tight text-accent">
                {raceResult.vdot}
              </div>
            </div>
            <p className="text-[13px] leading-relaxed text-ink-2 sm:flex-1">
              VDOT represents your current aerobic fitness. Higher = better.
            </p>
          </Card>

          <Card>
            <Label className="mb-3">Training Pace Zones</Label>
            <div className="divide-y divide-line">
              <div className="hidden grid-cols-[110px_1fr_1fr_1.5fr] gap-3 px-3 py-2 sm:grid">
                {['Zone', 'Slow end', 'Fast end', 'Purpose'].map((heading) => (
                  <span
                    key={heading}
                    className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2"
                  >
                    {heading}
                  </span>
                ))}
              </div>

              {formatTrainingPaces(raceResult, unit).map((z, i) => (
                <div
                  key={z.key}
                  className="grid grid-cols-2 items-center gap-x-3 gap-y-1 px-3 py-3 sm:grid-cols-[110px_1fr_1fr_1.5fr] sm:gap-3"
                >
                  <span
                    className={`font-display text-xs font-bold tracking-[0.04em] ${ZONE_TEXT[i]}`}
                  >
                    {z.label}
                  </span>

                  {/* Mobile: one combined pace cell */}
                  <span className="text-right font-mono text-sm font-semibold text-ink sm:hidden">
                    {z.fast ? `${z.slow}–${z.fast}` : z.slow} /{unit}
                  </span>

                  {/* Desktop: slow / fast columns */}
                  <span className="hidden font-mono text-sm font-semibold text-ink sm:block">
                    {z.slow} /{unit}
                  </span>
                  <span className="hidden font-mono text-sm font-semibold text-ink sm:block">
                    {z.fast && `${z.fast} /${unit}`}
                  </span>

                  <p className="col-span-2 text-xs leading-relaxed text-ink-2 sm:col-span-1">
                    {z.desc}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

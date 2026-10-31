import { useState } from 'react'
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

const ZONES = [
  { id: 1, label: 'Zone 1', name: 'Easy',             lo: 0.68, hi: 0.73, color: '#60a5fa', desc: 'Active recovery. Very light effort. Use for warm-up, cool-down, easy days.' },
  { id: 2, label: 'Zone 2', name: 'Steady',           lo: 0.73, hi: 0.80, color: '#34d399', desc: 'Fat-burning zone. Conversational effort. Foundation of aerobic fitness.' },
  { id: 3, label: 'Zone 3', name: 'Moderately Hard',  lo: 0.80, hi: 0.87, color: '#fbbf24', desc: 'Comfortably hard. Tempo / marathon pace effort. Builds aerobic capacity.' },
  { id: 4, label: 'Zone 4', name: 'Hard',             lo: 0.87, hi: 0.93, color: '#fb923c', desc: 'Hard effort. Lactate threshold training. Race pace for 10K–half marathon.' },
  { id: 5, label: 'Zone 5', name: 'Max Effort',       lo: 0.93, hi: 1.00, color: '#f87171', desc: 'Maximum effort. Short intervals. Neuromuscular & VO2max development.' },
]

function estimateHRmax(age) {
  // Nes (or HUNT) formula : HRmax = 211 − 0.64 × age (more accurate than 220-age)
  return Math.round(211 - 0.64 * age)
}

export default function HeartRateZones() {
  const [age, setAge]           = useState('')
  const [hrMax, setHrMax]       = useState('')
  const [useEstimate, setUseEstimate] = useState(true)
  const [results, setResults]   = useState(null)
  const [error, setError]       = useState('')

  function calculate() {
    setError('')
    let max
    if (useEstimate) {
      const a = parseInt(age)
      if (!a || a < 10 || a > 100) { setError('Enter a valid age (10–100).'); return }
      max = estimateHRmax(a)
    } else {
      max = parseInt(hrMax)
      if (!max || max < 100 || max > 230) { setError('Enter a valid HRmax (100–230 bpm).'); return }
    }
    setResults({ hrMax: max, zones: ZONES.map(z => ({
      ...z,
      bpmLo: Math.round(max * z.lo),
      bpmHi: Math.round(max * z.hi),
    })) })
  }

  return (
    <div>
      <PageHeader
        title="Heart Rate Zones"
        description="Use this simple calculator to estimate your heart rate training zones based on your age, or enter your exact maximal heart rate if you know it."
      />

      <Card className="flex flex-col gap-5">
        <SegmentedControl label="HRmax input method">
          <Segment active={useEstimate} onClick={() => setUseEstimate(true)}>
            Estimate from Age
          </Segment>
          <Segment active={!useEstimate} onClick={() => setUseEstimate(false)}>
            Enter HRmax Directly
          </Segment>
        </SegmentedControl>

        <div className="max-w-xs">
          {useEstimate ? (
            <Field
              label="Your Age"
              hint="Uses Nes (or HUNT) formula: HRmax = 211 − 0.64 × age"
            >
              <TextInput
                type="number"
                placeholder="e.g. 32"
                value={age}
                onChange={e => setAge(e.target.value)}
                min={10}
                max={100}
              />
            </Field>
          ) : (
            <Field
              label="Measured HRmax (bpm)"
              hint="Use your highest recorded heart rate from a hard effort or lab test."
            >
              <TextInput
                type="number"
                placeholder="e.g. 185"
                value={hrMax}
                onChange={e => setHrMax(e.target.value)}
                min={100}
                max={230}
              />
            </Field>
          )}
        </div>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <div>
          <Button onClick={calculate}>Calculate Zones</Button>
        </div>
      </Card>

      {results && (
        <div className="mt-6 flex animate-fade-up flex-col gap-4">
          <Card variant="inset" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Label>Your HRmax</Label>
            <div className="font-display text-3xl font-bold text-accent">
              {results.hrMax}
              <span className="ml-1.5 text-xl font-normal text-ink-2">bpm</span>
            </div>
          </Card>

          <div className="flex flex-col gap-2.5">
            {results.zones.map(z => (
              <div
                key={z.id}
                className="rounded-lg border border-l-[3px] border-line bg-surface p-4 transition hover:bg-panel sm:grid sm:grid-cols-[130px_1fr_96px_1.3fr] sm:items-center sm:gap-4"
                style={{ borderLeftColor: z.color }}
              >
                <div className="flex items-baseline justify-between gap-2 sm:block">
                  <div>
                    <div
                      className="font-display text-sm font-bold uppercase tracking-[0.06em]"
                      style={{ color: z.color }}
                    >
                      {z.label}
                    </div>
                    <div className="mt-0.5 text-[13px] text-ink-2">{z.name}</div>
                  </div>

                  {/* Mobile: bpm range sits next to the zone name */}
                  <div className="text-right sm:hidden">
                    <span
                      className="font-display text-lg font-bold"
                      style={{ color: z.color }}
                    >
                      {z.bpmLo}–{z.bpmHi}
                    </span>
                    <span className="ml-1 text-[11px] uppercase tracking-[0.08em] text-ink-3">
                      bpm
                    </span>
                  </div>
                </div>

                <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-panel sm:mt-0">
                  <div
                    className="absolute h-full rounded-full opacity-[0.85]"
                    style={{
                      width: `${(z.hi - z.lo) * 100 * 2}%`,
                      left: `${(z.lo - 0.5) * 100 * 2}%`,
                      backgroundColor: z.color,
                    }}
                  />
                </div>

                <div className="hidden sm:block">
                  <span
                    className="block font-display text-lg font-bold"
                    style={{ color: z.color }}
                  >
                    {z.bpmLo}–{z.bpmHi}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.08em] text-ink-3">
                    bpm
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-2 sm:mt-0">{z.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

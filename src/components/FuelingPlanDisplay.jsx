import { Card, Label } from './ui.jsx'

function MetricGrid({ quantities }) {
  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      {quantities.map(({ key, label, value }) => (
        <div key={key}>
          <div className="text-[10px] uppercase tracking-[0.08em] text-ink-3">{label}</div>
          <div className="text-sm font-semibold text-ink">{value}</div>
        </div>
      ))}
    </div>
  )
}

function HourBlockTable({ blocks, totals, fluidTotalLitres }) {
  const headings = ['Hour', ...totals.quantities.map(({ label }) => label), 'Notes']

  return (
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Hourly carbohydrate, sodium and fluid targets
        </caption>
        <thead>
          <tr className="border-b border-line">
            {headings.map((heading) => (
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
          {blocks.map((block) => (
            <tr key={block.index}>
              <td className="py-2.5 pr-3 align-top">
                <div className="font-display text-sm font-bold text-ink">{block.label}</div>
                <div className="text-[11px] text-ink-3">{block.time}</div>
              </td>
              {block.quantities.map(({ key, value }) => (
                <td key={key} className="py-2.5 pr-3 align-top text-ink">{value}</td>
              ))}
              <td className="py-2.5 align-top text-xs leading-relaxed text-ink-3">
                {block.note ?? '—'}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line">
            <td className="pt-2.5 pr-3 font-display text-sm font-bold text-ink">
              {totals.label}
            </td>
            {totals.quantities.map(({ key, value }) => (
              <td key={key} className="pt-2.5 pr-3 font-semibold text-ink">{value}</td>
            ))}
            <td className="pt-2.5 text-xs text-ink-3">
              {fluidTotalLitres} fluid
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function HourBlockCards({ blocks, totals }) {
  return (
    <div className="flex flex-col gap-2.5 sm:hidden">
      {blocks.map((block) => (
        <div key={block.index} className="rounded-lg border border-line bg-panel p-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="font-display text-sm font-bold text-ink">{block.label}</div>
              <div className="text-[11px] text-ink-3">{block.time}</div>
            </div>
            {block.partial && (
              <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-ink-3">
                Partial
              </span>
            )}
          </div>

          <MetricGrid quantities={block.quantities} />

          {block.note && (
            <p className="mt-2 text-[11px] leading-relaxed text-ink-3">{block.note}</p>
          )}
        </div>
      ))}

      <div className="rounded-lg border border-accent/30 bg-accent/5 p-3">
        <div className="font-display text-sm font-bold text-accent">{totals.label}</div>
        <MetricGrid quantities={totals.mobileQuantities} />
      </div>
    </div>
  )
}

export default function FuelingPlanDisplay({ blocks, totals, fluidTotalLitres }) {
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <Label>Hour-by-hour plan</Label>
        <span className="text-xs text-ink-3">
          {blocks.length} hour block{blocks.length === 1 ? '' : 's'}
        </span>
      </div>

      <HourBlockTable blocks={blocks} totals={totals} fluidTotalLitres={fluidTotalLitres} />
      <HourBlockCards blocks={blocks} totals={totals} />
    </Card>
  )
}

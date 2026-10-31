import { Card, Label } from './ui.jsx'

export default function ComingSoonCard({ icon, title, features }) {
  return (
    <Card className="flex max-w-[520px] flex-col gap-3">
      <div className="text-[40px] leading-none">{icon}</div>
      <Label className="tracking-[0.14em] text-warn">In Development</Label>
      <h2 className="font-display text-2xl font-extrabold text-ink sm:text-[28px]">
        {title}
      </h2>
      <p className="text-sm text-ink-2">
        This feature is actively being built. Here's what's planned:
      </p>
      <ul className="mt-2 flex flex-col gap-2.5">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2.5 text-sm text-ink-2">
            <span className="font-bold text-accent">✓</span>
            {feature}
          </li>
        ))}
      </ul>
    </Card>
  )
}

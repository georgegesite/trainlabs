import { cloneElement, useId } from 'react'

/**
 * Small shared UI primitives. Everything is styled with Tailwind utilities so
 * pages never need their own stylesheet.
 */

const LABEL_STYLES =
  'font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2'

export function PageHeader({ title, description }) {
  return (
    <header className="mb-6 sm:mb-8">
      <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-4xl lg:text-[42px]">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-2 sm:text-[15px]">
          {description}
        </p>
      )}
    </header>
  )
}

export function Label({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`${LABEL_STYLES} ${className}`} {...props} />
}

export function Card({ as: Tag = 'div', variant = 'default', className = '', ...props }) {
  const styles =
    variant === 'inset'
      ? 'rounded-lg border border-line bg-panel px-4 py-4 sm:px-5'
      : 'rounded-2xl border border-line bg-surface p-5 sm:p-6'

  return <Tag className={`${styles} ${className}`} {...props} />
}

export function Field({ label, hint, children, className = '' }) {
  const fieldId = useId()
  const controlId = children.props.id ?? fieldId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const description = [children.props['aria-describedby'], hintId].filter(Boolean).join(' ')

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <Label as="label" htmlFor={controlId}>{label}</Label>
      {cloneElement(children, { id: controlId, 'aria-describedby': description || undefined })}
      {hint && <p id={hintId} className="text-xs leading-relaxed text-ink-3">{hint}</p>}
    </div>
  )
}

const CONTROL_STYLES =
  'w-full rounded-lg border border-line bg-panel px-3.5 py-2.5 text-[15px] text-ink outline-none transition placeholder:text-ink-3 focus:border-accent focus:ring-[3px] focus:ring-accent/20'

export function TextInput({ className = '', ...props }) {
  return <input className={`${CONTROL_STYLES} ${className}`} {...props} />
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${CONTROL_STYLES} cursor-pointer ${className}`} {...props}>
      {children}
    </select>
  )
}

export function Button({ variant = 'primary', className = '', ...props }) {
  const styles =
    variant === 'ghost'
      ? 'border border-line text-ink-2 hover:border-accent hover:text-accent'
      : 'bg-accent text-black hover:bg-accent-2'

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-6 py-2.5 font-display text-sm font-bold uppercase tracking-[0.06em] transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  )
}

export function ErrorMsg({ children }) {
  // Keep the live region mounted before the first error arrives.
  const className = children
    ? 'rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[13px] text-danger'
    : 'sr-only'

  return (
    <p role="alert" className={className}>
      {children}
    </p>
  )
}

export function SegmentedControl({ label, className = '', children, ...props }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex flex-wrap gap-1 rounded-lg bg-panel p-1 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function Segment({ active, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`rounded-md px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.04em] transition sm:px-4 sm:text-[13px] ${
        active ? 'bg-surface text-accent' : 'text-ink-2 hover:text-ink'
      } ${className}`}
      {...props}
    />
  )
}

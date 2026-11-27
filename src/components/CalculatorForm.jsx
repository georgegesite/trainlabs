import { useState } from 'react'
import { Button, Card, ErrorMsg } from './ui.jsx'

export default function CalculatorForm({
  onCalculate,
  submitLabel,
  error,
  className = 'gap-5',
  children,
}) {
  const [submissionCount, setSubmissionCount] = useState(0)

  function handleSubmit(event) {
    event.preventDefault()
    onCalculate(event.currentTarget)
    setSubmissionCount((count) => count + 1)
  }

  // Route constraint failures through the calculator's validation messages.
  return (
    <Card as="form" noValidate onSubmit={handleSubmit} className={`flex flex-col ${className}`}>
      {children}
      <ErrorMsg>
        {/* Refresh the message on each failed submission for the mounted live region. */}
        {error && <span key={submissionCount}>{error}</span>}
      </ErrorMsg>
      <div>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </Card>
  )
}

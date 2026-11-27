import { Button, Card, ErrorMsg } from './ui.jsx'

export default function CalculatorForm({
  onCalculate,
  submitLabel,
  error,
  className = 'gap-5',
  children,
}) {
  function handleSubmit(event) {
    event.preventDefault()
    onCalculate(event.currentTarget)
  }

  // Route constraint failures through the calculator's validation messages.
  return (
    <Card as="form" noValidate onSubmit={handleSubmit} className={`flex flex-col ${className}`}>
      {children}
      <ErrorMsg>{error}</ErrorMsg>
      <div>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </Card>
  )
}

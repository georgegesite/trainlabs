import ComingSoonCard from '../components/ComingSoonCard.jsx'
import { PageHeader } from '../components/ui.jsx'

export default function TrainingPlan() {
  return (
    <div>
      <PageHeader
        title="Training Plan"
        description="Structured weekly plans tailored to your goal race and current fitness."
      />
      <ComingSoonCard
        icon="📋"
        title="Training Plan Generator"
        features={[
          'Goal race selector (5K, 10K, HM, Marathon, Sprint Tri, Olympic, 70.3)',
          'Current fitness level assessment',
          'Auto-generated weekly periodised plan',
          'Integrates with your VDOT and HR zones',
          'PDF export for offline use',
        ]}
      />
    </div>
  )
}

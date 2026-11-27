import ComingSoonCard from '../components/ComingSoonCard.jsx'
import { PageHeader } from '../components/ui.jsx'

export default function StravaStats({ title, icon }) {
  return (
    <div>
      <PageHeader
        title={title}
        description="Connect Strava to visualise your training load, trends, and performance over time."
      />
      <ComingSoonCard
        icon={icon}
        title="Strava Integration"
        features={[
          'OAuth2 connect with Strava',
          'Weekly / monthly training load charts',
          'Pace trend over time by activity type',
          'Fitness & Fatigue (CTL/ATL) model',
          'Best efforts and PRs dashboard',
        ]}
      />
    </div>
  )
}

export const GOALS = [
  {
    id: 'cut',
    label: '🔻 Cut',
    adjustment: -500,
    desc: 'Lose ~0.5kg/week',
    ratios: { carbs: 0.40, protein: 0.35, fat: 0.25 },
  },
  {
    id: 'maintain',
    label: '⚖️ Maintain',
    adjustment: 0,
    desc: 'Maintain weight',
    ratios: { carbs: 0.50, protein: 0.25, fat: 0.25 },
  },
  {
    id: 'bulk',
    label: '📈 Bulk',
    adjustment: 300,
    desc: 'Lean gain ~0.25kg/week',
    ratios: { carbs: 0.50, protein: 0.25, fat: 0.25 },
  },
  {
    id: 'perf',
    label: '⚡ Performance',
    adjustment: 200,
    desc: 'Optimise for endurance',
    ratios: { carbs: 0.55, protein: 0.20, fat: 0.25 },
  },
]

const MACRONUTRIENTS = [
  { id: 'carbs', name: 'Carbs', caloriesPerGram: 4 },
  { id: 'protein', name: 'Protein', caloriesPerGram: 4 },
  { id: 'fat', name: 'Fat', caloriesPerGram: 9 },
]

export function calculateTdeeResult({ weight, height, age, sex, activity, goal, unit }) {
  const isMetric = unit === 'metric'
  const weightKg = parseFloat(weight) * (isMetric ? 1 : 0.453592)
  const heightCm = parseFloat(height) * (isMetric ? 1 : 2.54)
  const ageYears = parseInt(age)

  if (!weightKg || weightKg < 30 || weightKg > 300) return { error: 'Enter a valid weight.' }
  if (!heightCm || heightCm < 100 || heightCm > 250) return { error: 'Enter a valid height.' }
  if (!ageYears || ageYears < 15 || ageYears > 100) return { error: 'Enter a valid age.' }

  // Mifflin-St Jeor
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears
  const bmr = sex === 'male' ? base + 5 : base - 161
  const tdee = Math.round(bmr * activity)
  const { adjustment, label: goalLabel, ratios } = GOALS.find(option => option.id === goal)
  const targetCal = tdee + adjustment

  if (targetCal <= 0) {
    return { error: 'The calorie target is zero or below. Check your inputs or choose another goal.' }
  }

  const macros = MACRONUTRIENTS.map(({ id, name, caloriesPerGram }) => {
    const grams = Math.round(targetCal * ratios[id] / caloriesPerGram)
    const percent = Math.round(grams * caloriesPerGram / targetCal * 100)
    return { id, name, grams, percent }
  })

  return { result: { bmr: Math.round(bmr), tdee, targetCal, macros, goalLabel } }
}

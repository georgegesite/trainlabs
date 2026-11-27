/**
 * Fueling — carbohydrate, sodium and fluid targets for a Session.
 *
 * Targets are starting estimates, not prescriptions. The tables below follow
 * ACSM/AND/DC 2016 carbohydrate guidance, Jeukendrup's multiple-transportable
 * carbohydrate work, and Baker/Lara sweat-sodium data. Full citations are
 * exported as SOURCES and shown in the UI.
 */

export const SPORTS = [
  { id: 'cycling', label: 'Cycling' },
  { id: 'running', label: 'Running' },
  { id: 'swimming', label: 'Swimming' },
]

export const SWIM_TYPES = [
  { id: 'pool', label: 'Pool' },
  { id: 'open-water', label: 'Open water' },
]

export const EFFORTS = [
  { id: 'easy', label: 'Easy', desc: 'Conversational' },
  { id: 'moderate', label: 'Moderate', desc: 'Steady' },
  { id: 'hard', label: 'Hard', desc: 'Race effort' },
]

export const SPORT_LABELS = Object.fromEntries(SPORTS.map((s) => [s.id, s.label]))
export const SWIM_LABELS = Object.fromEntries(SWIM_TYPES.map((s) => [s.id, s.label]))
export const EFFORT_LABELS = Object.fromEntries(EFFORTS.map((e) => [e.id, e.label]))

export const DEFAULT_SODIUM_CONCENTRATION = 900 // mg/L
export const SODIUM_RATE_CAP = 1500 // mg/h
export const DRINK_CONCENTRATION_CAP = 1000 // mg/L
export const CARB_KCAL_PER_GRAM = 4

export const LIMITS = {
  durationMin: 0.25,
  durationMax: 12,
  sweatRateMin: 0.2,
  sweatRateMax: 3.0,
  sweatSodiumMin: 200,
  sweatSodiumMax: 2000,
}

// Duration bands. The 45–75 min and 1–2.5 h guideline rows overlap, so the
// longer-session band wins from 1 h onward.
const CARB_BANDS = [
  { max: 0.75, lo: 0, hi: 0, label: 'Under 45 min' },
  { max: 1, lo: 0, hi: 30, label: '45–60 min' },
  { max: 2.5, lo: 30, hi: 60, label: '1–2.5 h' },
  { max: 3, lo: 60, hi: 90, label: '2.5–3 h' },
  { max: Infinity, lo: 60, hi: 90, label: '3 h+' },
]

// How far into the guideline band each Effort sits.
const CARB_FRACTIONS = {
  cycling: { easy: 0, moderate: 0.5, hard: 1 },
  running: { easy: 0, moderate: 0.25, hard: 0.5 },
  'open-water': { easy: 0, moderate: 0.5, hard: 1 },
}

const POOL_CARB = { easy: 0, moderate: 15, hard: 30 }

const SWIM_FEED_GUIDANCE = {
  pool: {
    block: 'Feed at the wall between sets.',
    session: 'No intake while swimming. Take Rest-interval feeds at the wall between sets, and fuel before and after.',
  },
  'open-water': {
    block: 'Feed at the pontoon or boat.',
    session: 'Feeds happen at a pontoon or support boat; practise grabbing and consuming them.',
  },
}

const FLUID_DEFAULTS = {
  cycling: { easy: 400, moderate: 600, hard: 800 },
  running: { easy: 400, moderate: 550, hard: 700 },
  pool: { easy: 300, moderate: 400, hard: 500 },
  'open-water': { easy: 400, moderate: 600, hard: 800 },
}

export const SOURCES = [
  {
    label: 'Thomas DT, Erdman KA, Burke LM. Nutrition and Athletic Performance (ACSM/AND/DC). Med Sci Sports Exerc. 2016.',
    url: 'https://doi.org/10.1249/MSS.0000000000000852',
  },
  {
    label: 'Sawka MN, et al. Exercise and Fluid Replacement (ACSM position stand). Med Sci Sports Exerc. 2007.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/17277604/',
  },
  {
    label: 'Jeukendrup AE. A Step Towards Personalized Sports Nutrition. Sports Med. 2014.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807/',
  },
  {
    label: 'Podlogar T, Wallis GA. New Horizons in Carbohydrate Research. Sports Med. 2022.',
    url: 'https://doi.org/10.1007/s40279-022-01757-1',
  },
  {
    label: 'Baker LB. Sweating Rate and Sweat Sodium Concentration in Athletes. Sports Med. 2017.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5371639/',
  },
  {
    label: 'Baker LB, et al. Normative data for sweating rate and sweat sodium. J Sports Sci. 2019.',
    url: 'https://doi.org/10.1080/02640414.2019.1633159',
  },
  {
    label: 'Lara B, et al. Interindividual variability in sweat electrolyte concentration in marathoners. J Int Soc Sports Nutr. 2016.',
    url: 'https://doi.org/10.1186/s12970-016-0141-z',
  },
  {
    label: 'Pfeiffer B, et al. Nutritional intake and gastrointestinal problems during competitive endurance events. Med Sci Sports Exerc. 2012.',
    url: 'https://doi.org/10.1249/MSS.0b013e31822dc809',
  },
  {
    label: 'Shaw G, et al. Nutrition for Swimming. Int J Sport Nutr Exerc Metab. 2014.',
    url: 'https://doi.org/10.1123/ijsnem.2014-0015',
  },
  {
    label: 'Hew-Butler T, et al. Second International Exercise-Associated Hyponatremia Consensus. Clin J Sport Med. 2008.',
    url: 'https://journals.lww.com/cjsportsmed/fulltext/2008/03000/statement_of_the_second_international.2.aspx',
  },
]

function roundTo(value, step) {
  return Math.round(value / step) * step
}

function carbFor(profile, durationHours, effort) {
  if (profile === 'pool') {
    if (durationHours < 1) {
      return { lo: 0, hi: 0, perHour: 0, label: 'Under 1 h' }
    }
    return { lo: 0, hi: 30, perHour: POOL_CARB[effort], label: '1 h+' }
  }

  const band = CARB_BANDS.find((item) => durationHours < item.max) ?? CARB_BANDS[CARB_BANDS.length - 1]
  const fraction = CARB_FRACTIONS[profile][effort]
  const perHour = roundTo(band.lo + (band.hi - band.lo) * fraction, 5)

  return { lo: band.lo, hi: band.hi, perHour, label: band.label }
}

function formatClock(hours) {
  const totalMinutes = Math.round(hours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h}:${String(m).padStart(2, '0')}`
}

export function formatDuration(hours) {
  const totalMinutes = Math.round(hours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  if (h > 0 && m > 0) return `${h} h ${m} min`
  if (h > 0) return `${h} h`
  return `${m} min`
}

export class FuelingValidationError extends Error {}

function validateFuelingInput({ sport, swimType, durationHours, effort, sweatRate, sweatSodium }) {
  if (!SPORTS.some(({ id }) => id === sport)) {
    return 'Choose a sport.'
  }

  if (!EFFORTS.some(({ id }) => id === effort)) {
    return 'Choose an effort.'
  }

  if (sport === 'swimming' && !SWIM_TYPES.some(({ id }) => id === swimType)) {
    return 'Choose a swim setting for Swimming.'
  }

  if (
    !Number.isFinite(durationHours) ||
    durationHours < LIMITS.durationMin ||
    durationHours > LIMITS.durationMax ||
    !Number.isInteger(durationHours * 4)
  ) {
    return 'Enter a duration between 0.25 and 12 hours in 0.25-hour steps.'
  }

  if (
    sweatRate != null &&
    (!Number.isFinite(sweatRate) || sweatRate < LIMITS.sweatRateMin || sweatRate > LIMITS.sweatRateMax)
  ) {
    return 'Sweat rate must be between 0.2 and 3.0 L/h, or left blank.'
  }

  if (
    sweatSodium != null &&
    (!Number.isFinite(sweatSodium) ||
      sweatSodium < LIMITS.sweatSodiumMin ||
      sweatSodium > LIMITS.sweatSodiumMax)
  ) {
    return 'Sweat sodium must be between 200 and 2000 mg/L, or left blank.'
  }

  return ''
}

function buildBlocks({ durationHours, carbPerHour, sodiumPerHour, fluidPerHour }) {
  const blocks = []
  const cumulative = { carb: 0, sodium: 0, fluid: 0 }
  let remaining = durationHours
  let start = 0
  let index = 1

  while (remaining > 1e-9) {
    const hours = Math.min(1, remaining)
    const carb = Math.round(carbPerHour * hours)
    const sodium = roundTo(sodiumPerHour * hours, 10)
    const fluid = roundTo(fluidPerHour * hours, 10)

    cumulative.carb += carb
    cumulative.sodium += sodium
    cumulative.fluid += fluid

    blocks.push({
      index,
      hours,
      start,
      end: start + hours,
      label: `Hour ${index}`,
      time: `${formatClock(start)}–${formatClock(start + hours)}`,
      carb,
      sodium,
      fluid,
      cumulative: { ...cumulative },
      note: '',
    })

    start += hours
    remaining -= hours
    index += 1
  }

  return blocks
}

function blockNote(block, plan, swimGuidance) {
  const notes = []

  if (block.index === 1 && plan.carb.perHour > 0 && plan.sport !== 'swimming') {
    notes.push('Start fueling in the first 30 min.')
  }
  if (block.hours < 1) {
    notes.push('Partial hour — pro-rated.')
  }
  if (plan.carb.perHour === 0) {
    notes.push('No carbohydrate needed.')
  }
  if (swimGuidance && plan.carb.perHour > 0) {
    notes.push(swimGuidance.block)
  }
  if (plan.carb.perHour >= 60) {
    notes.push('Use glucose + fructose.')
  }

  return notes.join(' ')
}

function buildNotes(plan, swimGuidance) {
  const notes = []

  if (plan.sport === 'cycling') {
    notes.push('Bottles and solid food are practical on the bike.')
  }
  if (plan.sport === 'running') {
    notes.push('Gels, chews and drink are easier to tolerate than solids while running.')
  }
  if (swimGuidance) {
    notes.push(swimGuidance.session)
  }

  notes.push('Pre-session food (1–3 h before) is not included in these hourly totals.')

  if (plan.carb.perHour >= 60) {
    notes.push(
      'At 60 g/h or more, use multiple transportable carbohydrates (glucose + fructose) and build up gradually.'
    )
  }
  if (plan.fluid.measured || plan.sodium.measured) {
    notes.push('Personalized with your sweat-test values.')
  }
  if (plan.sodium.concentration > DRINK_CONCENTRATION_CAP) {
    notes.push(
      'Your sweat sodium is above 1000 mg/L: keep drink concentration at or below 1000 mg/L and make up the difference with food or capsules.'
    )
  }

  return notes
}

function buildWarnings(plan) {
  const warnings = []

  if (plan.durationHours > 6) {
    warnings.push('Ultra-distance session — practise this plan before race day.')
  }
  if (plan.sodium.capped) {
    warnings.push(`Sodium is capped at ${SODIUM_RATE_CAP} mg/h. Do not add extra sodium without professional advice.`)
  }
  if (plan.carb.perHour >= 90) {
    warnings.push('90 g/h is the consensus ceiling; only attempt it with gut training.')
  }
  if (plan.sport === 'swimming') {
    warnings.push('Never compromise breathing or safety to eat or drink while swimming.')
  }

  return warnings
}

/**
 * Build a Fueling plan.
 *
 * @param {object} input
 * @param {'cycling'|'running'|'swimming'} input.sport
 * @param {'pool'|'open-water'|null} input.swimType required for Swimming
 * @param {number} input.durationHours
 * @param {'easy'|'moderate'|'hard'} input.effort
 * @param {number|null} input.sweatRate litres per hour
 * @param {number|null} input.sweatSodium milligrams per litre
 * @throws {FuelingValidationError} if the Session is invalid
 */
export function buildFuelingPlan(input) {
  const { sport, durationHours, effort, sweatRate, sweatSodium } = input ?? {}
  const swimType = sport === 'swimming' ? input.swimType : null
  const error = validateFuelingInput({ sport, swimType, durationHours, effort, sweatRate, sweatSodium })
  if (error) throw new FuelingValidationError(error)

  const profile = swimType ?? sport
  const swimGuidance = swimType ? SWIM_FEED_GUIDANCE[swimType] : null
  const carb = carbFor(profile, durationHours, effort)
  const fluidDefault = FLUID_DEFAULTS[profile][effort]
  const fluidPerHour = sweatRate != null ? Math.round(sweatRate * 1000) : fluidDefault

  const concentration = sweatSodium != null ? Math.round(sweatSodium) : DEFAULT_SODIUM_CONCENTRATION
  const rawSodiumPerHour = (fluidPerHour / 1000) * concentration
  const sodiumCapped = rawSodiumPerHour > SODIUM_RATE_CAP
  const sodiumPerHour = roundTo(
    sodiumCapped ? SODIUM_RATE_CAP : rawSodiumPerHour,
    10
  )

  const blocks = buildBlocks({
    durationHours,
    carbPerHour: carb.perHour,
    sodiumPerHour,
    fluidPerHour,
  })
  const totals = blocks[blocks.length - 1]?.cumulative ?? { carb: 0, sodium: 0, fluid: 0 }

  const plan = {
    sport,
    swimType,
    effort,
    durationHours,
    carb: {
      lo: carb.lo,
      hi: carb.hi,
      label: carb.label,
      perHour: carb.perHour,
      kcalPerHour: carb.perHour * CARB_KCAL_PER_GRAM,
      total: totals.carb,
      totalKcal: totals.carb * CARB_KCAL_PER_GRAM,
    },
    sodium: {
      concentration,
      measured: sweatSodium != null,
      perHour: sodiumPerHour,
      total: totals.sodium,
      capped: sodiumCapped,
    },
    fluid: {
      perHour: fluidPerHour,
      measured: sweatRate != null,
      total: totals.fluid,
    },
    blocks,
    notes: [],
    warnings: [],
    sources: SOURCES,
  }

  plan.blocks = plan.blocks.map((block) => ({ ...block, note: blockNote(block, plan, swimGuidance) }))
  plan.notes = buildNotes(plan, swimGuidance)
  plan.warnings = buildWarnings(plan)

  return plan
}

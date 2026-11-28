const litresFormatter = new Intl.NumberFormat('en', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

const metrics = [
  { key: 'carb', label: 'Carbs', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'fluid', label: 'Fluid', unit: 'ml' },
]

function formatQuantities(amounts) {
  return metrics.map(({ key, label, unit }) => ({
    key,
    label,
    value: `${amounts[key]} ${unit}`,
  }))
}

export function formatFuelingPlanDisplay(plan) {
  const fluidTotalLitres = `${litresFormatter.format(plan.fluid.total / 1000)} L`
  const totals = formatQuantities({
    carb: plan.carb.total,
    sodium: plan.sodium.total,
    fluid: plan.fluid.total,
  })

  return {
    fluidTotalLitres,
    blocks: plan.blocks.map((block) => ({
      index: block.index,
      label: block.label,
      time: block.time,
      partial: block.hours < 1,
      note: block.note || null,
      quantities: formatQuantities(block),
    })),
    totals: {
      label: 'Session total',
      quantities: totals,
      mobileQuantities: totals.map((quantity) =>
        quantity.key === 'fluid' ? { ...quantity, value: fluidTotalLitres } : quantity,
      ),
    },
  }
}

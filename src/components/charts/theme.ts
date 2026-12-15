/** Chart palette – validated (CVD ΔE ≈ 20 between male/female) with the dataviz validator. */
export const chartColors = {
  occupancy: '#008f80',
  male: '#008f80',
  female: '#3fc9b8',
  compare: '#9aa8a8',
  live: '#c8312b',
  grid: '#eef1f2',
  axis: '#7b8a8a',
  text: '#4b5a5a',
} as const

export const axisProps = {
  tick: { fill: chartColors.axis, fontSize: 12 },
  tickLine: false,
  axisLine: { stroke: '#dfe4e5' },
} as const

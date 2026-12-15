import { memo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { FemaleIcon, MaleIcon } from '@/components/icons'
import { chartColors } from './theme'
import s from './charts.module.css'

function DemographicsDonutImpl({ male, female }: { male: number; female: number }) {
  const total = male + female
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)
  const data = [
    { name: 'Male', value: male, color: chartColors.male },
    { name: 'Female', value: female, color: chartColors.female },
  ]

  return (
    <div className={s.donutWrap}>
      <div className={s.donut} role="img" aria-label={`${pct(male)}% male, ${pct(female)}% female`}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius="72%" outerRadius="100%" paddingAngle={2} cornerRadius={6} stroke="none" startAngle={90} endAngle={-270} animationDuration={800}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${pct(Number(v))}%`} />
          </PieChart>
        </ResponsiveContainer>
        <div className={s.donutCenter}>
          <span>Total Crowd</span>
          <strong>{total ? '100%' : '0%'}</strong>
        </div>
      </div>
      <div className={s.donutLegend}>
        <div className={s.donutRow}>
          <MaleIcon size={18} style={{ color: chartColors.male }} />
          <b>{pct(male)}%</b> Males
        </div>
        <div className={s.donutRow}>
          <FemaleIcon size={18} style={{ color: chartColors.female }} />
          <b>{pct(female)}%</b> Females
        </div>
      </div>
    </div>
  )
}

export const DemographicsDonut = memo(DemographicsDonutImpl)

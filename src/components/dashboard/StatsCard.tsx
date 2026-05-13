// StatsCard — reusable card for a single dashboard metric.

import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  // Tailwind color classes for the icon background and icon itself
  iconBg: string
  iconColor: string
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
}: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-start gap-4">
      {/* Colored icon badge */}
      <div className={`${iconBg} p-3 rounded-xl flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5 truncate">{value}</p>
        {subtitle && (
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

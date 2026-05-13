// Badge component — shows a colored label for payment status.
// Also used for membership type labels.

import { PaymentStatus } from '@/types'

interface BadgeProps {
  status: PaymentStatus | string
  size?: 'sm' | 'md'
}

// Map each status to a Tailwind color class pair
const statusStyles: Record<string, string> = {
  Paid:     'bg-emerald-100 text-emerald-700',
  Owing:    'bg-red-100 text-red-700',
  Partial:  'bg-amber-100 text-amber-700',
  Monthly:  'bg-blue-100 text-blue-700',
  Quarterly:'bg-purple-100 text-purple-700',
  Yearly:   'bg-indigo-100 text-indigo-700',
  Active:   'bg-emerald-100 text-emerald-700',
  Expired:  'bg-red-100 text-red-700',
}

export default function Badge({ status, size = 'sm' }: BadgeProps) {
  const styles = statusStyles[status] ?? 'bg-gray-100 text-gray-600'
  const sizeClass = size === 'md' ? 'text-sm px-3 py-1' : 'text-xs px-2.5 py-0.5'

  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${styles} ${sizeClass}`}>
      {status}
    </span>
  )
}

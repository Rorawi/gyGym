import { MembershipType } from '@/types'

/**
 * Simple class-name merger — combines strings and filters falsy values.
 * Avoids needing the clsx/tailwind-merge packages.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

/**
 * Returns the number of days in a given membership type.
 */
export function getMembershipDuration(type: MembershipType): number {
  switch (type) {
    case 'Monthly':   return 30
    case 'Quarterly': return 90
    case 'Yearly':    return 365
    default:          return 30
  }
}

/**
 * Calculates the membership expiry date given a start date and type.
 */
export function getMembershipEndDate(startDate: string, type: MembershipType): Date {
  const start = new Date(startDate)
  const end = new Date(start)
  end.setDate(end.getDate() + getMembershipDuration(type))
  return end
}

/**
 * Returns true if the membership has passed its end date.
 */
export function isMembershipExpired(startDate: string, type: MembershipType): boolean {
  return new Date() > getMembershipEndDate(startDate, type)
}

/**
 * Returns the number of days remaining in the membership.
 * Returns 0 if already expired.
 */
export function getDaysRemaining(startDate: string, type: MembershipType): number {
  const end = getMembershipEndDate(startDate, type)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
}

/**
 * Returns how many days ago a membership expired.
 * Returns 0 if still active.
 */
export function getDaysExpired(startDate: string, type: MembershipType): number {
  const end = getMembershipEndDate(startDate, type)
  const now = new Date()
  const diff = now.getTime() - end.getTime()
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0
}

/**
 * Formats a date string or Date object to "01 Jan 2025".
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Formats a datetime string to "01 Jan 2025, 09:30".
 */
export function formatDateTime(datetime: string): string {
  return new Date(datetime).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Formats a number as a currency string (GHS — Ghanaian Cedi).
 * Change 'GHS' / 'en-GH' to match your local currency if needed.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
    minimumFractionDigits: 2,
  }).format(amount)
}

/**
 * Returns today's date in YYYY-MM-DD format (for date input defaults).
 */
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0]
}

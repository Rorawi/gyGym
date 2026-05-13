// TypeScript types used throughout the app

export type MembershipType = 'Monthly' | 'Quarterly' | 'Yearly'
export type PaymentStatus = 'Paid' | 'Owing' | 'Partial'
export type PaymentMethod = 'Cash' | 'Mobile Money'

// A gym member profile stored in the `members` table
export interface Member {
  id: string
  full_name: string
  age: number | null
  phone_number: string
  email: string | null
  membership_start_date: string  // ISO date string: "YYYY-MM-DD"
  membership_type: MembershipType
  amount_paid: number
  payment_status: PaymentStatus
  notes: string | null
  created_at: string
  updated_at: string
}

// A single payment transaction stored in the `payments` table
export interface Payment {
  id: string
  member_id: string
  amount: number
  payment_date: string      // ISO date string: "YYYY-MM-DD"
  payment_method: PaymentMethod
  notes: string | null
  created_at: string
  // Joined from members table when fetching with member info
  members?: {
    full_name: string
  }
}

// A daily attendance record stored in the `attendance` table
export interface Attendance {
  id: string
  member_id: string
  check_in_time: string     // ISO timestamp with timezone
  date: string              // ISO date string: "YYYY-MM-DD"
  created_at: string
  // Joined from members table
  members?: {
    full_name: string
    membership_type: MembershipType
  }
}

// Stats used on the Dashboard page
export interface DashboardStats {
  totalMembers: number
  paidMembers: number
  owingMembers: number
  totalRevenue: number
  todayAttendance: number
}

// Form data shape for creating or editing a member
export interface MemberFormData {
  full_name: string
  age: string
  phone_number: string
  email: string
  membership_start_date: string
  membership_type: MembershipType
  amount_paid: string
  payment_status: PaymentStatus
  notes: string
}

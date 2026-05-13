'use client'

// Member profile page — shows full details, payment history, and attendance log
// for a single member. Also provides Add Payment, Mark Attendance, Edit, and Delete.

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import AddPaymentModal from '@/components/payments/AddPaymentModal'
import { Member, Payment, Attendance } from '@/types'
import {
  ChevronLeft,
  Pencil,
  Trash2,
  CalendarCheck,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  Phone,
  Mail,
  User,
} from 'lucide-react'
import {
  formatDate,
  formatDateTime,
  formatCurrency,
  isMembershipExpired,
  getMembershipEndDate,
  getDaysRemaining,
  getDaysExpired,
  getTodayString,
} from '@/lib/utils'

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [member, setMember] = useState<Member | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingMember, setDeletingMember] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [markingAttendance, setMarkingAttendance] = useState(false)
  const [attendanceMsg, setAttendanceMsg] = useState<string | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [checkedInToday, setCheckedInToday] = useState(false)

  const fetchData = useCallback(async () => {
    const supabase = createClient()
    const today = getTodayString()

    const [
      { data: memberData },
      { data: paymentsData },
      { data: attendanceData },
      { data: todayRecord },
    ] = await Promise.all([
      supabase.from('members').select('*').eq('id', id).single(),
      supabase.from('payments').select('*').eq('member_id', id).order('payment_date', { ascending: false }),
      supabase.from('attendance').select('*').eq('member_id', id).order('date', { ascending: false }).limit(30),
      supabase.from('attendance').select('id').eq('member_id', id).eq('date', today).single(),
    ])

    setMember(memberData as Member)
    setPayments((paymentsData as Payment[]) ?? [])
    setAttendance((attendanceData as Attendance[]) ?? [])
    setCheckedInToday(!!todayRecord)
    setLoading(false)
  }, [id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ── Mark attendance for today ───────────────────────────
  async function handleMarkAttendance() {
    if (checkedInToday) return
    setMarkingAttendance(true)
    const supabase = createClient()
    const { error } = await supabase.from('attendance').insert({
      member_id: id,
      check_in_time: new Date().toISOString(),
      date: getTodayString(),
    })
    if (error) {
      setAttendanceMsg(error.code === '23505' ? 'Already checked in today.' : error.message)
    } else {
      setCheckedInToday(true)
      setAttendanceMsg('Check-in recorded!')
      await fetchData()
    }
    setMarkingAttendance(false)
    setTimeout(() => setAttendanceMsg(null), 3000)
  }

  // ── Delete member ───────────────────────────────────────
  async function handleDeleteMember() {
    setDeletingMember(true)
    const supabase = createClient()
    await supabase.from('members').delete().eq('id', id)
    router.push('/members')
    router.refresh()
  }

  if (loading) return <LoadingSpinner message="Loading member profile…" />
  if (!member) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Member not found.</p>
        <Link href="/members" className="text-indigo-600 hover:underline text-sm mt-2 inline-block">
          ← Back to Members
        </Link>
      </div>
    )
  }

  const expired = isMembershipExpired(member.membership_start_date, member.membership_type)
  const daysLeft = getDaysRemaining(member.membership_start_date, member.membership_type)
  const daysAgo = getDaysExpired(member.membership_start_date, member.membership_type)
  const endDate = getMembershipEndDate(member.membership_start_date, member.membership_type)
  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ── Back + title ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/members"
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 transition mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Members
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{member.full_name}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Member since {formatDate(member.created_at)}</p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <button
            onClick={handleMarkAttendance}
            disabled={markingAttendance || checkedInToday}
            className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-lg transition
              ${checkedInToday
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default'
                : 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer disabled:opacity-50'
              }`}
          >
            <CalendarCheck className="w-4 h-4" />
            {checkedInToday ? 'Checked In Today' : markingAttendance ? 'Recording…' : 'Mark Attendance'}
          </button>

          <button
            onClick={() => setShowPaymentModal(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                       text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
          >
            <CreditCard className="w-4 h-4" />
            Add Payment
          </button>

          <Link
            href={`/members/${id}/edit`}
            className="inline-flex items-center gap-2 border border-gray-200 hover:bg-gray-50
                       text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-lg transition"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </Link>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-600 font-medium">Delete member?</span>
              <button
                onClick={handleDeleteMember}
                disabled={deletingMember}
                className="px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
              >
                {deletingMember ? 'Deleting…' : 'Confirm'}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 border border-red-200 text-red-600
                         hover:bg-red-50 text-sm font-semibold px-4 py-2.5 rounded-lg transition"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Attendance feedback */}
      {attendanceMsg && (
        <div className={`text-sm rounded-lg px-4 py-3 ${
          attendanceMsg.includes('!') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {attendanceMsg}
        </div>
      )}

      {/* ── Member info + status cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Personal details */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow icon={User} label="Full Name" value={member.full_name} />
            <InfoRow icon={Phone} label="Phone" value={member.phone_number} />
            {member.email && <InfoRow icon={Mail} label="Email" value={member.email} />}
            <InfoRow icon={User} label="Age" value={member.age ? `${member.age} years` : '—'} />
          </div>
          {member.notes && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notes</p>
              <p className="text-sm text-slate-600">{member.notes}</p>
            </div>
          )}
        </div>

        {/* Membership status */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Membership</h2>
          <div className="text-center py-3">
            {expired ? (
              <div className="inline-flex flex-col items-center gap-2">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-7 h-7 text-red-500" />
                </div>
                <span className="text-sm font-bold text-red-600">EXPIRED</span>
                <span className="text-xs text-slate-400">{daysAgo} day{daysAgo !== 1 ? 's' : ''} ago</span>
              </div>
            ) : (
              <div className="inline-flex flex-col items-center gap-2">
                <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-7 h-7 text-emerald-500" />
                </div>
                <span className="text-sm font-bold text-emerald-600">ACTIVE</span>
                <span className="text-xs text-slate-400">{daysLeft} day{daysLeft !== 1 ? 's' : ''} remaining</span>
              </div>
            )}
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Type</span>
              <Badge status={member.membership_type} />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Started</span>
              <span className="font-medium text-slate-800">{formatDate(member.membership_start_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Expires</span>
              <span className={`font-medium ${expired ? 'text-red-600' : 'text-slate-800'}`}>
                {formatDate(endDate)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100">
              <span className="text-slate-500">Payment</span>
              <Badge status={member.payment_status} />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Paid</span>
              <span className="font-bold text-slate-900">{formatCurrency(totalPaid)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Payment History ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <h2 className="font-semibold text-slate-900 text-sm">Payment History</h2>
          </div>
          <span className="text-xs text-slate-400">{payments.length} transactions</span>
        </div>
        {payments.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-8">No payment records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-left">
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Method</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3 text-slate-600">{formatDate(p.payment_date)}</td>
                    <td className="px-5 py-3 font-semibold text-emerald-700">{formatCurrency(p.amount)}</td>
                    <td className="px-5 py-3 text-slate-500 hidden sm:table-cell">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                        ${p.payment_method === 'Cash' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                        {p.payment_method}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs hidden md:table-cell">{p.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Recent Attendance ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h2 className="font-semibold text-slate-900 text-sm">Recent Attendance</h2>
          </div>
          <span className="text-xs text-slate-400">Last {attendance.length} check-ins</span>
        </div>
        {attendance.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-8">No attendance records yet.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {attendance.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <span className="text-sm text-slate-700">{formatDate(a.date)}</span>
                </div>
                <span className="text-xs text-slate-400">{formatDateTime(a.check_in_time)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add payment modal */}
      {showPaymentModal && (
        <AddPaymentModal
          memberId={id}
          memberName={member.full_name}
          onClose={() => setShowPaymentModal(false)}
          onAdded={() => {
            setShowPaymentModal(false)
            fetchData()
          }}
        />
      )}
    </div>
  )
}

// ── Helper sub-component ─────────────────────────────────
function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-slate-500" />
      </div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  )
}

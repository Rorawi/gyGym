'use client'

// Payments page — shows all payment transactions across all members.
// Supports filtering by member name and displays total revenue.

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import AddPaymentModal from '@/components/payments/AddPaymentModal'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { Payment, Member } from '@/types'
import { Search, Plus, TrendingUp, CreditCard, ChevronDown } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [selectedMemberId, setSelectedMemberId] = useState<string>('')

  const fetchData = useCallback(async () => {
    const supabase = createClient()
    const [{ data: paymentsData }, { data: membersData }] = await Promise.all([
      supabase
        .from('payments')
        .select('*, members(full_name)')
        .order('payment_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('members').select('id, full_name').order('full_name'),
    ])

    setPayments((paymentsData as Payment[]) ?? [])
    setMembers((membersData as Member[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ── Filtering ────────────────────────────────────────────
  const filtered = payments.filter((p) => {
    const memberName = p.members?.full_name ?? ''
    const matchSearch = memberName.toLowerCase().includes(search.toLowerCase())
    const matchMethod = methodFilter === 'all' || p.payment_method === methodFilter
    return matchSearch && matchMethod
  })

  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0)
  const filteredTotal = filtered.reduce((sum, p) => sum + Number(p.amount), 0)

  if (loading) return <LoadingSpinner message="Loading payments…" />

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {payments.length} transaction{payments.length !== 1 ? 's' : ''} ·&nbsp;
            <span className="font-semibold text-emerald-600">
              Total {formatCurrency(totalRevenue)}
            </span>
          </p>
        </div>
        <button
          onClick={() => { setSelectedMemberId(''); setShowModal(true) }}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                     text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Payment
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Total Revenue</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Transactions</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{payments.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Cash</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(payments.filter(p => p.payment_method === 'Cash').reduce((s, p) => s + Number(p.amount), 0))}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-slate-500 font-medium">Mobile Money</p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(payments.filter(p => p.payment_method === 'Mobile Money').reduce((s, p) => s + Number(p.amount), 0))}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by member name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
        <div className="relative">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
          >
            <option value="all">All Methods</option>
            <option value="Cash">Cash</option>
            <option value="Mobile Money">Mobile Money</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Filtered total */}
      {(search || methodFilter !== 'all') && (
        <div className="flex items-center gap-2 text-sm text-slate-600 bg-indigo-50 px-4 py-2.5 rounded-lg">
          <TrendingUp className="w-4 h-4 text-indigo-500" />
          Showing <strong>{filtered.length}</strong> result{filtered.length !== 1 ? 's' : ''} ·
          Total: <strong className="text-indigo-700">{formatCurrency(filteredTotal)}</strong>
        </div>
      )}

      {/* Payments table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Method</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400">
                    No payments found.
                  </td>
                </tr>
              ) : (
                filtered.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {formatDate(payment.payment_date)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/members/${payment.member_id}`}
                        className="font-medium text-slate-900 hover:text-indigo-600 transition"
                      >
                        {payment.members?.full_name ?? 'Unknown'}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-emerald-700">
                        {formatCurrency(Number(payment.amount))}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold
                        ${payment.payment_method === 'Cash'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-blue-50 text-blue-700'
                        }`}>
                        <CreditCard className="w-3 h-3" />
                        {payment.payment_method}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs hidden md:table-cell">
                      {payment.notes ?? '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add payment modal */}
      {showModal && (
        <AddPaymentModal
          memberId={selectedMemberId || (members[0]?.id ?? '')}
          memberName={
            selectedMemberId
              ? members.find((m) => m.id === selectedMemberId)?.full_name ?? 'Member'
              : 'Select member below'
          }
          onClose={() => setShowModal(false)}
          onAdded={() => {
            setShowModal(false)
            fetchData()
          }}
        />
      )}
    </div>
  )
}

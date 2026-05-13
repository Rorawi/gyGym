'use client'

// MemberTable — displays the full list of members with search, filter,
// and quick links to view/edit/delete each member.

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Badge from '@/components/ui/Badge'
import { Member } from '@/types'
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react'
import {
  formatDate,
  formatCurrency,
  isMembershipExpired,
  getMembershipEndDate,
  getDaysRemaining,
} from '@/lib/utils'

interface MemberTableProps {
  members: Member[]
  onDeleted: (id: string) => void  // Callback to remove deleted member from parent state
}

export default function MemberTable({ members, onDeleted }: MemberTableProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // ── Filtering logic ──────────────────────────────────────
  const filtered = members.filter((m) => {
    const matchSearch =
      m.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.phone_number.includes(search)
    const matchStatus = statusFilter === 'all' || m.payment_status === statusFilter
    const matchType = typeFilter === 'all' || m.membership_type === typeFilter
    return matchSearch && matchStatus && matchType
  })

  async function handleDelete(id: string) {
    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from('members').delete().eq('id', id)
    if (!error) {
      onDeleted(id)
    }
    setDeletingId(null)
    setConfirmDeleteId(null)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* ── Search + Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>

        {/* Payment status filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Owing">Owing</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* Membership type filter */}
        <div className="relative">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Yearly">Yearly</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Result count */}
      <p className="text-xs text-slate-500">
        Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of{' '}
        {members.length} members
      </p>

      {/* ── Table — scrollable on small screens ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide hidden sm:table-cell">Phone</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide hidden md:table-cell">Type</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide hidden lg:table-cell">Expiry</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide hidden md:table-cell">Paid</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    No members found.
                  </td>
                </tr>
              ) : (
                filtered.map((member) => {
                  const expired = isMembershipExpired(member.membership_start_date, member.membership_type)
                  const daysLeft = getDaysRemaining(member.membership_start_date, member.membership_type)
                  const endDate = getMembershipEndDate(member.membership_start_date, member.membership_type)
                  const expiringSoon = !expired && daysLeft <= 7

                  return (
                    <tr key={member.id} className="hover:bg-gray-50/50 transition">
                      {/* Name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {/* Avatar initial */}
                          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-indigo-700">
                              {member.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/members/${member.id}`}
                              className="font-medium text-slate-900 hover:text-indigo-600 transition truncate block"
                            >
                              {member.full_name}
                            </Link>
                            {/* Phone shown below name on mobile */}
                            <span className="text-xs text-slate-400 sm:hidden">{member.phone_number}</span>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="px-4 py-3 text-slate-600 hidden sm:table-cell">
                        {member.phone_number}
                      </td>

                      {/* Membership type */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <Badge status={member.membership_type} />
                      </td>

                      {/* Expiry date */}
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5">
                          {expired ? (
                            <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Expired
                            </span>
                          ) : expiringSoon ? (
                            <span className="text-xs text-amber-600 font-medium">
                              {daysLeft}d left
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">{formatDate(endDate)}</span>
                          )}
                        </div>
                      </td>

                      {/* Amount paid */}
                      <td className="px-4 py-3 text-slate-700 font-medium hidden md:table-cell">
                        {formatCurrency(member.amount_paid)}
                      </td>

                      {/* Payment status badge */}
                      <td className="px-4 py-3">
                        <Badge status={member.payment_status} />
                      </td>

                      {/* Action buttons */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {/* View */}
                          <Link
                            href={`/members/${member.id}`}
                            title="View profile"
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          {/* Edit */}
                          <Link
                            href={`/members/${member.id}/edit`}
                            title="Edit member"
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>

                          {/* Delete — shows confirmation inline */}
                          {confirmDeleteId === member.id ? (
                            <div className="flex items-center gap-1 ml-1">
                              <span className="text-xs text-red-600 font-medium">Sure?</span>
                              <button
                                onClick={() => handleDelete(member.id)}
                                disabled={deletingId === member.id}
                                className="px-2 py-1 text-xs bg-red-600 text-white rounded font-medium hover:bg-red-700 transition"
                              >
                                {deletingId === member.id ? '…' : 'Yes'}
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs border border-gray-200 rounded font-medium hover:bg-gray-100 transition"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(member.id)}
                              title="Delete member"
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

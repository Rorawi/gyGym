'use client'

// Dashboard page — shows summary stats and quick-view panels.
// Fetches all data client-side on mount using the browser Supabase client.

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import StatsCard from '@/components/dashboard/StatsCard'
import Badge from '@/components/ui/Badge'
import {
  Users,
  CheckCircle,
  AlertCircle,
  DollarSign,
  CalendarCheck,
  UserPlus,
  Clock,
  TrendingUp,
} from 'lucide-react'
import { formatCurrency, formatDate, isMembershipExpired, getTodayString } from '@/lib/utils'
import { Member, Attendance, DashboardStats } from '@/types'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentMembers, setRecentMembers] = useState<Member[]>([])
  const [todayAttendance, setTodayAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      const supabase = createClient()
      const today = getTodayString()

      // Run all fetches in parallel for speed
      const [
        { data: members },
        { data: payments },
        { data: attendance },
        { data: recentMembersData },
        { data: todayAttendanceData },
      ] = await Promise.all([
        // All members (for stats)
        supabase.from('members').select('id, payment_status'),
        // All payments (for total revenue)
        supabase.from('payments').select('amount'),
        // Today's attendance count
        supabase.from('attendance').select('id').eq('date', today),
        // 5 most recently added members
        supabase
          .from('members')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5),
        // Today's full attendance list with member names
        supabase
          .from('attendance')
          .select('*, members(full_name)')
          .eq('date', today)
          .order('check_in_time', { ascending: false }),
      ])

      const totalMembers = members?.length ?? 0
      const paidMembers = members?.filter((m) => m.payment_status === 'Paid').length ?? 0
      const owingMembers = members?.filter((m) => m.payment_status === 'Owing').length ?? 0
      const totalRevenue = payments?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0
      const todayCount = attendance?.length ?? 0

      setStats({ totalMembers, paidMembers, owingMembers, totalRevenue, todayAttendance: todayCount })
      setRecentMembers((recentMembersData as Member[]) ?? [])
      setTodayAttendance((todayAttendanceData as Attendance[]) ?? [])
      setLoading(false)
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading dashboard…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        <Link
          href="/members/new"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                     text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition"
        >
          <UserPlus className="w-4 h-4" />
          Add Member
        </Link>
      </div>

      {/* Stats grid — 2 cols on mobile, 5 on large screens */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Members"
          value={stats?.totalMembers ?? 0}
          icon={Users}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatsCard
          title="Paid"
          value={stats?.paidMembers ?? 0}
          subtitle="Full payment"
          icon={CheckCircle}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatsCard
          title="Owing"
          value={stats?.owingMembers ?? 0}
          subtitle="Need payment"
          icon={AlertCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
        />
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue ?? 0)}
          icon={TrendingUp}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatsCard
          title="Today's Check-ins"
          value={stats?.todayAttendance ?? 0}
          subtitle="Attendance today"
          icon={CalendarCheck}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* Bottom panels — side by side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Members */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              <h2 className="font-semibold text-slate-900 text-sm">Recent Members</h2>
            </div>
            <Link href="/members" className="text-xs text-indigo-600 hover:underline font-medium">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentMembers.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">No members yet.</p>
            ) : (
              recentMembers.map((member) => {
                const expired = isMembershipExpired(member.membership_start_date, member.membership_type)
                return (
                  <Link
                    key={member.id}
                    href={`/members/${member.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{member.full_name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {member.membership_type} · Joined {formatDate(member.membership_start_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                      <Badge status={member.payment_status} />
                      {expired && (
                        <span className="text-xs bg-red-100 text-red-600 font-medium px-2 py-0.5 rounded-full">
                          Expired
                        </span>
                      )}
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        {/* Today's Attendance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-amber-500" />
              <h2 className="font-semibold text-slate-900 text-sm">
                Today&apos;s Attendance
                <span className="ml-2 text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">
                  {todayAttendance.length}
                </span>
              </h2>
            </div>
            <Link href="/attendance" className="text-xs text-indigo-600 hover:underline font-medium">
              Manage →
            </Link>
          </div>
          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {todayAttendance.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No check-ins yet today.</p>
              </div>
            ) : (
              todayAttendance.map((record) => (
                <div key={record.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-amber-700">
                        {record.members?.full_name?.charAt(0).toUpperCase() ?? '?'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {record.members?.full_name ?? 'Unknown'}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(record.check_in_time).toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

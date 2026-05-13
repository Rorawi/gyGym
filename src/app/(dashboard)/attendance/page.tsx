'use client'

// Attendance page — allows the supervisor to search members and mark daily check-ins.
// Shows today's full attendance list at the bottom.

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { Member, Attendance } from '@/types'
import { Search, CalendarCheck, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { getTodayString, formatDate, formatDateTime } from '@/lib/utils'

export default function AttendancePage() {
  const [members, setMembers] = useState<Member[]>([])
  const [todayRecords, setTodayRecords] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [markingId, setMarkingId] = useState<string | null>(null)
  const [checkedInIds, setCheckedInIds] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const today = getTodayString()

  const fetchData = useCallback(async () => {
    const supabase = createClient()

    const [{ data: membersData }, { data: attendanceData }] = await Promise.all([
      supabase.from('members').select('*').order('full_name'),
      supabase
        .from('attendance')
        .select('*, members(full_name)')
        .eq('date', today)
        .order('check_in_time', { ascending: false }),
    ])

    setMembers((membersData as Member[]) ?? [])

    const records = (attendanceData as Attendance[]) ?? []
    setTodayRecords(records)
    // Build a set of member IDs already checked in today
    setCheckedInIds(new Set(records.map((r) => r.member_id)))
    setLoading(false)
  }, [today])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Show a transient message
  function showMessage(text: string, type: 'success' | 'error') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  async function markAttendance(member: Member) {
    if (checkedInIds.has(member.id)) return
    setMarkingId(member.id)

    const supabase = createClient()
    const { error } = await supabase.from('attendance').insert({
      member_id: member.id,
      check_in_time: new Date().toISOString(),
      date: today,
    })

    if (error) {
      showMessage(error.code === '23505' ? `${member.full_name} is already checked in today.` : error.message, 'error')
    } else {
      showMessage(`${member.full_name} checked in successfully!`, 'success')
      // Optimistically update the UI
      setCheckedInIds((prev) => new Set(prev).add(member.id))
      await fetchData()
    }
    setMarkingId(null)
  }

  // Filter members by search query
  const filteredMembers = members.filter(
    (m) =>
      m.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.phone_number.includes(search)
  )

  if (loading) return <LoadingSpinner message="Loading attendance data…" />

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          })}
          &nbsp;·&nbsp;
          <span className="font-medium text-amber-600">{todayRecords.length} check-ins today</span>
        </p>
      </div>

      {/* Feedback message */}
      {message && (
        <div className={`text-sm rounded-lg px-4 py-3 flex items-center gap-2
          ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Member search + mark attendance ── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-indigo-600" />
              Mark Check-in
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Search and click to record a member&apos;s attendance.</p>
          </div>

          {/* Search */}
          <div className="px-4 py-3 border-b border-gray-50">
            <div className="relative">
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
          </div>

          {/* Members list */}
          <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
            {filteredMembers.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">No members found.</p>
            ) : (
              filteredMembers.map((member) => {
                const alreadyIn = checkedInIds.has(member.id)
                const isMarking = markingId === member.id
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50/50 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar */}
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
                        ${alreadyIn ? 'bg-emerald-100' : 'bg-indigo-100'}`}>
                        <span className={`text-sm font-bold ${alreadyIn ? 'text-emerald-700' : 'text-indigo-700'}`}>
                          {member.full_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{member.full_name}</p>
                        <p className="text-xs text-slate-400">{member.phone_number}</p>
                      </div>
                    </div>

                    {/* Mark button */}
                    <button
                      onClick={() => markAttendance(member)}
                      disabled={alreadyIn || isMarking}
                      className={`ml-3 flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition
                        ${alreadyIn
                          ? 'bg-emerald-50 text-emerald-600 cursor-default border border-emerald-200'
                          : isMarking
                          ? 'bg-indigo-100 text-indigo-500 cursor-wait'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
                        }`}
                    >
                      {alreadyIn ? (
                        <><CheckCircle className="w-3.5 h-3.5" /> Checked In</>
                      ) : isMarking ? (
                        'Marking…'
                      ) : (
                        <><CalendarCheck className="w-3.5 h-3.5" /> Check In</>
                      )}
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* ── Today's check-in list ── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Today&apos;s Check-ins
            </h2>
            <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2.5 py-1 rounded-full">
              {todayRecords.length} total
            </span>
          </div>

          <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
            {todayRecords.length === 0 ? (
              <div className="text-center py-10">
                <Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No check-ins yet today.</p>
                <p className="text-slate-300 text-xs mt-1">Search and mark attendance on the left.</p>
              </div>
            ) : (
              todayRecords.map((record, index) => (
                <div key={record.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    {/* Rank number */}
                    <span className="w-6 text-center text-xs text-slate-300 font-medium">{index + 1}</span>
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-emerald-700">
                        {record.members?.full_name?.charAt(0).toUpperCase() ?? '?'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {record.members?.full_name ?? 'Unknown'}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 ml-3 flex-shrink-0">
                    {new Date(record.check_in_time).toLocaleTimeString('en-GB', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Summary strip */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full" />
            <span className="text-slate-600">
              <span className="font-semibold text-slate-900">{checkedInIds.size}</span> checked in today
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-200 rounded-full" />
            <span className="text-slate-600">
              <span className="font-semibold text-slate-900">{members.length - checkedInIds.size}</span> not yet checked in
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-full" />
            <span className="text-slate-600">
              <span className="font-semibold text-slate-900">{members.length}</span> total members
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

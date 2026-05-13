'use client'

// Members list page — shows all members in a searchable, filterable table.

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import MemberTable from '@/components/members/MemberTable'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { Member } from '@/types'
import { UserPlus } from 'lucide-react'

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMembers() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        setMembers(data as Member[])
      }
      setLoading(false)
    }
    fetchMembers()
  }, [])

  // Remove the deleted member from local state without a full re-fetch
  function handleDeleted(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Members</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {loading ? 'Loading…' : `${members.length} total members`}
          </p>
        </div>
        <Link
          href="/members/new"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                     text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add Member
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading members…" />
      ) : (
        <MemberTable members={members} onDeleted={handleDeleted} />
      )}
    </div>
  )
}

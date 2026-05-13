'use client'

// Edit member page — pre-loads the member's current data and renders MemberForm in edit mode.

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import MemberForm from '@/components/members/MemberForm'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { Member, MemberFormData } from '@/types'
import { ChevronLeft } from 'lucide-react'

export default function EditMemberPage() {
  const { id } = useParams<{ id: string }>()
  const [member, setMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMember() {
      const supabase = createClient()
      const { data } = await supabase
        .from('members')
        .select('*')
        .eq('id', id)
        .single()
      setMember(data as Member)
      setLoading(false)
    }
    fetchMember()
  }, [id])

  if (loading) return <LoadingSpinner message="Loading member data…" />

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

  // Map the Member record to MemberFormData (all fields are strings for controlled inputs)
  const initialData: Partial<MemberFormData> = {
    full_name: member.full_name,
    age: member.age?.toString() ?? '',
    phone_number: member.phone_number,
    email: member.email ?? '',
    membership_start_date: member.membership_start_date,
    membership_type: member.membership_type,
    amount_paid: member.amount_paid.toString(),
    payment_status: member.payment_status,
    notes: member.notes ?? '',
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <Link
          href={`/members/${id}`}
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 transition mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Profile
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Edit Member</h1>
        <p className="text-slate-500 text-sm mt-0.5">Updating details for {member.full_name}</p>
      </div>

      <MemberForm mode="edit" memberId={id} initialData={initialData} />
    </div>
  )
}

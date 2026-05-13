// New member page — wraps MemberForm in create mode.

import MemberForm from '@/components/members/MemberForm'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewMemberPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Back link + heading */}
      <div>
        <Link
          href="/members"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 transition mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Members
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Add New Member</h1>
        <p className="text-slate-500 text-sm mt-0.5">Fill in the details below to register a new gym member.</p>
      </div>

      <MemberForm mode="create" />
    </div>
  )
}

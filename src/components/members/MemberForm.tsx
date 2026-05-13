'use client'

// MemberForm — reusable form for both creating and editing a member.
// Pass `initialData` and `memberId` when editing; omit both when creating.

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MemberFormData, MembershipType, PaymentMethod, PaymentStatus } from '@/types'
import { getTodayString } from '@/lib/utils'
import { Loader2, Save } from 'lucide-react'

interface MemberFormProps {
  initialData?: Partial<MemberFormData>
  memberId?: string          // Present when editing
  mode: 'create' | 'edit'
}

// Default empty form state
const emptyForm: MemberFormData = {
  full_name: '',
  age: '',
  phone_number: '',
  email: '',
  membership_start_date: getTodayString(),
  membership_type: 'Monthly',
  amount_paid: '0',
  payment_status: 'Owing',
  notes: '',
}

export default function MemberForm({ initialData, memberId, mode }: MemberFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<MemberFormData>({ ...emptyForm, ...initialData })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Generic change handler for text / select inputs
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()

    // Build the payload to send to Supabase
    const payload = {
      full_name: form.full_name.trim(),
      age: form.age ? parseInt(form.age) : null,
      phone_number: form.phone_number.trim(),
      email: form.email.trim() || null,
      membership_start_date: form.membership_start_date,
      membership_type: form.membership_type as MembershipType,
      amount_paid: parseFloat(form.amount_paid) || 0,
      payment_status: form.payment_status as PaymentStatus,
      notes: form.notes.trim() || null,
    }

    if (mode === 'create') {
      const { data: newMember, error: insertError } = await supabase
        .from('members')
        .insert(payload)
        .select('id')
        .single()

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }

      // If an initial amount was paid, also log a payment record
      if (payload.amount_paid > 0) {
        await supabase.from('payments').insert({
          member_id: newMember.id,
          amount: payload.amount_paid,
          payment_date: getTodayString(),
          payment_method: 'Cash' as PaymentMethod,
          notes: 'Initial payment on registration',
        })
      }

      router.push(`/members/${newMember.id}`)
    } else {
      // Edit mode — update the existing record
      const { error: updateError } = await supabase
        .from('members')
        .update(payload)
        .eq('id', memberId)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }

      router.push(`/members/${memberId}`)
    }

    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* ── Personal Info ── */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
          Personal Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name" required>
            <input
              name="full_name"
              type="text"
              required
              value={form.full_name}
              onChange={handleChange}
              placeholder="e.g. Kwame Asante"
              className={inputClass}
            />
          </Field>
          <Field label="Age">
            <input
              name="age"
              type="number"
              min={1}
              max={120}
              value={form.age}
              onChange={handleChange}
              placeholder="e.g. 28"
              className={inputClass}
            />
          </Field>
          <Field label="Phone Number" required>
            <input
              name="phone_number"
              type="tel"
              required
              value={form.phone_number}
              onChange={handleChange}
              placeholder="e.g. 0244 000 000"
              className={inputClass}
            />
          </Field>
          <Field label="Email (optional)">
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. kwame@email.com"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {/* ── Membership Details ── */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
          Membership Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Start Date" required>
            <input
              name="membership_start_date"
              type="date"
              required
              value={form.membership_start_date}
              onChange={handleChange}
              className={inputClass}
            />
          </Field>
          <Field label="Membership Type" required>
            <select
              name="membership_type"
              required
              value={form.membership_type}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Monthly">Monthly (30 days)</option>
              <option value="Quarterly">Quarterly (90 days)</option>
              <option value="Yearly">Yearly (365 days)</option>
            </select>
          </Field>
        </div>
      </section>

      {/* ── Payment Details ── */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
          Payment
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={mode === 'create' ? 'Amount Paid (GHS)' : 'Total Amount Paid (GHS)'} required>
            <input
              name="amount_paid"
              type="number"
              min={0}
              step="0.01"
              required
              value={form.amount_paid}
              onChange={handleChange}
              placeholder="0.00"
              className={inputClass}
            />
          </Field>
          <Field label="Payment Status" required>
            <select
              name="payment_status"
              required
              value={form.payment_status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Owing">Owing</option>
            </select>
          </Field>
        </div>
      </section>

      {/* ── Notes ── */}
      <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
          Notes (optional)
        </h2>
        <textarea
          name="notes"
          rows={3}
          value={form.notes}
          onChange={handleChange}
          placeholder="Any additional notes about this member…"
          className={`${inputClass} resize-none`}
        />
      </section>

      {/* ── Actions ── */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 rounded-lg border border-gray-200 text-slate-700 text-sm
                     font-medium hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700
                     disabled:bg-indigo-400 text-white text-sm font-semibold
                     px-6 py-2.5 rounded-lg transition cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {mode === 'create' ? 'Add Member' : 'Save Changes'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

// ── Helper sub-components ────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 ' +
  'placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
  'focus:border-transparent transition bg-white'

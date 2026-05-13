'use client'

// AddPaymentModal — a modal form to log a new payment for a specific member.
// Used from the member profile page and the payments page.

import { useState, FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'
import { PaymentMethod } from '@/types'
import { getTodayString } from '@/lib/utils'
import { X, Loader2, CreditCard } from 'lucide-react'

interface AddPaymentModalProps {
  memberId: string
  memberName: string
  onClose: () => void
  onAdded: () => void  // Called after successful insert so parent can refresh
}

export default function AddPaymentModal({
  memberId,
  memberName,
  onClose,
  onAdded,
}: AddPaymentModalProps) {
  const [amount, setAmount] = useState('')
  const [paymentDate, setPaymentDate] = useState(getTodayString())
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.')
      setLoading(false)
      return
    }

    const supabase = createClient()

    // 1. Insert the payment record
    const { error: insertError } = await supabase.from('payments').insert({
      member_id: memberId,
      amount: parsedAmount,
      payment_date: paymentDate,
      payment_method: paymentMethod,
      notes: notes.trim() || null,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    // 2. Recalculate total and update members.amount_paid
    const { data: allPayments } = await supabase
      .from('payments')
      .select('amount')
      .eq('member_id', memberId)

    const newTotal = (allPayments ?? []).reduce((sum, p) => sum + Number(p.amount), 0)

    await supabase
      .from('members')
      .update({ amount_paid: newTotal })
      .eq('id', memberId)

    setLoading(false)
    onAdded()
  }

  return (
    // ── Backdrop ──
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* ── Modal panel ── */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            <h2 className="font-semibold text-slate-900">Add Payment</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 transition p-1 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-slate-500">
            Recording payment for <span className="font-semibold text-slate-800">{memberName}</span>
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Amount (GHS) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Payment Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              {(['Cash', 'Mobile Money'] as PaymentMethod[]).map((method) => (
                <label
                  key={method}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition
                    ${paymentMethod === method
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-slate-600 hover:bg-gray-50'
                    }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="sr-only"
                  />
                  {method}
                </label>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Notes (optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Renewal for April"
              className={inputClass}
            />
          </div>

          {/* Footer buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium
                         text-slate-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600
                         hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm
                         font-semibold py-2.5 rounded-lg transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : (
                'Record Payment'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const inputClass =
  'w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 ' +
  'placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
  'focus:border-transparent transition bg-white'

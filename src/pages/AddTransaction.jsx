import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { v4 as uuidv4 } from 'uuid'
import { useTransactions } from '../hooks/useTransactions.js'
import { EXPENSE_CATEGORIES } from '../utils/categories.js'

const schema = yup.object({
  title: yup.string().trim().required('Title is required'),
  amount: yup
    .number()
    .typeError('Amount must be a number')
    .positive('Amount must be greater than 0')
    .required('Amount is required'),
  category: yup.string().required('Category is required'),
  type: yup.mixed().oneOf(['income', 'expense']).required('Type is required'),
  date: yup.string().required('Date is required'),
  notes: yup.string().max(200, 'Keep notes under 200 characters').nullable(),
  recurring: yup.boolean().default(false),
})

function FieldError({ msg }) {
  if (!msg) return null
  return <div className="mt-1 text-xs text-rose-200">{msg}</div>
}

export default function AddTransaction() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { addTransaction, updateTransaction, getTransaction } = useTransactions()

  const existing = useMemo(() => (id ? getTransaction(id) : null), [id, getTransaction])

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      amount: '',
      category: 'Food',
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
      notes: '',
      recurring: false,
    },
  })

  useEffect(() => {
    if (!isEdit) return
    if (!existing) return
    reset({
      title: existing.title || '',
      amount: existing.amount ?? '',
      category: existing.category || 'Food',
      type: existing.type || 'expense',
      date:
        typeof existing.date === 'string'
          ? existing.date.slice(0, 10)
          : new Date(existing.date).toISOString().slice(0, 10),
      notes: existing.notes || '',
      recurring: Boolean(existing.recurring),
    })
  }, [isEdit, existing, reset])

  const type = watch('type')

  const onSubmit = async (values) => {
    const tx = {
      id: isEdit ? existing?.id : uuidv4(),
      title: values.title.trim(),
      amount: Number(values.amount),
      category: values.category,
      type: values.type,
      date: new Date(values.date).toISOString(),
      notes: values.notes?.trim() || '',
      recurring: Boolean(values.recurring),
    }

    if (isEdit) {
      if (!existing) {
        navigate('/transactions')
        return
      }
      updateTransaction(existing.id, tx)
    } else {
      addTransaction(tx)
    }

    navigate('/transactions')
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl font-semibold text-white">
          {isEdit ? 'Edit transaction' : 'Add transaction'}
        </div>
        <div className="mt-1 text-sm text-slate-400">
          Keep it simple: title, amount, category, date, notes.
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-white/10 bg-white/5 p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-300">Type</label>
            <select
              {...register('type')}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <FieldError msg={errors.type?.message} />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Date</label>
            <input
              type="date"
              {...register('date')}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <FieldError msg={errors.date?.message} />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-300">Title</label>
            <input
              {...register('title')}
              placeholder="e.g. Lunch, Salary, Netflix"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <FieldError msg={errors.title?.message} />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Amount</label>
            <input
              inputMode="decimal"
              {...register('amount')}
              placeholder="e.g. 250"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <FieldError msg={errors.amount?.message} />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Category</label>
            <select
              {...register('category')}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              {type === 'income' ? (
                <>
                  <option value="General">General</option>
                  <option value="Salary">Salary</option>
                  <option value="Freelance">Freelance</option>
                </>
              ) : (
                EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))
              )}
            </select>
            <FieldError msg={errors.category?.message} />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-300">Notes</label>
            <textarea
              rows={3}
              {...register('notes')}
              placeholder="Optional"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <FieldError msg={errors.notes?.message} />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-200">
            <input
              type="checkbox"
              {...register('recurring')}
              className="h-4 w-4 rounded border-white/20 bg-white/5"
            />
            Recurring expense
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/transactions')}
            className="rounded-xl border border-white/10 bg-white/0 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            disabled={isSubmitting}
            type="submit"
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isEdit ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </div>
  )
}


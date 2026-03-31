import { format } from 'date-fns'
import { parseISO } from 'date-fns'
import { FaEdit, FaRedoAlt, FaTrash } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../utils/currencyFormatter.js'

export default function TransactionCard({ tx, onDelete }) {
  const isExpense = tx.type === 'expense'
  const date = typeof tx.date === 'string' ? parseISO(tx.date) : new Date(tx.date)

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="truncate text-sm font-semibold text-white">
              {tx.title}
            </div>
            {tx.recurring ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-200">
                <FaRedoAlt className="text-[10px]" /> Recurring
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>{tx.category}</span>
            <span>•</span>
            <span>{format(date, 'dd MMM yyyy')}</span>
            <span>•</span>
            <span className={isExpense ? 'text-rose-300' : 'text-emerald-300'}>
              {tx.type}
            </span>
          </div>
          {tx.notes ? (
            <div className="mt-2 line-clamp-2 text-xs text-slate-300/90">
              {tx.notes}
            </div>
          ) : null}
        </div>

        <div className="shrink-0 text-right">
          <div className={isExpense ? 'text-rose-200' : 'text-emerald-200'}>
            <span className="text-sm font-semibold">
              {isExpense ? '-' : '+'}
              {formatCurrency(tx.amount, 'INR')}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-end gap-2">
            <Link
              to={`/transactions/${tx.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/0 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/5"
            >
              <FaEdit /> Edit
            </Link>
            <button
              type="button"
              onClick={() => onDelete(tx.id)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/0 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/5"
            >
              <FaTrash /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


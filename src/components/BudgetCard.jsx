import { formatCurrency } from '../utils/currencyFormatter.js'

export default function BudgetCard({ monthlyBudget, totalExpenses, remaining, percentUsed }) {
  const bar = Math.max(0, Math.min(100, percentUsed || 0))
  const remainingColor = remaining >= 0 ? 'text-emerald-200' : 'text-rose-200'

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-white">Monthly budget</div>
          <div className="mt-1 text-xs text-slate-400">
            Used {formatCurrency(totalExpenses)} / {formatCurrency(monthlyBudget)}
          </div>
        </div>
        <div className={`text-sm font-semibold ${remainingColor}`}>
          {formatCurrency(remaining)} left
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-indigo-500"
          style={{ width: `${bar}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-slate-400">{bar.toFixed(0)}% used</div>
    </div>
  )
}


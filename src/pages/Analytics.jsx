import { useMemo, useState } from 'react'
import { parseISO, startOfMonth, addMonths, format as fmt } from 'date-fns'
import { useFinance } from '../context/FinanceContext.jsx'
import SpendingByCategoryChart from '../components/Charts/SpendingByCategoryChart.jsx'
import MonthlyTrendChart from '../components/Charts/MonthlyTrendChart.jsx'
import IncomeExpenseChart from '../components/Charts/IncomeExpenseChart.jsx'
import { formatCurrency } from '../utils/currencyFormatter.js'

function monthKey(d) {
  return fmt(d, 'yyyy-MM')
}

export default function Analytics() {
  const { transactions } = useFinance()
  const [month, setMonth] = useState(monthKey(new Date()))

  const range = useMemo(() => {
    const [y, m] = month.split('-').map(Number)
    const start = startOfMonth(new Date(y, m - 1, 1))
    const end = startOfMonth(addMonths(start, 1))
    return { start, end }
  }, [month])

  const computed = useMemo(() => {
    const filtered = transactions.filter((t) => {
      const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
      return d >= range.start && d < range.end
    })

    const income = filtered
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0)
    const expenses = filtered
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0)

    const byCategory = new Map()
    for (const t of filtered) {
      if (t.type !== 'expense') continue
      byCategory.set(t.category, (byCategory.get(t.category) || 0) + (Number(t.amount) || 0))
    }
    const pie = [...byCategory.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    const trend = Array.from({ length: 6 }).map((_, idx) => {
      const d = addMonths(range.start, idx - 5)
      const start = startOfMonth(d)
      const end = startOfMonth(addMonths(start, 1))
      const sum = transactions
        .filter((t) => t.type === 'expense')
        .filter((t) => {
          const td = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
          return td >= start && td < end
        })
        .reduce((s, t) => s + (Number(t.amount) || 0), 0)
      return { month: fmt(d, 'MMM'), expenses: sum }
    })

    const recurring = filtered
      .filter((t) => t.type === 'expense' && t.recurring)
      .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))

    return { income, expenses, pie, trend, recurring }
  }, [transactions, range.start, range.end])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xl font-semibold text-white">Analytics</div>
          <div className="mt-1 text-sm text-slate-400">
            Visual insights for the selected month.
          </div>
        </div>
        <div className="w-full md:w-auto">
          <label className="text-xs font-medium text-slate-300">Month</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 md:w-48"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs font-medium text-slate-400">Income</div>
          <div className="mt-2 text-lg font-semibold text-emerald-200">
            {formatCurrency(computed.income)}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs font-medium text-slate-400">Expenses</div>
          <div className="mt-2 text-lg font-semibold text-rose-200">
            {formatCurrency(computed.expenses)}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs font-medium text-slate-400">Net</div>
          <div className="mt-2 text-lg font-semibold text-white">
            {formatCurrency(computed.income - computed.expenses)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SpendingByCategoryChart data={computed.pie} />
        <MonthlyTrendChart data={computed.trend} />
        <IncomeExpenseChart
          data={[
            { label: fmt(range.start, 'MMM yyyy'), income: computed.income, expenses: computed.expenses },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="text-sm font-semibold text-white">Recurring expenses</div>
        <div className="mt-1 text-sm text-slate-400">
          Highlighted expenses you marked as recurring.
        </div>

        {!computed.recurring.length ? (
          <div className="mt-4 text-sm text-slate-400">No recurring expenses in this month.</div>
        ) : (
          <div className="mt-4 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10">
            {computed.recurring.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 bg-white/0 px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{t.title}</div>
                  <div className="mt-0.5 text-xs text-slate-400">{t.category}</div>
                </div>
                <div className="shrink-0 text-sm font-semibold text-rose-200">
                  -{formatCurrency(t.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


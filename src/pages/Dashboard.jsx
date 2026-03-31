import { useEffect, useMemo, useState } from 'react'
import { parseISO, startOfMonth, subMonths, format as fmt } from 'date-fns'
import { useFinance } from '../context/FinanceContext.jsx'
import BudgetCard from '../components/BudgetCard.jsx'
import SpendingByCategoryChart from '../components/Charts/SpendingByCategoryChart.jsx'
import MonthlyTrendChart from '../components/Charts/MonthlyTrendChart.jsx'
import IncomeExpenseChart from '../components/Charts/IncomeExpenseChart.jsx'
import { formatCurrency } from '../utils/currencyFormatter.js'
import { fetchExchangeRates } from '../services/api.js'

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-2 text-lg font-semibold text-white">{value}</div>
    </div>
  )
}

export default function Dashboard() {
  const { transactions, budget } = useFinance()
  const now = new Date()
  const monthStart = startOfMonth(now)

  const monthTx = useMemo(() => {
    return transactions.filter((t) => {
      const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
      return d >= monthStart
    })
  }, [transactions, monthStart])

  const totals = useMemo(() => {
    const income = monthTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0)
    const expenses = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0)
    const net = income - expenses

    const byCategory = new Map()
    for (const t of monthTx) {
      if (t.type !== 'expense') continue
      byCategory.set(t.category, (byCategory.get(t.category) || 0) + (Number(t.amount) || 0))
    }
    const topCategory =
      [...byCategory.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '—'

    const pie = [...byCategory.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    const trend = Array.from({ length: 6 }).map((_, idx) => {
      const d = subMonths(now, 5 - idx)
      const label = fmt(d, 'MMM')
      const start = startOfMonth(d)
      const end = startOfMonth(subMonths(d, -1))
      const sum = transactions
        .filter((t) => t.type === 'expense')
        .filter((t) => {
          const td = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
          return td >= start && td < end
        })
        .reduce((s, t) => s + (Number(t.amount) || 0), 0)
      return { month: label, expenses: sum }
    })

    return { income, expenses, net, topCategory, pie, trend }
  }, [monthTx, transactions, now])

  const budgetStats = useMemo(() => {
    const monthlyBudget = Number(budget.monthlyBudget) || 0
    const totalExpenses = totals.expenses
    const remaining = monthlyBudget - totalExpenses
    const percentUsed =
      monthlyBudget > 0 ? Math.min(100, (totalExpenses / monthlyBudget) * 100) : 0
    return { monthlyBudget, totalExpenses, remaining, percentUsed }
  }, [budget.monthlyBudget, totals.expenses])

  const [fxLoading, setFxLoading] = useState(false)
  const [usdNet, setUsdNet] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        setFxLoading(true)
        const data = await fetchExchangeRates('INR')
        const rate = data?.rates?.USD
        if (!rate) throw new Error('Missing USD rate')
        const converted = totals.net * rate
        if (alive) setUsdNet(converted)
      } catch {
        if (alive) setUsdNet(null)
      } finally {
        if (alive) setFxLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [totals.net])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl font-semibold text-white">Dashboard</div>
        <div className="mt-1 text-sm text-slate-400">
          This month: {fmt(now, 'MMMM yyyy')}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Stat label="Total Income" value={formatCurrency(totals.income)} />
        <Stat label="Total Expenses" value={formatCurrency(totals.expenses)} />
        <Stat label="Net Balance" value={formatCurrency(totals.net)} />
        <Stat label="Top Category" value={totals.topCategory} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <BudgetCard {...budgetStats} />
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-semibold text-white">
            Currency conversion (API)
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Net balance converted to USD (from INR)
          </div>

          <div className="mt-4 text-lg font-semibold text-white">
            {fxLoading ? 'Loading…' : usdNet == null ? 'Unavailable' : formatCurrency(usdNet, 'USD')}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Source: exchangerate-api.com
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SpendingByCategoryChart data={totals.pie} />
        <MonthlyTrendChart data={totals.trend} />
        <IncomeExpenseChart
          data={[
            { label: 'This month', income: totals.income, expenses: totals.expenses },
          ]}
        />
      </div>
    </div>
  )
}


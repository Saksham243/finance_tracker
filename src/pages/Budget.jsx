import { useMemo, useState } from 'react'
import BudgetCard from '../components/BudgetCard.jsx'
import { useBudget } from '../hooks/useBudget.js'

export default function Budget() {
  const { budget, setMonthlyBudget } = useBudget(new Date())
  const [value, setValue] = useState(String(budget.monthlyBudget || ''))

  const parsed = useMemo(() => {
    const n = Number(value)
    return Number.isFinite(n) && n >= 0 ? n : null
  }, [value])

  const save = () => {
    if (parsed == null) {
      return
    }
    setMonthlyBudget(parsed)
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl font-semibold text-white">Budget</div>
        <div className="mt-1 text-sm text-slate-400">
          Set a monthly budget and track how much you’ve used.
        </div>
      </div>

      <BudgetCard {...budget} />

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="text-sm font-semibold text-white">Set monthly budget</div>
        <div className="mt-1 text-xs text-slate-400">Example: 50000</div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
          <div className="w-full md:max-w-sm">
            <label className="text-xs font-medium text-slate-300">Amount (INR)</label>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputMode="numeric"
              placeholder="0"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <button
            type="button"
            onClick={save}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}


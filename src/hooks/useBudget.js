import { useMemo } from 'react'
import { useFinance } from '../context/FinanceContext.jsx'
import { isSameMonth, parseISO } from 'date-fns'

export function useBudget(month = new Date()) {
  const { budget, setMonthlyBudget, transactions } = useFinance()

  const stats = useMemo(() => {
    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .filter((t) => {
        const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
        return isSameMonth(d, month)
      })
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0)

    const monthlyBudget = Number(budget.monthlyBudget) || 0
    const remaining = monthlyBudget - totalExpenses
    const percentUsed =
      monthlyBudget > 0 ? Math.min(100, (totalExpenses / monthlyBudget) * 100) : 0

    return { monthlyBudget, totalExpenses, remaining, percentUsed }
  }, [budget.monthlyBudget, transactions, month])

  return { budget: stats, setMonthlyBudget }
}


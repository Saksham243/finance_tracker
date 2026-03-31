import { useMemo } from 'react'
import { useFinance } from '../context/FinanceContext.jsx'
import { isWithinInterval, parseISO } from 'date-fns'

export function useTransactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } =
    useFinance()

  const byId = useMemo(() => {
    const map = new Map()
    for (const t of transactions) map.set(t.id, t)
    return map
  }, [transactions])

  const getTransaction = (id) => byId.get(id) || null

  const queryTransactions = ({
    search = '',
    category = 'all',
    type = 'all',
    sortBy = 'date',
    sortDir = 'desc',
    dateFrom = null,
    dateTo = null,
  } = {}) => {
    const q = search.trim().toLowerCase()

    let rows = transactions

    if (q) {
      rows = rows.filter((t) => {
        const hay = `${t.title ?? ''} ${(t.notes ?? '').toString()}`
        return hay.toLowerCase().includes(q)
      })
    }

    if (category !== 'all') rows = rows.filter((t) => t.category === category)
    if (type !== 'all') rows = rows.filter((t) => t.type === type)

    if (dateFrom || dateTo) {
      const start = dateFrom ? parseISO(dateFrom) : new Date('1970-01-01')
      const end = dateTo ? parseISO(dateTo) : new Date('2999-12-31')
      rows = rows.filter((t) => {
        const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date)
        return isWithinInterval(d, { start, end })
      })
    }

    const dir = sortDir === 'asc' ? 1 : -1
    const safeDate = (t) =>
      typeof t.date === 'string' ? parseISO(t.date).getTime() : new Date(t.date).getTime()

    rows = [...rows].sort((a, b) => {
      if (sortBy === 'amount') return (a.amount - b.amount) * dir
      if (sortBy === 'category') return a.category.localeCompare(b.category) * dir
      return (safeDate(a) - safeDate(b)) * dir
    })

    return rows
  }

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransaction,
    queryTransactions,
  }
}


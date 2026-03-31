import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'finance_v1'

const FinanceContext = createContext(null)

function safeParse(json, fallback) {
  try {
    return JSON.parse(json)
  } catch {
    return fallback
  }
}

function loadInitialState() {
  const raw = localStorage.getItem(STORAGE_KEY)
  const parsed = raw ? safeParse(raw, null) : null
  return {
    transactions: Array.isArray(parsed?.transactions) ? parsed.transactions : [],
    budget:
      parsed?.budget && typeof parsed.budget.monthlyBudget === 'number'
        ? parsed.budget
        : { monthlyBudget: 0 },
  }
}

export function FinanceProvider({ children }) {
  const initial = useMemo(() => loadInitialState(), [])
  const [transactions, setTransactions] = useState(initial.transactions)
  const [budget, setBudgetState] = useState(initial.budget)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, budget }))
  }, [transactions, budget])

  const addTransaction = (tx) => {
    setTransactions((prev) => [tx, ...prev])
  }

  const updateTransaction = (id, patch) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    )
  }

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const setMonthlyBudget = (monthlyBudget) => {
    setBudgetState({ monthlyBudget })
  }

  const value = useMemo(
    () => ({
      transactions,
      budget,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setMonthlyBudget,
    }),
    [transactions, budget],
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
  return ctx
}


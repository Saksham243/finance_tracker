import { useMemo } from 'react'
import { formatCurrency } from '../utils/currencyFormatter.js'

export function useCurrency(currency = 'INR') {
  const fmt = useMemo(() => {
    return (amount) => formatCurrency(amount, currency)
  }, [currency])

  return { format: fmt }
}


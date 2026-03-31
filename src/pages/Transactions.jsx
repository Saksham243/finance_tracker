import { useMemo, useState } from 'react'
import SearchBar from '../components/SearchBar.jsx'
import Filters from '../components/Filters.jsx'
import TransactionCard from '../components/TransactionCard.jsx'
import { useDebounce } from '../hooks/useDebounce.js'
import { useTransactions } from '../hooks/useTransactions.js'

export default function Transactions() {
  const { queryTransactions, deleteTransaction } = useTransactions()

  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 250)

  const [category, setCategory] = useState('all')
  const [type, setType] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [dateFrom, setDateFrom] = useState(null)
  const [dateTo, setDateTo] = useState(null)

  const rows = useMemo(() => {
    return queryTransactions({
      search: debounced,
      category,
      type,
      sortBy,
      sortDir,
      dateFrom,
      dateTo,
    })
  }, [queryTransactions, debounced, category, type, sortBy, sortDir, dateFrom, dateTo])

  const onDelete = (id) => {
    deleteTransaction(id)
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl font-semibold text-white">Transactions</div>
        <div className="mt-1 text-sm text-slate-400">
          Search, filter, sort, edit or delete.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-1">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <div className="md:col-span-2">
          <Filters
            category={category}
            setCategory={setCategory}
            type={type}
            setType={setType}
            sortBy={sortBy}
            setSortBy={setSortBy}
            sortDir={sortDir}
            setSortDir={setSortDir}
            dateFrom={dateFrom}
            setDateFrom={setDateFrom}
            dateTo={dateTo}
            setDateTo={setDateTo}
          />
        </div>
      </div>

      {!rows.length ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
          <div className="text-sm font-semibold text-white">No transactions</div>
          <div className="mt-1 text-sm text-slate-400">
            Add your first transaction to see it here.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((tx) => (
            <TransactionCard key={tx.id} tx={tx} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  )
}


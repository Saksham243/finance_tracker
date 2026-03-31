import { NavLink, Outlet } from 'react-router-dom'
import { FaChartPie, FaHome, FaMoneyBillWave, FaPlus, FaReceipt } from 'react-icons/fa'

const linkBase =
  'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition'

const linkClass = ({ isActive }) =>
  isActive
    ? `${linkBase} bg-white/10 text-white`
    : `${linkBase} text-slate-300 hover:bg-white/5 hover:text-white`

export default function Layout() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/75 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500/20 text-indigo-200">
              <FaMoneyBillWave />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                Personal Finance
              </div>
              <div className="text-xs text-slate-400">Simple expense tracker</div>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={linkClass}>
              <FaHome /> Dashboard
            </NavLink>
            <NavLink to="/transactions" className={linkClass}>
              <FaReceipt /> Transactions
            </NavLink>
            <NavLink to="/budget" className={linkClass}>
              <FaMoneyBillWave /> Budget
            </NavLink>
            <NavLink to="/analytics" className={linkClass}>
              <FaChartPie /> Analytics
            </NavLink>
          </nav>

          <NavLink
            to="/transactions/new"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            <FaPlus /> Add
          </NavLink>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}


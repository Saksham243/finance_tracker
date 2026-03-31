export default function SearchBar({ value, onChange }) {
  return (
    <div className="w-full">
      <label className="text-xs font-medium text-slate-300">Search</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title or notes..."
        className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      />
    </div>
  )
}


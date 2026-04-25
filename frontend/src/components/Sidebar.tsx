const categories = ['All', 'Crypto', 'Technology', 'Sports', 'Entertainment', 'Politics', 'Science']

const icons: Record<string, string> = {
  All: '🌐', Crypto: '₿', Technology: '💻', Sports: '⚽',
  Entertainment: '🎬', Politics: '🏛️', Science: '🔬',
}

interface SidebarProps {
  selected: string
  onSelect: (cat: string) => void
  onCreateClick: () => void
  isConnected: boolean
}

export default function Sidebar({ selected, onSelect, onCreateClick, isConnected }: SidebarProps) {
  return (
    <aside className="w-56 shrink-0 bg-gray-900 border-r border-gray-800 min-h-screen p-4 hidden md:block">
      <div className="mb-6">
        <button
          onClick={onCreateClick}
          disabled={!isConnected}
          className="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg text-sm transition-all"
        >
          + Create Market
        </button>
      </div>

      <p className="text-gray-500 text-xs uppercase tracking-widest mb-3 px-2">Categories</p>
      <nav className="space-y-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
              selected === cat
                ? 'bg-violet-600/20 text-violet-400 font-semibold'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span>{icons[cat]}</span>
            <span>{cat}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}

import { useState } from 'react'

const CATEGORIES = ['Crypto', 'Technology', 'Sports', 'Entertainment', 'Politics', 'Science']

interface Props {
  onClose: () => void
  onCreate: (
    title: string, description: string, category: string,
    resolutionTime: number, feePercent: number, initialLiquidity: string
  ) => Promise<void>
}

export default function CreateMarketModal({ onClose, onCreate }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Crypto')
  const [days, setDays] = useState('30')
  const [fee, setFee] = useState('200')
  const [liquidity, setLiquidity] = useState('0.1')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  async function handle() {
    if (!title.trim()) { setMsg('Title is required'); return }
    setBusy(true); setMsg('')
    try {
      const resolutionTime = Math.floor(Date.now() / 1000) + parseInt(days) * 86400
      await onCreate(title, description, category, resolutionTime, parseInt(fee), liquidity)
      setMsg('Market created!')
      setTimeout(onClose, 1200)
    } catch (e: any) {
      setMsg('Error: ' + (e.reason || e.message))
    } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <h2 className="text-white font-bold text-lg">Create Market</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl">✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Market Question *</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Will Bitcoin reach $100k by end of 2026?"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 placeholder-gray-600"
            />
          </div>

          <div>
            <label className="text-gray-400 text-xs mb-1 block">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="Additional context..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500 placeholder-gray-600 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Duration (days)</label>
              <input
                type="number"
                min="1"
                value={days}
                onChange={e => setDays(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Fee (basis pts, 200=2%)</label>
              <input
                type="number"
                min="10"
                max="500"
                value={fee}
                onChange={e => setFee(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Initial Liquidity (ETH)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={liquidity}
                onChange={e => setLiquidity(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-800 rounded-lg p-3 text-xs text-gray-400 space-y-1">
            <div className="flex justify-between"><span>Resolution in</span><span className="text-white">{days} days</span></div>
            <div className="flex justify-between"><span>Trading fee</span><span className="text-white">{(parseInt(fee || '0') / 100).toFixed(1)}%</span></div>
            <div className="flex justify-between"><span>Initial liquidity</span><span className="text-white">{liquidity} ETH</span></div>
          </div>

          <button
            onClick={handle}
            disabled={busy}
            className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold text-sm transition-all"
          >
            {busy ? 'Creating...' : 'Create Market'}
          </button>

          {msg && (
            <div className={`text-sm text-center rounded-lg p-2 ${
              msg.startsWith('Error') ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'
            }`}>
              {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

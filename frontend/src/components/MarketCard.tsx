import { useState } from 'react'
import type { MarketData } from '../hooks/useContracts'

const categoryEmoji: Record<string, string> = {
  Crypto: '₿', Technology: '💻', Sports: '⚽',
  Entertainment: '🎬', Politics: '🏛️', Science: '🔬',
}

const outcomeLabel = ['', 'YES ✓', 'NO ✓', 'INVALID']
const outcomeColor = ['', 'text-green-400', 'text-red-400', 'text-yellow-400']

interface Props {
  market: MarketData
  onTrade: (market: MarketData) => void
  onLiquidity: (market: MarketData) => void
  onClaim: (market: MarketData) => void
  isConnected: boolean
}

export default function MarketCard({ market, onTrade, onLiquidity, onClaim, isConnected }: Props) {
  const [hover, setHover] = useState<'yes' | 'no' | null>(null)

  const yesW = `${(market.yesPrice * 100).toFixed(1)}%`
  const noW  = `${(market.noPrice  * 100).toFixed(1)}%`

  const stateLabel = market.state === 1 ? 'PAUSED' : market.resolved ? 'RESOLVED' : 'LIVE'
  const stateColor = market.state === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                     market.resolved    ? 'bg-gray-700 text-gray-400' :
                                          'bg-green-500/20 text-green-400'

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-violet-700 transition-all group">
      {/* Top banner */}
      <div className="h-2 bg-gradient-to-r from-violet-600 to-indigo-500" />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{categoryEmoji[market.category] ?? '📊'}</span>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wide">{market.category}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${stateColor}`}>{stateLabel}</span>
                {!market.resolved && <span className="text-xs text-gray-500">{market.daysLeft}d left</span>}
              </div>
            </div>
          </div>
          {market.resolved && market.outcome > 0 && (
            <span className={`text-sm font-bold ${outcomeColor[market.outcome]}`}>
              {outcomeLabel[market.outcome]}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-white font-semibold text-sm leading-snug mb-4 line-clamp-2 min-h-[2.5rem]">
          {market.title}
        </h3>

        {/* Probability bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-green-400 font-semibold">YES {yesW}</span>
            <span className="text-red-400 font-semibold">NO {noW}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-800 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-500"
              style={{ width: yesW }}
            />
            <div className="h-full flex-1 bg-gradient-to-r from-red-400 to-red-500" />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          {[
            { label: 'Volume', value: `${parseFloat(market.volume).toFixed(3)} ETH` },
            { label: 'Liquidity', value: `${parseFloat(market.liquidity).toFixed(3)} ETH` },
            { label: 'Fee', value: `${(market.feePercent / 100).toFixed(1)}%` },
          ].map(s => (
            <div key={s.label} className="bg-gray-800 rounded-lg p-2">
              <div className="text-gray-500 text-xs">{s.label}</div>
              <div className="text-white text-xs font-semibold mt-0.5">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        {market.resolved ? (
          <button
            onClick={() => onClaim(market)}
            disabled={!isConnected}
            className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-sm font-semibold transition-all"
          >
            Claim Payout
          </button>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onTrade(market)}
                onMouseEnter={() => setHover('yes')}
                onMouseLeave={() => setHover(null)}
                disabled={!isConnected || market.state !== 0}
                className="py-2 rounded-lg bg-green-600/20 hover:bg-green-600 border border-green-700 hover:border-green-500 text-green-400 hover:text-white text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy YES
              </button>
              <button
                onClick={() => onTrade(market)}
                onMouseEnter={() => setHover('no')}
                onMouseLeave={() => setHover(null)}
                disabled={!isConnected || market.state !== 0}
                className="py-2 rounded-lg bg-red-600/20 hover:bg-red-600 border border-red-700 hover:border-red-500 text-red-400 hover:text-white text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy NO
              </button>
            </div>
            <button
              onClick={() => onLiquidity(market)}
              disabled={!isConnected || market.state !== 0}
              className="w-full py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              + Add Liquidity
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

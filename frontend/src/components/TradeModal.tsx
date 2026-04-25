import { useState, useEffect } from 'react'
import type { MarketData } from '../hooks/useContracts'

interface Props {
  market: MarketData
  onClose: () => void
  onBuy: (isYes: boolean, shares: string, maxCost: string) => Promise<void>
  onSell: (isYes: boolean, shares: string) => Promise<void>
  onClaim: () => Promise<void>
  userBalances: { yes: string; no: string; lp: string; claimable: string }
  calcCost: (isYes: boolean, shares: string) => Promise<string>
}

export default function TradeModal({ market, onClose, onBuy, onSell, onClaim, userBalances, calcCost }: Props) {
  const [tab, setTab] = useState<'buy' | 'sell' | 'claim'>('buy')
  const [side, setSide] = useState<'yes' | 'no'>('yes')
  const [amount, setAmount] = useState('0.1')
  const [estimatedCost, setEstimatedCost] = useState('0')
  const [busy, setBusy] = useState(false)
  const [txMsg, setTxMsg] = useState('')

  useEffect(() => {
    if (tab !== 'buy' || !amount || parseFloat(amount) <= 0) return
    const t = setTimeout(async () => {
      const cost = await calcCost(side === 'yes', amount)
      setEstimatedCost(cost)
    }, 400)
    return () => clearTimeout(t)
  }, [amount, side, tab, calcCost])

  async function handleBuy() {
    setBusy(true); setTxMsg('')
    try {
      const slippage = (parseFloat(estimatedCost) * 1.02).toFixed(6)
      await onBuy(side === 'yes', amount, slippage)
      setTxMsg('Trade successful!')
    } catch (e: any) {
      setTxMsg('Error: ' + (e.reason || e.message))
    } finally { setBusy(false) }
  }

  async function handleSell() {
    setBusy(true); setTxMsg('')
    try {
      await onSell(side === 'yes', amount)
      setTxMsg('Sold successfully!')
    } catch (e: any) {
      setTxMsg('Error: ' + (e.reason || e.message))
    } finally { setBusy(false) }
  }

  async function handleClaim() {
    setBusy(true); setTxMsg('')
    try {
      await onClaim()
      setTxMsg('Claimed!')
    } catch (e: any) {
      setTxMsg('Error: ' + (e.reason || e.message))
    } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div>
            <h2 className="text-white font-bold text-base line-clamp-1">{market.title}</h2>
            <p className="text-gray-500 text-xs mt-0.5">{market.category} · Fee {(market.feePercent / 100).toFixed(1)}%</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">✕</button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-800">
          {(['buy', 'sell', 'claim'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setTxMsg('') }}
              className={`flex-1 py-3 text-sm font-semibold capitalize transition-all ${
                tab === t ? 'text-violet-400 border-b-2 border-violet-500' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-4">
          {/* Balances */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-gray-500">YES balance</div>
              <div className="text-green-400 font-semibold mt-0.5">{parseFloat(userBalances.yes).toFixed(4)}</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-gray-500">NO balance</div>
              <div className="text-red-400 font-semibold mt-0.5">{parseFloat(userBalances.no).toFixed(4)}</div>
            </div>
          </div>

          {tab === 'claim' ? (
            <div className="space-y-4">
              <div className="bg-violet-900/30 border border-violet-700 rounded-lg p-4 text-center">
                <div className="text-gray-400 text-sm">Claimable</div>
                <div className="text-white text-2xl font-bold mt-1">{parseFloat(userBalances.claimable).toFixed(6)} ETH</div>
              </div>
              <button
                onClick={handleClaim}
                disabled={busy || parseFloat(userBalances.claimable) === 0}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold transition-all"
              >
                {busy ? 'Claiming...' : 'Claim Payout'}
              </button>
            </div>
          ) : (
            <>
              {/* Side selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSide('yes')}
                  className={`py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                    side === 'yes'
                      ? 'bg-green-600 border-green-500 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-green-700'
                  }`}
                >
                  YES · {(market.yesPrice * 100).toFixed(1)}%
                </button>
                <button
                  onClick={() => setSide('no')}
                  className={`py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                    side === 'no'
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-red-700'
                  }`}
                >
                  NO · {(market.noPrice * 100).toFixed(1)}%
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">
                  {tab === 'buy' ? 'Shares to buy' : 'Shares to sell'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500"
                  />
                  {['0.1', '0.5', '1'].map(v => (
                    <button
                      key={v}
                      onClick={() => setAmount(v)}
                      className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 text-xs hover:border-violet-500 hover:text-violet-400 transition-all"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cost estimate */}
              {tab === 'buy' && (
                <div className="bg-gray-800 rounded-lg p-3 flex justify-between text-sm">
                  <span className="text-gray-400">Estimated cost</span>
                  <span className="text-white font-semibold">{parseFloat(estimatedCost).toFixed(6)} ETH</span>
                </div>
              )}

              <button
                onClick={tab === 'buy' ? handleBuy : handleSell}
                disabled={busy || !amount || parseFloat(amount) <= 0}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-40 ${
                  tab === 'buy'
                    ? 'bg-violet-600 hover:bg-violet-500 text-white'
                    : 'bg-orange-600 hover:bg-orange-500 text-white'
                }`}
              >
                {busy ? 'Processing...' : tab === 'buy' ? `Buy ${side.toUpperCase()} Shares` : `Sell ${side.toUpperCase()} Shares`}
              </button>
            </>
          )}

          {txMsg && (
            <div className={`text-sm text-center rounded-lg p-2 ${
              txMsg.startsWith('Error') ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'
            }`}>
              {txMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

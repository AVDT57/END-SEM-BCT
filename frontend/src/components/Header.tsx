interface HeaderProps {
  account: string
  chainId: number
  onConnect: () => void
}

export default function Header({ account, chainId, onConnect }: HeaderProps) {
  const short = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : ''
  const isLocal = chainId === 31337

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">P</div>
        <span className="text-white font-bold text-xl tracking-tight">PredictX</span>
        <span className="text-gray-500 text-sm hidden sm:block">Decentralized Prediction Markets</span>
      </div>

      <div className="flex items-center gap-3">
        {account && (
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isLocal ? 'bg-yellow-400' : 'bg-green-400'}`} />
            <span className="text-gray-400 text-sm hidden sm:block">{isLocal ? 'Localhost' : `Chain ${chainId}`}</span>
          </div>
        )}
        <button
          onClick={onConnect}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            account
              ? 'bg-gray-800 text-gray-300 border border-gray-700 hover:border-violet-500'
              : 'bg-violet-600 text-white hover:bg-violet-500'
          }`}
        >
          {account ? short : 'Connect Wallet'}
        </button>
      </div>
    </header>
  )
}

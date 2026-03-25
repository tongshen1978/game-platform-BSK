'use client';

import { Wallet, formatCurrency, CURRENCY_SYMBOLS } from '@/lib/types';

interface WalletCardProps {
  wallet: Wallet;
  onDeposit: () => void;
  onWithdraw?: () => void;
}

export default function WalletCard({ wallet, onDeposit, onWithdraw }: WalletCardProps) {
  const displayBalance = formatCurrency(wallet.balance, wallet.currency);
  const displayLocked = formatCurrency(wallet.lockedBalance, wallet.currency);
  const displayDeposited = formatCurrency(wallet.totalDeposited, wallet.currency);
  const displaySpent = formatCurrency(wallet.totalSpent, wallet.currency);

  return (
    <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 rounded-2xl p-6 shadow-2xl border border-cyan-500/30">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-gray-300 text-sm font-semibold">Available Balance</p>
          <h2 className="text-4xl font-bold text-white mt-1">{displayBalance}</h2>
        </div>
        <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/50">
          <span className="text-2xl font-bold text-white">
            {CURRENCY_SYMBOLS[wallet.currency]}
          </span>
        </div>
      </div>

      {/* Locked Balance (if any) */}
      {wallet.lockedBalance > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-yellow-300 text-sm font-semibold">🔒 Locked</span>
            <span className="text-yellow-300 font-bold">{displayLocked}</span>
          </div>
          <p className="text-yellow-200/70 text-xs mt-1">
            Funds locked in pending transactions
          </p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
          <p className="text-gray-300 text-xs mb-1">Total Deposited</p>
          <p className="text-green-400 font-bold text-lg">{displayDeposited}</p>
        </div>
        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
          <p className="text-gray-300 text-xs mb-1">Total Spent</p>
          <p className="text-red-400 font-bold text-lg">{displaySpent}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onDeposit}
          className="flex-1 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 transition-all transform hover:scale-105 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Deposit
        </button>
        {onWithdraw && (
          <button
            onClick={onWithdraw}
            className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/50 transition-all transform hover:scale-105 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
            Withdraw
          </button>
        )}
      </div>

      {/* Currency Badge */}
      <div className="mt-4 text-center">
        <span className="inline-block px-3 py-1 bg-black/30 rounded-full text-gray-300 text-xs font-semibold">
          {wallet.currency} Wallet
        </span>
      </div>
    </div>
  );
}

// Compact Wallet Display (for header/navbar)
export function WalletBadge({ wallet }: { wallet: Wallet }) {
  return (
    <div className="flex items-center gap-2 bg-gradient-to-r from-purple-900/80 to-indigo-900/80 backdrop-blur-sm px-4 py-2 rounded-full border border-cyan-500/30">
      <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center">
        <span className="text-sm font-bold text-white">
          {CURRENCY_SYMBOLS[wallet.currency]}
        </span>
      </div>
      <div>
        <p className="text-gray-300 text-xs">Balance</p>
        <p className="text-white font-bold text-sm">
          {formatCurrency(wallet.balance, wallet.currency)}
        </p>
      </div>
    </div>
  );
}

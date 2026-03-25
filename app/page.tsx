'use client';

import { useState } from 'react';
import GameGrid from '@/components/GameGrid';
import WalletCard, { WalletBadge } from '@/components/WalletCard';
import PaymentQRUpload from '@/components/PaymentQRUpload';
import { Game, Wallet, PaymentMethod } from '@/lib/types';

// Mock Data
const mockWallet: Wallet = {
  id: '1',
  userId: '1',
  currency: 'PKR',
  balance: 250000, // 2500 PKR
  lockedBalance: 0,
  totalDeposited: 500000,
  totalSpent: 250000,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockGames: Game[] = [
  {
    id: '1',
    slug: 'lucky-spin',
    title: 'Lucky Spin Wheel',
    titleUrdu: 'خوش قسمت چکر',
    description: 'Spin the wheel and win big prizes!',
    descriptionUrdu: 'پہیہ گھمائیں اور بڑے انعامات جیتیں!',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=400&fit=crop',
    thumbnailBlurHash: 'LKO2?U%2Tw=w]~RBVZRi};RPxuwH',
    category: 'Casual',
    tags: ['spin', 'luck', 'instant'],
    entryCost: 10000, // 100 PKR
    maxWinAmount: 100000, // 1000 PKR
    isActive: true,
    playCount: 15420,
    rating: 4.8,
    sortOrder: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    slug: 'color-prediction',
    title: 'Color Prediction',
    titleUrdu: 'رنگ کی پیشن گوئی',
    description: 'Predict the color and multiply your coins!',
    descriptionUrdu: 'رنگ کی پیشن گوئی کریں اور اپنے سکے بڑھائیں!',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&h=400&fit=crop',
    thumbnailBlurHash: 'L6Pj0^jE.AyE_3t7t7R**0o#DgR4',
    category: 'Prediction',
    tags: ['color', 'prediction', 'fast'],
    entryCost: 5000,
    maxWinAmount: 50000,
    isActive: true,
    playCount: 28350,
    rating: 4.6,
    sortOrder: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    slug: 'number-guess',
    title: 'Number Guessing',
    titleUrdu: 'نمبر اندازہ',
    description: 'Guess the right number and win!',
    descriptionUrdu: 'صحیح نمبر کا اندازہ لگائیں اور جیتیں!',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&h=400&fit=crop',
    thumbnailBlurHash: 'L02r8w00~q%M-;j[j[j[00j[j[j[',
    category: 'Puzzle',
    tags: ['numbers', 'brain', 'strategy'],
    entryCost: 15000,
    maxWinAmount: 150000,
    isActive: true,
    playCount: 9870,
    rating: 4.9,
    sortOrder: 3,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    slug: 'dice-roll',
    title: 'Dice Master',
    titleUrdu: 'ڈائس ماسٹر',
    description: 'Roll the dice and test your luck!',
    descriptionUrdu: 'ڈائس رول کریں اور اپنی قسمت آزمائیں!',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&h=400&fit=crop',
    thumbnailBlurHash: 'L13[email protected]',
    category: 'Luck',
    tags: ['dice', 'luck', 'classic'],
    entryCost: 8000,
    maxWinAmount: 80000,
    isActive: true,
    playCount: 19200,
    rating: 4.7,
    sortOrder: 4,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    slug: 'card-flip',
    title: 'Card Flip Challenge',
    titleUrdu: 'کارڈ فلپ چیلنج',
    description: 'Flip cards and match pairs to win!',
    descriptionUrdu: 'کارڈ پلٹیں اور جوڑے ملائیں!',
    thumbnailUrl: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=400&fit=crop',
    thumbnailBlurHash: 'L6PZfxWB2yk8~q%NM{R*00M{M{of',
    category: 'Memory',
    tags: ['cards', 'memory', 'skill'],
    entryCost: 12000,
    maxWinAmount: 120000,
    isActive: true,
    playCount: 11500,
    rating: 4.5,
    sortOrder: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    code: 'easypaisa',
    name: 'EasyPaisa',
    nameUrdu: 'ایزی پیسہ',
    type: 'qr_code',
    supportedCurrencies: ['PKR'],
    isActive: true,
    qrCodeStaticUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=easypaisa://pay?account=03001234567',
    accountNumber: '03001234567',
    accountName: 'Game Platform',
    instructions: 'Scan QR code with EasyPaisa app and upload payment screenshot',
    instructionsUrdu: 'ایزی پیسہ ایپ سے QR کوڈ اسکین کریں اور ادائیگی کا اسکرین شاٹ اپ لوڈ کریں',
    minAmount: 10000,
    maxAmount: 2500000,
    processingTime: '5-10 minutes',
    fees: 0,
    sortOrder: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    code: 'jazzcash',
    name: 'JazzCash',
    nameUrdu: 'جاز کیش',
    type: 'qr_code',
    supportedCurrencies: ['PKR'],
    isActive: true,
    qrCodeStaticUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=jazzcash://pay?account=03009876543',
    accountNumber: '03009876543',
    accountName: 'Game Platform',
    instructions: 'Scan QR code with JazzCash app and upload payment screenshot',
    instructionsUrdu: 'جاز کیش ایپ سے QR کوڈ اسکین کریں اور ادائیگی کا اسکرین شاٹ اپ لوڈ کریں',
    minAmount: 10000,
    maxAmount: 2500000,
    processingTime: '5-10 minutes',
    fees: 0,
    sortOrder: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function HomePage() {
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [depositAmount, setDepositAmount] = useState(1000);
  const [showDepositModal, setShowDepositModal] = useState(false);

  const handleGameClick = (game: Game) => {
    alert(`🎮 ${game.title}\n\nEntry Cost: ₨${game.entryCost / 100}\nMax Win: ₨${game.maxWinAmount / 100}\n\n(Demo Mode - No real gameplay)`);
  };

  const handleDeposit = () => {
    setShowDepositModal(true);
  };

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method);
    setShowDepositModal(false);
    setShowPayment(true);
  };

  const handlePaymentSubmit = async (proofFile: File, referenceId?: string) => {
    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert('✅ Payment proof submitted successfully!\n\nYour deposit will be reviewed and credited within 5-10 minutes.');
    setShowPayment(false);
    setSelectedPaymentMethod(null);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-purple-900/95 via-indigo-900/95 to-blue-900/95 backdrop-blur-lg border-b border-cyan-500/30 shadow-2xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/50 pulse-glow">
                <span className="text-2xl">🎮</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gradient">GameHub</h1>
                <p className="text-xs text-gray-300">Play & Win Big</p>
              </div>
            </div>

            {/* Wallet Badge */}
            <WalletBadge wallet={mockWallet} />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Win Real Money
              <span className="block text-gradient mt-2">Playing Games!</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Pakistan's #1 Gaming Platform - Easy Deposits via EasyPaisa & JazzCash
            </p>
          </div>

          {/* Wallet Card */}
          <div className="max-w-md mx-auto mb-8">
            <WalletCard wallet={mockWallet} onDeposit={handleDeposit} />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
            <div className="card text-center">
              <p className="text-3xl font-bold text-cyan-400">50K+</p>
              <p className="text-sm text-gray-300">Active Players</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-green-400">₨2.5M</p>
              <p className="text-sm text-gray-300">Won Today</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-purple-400">24/7</p>
              <p className="text-sm text-gray-300">Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-3xl font-bold text-white">🎯 Popular Games</h3>
            <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white font-semibold transition-all">
              View All →
            </button>
          </div>
          <GameGrid games={mockGames} onGameClick={handleGameClick} userCurrency="PKR" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white text-center mb-12">Why Choose GameHub?</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card card-hover text-center">
              <div className="text-5xl mb-4">⚡</div>
              <h4 className="text-xl font-bold text-cyan-300 mb-2">Instant Deposits</h4>
              <p className="text-gray-300">EasyPaisa & JazzCash supported. Deposits credited in 5-10 minutes.</p>
            </div>
            <div className="card card-hover text-center">
              <div className="text-5xl mb-4">🔒</div>
              <h4 className="text-xl font-bold text-cyan-300 mb-2">100% Secure</h4>
              <p className="text-gray-300">Your money and data are protected with bank-level security.</p>
            </div>
            <div className="card card-hover text-center">
              <div className="text-5xl mb-4">💰</div>
              <h4 className="text-xl font-bold text-cyan-300 mb-2">Big Wins</h4>
              <p className="text-gray-300">Win up to 10x your bet on every game. Real money, real wins!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 border-t border-cyan-500/20 py-8 px-4 mt-16">
        <div className="container mx-auto text-center">
          <p className="text-gray-400 mb-4">© 2026 GameHub - Pakistan's Premier Gaming Platform</p>
          <div className="flex justify-center gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-cyan-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Support</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 rounded-2xl max-w-md w-full p-6 border border-cyan-500/30">
            <h3 className="text-2xl font-bold text-white mb-4">Select Deposit Amount</h3>
            
            <div className="mb-6">
              <label className="block text-gray-300 text-sm font-semibold mb-2">Amount (PKR)</label>
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value))}
                min="100"
                max="25000"
                step="100"
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white text-2xl font-bold text-center"
              />
              <div className="flex gap-2 mt-3">
                {[500, 1000, 2000, 5000].map(amount => (
                  <button
                    key={amount}
                    onClick={() => setDepositAmount(amount)}
                    className="flex-1 px-3 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 rounded-lg text-cyan-300 font-semibold text-sm transition-all"
                  >
                    ₨{amount}
                  </button>
                ))}
              </div>
            </div>

            <h4 className="text-lg font-bold text-white mb-3">Choose Payment Method</h4>
            <div className="space-y-3 mb-6">
              {mockPaymentMethods.map(method => (
                <button
                  key={method.id}
                  onClick={() => handlePaymentMethodSelect(method)}
                  className="w-full p-4 bg-white/10 hover:bg-white/20 border border-cyan-500/30 hover:border-cyan-500 rounded-xl transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">💳</span>
                    </div>
                    <div className="text-left">
                      <p className="text-white font-bold">{method.name}</p>
                      <p className="text-gray-400 text-xs">{method.processingTime}</p>
                    </div>
                  </div>
                  <svg className="w-6 h-6 text-cyan-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowDepositModal(false)}
              className="w-full px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && selectedPaymentMethod && (
        <PaymentQRUpload
          paymentMethod={selectedPaymentMethod}
          amount={depositAmount}
          currency="PKR"
          onSubmit={handlePaymentSubmit}
          onCancel={() => {
            setShowPayment(false);
            setSelectedPaymentMethod(null);
          }}
        />
      )}
    </div>
  );
}

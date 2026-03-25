// Database Types
export type Currency = 'PKR' | 'AED' | 'SAR' | 'USD';
export type Language = 'en' | 'ur';
export type TransactionType = 'deposit' | 'withdrawal' | 'game_purchase' | 'game_win' | 'refund';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';
export type PaymentMethodType = 'qr_code' | 'manual' | 'api';
export type OTPPurpose = 'login' | 'registration' | 'withdrawal';

export interface User {
  id: string;
  phoneNumber: string;
  phoneCountryCode: string;
  email?: string;
  username: string;
  preferredLanguage: Language;
  preferredCurrency: Currency;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  currency: Currency;
  balance: number; // Stored in smallest unit (paisa, fils, etc.)
  lockedBalance: number;
  totalDeposited: number;
  totalSpent: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  status: TransactionStatus;
  paymentMethod?: string;
  paymentProofUrl?: string;
  qrCodeUrl?: string;
  referenceId?: string;
  description?: string;
  metadata?: Record<string, any>;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentMethod {
  id: string;
  code: string;
  name: string;
  nameUrdu?: string;
  type: PaymentMethodType;
  supportedCurrencies: Currency[];
  isActive: boolean;
  qrCodeStaticUrl?: string;
  accountNumber?: string;
  accountName?: string;
  instructions?: string;
  instructionsUrdu?: string;
  minAmount?: number;
  maxAmount?: number;
  processingTime?: string;
  fees?: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  titleUrdu?: string;
  description: string;
  descriptionUrdu?: string;
  thumbnailUrl: string;
  thumbnailBlurHash?: string;
  category: string;
  tags: string[];
  entryCost: number;
  maxWinAmount: number;
  isActive: boolean;
  playCount: number;
  rating: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OTPVerification {
  id: string;
  phoneNumber: string;
  phoneCountryCode: string;
  otpCode: string;
  purpose: OTPPurpose;
  isUsed: boolean;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form Types
export interface LoginFormData {
  phoneNumber: string;
  phoneCountryCode: string;
}

export interface OTPVerifyFormData {
  phoneNumber: string;
  phoneCountryCode: string;
  otpCode: string;
}

export interface DepositFormData {
  amount: number;
  currency: Currency;
  paymentMethodCode: string;
  paymentProofFile?: File;
}

// Currency Utilities
export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  PKR: '₨',
  AED: 'د.إ',
  SAR: '﷼',
  USD: '$',
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  PKR: 'Pakistani Rupee',
  AED: 'UAE Dirham',
  SAR: 'Saudi Riyal',
  USD: 'US Dollar',
};

// Convert smallest unit to display amount
export function formatCurrency(amount: number, currency: Currency): string {
  const divisor = currency === 'USD' ? 100 : 100; // All use 100 for now
  const displayAmount = amount / divisor;
  return `${CURRENCY_SYMBOLS[currency]}${displayAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Convert display amount to smallest unit
export function toSmallestUnit(amount: number, currency: Currency): number {
  const multiplier = currency === 'USD' ? 100 : 100;
  return Math.round(amount * multiplier);
}

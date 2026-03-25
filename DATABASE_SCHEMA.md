# Database Schema for Game Platform

## Overview
This schema supports a gaming platform with multi-currency wallet system and hyper-local payment methods for Pakistan and Middle East markets.

## Database Models

### 1. Users Table
```typescript
interface User {
  id: string;                    // UUID primary key
  phoneNumber: string;           // Primary login method (unique)
  phoneCountryCode: string;      // e.g., "+92" for Pakistan
  email?: string;                // Optional
  username: string;              // Display name
  preferredLanguage: 'en' | 'ur'; // English or Urdu
  preferredCurrency: 'PKR' | 'AED' | 'SAR' | 'USD'; // Default currency
  isVerified: boolean;           // Phone verification status
  isActive: boolean;             // Account status
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}
```

**SQL (PostgreSQL/Supabase):**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) NOT NULL UNIQUE,
  phone_country_code VARCHAR(5) NOT NULL DEFAULT '+92',
  email VARCHAR(255),
  username VARCHAR(100) NOT NULL,
  preferred_language VARCHAR(2) DEFAULT 'en',
  preferred_currency VARCHAR(3) DEFAULT 'PKR',
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_email ON users(email);
```

**MongoDB:**
```javascript
{
  _id: ObjectId,
  phoneNumber: { type: String, required: true, unique: true },
  phoneCountryCode: { type: String, default: '+92' },
  email: String,
  username: { type: String, required: true },
  preferredLanguage: { type: String, enum: ['en', 'ur'], default: 'en' },
  preferredCurrency: { type: String, enum: ['PKR', 'AED', 'SAR', 'USD'], default: 'PKR' },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLoginAt: Date
}
```

---

### 2. Wallets Table
```typescript
interface Wallet {
  id: string;                    // UUID primary key
  userId: string;                // Foreign key to users
  currency: 'PKR' | 'AED' | 'SAR' | 'USD';
  balance: number;               // Current balance (stored as smallest unit: paisa, fils, etc.)
  lockedBalance: number;         // Balance locked in pending transactions
  totalDeposited: number;        // Lifetime deposits
  totalSpent: number;            // Lifetime spending
  createdAt: Date;
  updatedAt: Date;
}
```

**SQL:**
```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  currency VARCHAR(3) NOT NULL,
  balance BIGINT DEFAULT 0,           -- Store in smallest unit (paisa/fils)
  locked_balance BIGINT DEFAULT 0,
  total_deposited BIGINT DEFAULT 0,
  total_spent BIGINT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, currency)
);

CREATE INDEX idx_wallets_user ON wallets(user_id);
```

**MongoDB:**
```javascript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', required: true },
  currency: { type: String, enum: ['PKR', 'AED', 'SAR', 'USD'], required: true },
  balance: { type: Number, default: 0 },
  lockedBalance: { type: Number, default: 0 },
  totalDeposited: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
// Compound index for user + currency uniqueness
db.wallets.createIndex({ userId: 1, currency: 1 }, { unique: true })
```

---

### 3. Transactions Table
```typescript
interface Transaction {
  id: string;                    // UUID primary key
  userId: string;                // Foreign key to users
  walletId: string;              // Foreign key to wallets
  type: 'deposit' | 'withdrawal' | 'game_purchase' | 'game_win' | 'refund';
  amount: number;                // Transaction amount (smallest unit)
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  paymentMethod?: string;        // e.g., 'easypaisa', 'jazzcash', 'binance_pay', 'usdt_trc20'
  paymentProofUrl?: string;      // URL to uploaded payment screenshot
  qrCodeUrl?: string;            // URL to QR code used for payment
  referenceId?: string;          // External payment reference
  description?: string;          // Transaction description
  metadata?: Record<string, any>; // Additional data (game ID, etc.)
  processedAt?: Date;            // When transaction was completed
  createdAt: Date;
  updatedAt: Date;
}
```

**SQL:**
```sql
CREATE TYPE transaction_type AS ENUM ('deposit', 'withdrawal', 'game_purchase', 'game_win', 'refund');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'cancelled');

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  type transaction_type NOT NULL,
  amount BIGINT NOT NULL,
  currency VARCHAR(3) NOT NULL,
  status transaction_status DEFAULT 'pending',
  payment_method VARCHAR(50),
  payment_proof_url TEXT,
  qr_code_url TEXT,
  reference_id VARCHAR(255),
  description TEXT,
  metadata JSONB,
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_wallet ON transactions(wallet_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at DESC);
CREATE INDEX idx_transactions_reference ON transactions(reference_id);
```

**MongoDB:**
```javascript
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', required: true },
  walletId: { type: ObjectId, ref: 'Wallet', required: true },
  type: { 
    type: String, 
    enum: ['deposit', 'withdrawal', 'game_purchase', 'game_win', 'refund'],
    required: true 
  },
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  paymentMethod: String,
  paymentProofUrl: String,
  qrCodeUrl: String,
  referenceId: String,
  description: String,
  metadata: Object,
  processedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
// Indexes
db.transactions.createIndex({ userId: 1, createdAt: -1 })
db.transactions.createIndex({ status: 1 })
db.transactions.createIndex({ referenceId: 1 })
```

---

### 4. Payment Methods Table
```typescript
interface PaymentMethod {
  id: string;
  code: string;                  // e.g., 'easypaisa', 'jazzcash', 'binance_pay'
  name: string;                  // Display name
  nameUrdu?: string;             // Urdu translation
  type: 'qr_code' | 'manual' | 'api';
  supportedCurrencies: string[]; // ['PKR', 'AED', etc.]
  isActive: boolean;
  qrCodeStaticUrl?: string;      // Static QR code for manual payments
  accountNumber?: string;        // Account/wallet number
  accountName?: string;          // Account holder name
  instructions?: string;         // Payment instructions (English)
  instructionsUrdu?: string;     // Payment instructions (Urdu)
  minAmount?: number;            // Minimum deposit amount
  maxAmount?: number;            // Maximum deposit amount
  processingTime?: string;       // e.g., "5-10 minutes"
  fees?: number;                 // Transaction fee percentage
  sortOrder: number;             // Display order
  createdAt: Date;
  updatedAt: Date;
}
```

**SQL:**
```sql
CREATE TYPE payment_method_type AS ENUM ('qr_code', 'manual', 'api');

CREATE TABLE payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  name_urdu VARCHAR(100),
  type payment_method_type NOT NULL,
  supported_currencies TEXT[] NOT NULL,
  is_active BOOLEAN DEFAULT true,
  qr_code_static_url TEXT,
  account_number VARCHAR(100),
  account_name VARCHAR(100),
  instructions TEXT,
  instructions_urdu TEXT,
  min_amount BIGINT,
  max_amount BIGINT,
  processing_time VARCHAR(50),
  fees DECIMAL(5,2),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payment_methods_active ON payment_methods(is_active, sort_order);
```

---

### 5. Games Table
```typescript
interface Game {
  id: string;
  slug: string;                  // URL-friendly identifier
  title: string;
  titleUrdu?: string;
  description: string;
  descriptionUrdu?: string;
  thumbnailUrl: string;          // Optimized for 3G (WebP, small size)
  thumbnailBlurHash?: string;    // BlurHash for progressive loading
  category: string;
  tags: string[];
  entryCost: number;             // Cost to play (in credits)
  maxWinAmount: number;          // Maximum winnable amount
  isActive: boolean;
  playCount: number;             // Total times played
  rating: number;                // Average rating
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**SQL:**
```sql
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  title_urdu VARCHAR(200),
  description TEXT,
  description_urdu TEXT,
  thumbnail_url TEXT NOT NULL,
  thumbnail_blur_hash VARCHAR(50),
  category VARCHAR(50),
  tags TEXT[],
  entry_cost BIGINT DEFAULT 0,
  max_win_amount BIGINT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  play_count INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_games_active ON games(is_active, sort_order);
CREATE INDEX idx_games_category ON games(category);
```

---

### 6. OTP Verification Table
```typescript
interface OTPVerification {
  id: string;
  phoneNumber: string;
  phoneCountryCode: string;
  otpCode: string;               // 6-digit code (hashed)
  purpose: 'login' | 'registration' | 'withdrawal';
  isUsed: boolean;
  expiresAt: Date;
  attempts: number;              // Failed verification attempts
  createdAt: Date;
}
```

**SQL:**
```sql
CREATE TYPE otp_purpose AS ENUM ('login', 'registration', 'withdrawal');

CREATE TABLE otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) NOT NULL,
  phone_country_code VARCHAR(5) NOT NULL,
  otp_code VARCHAR(255) NOT NULL,  -- Store hashed
  purpose otp_purpose NOT NULL,
  is_used BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  attempts INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_otp_phone ON otp_verifications(phone_number, is_used, expires_at);
```

---

## Currency Conversion Rates (Optional)

```typescript
interface CurrencyRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  source: string;                // e.g., 'manual', 'api'
  updatedAt: Date;
}
```

**SQL:**
```sql
CREATE TABLE currency_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_currency VARCHAR(3) NOT NULL,
  to_currency VARCHAR(3) NOT NULL,
  rate DECIMAL(18,8) NOT NULL,
  source VARCHAR(50),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(from_currency, to_currency)
);
```

---

## Relationships

1. **User → Wallets**: One-to-Many (one user can have multiple wallets for different currencies)
2. **User → Transactions**: One-to-Many
3. **Wallet → Transactions**: One-to-Many
4. **User → Games**: Many-to-Many (through game_plays table if tracking individual plays)

---

## Indexes for Performance

### Critical Indexes:
- `users.phone_number` (unique, for fast login)
- `transactions.user_id + created_at` (for transaction history)
- `transactions.status` (for admin dashboard)
- `wallets.user_id + currency` (unique composite)
- `games.is_active + sort_order` (for game listing)

---

## Data Storage Considerations

### For 3G Network Optimization:
1. Store image URLs pointing to CDN with WebP format
2. Use BlurHash for progressive image loading
3. Implement pagination (20-30 games per page)
4. Cache frequently accessed data (game list, payment methods)

### Security:
1. Hash OTP codes before storage
2. Use row-level security (RLS) in Supabase
3. Encrypt sensitive payment information
4. Implement rate limiting on OTP generation

---

## Sample Data Seeding

### Payment Methods (Pakistan Focus):
```sql
INSERT INTO payment_methods (code, name, name_urdu, type, supported_currencies, qr_code_static_url, instructions, sort_order) VALUES
('easypaisa', 'EasyPaisa', 'ایزی پیسہ', 'qr_code', ARRAY['PKR'], '/qr/easypaisa.png', 'Scan QR code with EasyPaisa app and upload payment screenshot', 1),
('jazzcash', 'JazzCash', 'جاز کیش', 'qr_code', ARRAY['PKR'], '/qr/jazzcash.png', 'Scan QR code with JazzCash app and upload payment screenshot', 2),
('binance_pay', 'Binance Pay', 'بائننس پے', 'qr_code', ARRAY['USD', 'AED', 'SAR'], '/qr/binance.png', 'Scan QR code with Binance app', 3),
('usdt_trc20', 'USDT (TRC20)', 'یو ایس ڈی ٹی', 'manual', ARRAY['USD'], NULL, 'Send USDT to wallet address and upload transaction hash', 4);
```

---

## Migration Strategy

### Phase 1: Core Tables
1. Users
2. Wallets
3. Transactions

### Phase 2: Payment & Games
4. Payment Methods
5. Games
6. OTP Verifications

### Phase 3: Analytics (Future)
7. User Sessions
8. Game Analytics
9. Payment Analytics

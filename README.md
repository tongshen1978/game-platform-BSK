# 🎮 Game Platform - Pakistan & Middle East Edition

A hyper-localized gaming platform optimized for Pakistan and Middle East markets with mobile wallet integration (EasyPaisa, JazzCash, Binance Pay, USDT).

## 🌟 Key Features

### 🎯 Market-Specific Design
- **English Interface** with Urdu translation support
- **High-contrast vibrant colors** matching local aesthetic preferences
- **Large touch targets** (44px minimum) for mobile-first experience
- **3G network optimized** with progressive image loading (BlurHash)

### 💰 Hyper-Local Payment Methods
- **EasyPaisa** - QR Code + Manual Verification
- **JazzCash** - QR Code + Manual Verification
- **Binance Pay** - QR Code for crypto payments
- **USDT (TRC20)** - Manual wallet address transfer
- **Payment Proof Upload** - Screenshot verification system

### 🎮 Gaming Features
- **Waterfall Grid Layout** - Optimized for mobile browsing
- **Multi-Currency Wallets** - PKR, AED, SAR, USD support
- **Real-time Balance** - Instant wallet updates
- **Transaction History** - Complete audit trail

### 🔐 Security & Authentication
- **Phone Number OTP** - Primary login method (no email required)
- **Supabase Backend** - Secure, scalable database
- **Row-Level Security** - User data protection
- **Payment Proof Storage** - Secure file uploads

## 📋 Tech Stack

- **Frontend**: Next.js 16 + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **SMS/OTP**: Twilio / MSG91
- **Image Optimization**: Sharp + BlurHash
- **Deployment**: Vercel / Railway

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- SMS provider account (Twilio or MSG91)

### Installation

```bash
# Clone the repository
cd game-platform

# Install dependencies
npm install

# Copy environment variables
cp .env.local .env.local.example

# Configure your environment variables (see below)
```

### Environment Setup

Edit `.env.local` with your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# SMS Provider (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Or MSG91 (Popular in Pakistan/India)
# MSG91_AUTH_KEY=your_msg91_auth_key
# MSG91_SENDER_ID=your_sender_id

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_CURRENCY=PKR
NEXT_PUBLIC_DEFAULT_LANGUAGE=en
```

### Database Setup

1. **Create Supabase Project**: https://supabase.com

2. **Run SQL Schema**: Copy the SQL from `DATABASE_SCHEMA.md` and execute in Supabase SQL Editor

3. **Create Storage Bucket**:
```sql
-- Create payment-proofs bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('payment-proofs', 'payment-proofs', true);

-- Set up storage policies
CREATE POLICY "Allow authenticated uploads" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'payment-proofs');

CREATE POLICY "Allow public reads" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'payment-proofs');
```

4. **Seed Payment Methods**:
```sql
INSERT INTO payment_methods (code, name, name_urdu, type, supported_currencies, qr_code_static_url, instructions, sort_order, is_active) VALUES
('easypaisa', 'EasyPaisa', 'ایزی پیسہ', 'qr_code', ARRAY['PKR'], '/qr/easypaisa.png', 'Scan QR code with EasyPaisa app and upload payment screenshot', 1, true),
('jazzcash', 'JazzCash', 'جاز کیش', 'qr_code', ARRAY['PKR'], '/qr/jazzcash.png', 'Scan QR code with JazzCash app and upload payment screenshot', 2, true),
('binance_pay', 'Binance Pay', 'بائننس پے', 'qr_code', ARRAY['USD', 'AED', 'SAR'], '/qr/binance.png', 'Scan QR code with Binance app', 3, true),
('usdt_trc20', 'USDT (TRC20)', 'یو ایس ڈی ٹی', 'manual', ARRAY['USD'], NULL, 'Send USDT to wallet address and upload transaction hash', 4, true);
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
game-platform/
├── app/
│   ├── api/
│   │   └── deposit/
│   │       └── route.ts          # Deposit API endpoint
│   ├── globals.css               # Global styles (Pakistan-optimized)
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/
│   ├── GameGrid.tsx              # Game listing with waterfall layout
│   ├── PaymentQRUpload.tsx       # QR code + proof upload component
│   └── WalletCard.tsx            # Wallet display component
├── lib/
│   ├── supabase/
│   │   └── client.ts             # Supabase client configuration
│   └── types/
│       └── index.ts              # TypeScript types & utilities
├── public/
│   └── qr/                       # QR code images for payment methods
├── .env.local                    # Environment variables (not in git)
├── DATABASE_SCHEMA.md            # Complete database schema
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
└── README.md                     # This file
```

## 🎨 Design Philosophy

### Color Palette
- **Primary**: Cyan (#00d9ff) - High visibility
- **Secondary**: Purple (#8b5cf6) - Vibrant accent
- **Background**: Dark gradient (Purple → Indigo → Blue)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Error**: Red (#ef4444)

### Typography
- **Base Size**: 16px (mobile), 14px (desktop)
- **Headings**: Bold, high contrast
- **Body**: System fonts for fast loading

### Mobile Optimization
- **Touch Targets**: Minimum 44x44px
- **Button Size**: Large (py-4 px-8)
- **Image Loading**: Progressive with BlurHash
- **Network**: Optimized for 3G speeds

## 💳 Payment Flow

### Deposit Process

1. **User selects amount** and currency (PKR/AED/SAR/USD)
2. **Choose payment method** (EasyPaisa, JazzCash, Binance Pay, USDT)
3. **QR Code displayed** with account details
4. **User scans QR** and completes payment in their app
5. **Upload screenshot** as proof of payment
6. **Admin reviews** and approves (5-30 minutes)
7. **Balance credited** to user's wallet

### Payment Methods Configuration

Each payment method supports:
- Static QR code URL
- Account number/wallet address
- Min/max deposit amounts
- Processing time estimates
- Multi-currency support
- Urdu translations

## 🔒 Security Features

- **OTP Verification**: Phone number-based authentication
- **Hashed OTP Codes**: Secure storage
- **Rate Limiting**: Prevent abuse
- **Row-Level Security**: Supabase RLS policies
- **File Upload Validation**: Size and type checks
- **HTTPS Only**: Secure connections

## 📱 SMS/OTP Integration

### Twilio Setup (Recommended)

```typescript
// lib/sms/twilio.ts
import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendOTP(phoneNumber: string, code: string) {
  await client.messages.create({
    body: `Your verification code is: ${code}`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phoneNumber,
  });
}
```

### MSG91 Setup (Pakistan-Specific)

```typescript
// lib/sms/msg91.ts
import axios from 'axios';

export async function sendOTP(phoneNumber: string, code: string) {
  await axios.get('https://api.msg91.com/api/v5/otp', {
    params: {
      authkey: process.env.MSG91_AUTH_KEY,
      mobile: phoneNumber,
      otp: code,
      sender: process.env.MSG91_SENDER_ID,
    },
  });
}
```

## 🌐 Localization

### Adding Urdu Support

```typescript
// lib/i18n/translations.ts
export const translations = {
  en: {
    wallet: 'Wallet',
    deposit: 'Deposit',
    games: 'Games',
    balance: 'Balance',
  },
  ur: {
    wallet: 'بٹوہ',
    deposit: 'جمع',
    games: 'کھیل',
    balance: 'بیلنس',
  },
};
```

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📊 Performance Optimization

### Image Optimization
- Use WebP format
- Generate BlurHash placeholders
- Lazy loading with `loading="lazy"`
- Responsive images with `sizes` attribute

### Code Splitting
- Dynamic imports for heavy components
- Route-based code splitting (automatic in Next.js)

### Caching
- Static assets cached at CDN
- API responses cached with SWR
- Database queries optimized with indexes

## 🐛 Troubleshooting

### Common Issues

**Issue**: Supabase connection error
```bash
# Check environment variables
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
```

**Issue**: SMS not sending
```bash
# Verify Twilio credentials
# Check phone number format (+92 for Pakistan)
```

**Issue**: Image upload fails
```bash
# Check Supabase storage bucket exists
# Verify storage policies are set
```

## 📝 License

MIT License - feel free to use for commercial projects

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues or questions:
- Open a GitHub issue
- Email: support@yourplatform.com
- WhatsApp: +92-XXX-XXXXXXX (Pakistan support)

## 🎯 Roadmap

- [ ] Urdu language full implementation
- [ ] Arabic language support (Middle East)
- [ ] JazzCash API integration
- [ ] EasyPaisa API integration
- [ ] Real-time game multiplayer
- [ ] Referral system
- [ ] Loyalty rewards program
- [ ] Mobile app (React Native)

---

**Built with ❤️ for Pakistan and Middle East markets**

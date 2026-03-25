'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PaymentMethod, Currency, formatCurrency } from '@/lib/types';

interface PaymentQRUploadProps {
  paymentMethod: PaymentMethod;
  amount: number;
  currency: Currency;
  onSubmit: (proofFile: File, referenceId?: string) => Promise<void>;
  onCancel: () => void;
}

export default function PaymentQRUpload({
  paymentMethod,
  amount,
  currency,
  onSubmit,
  onCancel,
}: PaymentQRUploadProps) {
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string>('');
  const [referenceId, setReferenceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    setError('');
    setProofFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setProofPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!proofFile) {
      setError('Please upload payment proof');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit(proofFile, referenceId || undefined);
    } catch (err: any) {
      setError(err.message || 'Failed to submit payment proof');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-cyan-500/30">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-800 to-indigo-800 p-6 border-b border-cyan-500/30">
          <h2 className="text-2xl font-bold text-white mb-2">
            Complete Payment
          </h2>
          <p className="text-cyan-300 text-lg font-semibold">
            {formatCurrency(amount, currency)} via {paymentMethod.name}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Step 1: QR Code Display */}
          <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm border border-cyan-500/20">
            <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
              <span className="bg-cyan-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                1
              </span>
              Scan QR Code
            </h3>
            
            {paymentMethod.qrCodeStaticUrl && (
              <div className="bg-white rounded-xl p-4 mb-4 flex justify-center">
                <Image
                  src={paymentMethod.qrCodeStaticUrl}
                  alt={`${paymentMethod.name} QR Code`}
                  width={250}
                  height={250}
                  className="rounded-lg"
                  priority
                />
              </div>
            )}

            {paymentMethod.accountNumber && (
              <div className="bg-black/30 rounded-lg p-4 mb-4">
                <p className="text-gray-300 text-sm mb-1">Account Number:</p>
                <p className="text-white font-mono text-lg font-bold">
                  {paymentMethod.accountNumber}
                </p>
              </div>
            )}

            {paymentMethod.accountName && (
              <div className="bg-black/30 rounded-lg p-4 mb-4">
                <p className="text-gray-300 text-sm mb-1">Account Name:</p>
                <p className="text-white font-semibold">
                  {paymentMethod.accountName}
                </p>
              </div>
            )}

            <div className="text-gray-300 text-sm space-y-2">
              <p className="font-semibold text-cyan-300">Instructions:</p>
              <p>{paymentMethod.instructions}</p>
              {paymentMethod.processingTime && (
                <p className="text-yellow-300 font-semibold">
                  ⏱️ Processing Time: {paymentMethod.processingTime}
                </p>
              )}
            </div>
          </div>

          {/* Step 2: Upload Proof */}
          <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm border border-cyan-500/20">
            <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
              <span className="bg-cyan-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                2
              </span>
              Upload Payment Proof
            </h3>

            {/* Reference ID (Optional) */}
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Transaction ID (Optional)
              </label>
              <input
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="Enter transaction reference ID"
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
              />
            </div>

            {/* File Upload */}
            <div className="mb-4">
              <label className="block text-gray-300 text-sm font-semibold mb-2">
                Screenshot of Payment <span className="text-red-400">*</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="proof-upload"
                required
              />
              <label
                htmlFor="proof-upload"
                className="block w-full px-4 py-8 bg-black/30 border-2 border-dashed border-cyan-500/50 rounded-lg text-center cursor-pointer hover:border-cyan-500 hover:bg-black/40 transition-all"
              >
                {proofPreview ? (
                  <div className="space-y-2">
                    <Image
                      src={proofPreview}
                      alt="Payment proof preview"
                      width={200}
                      height={200}
                      className="mx-auto rounded-lg"
                    />
                    <p className="text-cyan-300 text-sm">
                      Click to change image
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <svg
                      className="mx-auto h-12 w-12 text-cyan-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-cyan-300 font-semibold">
                      Click to upload screenshot
                    </p>
                    <p className="text-gray-400 text-xs">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                )}
              </label>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 mb-4">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1 px-6 py-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !proofFile}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Submit Payment Proof'
              )}
            </button>
          </div>

          {/* Info Notice */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-yellow-300 text-sm">
              <strong>⚠️ Important:</strong> Your deposit will be reviewed and
              credited within {paymentMethod.processingTime || '5-30 minutes'}.
              Please keep your payment app open for verification.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

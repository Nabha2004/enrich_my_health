import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { PracticeContent, SessionPackage } from '../data/defaultContent';
import { ConsultationMedium } from './BookingModal';

export type PaymentMethod = 'Google Pay' | 'Paytm' | 'PayPal';

interface PaymentCheckoutStepProps {
  content: PracticeContent;
  selectedPackage: SessionPackage;
  medium: ConsultationMedium;
  language: 'English' | 'Hindi' | 'Marathi';
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  isSubmitting?: boolean;
  onBack: () => void;
  onOpenLiveChat?: () => void;
  onCompletePayment: (details: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    amountUSD: string;
    amountChargedINR: string;
  }) => void;
}

function getSafeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function buildUpiPaymentUri(
  upiId: string,
  payeeName: string,
  amountINR: number,
  note: string
): string {
  const safePa = upiId.trim().replace(/[^a-zA-Z0-9._@-]/g, '');
  const safeAmount = Number.isFinite(amountINR) && amountINR > 0 ? amountINR.toFixed(2) : '1.00';
  return `upi://pay?pa=${safePa}&pn=${encodeURIComponent(
    payeeName.trim()
  )}&am=${safeAmount}&cu=INR&tn=${encodeURIComponent(note.trim())}`;
}

function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function parsePackageAmountINR(priceINR: string): number {
  const cleaned = String(priceINR || '').replace(/,/g, '');
  const match = cleaned.match(/\d+(\.\d+)?/);
  const parsed = match ? Number(match[0]) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function estimateUsdAmount(priceINR: string, inrPerUsd = 84): string {
  const numeric = Number(priceINR.replace(/[^\d.]/g, ''));
  if (!Number.isFinite(numeric) || numeric <= 0) return '$0.00 USD';
  const rate = inrPerUsd > 0 ? inrPerUsd : 84;
  return `$${(numeric / rate).toFixed(2)} USD`;
}

// Crisp inline brand marks matching official Google Pay, Paytm, and PayPal identities
const GooglePayLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 112 44" className={className} role="img" aria-label="Google Pay">
    <path
      fill="#4285F4"
      d="M27.6 22.4c0-1.1-.1-2.2-.3-3.2H14.5v6.1h7.3c-.3 1.7-1.3 3.2-2.8 4.2v3.5h4.5c2.6-2.4 4.1-6 4.1-10.6z"
    />
    <path
      fill="#34A853"
      d="M14.5 35.8c3.7 0 6.8-1.2 9-3.3l-4.5-3.5c-1.2.8-2.8 1.3-4.6 1.3-3.5 0-6.5-2.4-7.6-5.6H2.2v3.6c2.2 4.4 6.8 7.5 12.3 7.5z"
    />
    <path
      fill="#FBBC05"
      d="M6.9 24.7c-.3-.8-.4-1.7-.4-2.7s.2-1.9.4-2.7v-3.6H2.2C1.3 17.6.8 19.7.8 22s.5 4.4 1.4 6.3l4.7-3.6z"
    />
    <path
      fill="#EA4335"
      d="M14.5 13.7c2 0 3.8.7 5.2 2l3.9-3.9c-2.4-2.2-5.5-3.6-9.1-3.6-5.5 0-10.1 3.1-12.3 7.5l4.7 3.6c1.1-3.2 4.1-5.6 7.6-5.6z"
    />
    <text
      x="35"
      y="29.5"
      fill="#5F6368"
      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
      fontSize="21"
      fontWeight="600"
      letterSpacing="-0.5"
    >
      Pay
    </text>
  </svg>
);

const PaytmLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 118 40" className={className} role="img" aria-label="Paytm">
    <text
      x="2"
      y="29"
      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
      fontSize="28"
      fontWeight="800"
      letterSpacing="-1"
    >
      <tspan fill="#002970">Pay</tspan>
      <tspan fill="#00BAF2">tm</tspan>
    </text>
  </svg>
);

const PayPalLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 124 38" className={className} role="img" aria-label="PayPal">
    <path
      fill="#003087"
      d="M20.6 7.2c-1-1.1-2.8-1.6-5.1-1.6H8.8c-.5 0-.9.3-1 .8L5 25.4c-.1.4.2.7.6.7h4.2l1.1-6.8v.2c.1-.5.5-.8 1-.8h2c4 0 7.1-1.6 8-6.3.1-.3.1-.6.1-.8.2-1.8-.1-3.1-1.4-4.4z"
    />
    <path
      fill="#009CDE"
      d="M22.1 13.3c-.9 4.7-4 6.3-8 6.3h-2c-.5 0-.9.3-1 .8l-1.4 9c0 .3.2.6.5.6h3.5c.4 0 .8-.3.8-.7l.9-5.4c.1-.4.4-.7.8-.7h.5c3.5 0 6.2-1.4 7-5.5.3-1.7.2-3.1-.7-4.1-.3-.1-.6-.2-.9-.3z"
    />
    <path
      fill="#012169"
      d="M22 13.1c-.4-.1-.9-.2-1.4-.2h-6.4c-.4 0-.7.3-.8.7l-1.1 6.7c.1-.5.5-.8 1-.8h2c4 0 7.1-1.6 8-6.3.1-.1-.9-.1-1.3-.1z"
    />
    <text
      x="31"
      y="25.5"
      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
      fontSize="21"
      fontWeight="700"
      fontStyle="italic"
      letterSpacing="-0.5"
    >
      <tspan fill="#003087">Pay</tspan>
      <tspan fill="#009CDE">Pal</tspan>
    </text>
  </svg>
);

// Scannable UPI QR canvas rendered cleanly with embedded amount
const UpiQrCanvas: React.FC<{
  upiUri: string;
  amountLabel: string;
  provider: 'Google Pay' | 'Paytm';
}> = ({ upiUri, amountLabel, provider }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const borderAccent = provider === 'Paytm' ? '#00BAF2' : '#2F5D46';
  const bottomBar = provider === 'Paytm' ? '#002970' : '#1E2621';

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      upiUri,
      {
        width: 184,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#111827',
          light: '#FFFFFF',
        },
      },
      (err) => {
        if (err) {
          console.error('QR generation failed:', err);
        }
      }
    );
  }, [upiUri]);

  return (
    <div
      className="w-56 rounded-2xl overflow-hidden shadow-sm border"
      style={{ borderColor: borderAccent }}
    >
      <div className="px-3.5 py-2.5 flex items-center justify-between bg-white border-b border-[#E4DFD7]">
        {provider === 'Paytm' ? (
          <PaytmLogo className="h-4 w-auto" />
        ) : (
          <GooglePayLogo className="h-4 w-auto" />
        )}
        <span className="text-xs font-tabular font-semibold text-[#1E2621]">
          {amountLabel}
        </span>
      </div>
      <div className="bg-white p-3.5 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          className="w-[184px] h-[184px] block"
          aria-label={`UPI QR code for ${amountLabel}`}
        />
      </div>
      <div
        className="px-3 py-2 text-center text-[11px] font-medium text-white"
        style={{ backgroundColor: bottomBar }}
      >
        Scan with any UPI app
      </div>
    </div>
  );
};

export const PaymentCheckoutStep: React.FC<PaymentCheckoutStepProps> = ({
  content,
  selectedPackage,
  medium,
  language,
  dateLabel,
  timeSlot,
  clientName,
  isSubmitting = false,
  onBack,
  onOpenLiveChat,
  onCompletePayment,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Paytm');
  const [hasConfirmedPaid, setHasConfirmedPaid] = useState(false);
  const [optionalNote, setOptionalNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const settings = content.paymentSettings;
  const qrAmountNumber = parsePackageAmountINR(selectedPackage.priceINR);
  const qrAmountFormatted = formatINR(qrAmountNumber);
  const usdEstimate = estimateUsdAmount(qrAmountFormatted, settings.inrPerUsd);
  const ownerEmail = settings.ownerNotificationEmail || 'enrichmyhealth@gmail.com';

  const activeUpiId =
    paymentMethod === 'Google Pay'
      ? settings.gpayUpiId || '9482146334@ptaxis'
      : settings.paytmUpiId || '9482146334@ptaxis';

  const upiUri = buildUpiPaymentUri(
    activeUpiId,
    settings.gpayAccountName || 'Chitra Chandrabhanji Kadu',
    qrAmountNumber,
    `Enrich My Health - ${selectedPackage.name}`
  );

  const paypalSafeUrl = getSafeExternalUrl(settings.paypalMeUrl);

  const handleCopy = async (label: string, value: string) => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value.trim());
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedRef = optionalNote.trim();
    if (paymentMethod === 'PayPal') {
      if (trimmedRef.length < 8) {
        setErrorMsg('Please enter your PayPal Transaction ID (at least 8 characters) before confirming.');
        return;
      }
    } else if (trimmedRef.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter the 12-digit UPI Ref / UTR number from your payment receipt before confirming.');
      return;
    }

    if (!hasConfirmedPaid) {
      setErrorMsg(
        `Please check the box below to confirm that you have transferred the exact amount via ${paymentMethod}.`
      );
      return;
    }

    setErrorMsg('');
    onCompletePayment({
      paymentMethod,
      paymentReference: optionalNote.trim(),
      amountUSD: usdEstimate,
      amountChargedINR: qrAmountFormatted,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Compact Booking & Payable Summary */}
      <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#526056]">
            {clientName} · {medium} · {language}
          </p>
          <p className="text-sm font-semibold text-[#1E2621] mt-0.5">
            {selectedPackage.name}
          </p>
          <p className="text-xs font-tabular text-[#526056] mt-0.5">
            {dateLabel} at {timeSlot} ({selectedPackage.duration})
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[11px] text-[#526056]">Payable Amount</p>
          <p className="text-xl font-tabular font-semibold text-[#2F5D46]">
            {qrAmountFormatted}
          </p>
        </div>
      </div>

      {/* Interactive Branded Payment Method Tabs (Paytm & Google Pay only) */}
      <div>
        <label className="block text-xs font-medium text-[#526056] mb-2">
          Select Payment Method
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                id: 'Paytm' as PaymentMethod,
                subtitle: 'UPI QR · Paytm / PhonePe / BHIM',
                logo: <PaytmLogo className="h-6 w-auto" />,
              },
              {
                id: 'Google Pay' as PaymentMethod,
                subtitle: 'Scan QR or pay via UPI',
                logo: <GooglePayLogo className="h-7 w-auto" />,
              },
            ] as const
          ).map((opt) => {
            const active = paymentMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPaymentMethod(opt.id);
                  setErrorMsg('');
                }}
                className={`p-4 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col items-center justify-center text-center gap-1.5 ${
                  active
                    ? 'bg-white border-[#2F5D46] ring-2 ring-[#2F5D46]/20 shadow-sm -translate-y-0.5'
                    : 'bg-white/70 border-[#E4DFD7] hover:bg-white hover:border-[#2F5D46]/50 hover:-translate-y-0.5'
                }`}
              >
                <div className="h-7 flex items-center justify-center">{opt.logo}</div>
                <span className="text-[11px] text-[#526056]">{opt.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Payment Method Details Panel */}
      <div className="p-5 rounded-2xl bg-white border border-[#E4DFD7] space-y-4">
        {(paymentMethod === 'Paytm' || paymentMethod === 'Google Pay') && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 flex flex-col items-center space-y-2.5">
              <UpiQrCanvas
                upiUri={upiUri}
                amountLabel={qrAmountFormatted}
                provider={paymentMethod}
              />

              <p className="text-[11px] text-[#526056] text-center">
                Payee:{' '}
                <span className="text-[#1E2621] font-medium">
                  {settings.gpayAccountName || 'Chitra Chandrabhanji Kadu'}
                </span>
              </p>
            </div>

            <div className="sm:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-2">
                {paymentMethod === 'Paytm' ? (
                  <PaytmLogo className="h-6 w-auto" />
                ) : (
                  <GooglePayLogo className="h-7 w-auto" />
                )}
                <span className="text-sm font-tabular font-semibold text-[#2F5D46]">
                  {qrAmountFormatted}
                </span>
              </div>

              <p className="text-xs text-[#526056] leading-relaxed">
                Scan this QR code in <strong>Paytm</strong>, <strong>Google Pay</strong>,{' '}
                <strong>PhonePe</strong>, or <strong>BHIM</strong> to pay{' '}
                <strong className="text-[#1E2621] font-tabular">{qrAmountFormatted}</strong> to{' '}
                <strong className="text-[#1E2621]">
                  {settings.gpayAccountName || 'Chitra Chandrabhanji Kadu'}
                </strong>
                . After paying, enter your 12-digit UPI Ref / UTR number below to submit your booking.
              </p>

              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#526056]">UPI ID (Works on Paytm, GPay & PhonePe)</p>
                    <p className="text-xs font-tabular font-semibold text-[#1E2621] truncate">
                      {activeUpiId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('upi', activeUpiId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#E4DFD7] text-[11px] font-medium text-[#1E2621] hover:border-[#2F5D46] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedField === 'upi' ? (
                      <>
                        <Check className="w-3 h-3 text-[#2F5D46]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#526056]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {settings.paytmNumber && (
                  <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#526056]">Paytm Mobile Number</p>
                      <p className="text-xs font-tabular font-medium text-[#1E2621] truncate">
                        {settings.paytmNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('paytmNum', settings.paytmNumber)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#E4DFD7] text-[11px] font-medium text-[#1E2621] hover:border-[#2F5D46] transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedField === 'paytmNum' ? (
                        <>
                          <Check className="w-3 h-3 text-[#2F5D46]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-[#526056]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <ol className="text-[11px] text-[#526056] space-y-1 list-decimal list-inside">
                <li>Scan the QR code above with your UPI app.</li>
                <li>Complete the payment of {qrAmountFormatted}.</li>
                <li>Enter your 12-digit UTR number, tick the confirmation box, and book your slot.</li>
              </ol>
            </div>
          </div>
        )}

        {paymentMethod === 'PayPal' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <PayPalLogo className="h-7 w-auto" />
                <p className="text-xs text-[#526056]">
                  Recommended for international clients or debit/credit cards via PayPal.
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-[10px] text-[#526056]">Estimated USD Amount</p>
                <p className="text-lg font-tabular font-semibold text-[#003087]">
                  {usdEstimate}
                </p>
                <p className="text-[10px] font-tabular text-[#526056]">
                  ({qrAmountFormatted} @ ₹{settings.inrPerUsd}/USD approx.)
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] text-[#526056]">PayPal Account Email</p>
                <p className="text-xs font-medium text-[#1E2621] truncate">
                  {settings.paypalEmail || 'To be added in Content Studio'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {settings.paypalEmail && (
                  <button
                    type="button"
                    onClick={() => handleCopy('paypal', settings.paypalEmail)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#E4DFD7] text-[11px] font-medium text-[#1E2621] hover:border-[#2F5D46] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedField === 'paypal' ? (
                      <>
                        <Check className="w-3 h-3 text-[#2F5D46]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#526056]" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                )}

                {paypalSafeUrl ? (
                  <a
                    href={paypalSafeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003087] hover:bg-[#002266] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open PayPal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[11px] text-[#526056]">
                    PayPal.me link ready to configure
                  </span>
                )}
              </div>
            </div>

            <ol className="text-[11px] text-[#526056] space-y-1 list-decimal list-inside">
              <li>Send {usdEstimate} via the PayPal button or email above.</li>
              <li>Return here and tick the confirmation box below.</li>
              <li>We will send a summary email from {ownerEmail}.</li>
            </ol>
          </div>
        )}

        {/* Payment Proof Gate (Strict Validation Before Confirming Slot) */}
        <div className="pt-4 border-t border-[#E4DFD7] space-y-3">
          <div>
            <label
              htmlFor="payment-note-input"
              className="block text-[11px] font-semibold text-[#1E2621] mb-1"
            >
              {paymentMethod === 'PayPal'
                ? 'PayPal Transaction ID *'
                : 'UPI Transaction / UTR Reference Number (12 digits) *'}
            </label>
            <input
              id="payment-note-input"
              type="text"
              required
              value={optionalNote}
              onChange={(e) => {
                setOptionalNote(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={
                paymentMethod === 'PayPal'
                  ? 'e.g., 4AB12345CD678901E'
                  : 'e.g., 435128947612 (found in payment receipt)'
              }
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs font-tabular text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
            />
            <p className="text-[10.5px] text-[#526056] mt-1">
              {paymentMethod === 'PayPal'
                ? 'Copy the Transaction ID from your PayPal receipt so we can match and verify your payment.'
                : 'Open your completed payment in Paytm / Google Pay / PhonePe and paste the 12-digit UPI Ref / UTR number.'}
            </p>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7] hover:border-[#2F5D46]/60 transition-colors cursor-pointer">
            <input
              type="checkbox"
              checked={hasConfirmedPaid}
              onChange={(e) => {
                setHasConfirmedPaid(e.target.checked);
                if (errorMsg) setErrorMsg('');
              }}
              className="mt-0.5 w-4 h-4 accent-[#2F5D46] shrink-0 cursor-pointer"
            />
            <span className="text-xs text-[#1E2621] leading-relaxed">
              I confirm that I have transferred the exact amount of{' '}
              <strong className="font-tabular">
                {paymentMethod === 'PayPal' ? usdEstimate : qrAmountFormatted}
              </strong>{' '}
              via <strong>{paymentMethod}</strong> and provided the genuine transaction ID above.
            </span>
          </label>

          <p className="text-[11px] text-[#526056] flex items-start gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-0.5" />
            <span>
              Because direct UPI QR transfers cannot be automatically polled by a browser, your booking is reserved as{' '}
              <strong className="text-[#8A5A2B]">Pending Verification</strong> until Ms. Chitra Kadu confirms receipt in her account.
            </span>
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33] font-medium">
          {errorMsg}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4DFD7]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-[#526056] hover:text-[#1E2621] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          {onOpenLiveChat && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onOpenLiveChat}
              className="inline-flex items-center gap-1.5 text-xs text-[#2F5D46] hover:underline underline-offset-4 disabled:opacity-50 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Help with payment</span>
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !hasConfirmedPaid ||
            (paymentMethod === 'PayPal'
              ? optionalNote.trim().length < 8
              : optionalNote.replace(/\D/g, '').length < 10)
          }
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:hover:translate-y-0 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Reserving Slot &amp; Sending Emails...</span>
            </>
          ) : (
            <>
              <span>Confirm Payment &amp; Book Slot</span>
              <CheckCircle2 className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
};

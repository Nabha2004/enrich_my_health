import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  LogIn,
  LogOut,
  RefreshCw,
  Download,
  Search,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Mail,
  SlidersHorizontal,
  Calendar,
  Clock,
  IndianRupee,
  FileDown,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { PracticeContent, IMAGES } from '../data/defaultContent';
import {
  auth,
  isAuthorizedOwner,
  signInOwnerWithGoogle,
  signOutOwner,
  fetchAdminBookings,
  updateBookingPaymentStatus,
  releaseBookedSlot,
  AdminBookingRecord,
} from '../lib/firebase';
import {
  downloadConsultationPassPdf,
  generateConsultationPassPdfBase64,
} from '../utils/generatePassPdf';
import { toIsoDate } from './CalendarPicker';
import type { ConsultationMedium } from './BookingModal';
import type { PaymentMethod } from './PaymentCheckoutStep';

interface AdminDashboardProps {
  content: PracticeContent;
  onExitAdmin: () => void;
  onOpenContentStudio: () => void;
}

type FilterKey = 'all' | 'upcoming' | 'past' | 'pending' | 'verified' | 'cancelled';

function parseRupeeAmount(raw: string): number {
  const num = Number(String(raw || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

function csvCell(val: unknown): string {
  const str = String(val ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  content,
  onExitAdmin,
  onOpenContentStudio,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [bookings, setBookings] = useState<AdminBookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'warning';
    text: string;
    fallbackMailto?: string;
  } | null>(null);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const ownerVerified = isAuthorizedOwner(user);

  const loadBookings = async () => {
    if (!ownerVerified) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchAdminBookings();
      setBookings(list);
    } catch {
      setErrorMsg('Unable to load bookings from Firestore right now. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && ownerVerified) {
      void loadBookings();
    }
  }, [authReady, ownerVerified]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const signedIn = await signInOwnerWithGoogle();
      if (!isAuthorizedOwner(signedIn)) {
        setAuthError(
          `This account does not have owner access. Please sign in with an authorized account.`
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    }
  };

  const handleMarkVerified = async (booking: AdminBookingRecord) => {
    setBusyBookingId(booking.bookingId);
    setErrorMsg('');
    setActionNotice(null);

    const fallbackMailto = `mailto:${encodeURIComponent(booking.clientEmail)}?subject=${encodeURIComponent(
      `Payment Successful (${booking.bookingId}) — Enrich My Health`
    )}&body=${encodeURIComponent(
      [
        `Dear ${booking.clientName},`,
        ``,
        `Your payment of ${booking.priceINR} for your ${booking.packageName} (${booking.medium}) on ${booking.dateLabel} at ${booking.timeSlot} (Ref: ${booking.bookingId}) is successful.`,
        `Status: Payment Verified`,
        ``,
        `You will receive further communication on this email before your scheduled slot.`,
        ``,
        `Warm regards,`,
        `Enrich My Health · Ms. Chitra Kadu`,
      ].join('\n')
    )}`;

    try {
      await updateBookingPaymentStatus(booking.bookingId, 'Verified');

      let emailNote: { type: 'success' | 'warning'; text: string; fallbackMailto?: string } = {
        type: 'warning',
        text: `Marked ${booking.bookingId} as verified. Click below to send the short payment confirmation email to ${booking.clientEmail}.`,
        fallbackMailto,
      };

      if (user) {
        try {
          let passPdfBase64 = '';
          let passPdfFilename = `EnrichMyHealth-Pass-${booking.bookingId}.pdf`;
          try {
            const pdfResult = await generateConsultationPassPdfBase64(
              {
                id: booking.bookingId,
                packageId: 'admin-record',
                packageName: booking.packageName,
                duration: booking.duration,
                priceINR: booking.priceINR,
                medium: (booking.medium as ConsultationMedium) || 'Video Call',
                language: (booking.language as 'English' | 'Hindi' | 'Marathi') || 'English',
                dateIso: booking.dateIso,
                dateLabel: booking.dateLabel,
                timeSlot: booking.timeSlot,
                clientName: booking.clientName,
                clientEmail: booking.clientEmail,
                clientPhone: booking.clientPhone,
                concernSummary: booking.concernSummary,
                paymentMethod: (booking.paymentMethod as PaymentMethod) || 'Paytm',
                paymentReference: booking.paymentReference,
                paymentStatus: 'Payment Verified',
                createdAt: booking.dateLabel,
              },
              content
            );
            passPdfBase64 = pdfResult.base64;
            passPdfFilename = pdfResult.filename;
          } catch (pdfErr) {
            console.error('Failed to attach PDF pass:', pdfErr);
          }

          const idToken = await user.getIdToken();
          const res = await fetch('/api/send-payment-verified', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              bookingId: booking.bookingId,
              clientName: booking.clientName,
              clientEmail: booking.clientEmail,
              packageName: booking.packageName,
              priceINR: booking.priceINR,
              dateLabel: booking.dateLabel,
              timeSlot: booking.timeSlot,
              medium: booking.medium,
              passPdfBase64,
              passPdfFilename,
            }),
          });
          const data = await res.json();
          if (res.ok && data?.sent) {
            emailNote = {
              type: 'success',
              text: `Payment verified! Confirmation email${passPdfBase64 ? ' with Consultation Pass PDF' : ''} was sent to ${booking.clientEmail}.`,
            };
          } else if (data?.configured === false) {
            emailNote = {
              type: 'warning',
              text: `Marked ${booking.bookingId} as verified, but automatic email is not configured yet. You can send the short confirmation email directly below.`,
              fallbackMailto,
            };
          }
        } catch {
          // Keep fallback mailto notice if network/email request fails
        }
      }

      await loadBookings();
      setActionNotice(emailNote);
    } catch {
      setErrorMsg('Could not update payment status. Please try again.');
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleCancelAndRelease = async (booking: AdminBookingRecord) => {
    setBusyBookingId(booking.bookingId);
    setErrorMsg('');
    setActionNotice(null);

    const fallbackMailto = `mailto:${encodeURIComponent(booking.clientEmail)}?subject=${encodeURIComponent(
      `Booking Cancelled (${booking.bookingId}) — Enrich My Health`
    )}&body=${encodeURIComponent(
      [
        `Dear ${booking.clientName},`,
        ``,
        `Your consultation request for ${booking.packageName} (${booking.medium}) on ${booking.dateLabel} at ${booking.timeSlot} (Ref: ${booking.bookingId}) has been cancelled, and the slot has been released.`,
        ``,
        `If you have already made a payment or would like to book another slot, please reply to this email.`,
        ``,
        `Warm regards,`,
        `Enrich My Health · Ms. Chitra Kadu`,
      ].join('\n')
    )}`;

    try {
      await releaseBookedSlot(booking.bookingId, booking.slotKey);

      let emailNote: { type: 'success' | 'warning'; text: string; fallbackMailto?: string } = {
        type: 'warning',
        text: `Cancelled ${booking.bookingId} and reopened the slot. Click below to send the cancellation email to ${booking.clientEmail}.`,
        fallbackMailto,
      };

      if (user) {
        try {
          const idToken = await user.getIdToken();
          const res = await fetch('/api/send-booking-cancelled', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              bookingId: booking.bookingId,
              clientName: booking.clientName,
              clientEmail: booking.clientEmail,
              packageName: booking.packageName,
              dateLabel: booking.dateLabel,
              timeSlot: booking.timeSlot,
              medium: booking.medium,
            }),
          });
          const data = await res.json();
          if (res.ok && data?.sent) {
            emailNote = {
              type: 'success',
              text: `Booking ${booking.bookingId} cancelled and slot reopened. Cancellation email sent to ${booking.clientEmail}.`,
            };
          } else if (data?.configured === false) {
            emailNote = {
              type: 'warning',
              text: `Cancelled ${booking.bookingId} and reopened the slot, but automatic email is not configured yet. You can send the cancellation email below.`,
              fallbackMailto,
            };
          }
        } catch {
          // Keep fallback mailto notice if email request fails
        }
      }

      await loadBookings();
      setActionNotice(emailNote);
    } catch {
      setErrorMsg('Could not cancel and release this slot. Please try again.');
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Date',
      'Time Slot',
      'Client Name',
      'Email',
      'Phone / WhatsApp',
      'Session Plan',
      'Duration',
      'Medium',
      'Language',
      'Amount',
      'Payment Method',
      'Transaction / UTR Ref',
      'Payment Status',
      'Concern Summary',
    ];
    const rows = filteredBookings.map((b) => [
      b.bookingId,
      b.dateLabel,
      b.timeSlot,
      b.clientName,
      b.clientEmail,
      b.clientPhone,
      b.packageName,
      b.duration,
      b.medium,
      b.language,
      b.priceINR,
      b.paymentMethod,
      b.paymentReference,
      b.paymentStatus,
      b.concernSummary,
    ]);
    const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EnrichMyHealth-Bookings-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPass = async (b: AdminBookingRecord) => {
    await downloadConsultationPassPdf(
      {
        id: b.bookingId,
        packageId: 'admin-record',
        packageName: b.packageName,
        duration: b.duration,
        priceINR: b.priceINR,
        medium: (b.medium as ConsultationMedium) || 'Video Call',
        language: (b.language as 'English' | 'Hindi' | 'Marathi') || 'English',
        dateIso: b.dateIso,
        dateLabel: b.dateLabel,
        timeSlot: b.timeSlot,
        clientName: b.clientName,
        clientEmail: b.clientEmail,
        clientPhone: b.clientPhone,
        concernSummary: b.concernSummary,
        paymentMethod: (b.paymentMethod as PaymentMethod) || 'Paytm',
        paymentReference: b.paymentReference,
        paymentStatus:
          b.paymentStatus === 'Verified'
            ? 'Payment Verified'
            : b.paymentStatus === 'Cancelled'
            ? 'Cancelled'
            : 'Payment Unverified',
        createdAt: b.dateLabel,
      },
      content
    );
  };

  const stats = useMemo(() => {
    const upcoming = bookings.filter(
      (b) => b.dateIso >= todayIso && b.paymentStatus !== 'Cancelled'
    ).length;
    const pending = bookings.filter((b) => b.paymentStatus === 'Pending Verification').length;
    const verifiedRevenue = bookings
      .filter((b) => b.paymentStatus === 'Verified')
      .reduce((sum, b) => sum + parseRupeeAmount(b.priceINR), 0);
    return {
      total: bookings.length,
      upcoming,
      pending,
      verifiedRevenue,
    };
  }, [bookings, todayIso]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter === 'upcoming' && (b.dateIso < todayIso || b.paymentStatus === 'Cancelled')) {
        return false;
      }
      if (filter === 'past' && b.dateIso >= todayIso) {
        return false;
      }
      if (filter === 'pending' && b.paymentStatus !== 'Pending Verification') {
        return false;
      }
      if (filter === 'verified' && b.paymentStatus !== 'Verified') {
        return false;
      }
      if (filter === 'cancelled' && b.paymentStatus !== 'Cancelled') {
        return false;
      }
      if (!q) return true;
      return (
        b.clientName.toLowerCase().includes(q) ||
        b.clientEmail.toLowerCase().includes(q) ||
        b.clientPhone.toLowerCase().includes(q) ||
        b.bookingId.toLowerCase().includes(q) ||
        (b.paymentReference || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, filter, searchQuery, todayIso]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E2621] flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-[#1E2621] text-white border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={IMAGES.brandLogo}
              alt={content.brandName}
              className="h-9 w-auto object-contain bg-white rounded-lg px-2 py-0.5 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] text-white/70 truncate">Enrich My Health · Private Portal</p>
              <h1 className="text-base sm:text-lg font-editorial font-semibold leading-tight truncate">
                Owner &amp; Consultation Admin Dashboard
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ownerVerified && (
              <button
                type="button"
                onClick={onOpenContentStudio}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Edit Website</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2F5D46] hover:bg-[#3a7055] text-xs font-medium transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View as Client</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void signOutOwner()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/25 hover:bg-white/10 text-xs font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8">
        {!ownerVerified ? (
          /* Verified Owner Sign-In Gate */
          <div className="max-w-md mx-auto mt-8 bg-white border border-[#E4DFD7] rounded-2xl p-8 text-center shadow-sm space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#2F5D46]/10 text-[#2F5D46] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-editorial font-semibold text-[#1E2621]">
              Authorized Owner Sign-In
            </h2>

            {authError && (
              <div className="p-3 rounded-lg bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#2F5D46] hover:bg-[#244836] text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-[#526056] hover:text-[#1E2621] underline underline-offset-4 cursor-pointer"
            >
              Return to public client website
            </button>
          </div>
        ) : (
          /* Full Centralized Admin Dashboard */
          <div className="space-y-6">
            {/* Signed-in Strip & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-editorial font-semibold text-[#1E2621]">
                  All Consultations &amp; Payment Records
                </h2>
                <p className="text-xs text-[#526056] mt-0.5">
                  Signed in as <strong className="text-[#1E2621]">{user?.email}</strong> · Live Firestore sync
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadBookings()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E4DFD7] rounded-lg text-xs font-medium text-[#1E2621] hover:border-[#2F5D46] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredBookings.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2F5D46] text-white rounded-lg text-xs font-medium hover:bg-[#244836] disabled:opacity-45 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-[#E4DFD7]">
                <p className="text-xs text-[#526056]">Total Bookings</p>
                <p className="text-2xl sm:text-3xl font-tabular font-semibold text-[#1E2621] mt-1">
                  {stats.total}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#E4DFD7]">
                <p className="text-xs text-[#526056] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2F5D46]" />
                  <span>Upcoming Sessions</span>
                </p>
                <p className="text-2xl sm:text-3xl font-tabular font-semibold text-[#2F5D46] mt-1">
                  {stats.upcoming}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#FDF6E9] border border-[#E5C687]">
                <p className="text-xs text-[#7A4E0B] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending Verification</span>
                </p>
                <p className="text-2xl sm:text-3xl font-tabular font-semibold text-[#7A4E0B] mt-1">
                  {stats.pending}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#E4DFD7]">
                <p className="text-xs text-[#526056] flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-[#2F5D46]" />
                  <span>Verified Revenue</span>
                </p>
                <p className="text-2xl sm:text-3xl font-tabular font-semibold text-[#1E2621] mt-1">
                  ₹{stats.verifiedRevenue.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33]">
                {errorMsg}
              </div>
            )}

            {actionNotice && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  actionNotice.type === 'success'
                    ? 'bg-[#2F5D46]/10 border-[#2F5D46]/30 text-[#1E2621]'
                    : 'bg-[#FDF6E9] border-[#E5C687] text-[#5A4319]'
                }`}
              >
                <span>{actionNotice.text}</span>
                {actionNotice.fallbackMailto && (
                  <a
                    href={actionNotice.fallbackMailto}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2F5D46] text-white rounded-lg font-medium hover:bg-[#244836] whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Verified Email</span>
                  </a>
                )}
              </div>
            )}

            {/* Filter & Search Bar */}
            <div className="p-4 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'past', label: 'Past' },
                    { id: 'pending', label: 'Pending Payment' },
                    { id: 'verified', label: 'Verified' },
                    { id: 'cancelled', label: 'Cancelled' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      filter === tab.id
                        ? 'bg-[#2F5D46] text-white'
                        : 'bg-[#FAF8F5] text-[#526056] hover:text-[#1E2621] border border-[#E4DFD7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 text-[#526056] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, phone, UTR..."
                  className="w-full pl-9 pr-3 py-2 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
                />
              </div>
            </div>

            {/* Bookings List */}
            {loading && bookings.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#526056] bg-white border border-[#E4DFD7] rounded-2xl">
                Loading consultation records...
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#526056] bg-white border border-[#E4DFD7] rounded-2xl">
                No bookings match this filter yet.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => {
                  const isUpcoming = b.dateIso >= todayIso && b.paymentStatus !== 'Cancelled';
                  const cleanWa = b.clientPhone.replace(/\D/g, '');
                  const isBusy = busyBookingId === b.bookingId;
                  return (
                    <div
                      key={b.bookingId}
                      className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4DFD7] shadow-2xs space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-tabular text-xs font-semibold text-[#2F5D46]">
                              {b.bookingId}
                            </span>
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#F3EFEA] text-[#526056]">
                              {isUpcoming ? 'Upcoming' : b.paymentStatus === 'Cancelled' ? 'Closed' : 'Past'}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                b.paymentStatus === 'Verified'
                                  ? 'bg-[#2F5D46]/15 text-[#2F5D46]'
                                  : b.paymentStatus === 'Cancelled'
                                  ? 'bg-[#9E3B33]/15 text-[#9E3B33]'
                                  : 'bg-[#FDF6E9] text-[#8A5A2B]'
                              }`}
                            >
                              {b.paymentStatus}
                            </span>
                          </div>
                          <h3 className="text-xl font-editorial font-semibold text-[#1E2621]">
                            {b.clientName}
                          </h3>
                          <p className="text-xs font-tabular text-[#526056]">
                            <strong className="text-[#1E2621]">{b.dateLabel}</strong> at{' '}
                            <strong className="text-[#1E2621]">{b.timeSlot}</strong> · {b.medium} ({b.language})
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-lg font-tabular font-semibold text-[#2F5D46]">
                            {b.priceINR}
                          </p>
                          <p className="text-xs text-[#526056]">
                            {b.packageName} ({b.duration})
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7] text-xs">
                        <div>
                          <p className="text-[10px] text-[#526056]">Client Contact</p>
                          <p className="font-medium text-[#1E2621] mt-0.5 break-all">{b.clientEmail}</p>
                          <p className="font-tabular text-[#526056] mt-0.5">{b.clientPhone}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#526056]">Payment &amp; UTR / Transaction ID</p>
                          <p className="font-medium text-[#1E2621] mt-0.5">{b.paymentMethod}</p>
                          <p className="font-tabular text-[#2F5D46] font-semibold mt-0.5 break-all">
                            {b.paymentReference || 'Not recorded'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#526056]">Confidential Focus</p>
                          <p className="text-[#1E2621] mt-0.5 leading-relaxed">
                            {b.concernSummary}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {cleanWa && (
                            <a
                              href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                                `Hello ${b.clientName}, this is Enrich My Health (Ms. Chitra Kadu) regarding your consultation ${b.bookingId} on ${b.dateLabel} at ${b.timeSlot}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E4DFD7] hover:border-[#2F5D46] rounded-lg text-xs font-medium text-[#1E2621]"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#2F5D46]" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                          <a
                            href={`mailto:${encodeURIComponent(b.clientEmail)}?subject=${encodeURIComponent(
                              `Enrich My Health Consultation ${b.bookingId}`
                            )}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E4DFD7] hover:border-[#2F5D46] rounded-lg text-xs font-medium text-[#1E2621]"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#2F5D46]" />
                            <span>Email</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleDownloadPass(b)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E4DFD7] hover:border-[#2F5D46] rounded-lg text-xs font-medium text-[#1E2621] cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-[#2F5D46]" />
                            <span>PDF Pass</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {b.paymentStatus === 'Pending Verification' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleMarkVerified(b)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2F5D46] hover:bg-[#244836] text-white rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Payment Verified</span>
                            </button>
                          )}
                          {b.paymentStatus !== 'Cancelled' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleCancelAndRelease(b)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#9E3B33]/40 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-lg text-xs font-medium disabled:opacity-50 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Cancel &amp; Free Slot</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

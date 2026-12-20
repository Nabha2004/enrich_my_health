import React, { useState, useEffect } from 'react';
import {
  X,
  Video,
  Phone,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Download,
  Mail,
  Loader2,
} from 'lucide-react';
import { PracticeContent, SessionPackage } from '../data/defaultContent';
import { PaymentCheckoutStep, PaymentMethod } from './PaymentCheckoutStep';
import {
  PhoneInputWithCountry,
  formatFullPhoneNumber,
} from './PhoneInputWithCountry';
import { downloadConsultationPassPdf } from '../utils/generatePassPdf';
import {
  CalendarPicker,
  getFirstSelectableDate,
} from './CalendarPicker';
import {
  subscribeToBookedSlotsForDate,
  createAtomicBooking,
} from '../lib/firebase';

export type ConsultationMedium = 'Video Call' | 'Audio Call' | 'Live Chat';

export interface BookedAppointment {
  id: string;
  packageId: string;
  packageName: string;
  duration: string;
  priceINR: string;
  medium: ConsultationMedium;
  language: 'English' | 'Hindi' | 'Marathi';
  dateIso?: string;
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  concernSummary: string;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  paymentStatus?: 'Pending Verification' | 'Payment Unverified' | 'Verified' | 'Payment Verified' | 'Cancelled';
  amountUSD?: string;
  createdAt: string;
}

const BOOKINGS_STORAGE_KEY = 'enrich_my_health_booked_sessions_v2';

export function loadBookedAppointments(): BookedAppointment[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveBookedAppointment(booking: BookedAppointment): BookedAppointment[] {
  const existing = loadBookedAppointments();
  const updated = [booking, ...existing];
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: PracticeContent;
  initialPackageId?: string;
  initialMedium?: ConsultationMedium;
  initialTimeSlot?: string;
  initialConcernText?: string;
  onBookingComplete?: (booking: BookedAppointment) => void;
  onOpenLiveChat?: () => void;
}

export const TIME_SLOTS = [
  { time: '10:00 AM IST', period: 'Morning' },
  { time: '11:30 AM IST', period: 'Morning' },
  { time: '02:30 PM IST', period: 'Afternoon' },
  { time: '04:30 PM IST', period: 'Evening' },
  { time: '06:00 PM IST', period: 'Evening' },
  { time: '07:15 PM IST', period: 'Evening' },
];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  content,
  initialPackageId,
  initialMedium,
  initialTimeSlot,
  initialConcernText,
  onBookingComplete,
  onOpenLiveChat,
}) => {
  const defaultFirstDate = getFirstSelectableDate();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    initialPackageId || content.sessionPackages[0]?.id || 'individual-session'
  );
  const [medium, setMedium] = useState<ConsultationMedium>(initialMedium || 'Video Call');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Marathi'>('English');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(defaultFirstDate.iso);
  const [selectedDate, setSelectedDate] = useState<string>(defaultFirstDate.fullLabel);
  const [selectedTime, setSelectedTime] = useState<string>(
    initialTimeSlot || TIME_SLOTS[0].time
  );
  const [bookedSlotsForDate, setBookedSlotsForDate] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotNotice, setSlotNotice] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCountryCode, setClientCountryCode] = useState('IN');
  const [clientPhone, setClientPhone] = useState('');
  const [concernSummary, setConcernSummary] = useState(initialConcernText || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{
    state: 'idle' | 'sent' | 'not_configured' | 'failed';
    ownerEmail: string;
  }>({
    state: 'idle',
    ownerEmail: content.paymentSettings.ownerNotificationEmail || 'enrichmyhealth@gmail.com',
  });
  const [confirmedBooking, setConfirmedBooking] = useState<BookedAppointment | null>(null);
  const [showPendingPopup, setShowPendingPopup] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      if (initialPackageId) {
        setSelectedPackageId(initialPackageId);
      }
      if (initialMedium) {
        setMedium(initialMedium);
      }
      if (initialTimeSlot) {
        setSelectedTime(initialTimeSlot);
      }
      if (initialConcernText) {
        setConcernSummary(initialConcernText);
      }
      setErrorMsg('');
      setSlotNotice('');
      setShowPendingPopup(false);
    }
  }, [isOpen, initialPackageId, initialMedium, initialTimeSlot, initialConcernText]);

  // Real-time Firestore listener for booked slots on the chosen calendar date
  useEffect(() => {
    if (!isOpen || !selectedDateIso) return;
    setLoadingSlots(true);
    const unsubscribe = subscribeToBookedSlotsForDate(
      selectedDateIso,
      (slots) => {
        setBookedSlotsForDate(slots);
        setLoadingSlots(false);
      },
      () => {
        setLoadingSlots(false);
      }
    );
    return unsubscribe;
  }, [isOpen, selectedDateIso]);

  // Automatically deselect if the user's selected slot gets reserved in real time
  useEffect(() => {
    if (selectedTime && bookedSlotsForDate.includes(selectedTime)) {
      const nextOpen = TIME_SLOTS.find((s) => !bookedSlotsForDate.includes(s.time));
      setSelectedTime(nextOpen ? nextOpen.time : '');
    }
  }, [bookedSlotsForDate, selectedTime]);

  if (!isOpen) return null;

  const selectedPackage: SessionPackage =
    content.sessionPackages.find((p) => p.id === selectedPackageId) ||
    content.sessionPackages[0];

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || clientName.trim().length < 2) {
      setErrorMsg('Please enter your name (or preferred first name).');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clientEmail.trim())) {
      setErrorMsg('Please enter a valid email address to receive your private session link.');
      return;
    }
    const digitsOnly = clientPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setErrorMsg('Please select your country code and enter a valid phone / WhatsApp number.');
      return;
    }

    setErrorMsg('');
    setStep(4);
  };

  const handleCompletePayment = async (paymentDetails: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    amountUSD: string;
    amountChargedINR: string;
  }) => {
    const bookingId = `EMH-${Math.floor(100000 + Math.random() * 900000)}`;
    const resolvedPriceINR = paymentDetails.amountChargedINR || selectedPackage.priceINR;
    const formattedPhone = formatFullPhoneNumber(clientCountryCode, clientPhone);
    const cleanConcern =
      concernSummary.trim() || 'General mental wellness & 1-on-1 counselling consultation.';

    setIsSendingEmail(true);
    setSlotNotice('');

    // Atomically lock the slot & store booking record in Firestore (prevents double-booking!)
    const dbResult = await createAtomicBooking({
      bookingId,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      duration: selectedPackage.duration,
      priceINR: resolvedPriceINR,
      amountUSD: paymentDetails.amountUSD,
      medium,
      language,
      dateIso: selectedDateIso,
      dateLabel: selectedDate,
      timeSlot: selectedTime,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: formattedPhone,
      concernSummary: cleanConcern,
      paymentMethod: paymentDetails.paymentMethod,
      paymentReference: paymentDetails.paymentReference,
    });

    if (!dbResult.ok) {
      setIsSendingEmail(false);
      setSlotNotice(dbResult.message);
      if (dbResult.reason === 'already_booked') {
        setStep(2);
      }
      return;
    }

    const newBooking: BookedAppointment = {
      id: bookingId,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      duration: selectedPackage.duration,
      priceINR: resolvedPriceINR,
      medium,
      language,
      dateIso: selectedDateIso,
      dateLabel: selectedDate,
      timeSlot: selectedTime,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: formattedPhone,
      concernSummary: cleanConcern,
      paymentMethod: paymentDetails.paymentMethod,
      paymentReference: paymentDetails.paymentReference,
      paymentStatus: 'Pending Verification',
      amountUSD: paymentDetails.amountUSD,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const defaultOwner = content.paymentSettings.ownerNotificationEmail || 'enrichmyhealth@gmail.com';

    try {
      const response = await fetch('/api/send-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: newBooking.id,
          packageName: newBooking.packageName,
          duration: newBooking.duration,
          priceINR: newBooking.priceINR,
          amountUSD: newBooking.amountUSD,
          medium: newBooking.medium,
          language: newBooking.language,
          dateLabel: newBooking.dateLabel,
          timeSlot: newBooking.timeSlot,
          clientName: newBooking.clientName,
          clientEmail: newBooking.clientEmail,
          clientPhone: newBooking.clientPhone,
          concernSummary: newBooking.concernSummary,
          paymentMethod: newBooking.paymentMethod,
          paymentReference: newBooking.paymentReference,
        }),
      });
      const result = await response.json();
      const resolvedOwner =
        typeof result?.ownerEmail === 'string' && result.ownerEmail
          ? result.ownerEmail
          : defaultOwner;

      if (response.ok && result?.sent) {
        setEmailStatus({ state: 'sent', ownerEmail: resolvedOwner });
      } else if (result?.configured === false) {
        setEmailStatus({ state: 'not_configured', ownerEmail: resolvedOwner });
      } else {
        setEmailStatus({ state: 'failed', ownerEmail: resolvedOwner });
      }
    } catch {
      setEmailStatus({ state: 'failed', ownerEmail: defaultOwner });
    } finally {
      setIsSendingEmail(false);
    }

    saveBookedAppointment(newBooking);
    setConfirmedBooking(newBooking);
    setShowPendingPopup(true);
    setStep(5);
    if (onBookingComplete) {
      onBookingComplete(newBooking);
    }
  };

  const handleDownloadSummary = async () => {
    if (!confirmedBooking || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await downloadConsultationPassPdf(confirmedBooking, content);
    } catch (err) {
      console.error('Failed to generate PDF pass:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2621]/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-[#FAF8F5] border border-[#E4DFD7] rounded-2xl shadow-xl overflow-hidden my-6">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 bg-[#F3EFEA] border-b border-[#E4DFD7]">
          <div>
            <p className="text-xs text-[#526056]">
              {content.brandName} · 1-on-1 with {content.counselorName}
            </p>
            <h2
              id="booking-modal-title"
              className="text-xl sm:text-2xl font-editorial font-semibold text-[#1E2621] mt-0.5"
            >
              {step === 1 && 'Select Your Consultation Session'}
              {step === 2 && 'Choose Format (Video / Audio / Chat) & Slot'}
              {step === 3 && 'Your Confidential Details'}
              {step === 4 && 'Complete Payment Checkout'}
              {step === 5 && 'Payment Complete — Slot Booked'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#526056] hover:text-[#1E2621] rounded-lg hover:bg-[#E4DFD7]/60 transition-all duration-150 cursor-pointer"
            aria-label="Close booking window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator (Steps 1-4) */}
        {step < 5 && (
          <div className="px-5 sm:px-6 py-3 bg-[#FAF8F5] border-b border-[#E4DFD7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => step > 1 && setStep(1)}
                className={`${
                  step === 1 ? 'font-semibold text-[#2F5D46]' : 'hover:text-[#1E2621]'
                } cursor-pointer`}
              >
                01. Session
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => step > 2 && setStep(2)}
                className={`${
                  step === 2 ? 'font-semibold text-[#2F5D46]' : 'hover:text-[#1E2621]'
                } cursor-pointer`}
              >
                02. Slot
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => step > 3 && setStep(3)}
                className={`${
                  step === 3 ? 'font-semibold text-[#2F5D46]' : 'hover:text-[#1E2621]'
                } cursor-pointer`}
              >
                03. Details
              </button>
              <span>·</span>
              <span className={step === 4 ? 'font-semibold text-[#2F5D46]' : ''}>
                04. Payment
              </span>
            </div>
            <span className="font-tabular text-[#526056]">Step {step} of 4</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 sm:p-7 max-h-[78vh] overflow-y-auto">
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-3">
                {content.sessionPackages.map((pkg) => {
                  const isSelected = pkg.id === selectedPackageId;
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setSelectedPackageId(pkg.id)}
                      className={`p-4 sm:p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2F5D46]/8 border-[#2F5D46] shadow-xs -translate-y-0.5'
                          : 'bg-white border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:-translate-y-0.5 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#526056]">{pkg.subtitle}</p>
                          <h3 className="text-lg sm:text-xl font-editorial font-semibold text-[#1E2621] mt-0.5">
                            {pkg.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-lg font-tabular font-semibold text-[#1E2621]">
                            {pkg.priceINR}
                          </span>
                          <p className="text-xs font-tabular text-[#526056]">{pkg.duration}</p>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-[#526056] mt-2 leading-relaxed">
                        {pkg.description}
                      </p>
                      <div className="mt-3 pt-3 border-t border-[#E4DFD7]/70 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#1E2621]">
                        {pkg.includes.map((inc, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && <span className="text-[#526056]">·</span>}
                            <span>{inc}</span>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4DFD7]">
                <div className="flex items-center gap-2 text-xs text-[#526056]">
                  <ShieldCheck className="w-4 h-4 text-[#2F5D46] shrink-0" />
                  <span>100% Private Video, Audio & Chat Consultations</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Choose Format & Slot</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {/* Format (Video, Audio, Chat) & Language */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#526056] mb-2">
                    Select Consultation Medium (Video, Audio, or Live Chat)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: 'Video Call' as const,
                          label: 'Video Call',
                          sub: 'Face-to-face online session',
                          icon: Video,
                        },
                        {
                          id: 'Audio Call' as const,
                          label: 'Voice Audio Call',
                          sub: 'Camera-off comfort session',
                          icon: Phone,
                        },
                        {
                          id: 'Live Chat' as const,
                          label: 'Live Chat Session',
                          sub: 'Real-time private text therapy',
                          icon: MessageSquare,
                        },
                      ]
                    ).map((item) => {
                      const Icon = item.icon;
                      const isActive = medium === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setMedium(item.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer flex items-start gap-3 ${
                            isActive
                              ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-xs -translate-y-0.5'
                              : 'bg-white text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:-translate-y-0.5'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isActive ? 'text-white' : 'text-[#2F5D46]'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-semibold">{item.label}</div>
                            <div
                              className={`text-[11px] mt-0.5 ${
                                isActive ? 'text-white/80' : 'text-[#526056]'
                              }`}
                            >
                              {item.sub}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#526056] mb-2">
                    Preferred Consultation Language
                  </label>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-[#F3EFEA] rounded-xl border border-[#E4DFD7]">
                    {(['English', 'Hindi', 'Marathi'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`py-2 px-3 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                          language === lang
                            ? 'bg-white text-[#1E2621] shadow-xs font-semibold'
                            : 'text-[#526056] hover:text-[#1E2621]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {slotNotice && (
                <div className="p-3.5 rounded-xl bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33] font-medium">
                  {slotNotice}
                </div>
              )}

              {/* Full-Month Calendar Picker */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="block text-xs font-medium text-[#526056]">
                    Select Any Available Date
                  </label>
                  <span className="text-xs font-tabular font-semibold text-[#2F5D46]">
                    Selected: {selectedDate}
                  </span>
                </div>
                <CalendarPicker
                  selectedIso={selectedDateIso}
                  onSelectDate={(d) => {
                    setSelectedDateIso(d.iso);
                    setSelectedDate(d.fullLabel);
                    setSlotNotice('');
                  }}
                />
              </div>

              {/* Live Time Slot Availability */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="block text-xs font-medium text-[#526056]">
                    Available Time Slots for {selectedDate} (IST)
                  </label>
                  <span className="text-[11px] font-tabular text-[#526056]">
                    {loadingSlots
                      ? 'Checking live availability...'
                      : `${TIME_SLOTS.length - bookedSlotsForDate.length} of ${TIME_SLOTS.length} open`}
                  </span>
                </div>

                {TIME_SLOTS.filter((slot) => !bookedSlotsForDate.includes(slot.time)).length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] text-center text-xs text-[#526056]">
                    All time slots for <strong>{selectedDate}</strong> are already booked. Please choose another date on the calendar above.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlotsForDate.includes(slot.time);
                      if (isBooked) {
                        return (
                          <div
                            key={slot.time}
                            aria-disabled="true"
                            className="py-3 px-4 rounded-xl border border-[#E4DFD7] bg-[#F3EFEA]/70 text-[#526056]/60 cursor-not-allowed select-none"
                          >
                            <div className="text-sm font-tabular line-through">{slot.time}</div>
                            <div className="text-[11px] text-[#9E3B33]/80 mt-0.5 font-medium">
                              Booked
                            </div>
                          </div>
                        );
                      }
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => {
                            setSelectedTime(slot.time);
                            setSlotNotice('');
                          }}
                          className={`py-3 px-4 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                            active
                              ? 'bg-[#2F5D46]/10 border-[#2F5D46] text-[#1E2621] shadow-xs -translate-y-0.5'
                              : 'bg-white border-[#E4DFD7] text-[#1E2621] hover:border-[#2F5D46]/60 hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="text-sm font-tabular font-semibold">{slot.time}</div>
                          <div className="text-xs text-[#2F5D46] mt-0.5">{slot.period} · Open</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4DFD7]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-[#526056] hover:text-[#1E2621] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedTime || bookedSlotsForDate.includes(selectedTime)}
                  onClick={() => {
                    if (!selectedTime || bookedSlotsForDate.includes(selectedTime)) {
                      setSlotNotice('Please choose an available time slot to continue.');
                      return;
                    }
                    setSlotNotice('');
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Continue to Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleProceedToPayment} className="space-y-5">
              {/* Selected Summary Box */}
              <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526056]">
                    {selectedPackage.name} · {medium} · {language}
                  </p>
                  <p className="text-sm font-semibold text-[#1E2621] mt-0.5 font-tabular">
                    {selectedDate} at {selectedTime}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-tabular font-semibold text-[#2F5D46]">
                    {selectedPackage.priceINR}
                  </span>
                  <p className="text-xs font-tabular text-[#526056]">{selectedPackage.duration}</p>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33] font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1E2621] mb-1.5">
                    Your Full Name (or Preferred Name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g., Aditi Sharma"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="booking-client-phone"
                    className="block text-xs font-medium text-[#1E2621] mb-1.5"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <PhoneInputWithCountry
                    id="booking-client-phone"
                    countryCode={clientCountryCode}
                    onCountryCodeChange={setClientCountryCode}
                    phoneNumber={clientPhone}
                    onPhoneNumberChange={setClientPhone}
                    required
                    placeholder="98765 43210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1.5">
                  Email Address (for private consultation link) *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1.5">
                  What would you like to focus on with Ms. Chitra Kadu? (Optional & Confidential)
                </label>
                <textarea
                  rows={3}
                  value={concernSummary}
                  onChange={(e) => setConcernSummary(e.target.value)}
                  placeholder="Share briefly what you have been experiencing (e.g., work stress, anxiety, sleep difficulty, relationship clarity)..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4DFD7]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-[#526056] hover:text-[#1E2621] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Confirm Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <PaymentCheckoutStep
              content={content}
              selectedPackage={selectedPackage}
              medium={medium}
              language={language}
              dateLabel={selectedDate}
              timeSlot={selectedTime}
              clientName={clientName.trim() || 'Guest'}
              isSubmitting={isSendingEmail}
              onBack={() => setStep(3)}
              onOpenLiveChat={onOpenLiveChat ? () => {
                onClose();
                onOpenLiveChat();
              } : undefined}
              onCompletePayment={handleCompletePayment}
            />
          )}

          {step === 5 && confirmedBooking && (
            <div className="space-y-6">
              {showPendingPopup && (
                <div
                  className="fixed inset-0 z-60 flex items-center justify-center bg-[#1E2621]/65 backdrop-blur-xs p-4"
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="payment-pending-popup-title"
                >
                  <div className="w-full max-w-md rounded-2xl bg-white border border-[#E4DFD7] shadow-2xl p-6 sm:p-7 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-[#FDF6E9] border border-[#E5C687] text-[#8A5A2B] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#8A5A2B]">
                        Status: Payment Unverified
                      </p>
                      <h4
                        id="payment-pending-popup-title"
                        className="text-2xl font-editorial font-semibold text-[#1E2621]"
                      >
                        Slot Request Received
                      </h4>
                    </div>
                    <p className="text-sm text-[#526056] leading-relaxed">
                      Thank you, <strong className="text-[#1E2621]">{confirmedBooking.clientName}</strong>. Your slot is reserved while we verify your payment.{' '}
                      <strong className="text-[#1E2621]">
                        You will receive an email once your payment status is confirmed shortly
                      </strong>
                      , followed by further communication before your scheduled slot.
                    </p>
                    <div className="px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7]">
                      <p className="text-xs sm:text-sm font-editorial italic text-[#1E2621] leading-relaxed">
                        “Taking the first step toward your peace of mind is an act of quiet courage.”
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPendingPopup(false)}
                      className="w-full py-2.5 px-5 bg-[#2F5D46] text-white text-sm font-medium rounded-xl hover:bg-[#244836] transition-colors cursor-pointer"
                    >
                      Got It, View Booking Summary
                    </button>
                  </div>
                </div>
              )}

              <div className="p-6 rounded-2xl bg-[#2F5D46]/8 border border-[#2F5D46]/25 text-center space-y-2.5">
                <div className="w-12 h-12 rounded-full bg-[#2F5D46] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs font-tabular text-[#2F5D46] font-medium">
                  Booking Reference · {confirmedBooking.id}
                </p>
                <h3 className="text-2xl font-editorial font-semibold text-[#1E2621]">
                  Slot Reserved — Verification Pending
                </h3>
                <p className="text-xs font-medium text-[#8A5A2B]">
                  Payment Status: Payment Unverified (Ref: {confirmedBooking.paymentReference || 'Submitted'})
                </p>
                <p className="text-xs text-[#526056] max-w-md mx-auto leading-relaxed">
                  You will receive a short email confirming your payment is successful once verified shortly, with further communication before your scheduled slot.
                </p>

                <div className="max-w-md mx-auto mt-3 px-4 py-3 rounded-xl bg-white/80 border border-[#E4DFD7]">
                  <p className="text-sm font-editorial italic text-[#1E2621] leading-relaxed">
                    “Taking the first step toward your peace of mind is an act of quiet courage. You do not have to carry everything alone.”
                  </p>
                </div>

                {emailStatus.state === 'sent' ? (
                  <p className="text-sm text-[#526056] max-w-lg mx-auto leading-relaxed">
                    A confirmation email containing your complete consultation summary has been sent to{' '}
                    <span className="text-[#1E2621] font-medium">{confirmedBooking.clientEmail}</span>, and a copy has been sent to{' '}
                    <span className="text-[#1E2621] font-medium">{emailStatus.ownerEmail}</span>{' '}
                    on your behalf with your slot and payment details. If you have any questions or doubts, please reach out to{' '}
                    <a
                      href={`mailto:${emailStatus.ownerEmail}`}
                      className="text-[#2F5D46] font-medium underline underline-offset-4"
                    >
                      {emailStatus.ownerEmail}
                    </a>
                    .
                  </p>
                ) : (
                  <div className="text-left max-w-lg mx-auto p-4 rounded-xl bg-[#FDF6E9] border border-[#E5C687] space-y-2">
                    <p className="text-xs font-semibold text-[#7A4E0B]">
                      Action needed to deliver your confirmation email
                    </p>
                    <p className="text-xs text-[#5A4319] leading-relaxed">
                      Your {confirmedBooking.medium} slot with {content.counselorName} is saved in your browser, but{' '}
                      <strong>automatic email delivery could not run yet</strong>. To make sure{' '}
                      <span className="font-semibold">{emailStatus.ownerEmail}</span> receives your booking and payment details immediately, please send your summary using Email or WhatsApp below.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={`mailto:${encodeURIComponent(emailStatus.ownerEmail)}?subject=${encodeURIComponent(
                          `Consultation Confirmation — ${confirmedBooking.id} (${confirmedBooking.clientName})`
                        )}&body=${encodeURIComponent(
                          [
                            `Hello Ms. Chitra Kadu / Enrich My Health Team,`,
                            ``,
                            `I have completed my booking and payment for an online consultation.`,
                            `Booking Reference: ${confirmedBooking.id}`,
                            `Status: Payment Unverified`,
                            `Name: ${confirmedBooking.clientName}`,
                            `Email: ${confirmedBooking.clientEmail}`,
                            `Phone / WhatsApp: ${confirmedBooking.clientPhone}`,
                            `Session: ${confirmedBooking.packageName} (${confirmedBooking.duration})`,
                            `Date & Time: ${confirmedBooking.dateLabel} at ${confirmedBooking.timeSlot}`,
                            `Format & Language: ${confirmedBooking.medium} · ${confirmedBooking.language}`,
                            `Amount Paid: ${confirmedBooking.priceINR} via ${confirmedBooking.paymentMethod}`,
                            confirmedBooking.paymentReference
                              ? `Note / Reference: ${confirmedBooking.paymentReference}`
                              : '',
                          ]
                            .filter(Boolean)
                            .join('\n')
                        )}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-colors whitespace-nowrap"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Email Now</span>
                      </a>
                      <a
                        href={`https://wa.me/${content.contactPhone.replace(/\D/g, '') || '919482146334'}?text=${encodeURIComponent(
                          `Hello Ms. Chitra Kadu, I booked a consultation on Enrich My Health.\nRef: ${confirmedBooking.id}\nName: ${confirmedBooking.clientName}\nEmail: ${confirmedBooking.clientEmail}\nPhone: ${confirmedBooking.clientPhone}\nSession: ${confirmedBooking.packageName} (${confirmedBooking.medium}, ${confirmedBooking.language})\nSlot: ${confirmedBooking.dateLabel} at ${confirmedBooking.timeSlot}\nPaid: ${confirmedBooking.priceINR} via ${confirmedBooking.paymentMethod}${confirmedBooking.paymentReference ? `\nNote: ${confirmedBooking.paymentReference}` : ''}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#2F5D46] text-[#2F5D46] text-xs font-medium rounded-lg hover:bg-[#2F5D46]/5 transition-colors whitespace-nowrap"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Send on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E4DFD7] space-y-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                  <span className="text-[#526056]">Counseling Psychologist</span>
                  <span className="font-medium text-[#1E2621]">{content.counselorName}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                  <span className="text-[#526056]">Consultation Type</span>
                  <span className="font-medium text-[#1E2621]">{confirmedBooking.packageName}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                  <span className="text-[#526056]">Date & Time</span>
                  <span className="font-tabular font-medium text-[#1E2621]">
                    {confirmedBooking.dateLabel} · {confirmedBooking.timeSlot}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                  <span className="text-[#526056]">Format & Language</span>
                  <span className="font-medium text-[#1E2621]">
                    {confirmedBooking.medium} · {confirmedBooking.language}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                  <span className="text-[#526056]">Payment Method & Status</span>
                  <span className="font-medium text-[#1E2621]">
                    {confirmedBooking.paymentMethod} ·{' '}
                    <span className="text-[#8A5A2B]">
                      Payment Unverified
                    </span>
                  </span>
                </div>
                {confirmedBooking.paymentReference && (
                  <div className="flex flex-wrap justify-between gap-2 py-1.5 border-b border-[#E4DFD7]/60">
                    <span className="text-[#526056]">Payment Note / Reference</span>
                    <span className="font-tabular font-medium text-[#1E2621]">
                      {confirmedBooking.paymentReference}
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap justify-between gap-2 py-1.5">
                  <span className="text-[#526056]">Session Fee</span>
                  <span className="font-tabular font-semibold text-[#2F5D46]">
                    {confirmedBooking.priceINR} ({confirmedBooking.duration})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isGeneratingPdf}
                    onClick={handleDownloadSummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E4DFD7] text-[#1E2621] text-xs font-medium rounded-lg hover:bg-[#F3EFEA] transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isGeneratingPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 text-[#2F5D46] animate-spin" />
                        <span>Preparing PDF...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 text-[#2F5D46]" />
                        <span>Download Pass (PDF)</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${encodeURIComponent(emailStatus.ownerEmail)}?subject=${encodeURIComponent(
                      `Consultation Confirmation — ${confirmedBooking.id} (${confirmedBooking.clientName})`
                    )}&body=${encodeURIComponent(
                      [
                        `Hello Ms. Chitra Kadu / Enrich My Health Team,`,
                        ``,
                        `I have completed my booking and payment for an online consultation.`,
                        `Booking Reference: ${confirmedBooking.id}`,
                        `Status: Payment Unverified`,
                        `Name: ${confirmedBooking.clientName}`,
                        `Email: ${confirmedBooking.clientEmail}`,
                        `Phone: ${confirmedBooking.clientPhone}`,
                        `Session: ${confirmedBooking.packageName} (${confirmedBooking.duration})`,
                        `Date & Time: ${confirmedBooking.dateLabel} at ${confirmedBooking.timeSlot}`,
                        `Format & Language: ${confirmedBooking.medium} · ${confirmedBooking.language}`,
                        `Amount Paid: ${confirmedBooking.priceINR} via ${confirmedBooking.paymentMethod}`,
                        confirmedBooking.paymentReference
                          ? `Note / Reference: ${confirmedBooking.paymentReference}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join('\n')
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F3EFEA] border border-[#E4DFD7] text-[#1E2621] text-xs font-medium rounded-lg hover:border-[#2F5D46] transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 text-[#2F5D46]" />
                    <span>Email Confirmation</span>
                  </a>
                  {onOpenLiveChat && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenLiveChat();
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F3EFEA] border border-[#E4DFD7] text-[#2F5D46] text-xs font-medium rounded-lg hover:bg-[#E4DFD7]/70 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Open Chat Room</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

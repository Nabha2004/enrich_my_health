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
} from 'lucide-react';
import { PracticeContent, SessionPackage } from '../data/defaultContent';

export type ConsultationMedium = 'Video Call' | 'Audio Call' | 'Live Chat';

export interface BookedAppointment {
  id: string;
  packageId: string;
  packageName: string;
  duration: string;
  priceINR: string;
  medium: ConsultationMedium;
  language: 'English' | 'Hindi' | 'Marathi';
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  concernSummary: string;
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

function getUpcomingDays(): {
  iso: string;
  dayName: string;
  dateNum: string;
  monthShort: string;
  fullLabel: string;
}[] {
  const days = [];
  const base = new Date();
  for (let i = 1; i <= 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    if (d.getDay() === 0) continue;
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    const dateNum = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: d.toISOString().split('T')[0],
      dayName,
      dateNum,
      monthShort,
      fullLabel: `${dayName}, ${dateNum} ${monthShort}`,
    });
  }
  return days.slice(0, 6);
}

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
  const upcomingDays = getUpcomingDays();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    initialPackageId || content.sessionPackages[1]?.id || 'individual-session'
  );
  const [medium, setMedium] = useState<ConsultationMedium>(initialMedium || 'Video Call');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Marathi'>('English');
  const [selectedDate, setSelectedDate] = useState<string>(
    upcomingDays[0]?.fullLabel || 'Tomorrow'
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    initialTimeSlot || TIME_SLOTS[1].time
  );
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [concernSummary, setConcernSummary] = useState(initialConcernText || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookedAppointment | null>(null);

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
    }
  }, [isOpen, initialPackageId, initialMedium, initialTimeSlot, initialConcernText]);

  if (!isOpen) return null;

  const selectedPackage: SessionPackage =
    content.sessionPackages.find((p) => p.id === selectedPackageId) ||
    content.sessionPackages[0];

  const handleConfirmBooking = (e: React.FormEvent) => {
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
    if (!clientPhone.trim() || clientPhone.trim().length < 8) {
      setErrorMsg('Please enter a valid phone / WhatsApp number for session reminders.');
      return;
    }

    setErrorMsg('');
    const newBooking: BookedAppointment = {
      id: `EMH-${Math.floor(100000 + Math.random() * 900000)}`,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      duration: selectedPackage.duration,
      priceINR: selectedPackage.priceINR,
      medium,
      language,
      dateLabel: selectedDate,
      timeSlot: selectedTime,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      concernSummary:
        concernSummary.trim() || 'General mental wellness & 1-on-1 counselling consultation.',
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    saveBookedAppointment(newBooking);
    setConfirmedBooking(newBooking);
    setStep(4);
    if (onBookingComplete) {
      onBookingComplete(newBooking);
    }
  };

  const handleDownloadSummary = () => {
    if (!confirmedBooking) return;
    const summaryText = [
      `ENRICH MY HEALTH — CONSULTATION CONFIRMATION`,
      `Reference ID: ${confirmedBooking.id}`,
      `Counselor: ${content.counselorName} (${content.credentialsSummary})`,
      `Session Type: ${confirmedBooking.packageName} (${confirmedBooking.duration})`,
      `Format & Language: ${confirmedBooking.medium} · ${confirmedBooking.language}`,
      `Scheduled Date & Time: ${confirmedBooking.dateLabel} at ${confirmedBooking.timeSlot}`,
      `Consultation Fee: ${confirmedBooking.priceINR}`,
      `Client: ${confirmedBooking.clientName} (${confirmedBooking.clientEmail} / ${confirmedBooking.clientPhone})`,
      `Confidential Notes: ${confirmedBooking.concernSummary}`,
      ``,
      `Practice Contact: ${content.contactEmail} | ${content.contactPhone}`,
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EnrichMyHealth-${confirmedBooking.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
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
              {step === 4 && 'Consultation Scheduled'}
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

        {/* Step Indicator (Steps 1-3) */}
        {step < 4 && (
          <div className="px-5 sm:px-6 py-3 bg-[#FAF8F5] border-b border-[#E4DFD7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => step > 1 && setStep(1)}
                className={`${
                  step === 1 ? 'font-semibold text-[#2F5D46]' : 'hover:text-[#1E2621]'
                } cursor-pointer`}
              >
                01. Session Type
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => step > 2 && setStep(2)}
                className={`${
                  step === 2 ? 'font-semibold text-[#2F5D46]' : 'hover:text-[#1E2621]'
                } cursor-pointer`}
              >
                02. Format & Slot
              </button>
              <span>·</span>
              <span className={step === 3 ? 'font-semibold text-[#2F5D46]' : ''}>
                03. Confidential Intake
              </span>
            </div>
            <span className="font-tabular text-[#526056]">Step {step} of 3</span>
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
                          label: 'HD Video Call',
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

              {/* Date Picker */}
              <div>
                <label className="block text-xs font-medium text-[#526056] mb-2">
                  Select Available Date
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {upcomingDays.map((d) => {
                    const active = selectedDate === d.fullLabel;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setSelectedDate(d.fullLabel)}
                        className={`p-3 rounded-xl border text-center transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-xs -translate-y-0.5'
                            : 'bg-white text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:-translate-y-0.5'
                        }`}
                      >
                        <span
                          className={`block text-xs ${
                            active ? 'text-white/80' : 'text-[#526056]'
                          }`}
                        >
                          {d.dayName}
                        </span>
                        <span className="block text-lg font-tabular font-semibold mt-0.5">
                          {d.dateNum}
                        </span>
                        <span
                          className={`block text-xs ${
                            active ? 'text-white/80' : 'text-[#526056]'
                          }`}
                        >
                          {d.monthShort}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot Picker */}
              <div>
                <label className="block text-xs font-medium text-[#526056] mb-2">
                  Select Time Slot (Indian Standard Time)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedTime(slot.time)}
                        className={`py-3 px-4 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#2F5D46]/10 border-[#2F5D46] text-[#1E2621] shadow-xs -translate-y-0.5'
                            : 'bg-white border-[#E4DFD7] text-[#1E2621] hover:border-[#2F5D46]/60 hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="text-sm font-tabular font-semibold">{slot.time}</div>
                        <div className="text-xs text-[#526056] mt-0.5">{slot.period} Slot</div>
                      </button>
                    );
                  })}
                </div>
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
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-sm font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Continue to Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleConfirmBooking} className="space-y-5">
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
                  <label className="block text-xs font-medium text-[#1E2621] mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E4DFD7] rounded-lg text-sm font-tabular text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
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
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 4 && confirmedBooking && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#2F5D46]/8 border border-[#2F5D46]/25 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-[#2F5D46] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs font-tabular text-[#2F5D46]">
                  Booking Reference · {confirmedBooking.id}
                </p>
                <h3 className="text-2xl font-editorial font-semibold text-[#1E2621]">
                  Your {confirmedBooking.medium} session with {content.counselorName} is reserved.
                </h3>
                <p className="text-sm text-[#526056] max-w-md mx-auto">
                  A private session confirmation and encrypted consultation link have been prepared for{' '}
                  <span className="text-[#1E2621] font-medium">{confirmedBooking.clientEmail}</span>.
                </p>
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
                    onClick={handleDownloadSummary}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E4DFD7] text-[#1E2621] text-xs font-medium rounded-lg hover:bg-[#F3EFEA] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#2F5D46]" />
                    <span>Download Pass</span>
                  </button>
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

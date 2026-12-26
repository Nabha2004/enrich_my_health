import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Check,
  Video,
  Phone,
  MessageSquare,
  Sparkles,
  Mail,
  MapPin,
  X,
  Menu,
} from 'lucide-react';
import {
  IMAGES,
  PracticeContent,
  SpecializationItem,
  loadPracticeContent,
  savePracticeContent,
  resetPracticeContent,
} from './data/defaultContent';
import {
  BookingModal,
  ConsultationMedium,
} from './components/BookingModal';
import { ContentCustomizerDrawer } from './components/ContentCustomizerDrawer';
import { ChatConsultationDrawer } from './components/ChatConsultationDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { fetchGlobalSiteContent } from './lib/firebase';
import { HealthConcernsSection } from './components/HealthConcernsSection';
import { OurTherapiesSection } from './components/OurTherapiesSection';
import { LineOfTreatmentSection } from './components/LineOfTreatmentSection';

export default function App() {
  const [viewMode, setViewMode] = useState<'client' | 'admin'>('client');
  const [content, setContent] = useState<PracticeContent>(() => loadPracticeContent());
  const vis = content.sectionVisibility;

  // Sync globally published website content from Firestore for every visitor
  useEffect(() => {
    let active = true;
    fetchGlobalSiteContent()
      .then((remote) => {
        if (active && remote) {
          setContent(remote);
          savePracticeContent(remote);
        }
      })
      .catch(() => {
        // Fallback silently to cached/default content if offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero Interactive Quick-Selector State
  const [heroMedium, setHeroMedium] = useState<ConsultationMedium>('Video Call');

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingPackageId, setBookingPackageId] = useState<string | undefined>(undefined);
  const [bookingMedium, setBookingMedium] = useState<ConsultationMedium | undefined>(undefined);
  const [bookingTimeSlot, setBookingTimeSlot] = useState<string | undefined>(undefined);
  const [bookingConcernText, setBookingConcernText] = useState<string | undefined>(undefined);

  // Live Chat Consultation Drawer State
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Content Customizer Drawer State
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Interactive Wellness Matcher State
  const [activeMatcherId, setActiveMatcherId] = useState<string>(
    content.wellnessMatcher[0]?.id || 'overwhelmed'
  );

  // Interactive Specialization Filter & Detail Modal State
  const [specFilter, setSpecFilter] = useState<
    'all' | 'clinical' | 'emotional' | 'relationships' | 'holistic'
  >('all');
  const [selectedSpecDetail, setSelectedSpecDetail] = useState<SpecializationItem | null>(null);

  // FAQ Accordion State
  const [openFaqId, setOpenFaqId] = useState<string>(content.faqs[0]?.id || 'faq-1');

  // Image error fallback states
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const openBookingWith = (
    packageId?: string,
    concernText?: string,
    medium?: ConsultationMedium,
    timeSlot?: string
  ) => {
    setBookingPackageId(packageId);
    setBookingConcernText(concernText);
    setBookingMedium(medium);
    setBookingTimeSlot(timeSlot);
    setIsBookingOpen(true);
  };

  const handleSaveCustomContent = (updated: PracticeContent) => {
    setContent(updated);
    savePracticeContent(updated);
  };

  const handleResetCustomContent = () => {
    const fresh = resetPracticeContent();
    setContent(fresh);
  };

  const activeMatcher =
    content.wellnessMatcher.find((m) => m.id === activeMatcherId) || content.wellnessMatcher[0];

  const filteredSpecializations =
    specFilter === 'all'
      ? content.specializations
      : content.specializations.filter((s) => s.category === specFilter);

  if (viewMode === 'admin') {
    return (
      <>
        <AdminDashboard
          content={content}
          onExitAdmin={() => setViewMode('client')}
          onOpenContentStudio={() => setIsCustomizerOpen(true)}
        />
        <ContentCustomizerDrawer
          isOpen={isCustomizerOpen}
          onClose={() => setIsCustomizerOpen(false)}
          content={content}
          onSave={handleSaveCustomContent}
          onReset={handleResetCustomContent}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E2621] flex flex-col">
      {/* 1. Strict 3-Zone Top Bar Contract with Enrich My Health Logo */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E4DFD7]">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-3 sm:gap-5 px-4 sm:px-6 py-3">
          {/* Zone 1: Enrich My Health Brand Logo (Full Tree, Title & Tagline Visible) */}
          <a
            href="#top"
            className="flex items-center shrink-0 group focus:outline-none"
            aria-label={content.brandName}
          >
            {!imgErrors.logo ? (
              <img
                src={IMAGES.brandLogo}
                alt={`${content.brandName} — ${content.brandTagline}`}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, logo: true }))}
                className="h-10 sm:h-12 w-auto object-contain select-none transition-transform duration-200 group-hover:scale-[1.02]"
              />
            ) : (
              <span className="text-lg sm:text-xl font-editorial font-semibold tracking-tight text-[#1E2621] whitespace-nowrap">
                {content.brandName}
              </span>
            )}
          </a>

          {/* Zone 2: 8 single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-[#526056]"
          >
            <a
              href="#top"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#about"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              About Us
            </a>
            <a
              href="#health-concerns"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Health Concerns
            </a>
            <a
              href="#our-therapies"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Our Therapies
            </a>
            <a
              href="#line-of-treatment"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Line of Treatment
            </a>
            <a
              href="#stories"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Testimonials
            </a>
            <a
              href="#faq"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
            <a
              href="#contact"
              className="hover:text-[#2F5D46] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </a>
          </nav>

          {/* Zone 3: Admin Switch + Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E2621] bg-white border border-[#E4DFD7] rounded-lg hover:border-[#2F5D46] hover:text-[#2F5D46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#2F5D46]" />
              <span>View as Admin</span>
            </button>

            <button
              type="button"
              onClick={() => openBookingWith('individual-session', undefined, heroMedium)}
              className="px-3.5 sm:px-4 py-2.5 text-xs font-medium text-white bg-[#2F5D46] rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 active:translate-y-0 shadow-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Consultation
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="xl:hidden p-2 text-[#1E2621] hover:bg-[#F3EFEA] rounded-lg border border-[#E4DFD7] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#FAF8F5] border-t border-[#E4DFD7] px-6 py-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm font-medium text-[#1E2621]">
              {[
                { href: '#top', label: 'Home' },
                { href: '#about', label: 'About Us' },
                { href: '#health-concerns', label: 'Health Concerns We Support' },
                { href: '#our-therapies', label: 'Our Therapies' },
                { href: '#line-of-treatment', label: 'Line of Treatment' },
                { href: '#stories', label: 'Testimonials' },
                { href: '#faq', label: 'FAQ' },
                { href: '#contact', label: 'Contact Us' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 border-b border-[#E4DFD7]/50 hover:text-[#2F5D46] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsChatOpen(true);
                }}
                className="flex-1 py-2.5 px-4 bg-[#F3EFEA] text-[#2F5D46] text-xs font-medium rounded-lg border border-[#E4DFD7] text-center cursor-pointer"
              >
                Open Live Chat
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openBookingWith('individual-session');
                }}
                className="flex-1 py-2.5 px-4 bg-[#2F5D46] text-white text-xs font-medium rounded-lg text-center cursor-pointer"
              >
                Schedule Session
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setViewMode('admin');
                }}
                className="w-full py-2 px-4 bg-white text-[#1E2621] text-xs font-medium rounded-lg border border-[#E4DFD7] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#2F5D46]" />
                <span>View as Admin</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* 2. Hero Section (Interactive Video · Audio · Chat Consultation Hub) */}
        <section className="pt-8 pb-14 md:pt-14 md:pb-20 border-b border-[#E4DFD7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Editorial Value Proposition */}
              <div className="lg:col-span-7 flex flex-col py-1">
                <div className="space-y-5 sm:space-y-6">
                  {/* Quiet unboxed metadata kicker */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526056]">
                    <span className="font-medium text-[#2F5D46]">{content.heroKicker}</span>
                    <span aria-hidden="true">·</span>
                    <span>{content.languagesSpoken}</span>
                  </div>

                  <h1
                    className="font-editorial font-semibold text-[#1E2621] tracking-tight leading-[1.08]"
                    style={{
                      fontSize: 'clamp(1.85rem, 3.2vw, 2.9rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {content.heroHeadline}
                  </h1>

                  <p className="text-sm sm:text-[15px] text-[#526056] leading-relaxed max-w-2xl">
                    {content.heroSubheadline}
                  </p>

                  {/* Unboxed Counselor Credentials Line */}
                  <div className="pt-1">
                    <p className="text-sm font-semibold text-[#1E2621]">
                      Lead Psychologist: {content.counselorName}
                    </p>
                    <p className="text-xs text-[#526056] mt-0.5">
                      {content.credentialsSummary}
                    </p>
                  </div>

                  {/* Primary CTA + Live Chat Trigger */}
                  <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        openBookingWith('individual-session', undefined, heroMedium)
                      }
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#2F5D46] text-white text-xs sm:text-sm font-medium rounded-xl hover:bg-[#244836] hover:-translate-y-0.5 active:translate-y-0 shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Schedule 1-on-1 Session</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsChatOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-[#1E2621] border border-[#E4DFD7] hover:border-[#2F5D46] text-xs sm:text-sm font-medium rounded-xl hover:bg-[#F3EFEA]/60 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#2F5D46]" />
                      <span>Help Chat</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Column: Interactive Quick Consultation Planner */}
              {vis.heroPlanner && (
              <div className="lg:col-span-5 flex flex-col">
                <div className="rounded-2xl bg-white border border-[#E4DFD7] p-5 sm:p-6 flex flex-col space-y-5 shadow-xs">
                  {/* Counselor Header Strip */}
                  <div className="flex items-center gap-4 pb-5 border-b border-[#E4DFD7]">
                    <img
                      src={IMAGES.chitraPortrait}
                      alt={content.counselorName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl object-cover object-top border border-[#2F5D46]/30 shrink-0"
                    />
                    <div>
                      <h2 className="text-xl font-editorial font-semibold text-[#1E2621]">
                        {content.counselorName}
                      </h2>
                      <p className="text-xs text-[#526056] mt-0.5">
                        M.Phil. Psychology · M.Sc. Counselling
                      </p>
                    </div>
                  </div>

                  {/* Step A: Choose Interactive Medium (Video / Audio / Chat) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1E2621]">
                        Select Your Preferred Session Format
                      </span>
                      <span className="text-[#526056]">Flexible Switching</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'Video Call' as const, label: 'Video', icon: Video },
                          { id: 'Audio Call' as const, label: 'Audio', icon: Phone },
                          { id: 'Live Chat' as const, label: 'Chat', icon: MessageSquare },
                        ]
                      ).map((mode) => {
                        const Icon = mode.icon;
                        const active = heroMedium === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setHeroMedium(mode.id)}
                            className={`p-3 rounded-xl border text-center transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                              active
                                ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-xs -translate-y-0.5'
                                : 'bg-[#FAF8F5] text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:-translate-y-0.5'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 ${
                                active ? 'text-white' : 'text-[#2F5D46]'
                              }`}
                            />
                            <span className="text-xs font-medium">{mode.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Instant Action Buttons */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openBookingWith('individual-session', undefined, heroMedium)
                      }
                      className="w-full py-3 px-4 bg-[#2F5D46] text-white text-xs sm:text-sm font-medium rounded-xl hover:bg-[#244836] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Book {heroMedium}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-between text-[11px] text-[#526056] px-1">
                      <span>100% Confidential & Encrypted</span>
                      <button
                        type="button"
                        onClick={() => setIsChatOpen(true)}
                        className="text-[#2F5D46] font-medium hover:underline underline-offset-4 cursor-pointer"
                      >
                        Have a question? Chat now →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* Full-Width Editorial Sanctuary Quote Box */}
            <div className="mt-8 sm:mt-10 p-5 sm:p-6 rounded-2xl bg-[#F3EFEA]/80 border border-[#E4DFD7] transition-all duration-200 hover:border-[#2F5D46]/40">
              <p className="text-base sm:text-lg font-editorial italic text-[#1E2621] leading-relaxed">
                “{content.heroQuote}”
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
                <span>— {content.counselorName}</span>
                <span>{content.locationAndMode}</span>
              </div>
            </div>

            {/* Full-Width 4-Column Practice Credentials & Booking Bar Below Hero Split */}
            {vis.trustBar && (
            <div className="mt-8 pt-8 border-t border-[#E4DFD7] grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl bg-[#F3EFEA]/60 border border-[#E4DFD7] transition-all duration-200 hover:-translate-y-1 hover:shadow-xs hover:border-[#2F5D46]/40">
                <p className="text-xs text-[#526056]">Academic & Clinical Training</p>
                <p className="text-lg font-editorial font-semibold text-[#1E2621] mt-1">
                  M.Phil. Psychology · M.Sc. Counselling
                </p>
                <p className="text-xs text-[#526056] mt-1">
                  Research experience linked to NIMHANS, Bengaluru
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F3EFEA]/60 border border-[#E4DFD7] transition-all duration-200 hover:-translate-y-1 hover:shadow-xs hover:border-[#2F5D46]/40">
                <p className="text-xs text-[#526056]">3 Flexible Session Modes</p>
                <p className="text-lg font-editorial font-semibold text-[#1E2621] mt-1">
                  Video · Voice Audio · Live Chat
                </p>
                <p className="text-xs text-[#526056] mt-1">
                  Choose the comfort level that suits you best
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F3EFEA]/60 border border-[#E4DFD7] transition-all duration-200 hover:-translate-y-1 hover:shadow-xs hover:border-[#2F5D46]/40">
                <p className="text-xs text-[#526056]">Clinical Track Record</p>
                <p className="text-lg font-tabular font-semibold text-[#1E2621] mt-1">
                  {content.sessionsCompleted} · {content.experienceYears}
                </p>
                <p className="text-xs text-[#526056] mt-1">
                  {content.clientSatisfaction} across individual & holistic programs
                </p>
              </div>
            </div>
            )}
            {/* Home Holistic Introduction Band (Editable globally by Admin) */}
            {vis.homeHolistic && (
            <div className="mt-12 pt-10 border-t border-[#E4DFD7] space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#2F5D46]">
                      {content.homeHolistic.taglines[0]}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#1E2621] leading-tight">
                      {content.homeHolistic.taglines[1]}
                    </h2>
                    <p className="text-sm text-[#526056]">
                      {content.homeHolistic.taglines[2]}
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 rounded-2xl bg-[#F3EFEA]/80 border border-[#E4DFD7] space-y-2.5">
                    <p className="text-xl sm:text-2xl font-tabular font-semibold text-[#2F5D46]">
                      {content.homeHolistic.impactStat}
                    </p>
                    <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
                      {content.homeHolistic.impactDescription}
                    </p>
                    <div className="pt-2 border-t border-[#E4DFD7] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#1E2621]">
                        {content.homeHolistic.closingMotto}
                      </span>
                      <button
                        type="button"
                        onClick={() => openBookingWith('individual-session', undefined, heroMedium)}
                        className="text-[#2F5D46] font-medium hover:underline underline-offset-4 cursor-pointer"
                      >
                        Book Appointment →
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-[#1E2621]">
                      {content.homeHolistic.questionsHeading}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526056] mt-0.5">
                      {content.homeHolistic.questionsSubheading}
                    </p>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {content.homeHolistic.reflectiveQuestions.map((item) => (
                      <li
                        key={item.index}
                        className="flex items-start gap-2.5 py-2 border-b border-[#E4DFD7]/60 text-xs sm:text-sm text-[#1E2621]/90"
                      >
                        <span className="font-tabular text-[#2F5D46] font-medium text-xs shrink-0 mt-0.5">
                          {item.index}
                        </span>
                        <span className="leading-snug">{item.question}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 space-y-2">
                    <p className="text-sm font-semibold text-[#1E2621]">
                      {content.homeHolistic.journeyHeading}
                    </p>
                    <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
                      {content.homeHolistic.journeyParagraph1} {content.homeHolistic.journeyParagraph2}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </section>

        {/* 4. About Ms. Chitra Kadu & Integrative Philosophy Section (Using Real Profile Photo) */}
        {vis.about && (
        <section id="about" className="py-16 md:py-24 border-b border-[#E4DFD7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column: Real Portrait of Ms. Chitra Kadu & Credentials Card */}
              <div className="lg:col-span-4 flex flex-col space-y-5">
                <div className="group relative rounded-2xl overflow-hidden border border-[#E4DFD7] bg-[#F3EFEA] aspect-[4/5] max-w-[290px] w-full mx-auto lg:mx-0 shadow-xs">
                  {!imgErrors.portrait ? (
                    <img
                      src={IMAGES.chitraPortrait}
                      alt={content.counselorName}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, portrait: true }))}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                      <p className="font-editorial text-2xl text-[#1E2621]">
                        {content.counselorName}
                      </p>
                      <p className="text-xs text-[#526056] mt-1">{content.credentialsSummary}</p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 text-white">
                    <p className="text-[11px] text-white/85 leading-snug">
                      Founder & Lead Counseling Psychologist · {content.brandName}
                    </p>
                    <h3 className="text-lg font-editorial font-semibold mt-0.5">
                      {content.counselorName}
                    </h3>
                    <p className="text-[11px] text-white/90 mt-0.5">{content.languagesSpoken}</p>
                  </div>
                </div>

                {/* Academic Qualifications Box */}
                <div className="p-6 rounded-2xl bg-[#F3EFEA]/80 border border-[#E4DFD7] space-y-3 transition-all duration-200 hover:border-[#2F5D46]/50">
                  <p className="text-xs font-semibold text-[#1E2621]">
                    Academic Credentials & Clinical Affiliations
                  </p>
                  <ul className="space-y-2 text-xs md:text-sm text-[#526056]">
                    {content.qualifications.map((q, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: Editorial Bio & 4 Numbered Therapeutic Pillars */}
              <div className="lg:col-span-8 flex flex-col space-y-8">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526056]">
                    <span className="font-medium text-[#2F5D46]">Meet Your Psychologist</span>
                    <span aria-hidden="true">·</span>
                    <span>Clinical Depth Meets Mindful Compassion</span>
                  </div>

                  <h2
                    className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {content.aboutHeading}
                  </h2>

                  <p className="text-sm font-medium text-[#1E2621] leading-relaxed whitespace-pre-line">
                    {content.aboutLead}
                  </p>

                  {content.aboutBioParagraph1 && (
                    <div className="space-y-3 pt-1">
                      {content.aboutBioParagraph1
                        .split(/\n\s*\n/)
                        .map((block) => block.trim())
                        .filter(Boolean)
                        .map((block, idx) => {
                          const isQuote =
                            (block.startsWith('"') && block.endsWith('"')) ||
                            (block.startsWith('“') && block.endsWith('”'));
                          const isWelcomeHeader =
                            idx === 0 && block.toLowerCase().startsWith('welcome!');
                          if (isQuote) {
                            return (
                              <p
                                key={idx}
                                className="pl-3.5 border-l-2 border-[#2F5D46]/40 text-sm italic text-[#1E2621] leading-relaxed whitespace-pre-line"
                              >
                                {block}
                              </p>
                            );
                          }
                          if (isWelcomeHeader) {
                            return (
                              <p
                                key={idx}
                                className="text-sm font-semibold text-[#1E2621] leading-relaxed whitespace-pre-line"
                              >
                                {block}
                              </p>
                            );
                          }
                          return (
                            <p
                              key={idx}
                              className="text-sm text-[#526056] leading-relaxed whitespace-pre-line"
                            >
                              {block}
                            </p>
                          );
                        })}
                    </div>
                  )}

                  {content.aboutBioParagraph2 && (
                    <div className="space-y-3">
                      {content.aboutBioParagraph2
                        .split(/\n\s*\n/)
                        .map((block) => block.trim())
                        .filter(Boolean)
                        .map((block, idx) => (
                          <p
                            key={idx}
                            className="text-sm text-[#526056] leading-relaxed whitespace-pre-line"
                          >
                            {block}
                          </p>
                        ))}
                    </div>
                  )}
                </div>

                {/* 4 Numbered Therapeutic Modalities */}
                {vis.modalities && (
                <div className="space-y-4 pt-4 border-t border-[#E4DFD7]">
                  <p className="text-xs font-semibold text-[#1E2621]">
                    Core Evidence-Based & Integrative Modalities Practiced
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {content.therapeuticModalities.map((mod) => (
                      <div
                        key={mod.index}
                        className="p-5 rounded-xl bg-white border border-[#E4DFD7] space-y-2"
                      >
                        <span className="block text-xs font-tabular font-semibold text-[#2F5D46]">
                          {mod.index}
                        </span>
                        <h3 className="text-lg font-editorial font-semibold text-[#1E2621]">
                          {mod.name}
                        </h3>
                        <p className="text-xs md:text-sm text-[#526056] leading-relaxed">
                          {mod.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                )}
              </div>
            </div>

            {/* About Enrich My Health: WHO Philosophy, Dimensions, Vision, Mission & Team */}
            {vis.aboutHolistic && (
            <div className="mt-16 pt-14 border-t border-[#E4DFD7] space-y-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-medium text-[#2F5D46]">
                    About Us · {content.aboutHolistic.tagline}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-[#1E2621] leading-tight">
                    {content.aboutHolistic.heading}
                  </h3>
                  <div className="space-y-3">
                    {content.aboutHolistic.introParagraphs.map((para, idx) => (
                      <p key={idx} className="text-sm text-[#526056] leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl bg-[#F3EFEA]/80 border border-[#E4DFD7] space-y-3">
                  <p className="text-xs font-medium text-[#2F5D46]">
                    Our Philosophy — Health Is Holistic
                  </p>
                  <p className="text-base sm:text-lg italic text-[#1E2621] leading-relaxed">
                    {content.aboutHolistic.whoQuote}
                  </p>
                  <p className="text-xs font-medium text-[#1E2621]">
                    — {content.aboutHolistic.whoSource}
                  </p>
                  <p className="text-xs text-[#526056] leading-relaxed pt-2 border-t border-[#E4DFD7]">
                    {content.aboutHolistic.whoNote}
                  </p>
                </div>
              </div>

              {/* 6 Dimensions of True Wellness */}
              <div className="space-y-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#2F5D46]">
                    Six Interconnected Dimensions of Wellness
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#1E2621] mt-1">
                    True wellness encompasses every aspect of your life.
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {content.aboutHolistic.dimensions.map((dim) => (
                    <div
                      key={dim.index}
                      className="p-5 rounded-xl bg-white border border-[#E4DFD7] space-y-1.5"
                    >
                      <span className="text-xs font-tabular font-semibold text-[#2F5D46]">
                        {dim.index}
                      </span>
                      <h4 className="text-base font-semibold text-[#1E2621]">
                        {dim.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
                        {dim.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vision, Mission Objectives & Why Choose Us */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#F3EFEA]/65 border border-[#E4DFD7] space-y-6">
                  <div className="space-y-2 pb-5 border-b border-[#E4DFD7]">
                    <p className="text-xs font-medium text-[#2F5D46]">Our Vision</p>
                    <h3 className="text-xl font-semibold text-[#1E2621]">
                      {content.aboutHolistic.visionTitle}
                    </h3>
                    <p className="text-sm text-[#526056] leading-relaxed">
                      {content.aboutHolistic.visionText}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#1E2621]">
                      Our Mission & Objectives
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {content.aboutHolistic.missionObjectives.map((obj, idx) => (
                        <div key={obj.title} className="space-y-1">
                          <p className="text-xs font-semibold text-[#1E2621]">
                            <span className="font-tabular text-[#2F5D46] mr-1.5">
                              0{idx + 1}.
                            </span>
                            {obj.title}
                          </p>
                          <p className="text-xs text-[#526056] leading-relaxed">
                            {obj.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-[#2F5D46]">
                      Why Choose {content.brandName}?
                    </p>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#1E2621]/90">
                      {content.aboutHolistic.whyChoose.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs font-medium italic text-[#1E2621] pt-4 border-t border-[#E4DFD7]">
                    {content.aboutHolistic.closingLine}
                  </p>
                </div>
              </div>

              {/* Meet Our Team of Experts */}
              <div className="space-y-6">
                <div className="max-w-2xl space-y-1.5">
                  <p className="text-xs font-medium text-[#2F5D46]">
                    Multidisciplinary Care
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#1E2621]">
                    Meet Our Team of Experts
                  </h3>
                  <p className="text-sm text-[#526056] leading-relaxed">
                    {content.aboutHolistic.teamIntro}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {content.aboutHolistic.team.map((member) => (
                    <div
                      key={member.name}
                      className="p-5 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col items-start gap-3"
                    >
                      {member.isLead && !imgErrors.portrait ? (
                        <img
                          src={IMAGES.chitraPortrait}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover object-top border border-[#E4DFD7]"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] text-[#2F5D46] font-semibold text-sm flex items-center justify-center">
                          {member.initials}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-[#1E2621]">
                          {member.name}
                        </p>
                        <p className="text-xs text-[#526056] mt-0.5 leading-snug">
                          {member.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            )}
          </div>
        </section>
        )}

        {/* Health Concerns We Support (5 Tabbed Categories + Medical Disclaimers) */}
        {vis.healthConcerns && (
        <HealthConcernsSection
          categories={content.healthConcernCategories}
          meta={content.healthConcernsMeta}
          onBookConsultation={(concern) => openBookingWith('individual-session', concern)}
        />
        )}

        {/* Our Therapies (5-Pillar Integrated Showcase) */}
        {vis.ourTherapies && (
        <OurTherapiesSection
          pillars={content.therapyPillars}
          commitment={content.therapiesCommitment}
          onBookConsultation={(concern) => openBookingWith('individual-session', concern)}
        />
        )}

        {/* Line of Treatment (4 Dimensions + 4-Step Structured Procedure) */}
        {vis.lineOfTreatment && (
        <LineOfTreatmentSection
          data={content.lineOfTreatment}
          onBookConsultation={(concern) => openBookingWith('individual-session', concern)}
        />
        )}

        {/* Interactive Self-Reflection & Therapy Matcher Section */}
        {vis.wellnessMatcher && (
        <section
          id="wellness-check"
          className="py-16 md:py-24 bg-[#FAF8F5] border-b border-[#E4DFD7]"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs text-[#526056]">
                Interactive Self-Reflection · Personalized Therapy Guidance
              </p>
              <h2
                className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] mt-2"
                style={{ textWrap: 'balance' }}
              >
                How are you feeling right now? Select what resonates most with your current state.
              </h2>
              <p className="text-sm md:text-base text-[#526056] mt-3 leading-relaxed">
                Every person’s inner journey is distinct. Click any state below to explore how{' '}
                {content.counselorName} adapts her clinical and holistic methods to your specific emotional needs.
              </p>
            </div>

            {/* Interactive Segmented Filter Tabs */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {content.wellnessMatcher.map((item) => {
                const isActive = item.id === activeMatcher.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveMatcherId(item.id)}
                    className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-sm -translate-y-0.5'
                        : 'bg-[#F3EFEA]/60 text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:-translate-y-0.5 hover:bg-white'
                    }`}
                  >
                    <p
                      className={`text-[11px] ${
                        isActive ? 'text-white/80' : 'text-[#526056]'
                      }`}
                    >
                      Current Experience
                    </p>
                    <p className="text-sm sm:text-base font-semibold mt-0.5">{item.label}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Matcher Output Panel */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 p-5 sm:p-8 md:p-10 rounded-2xl bg-white border border-[#E4DFD7] shadow-xs">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-[#E4DFD7] pb-6 lg:pb-0 lg:pr-8">
                <div className="space-y-4">
                  <p className="text-xs text-[#526056]">What You Might Be Experiencing</p>
                  <p className="text-xl md:text-2xl font-editorial italic text-[#1E2621] leading-relaxed">
                    {activeMatcher.feelingStatement}
                  </p>
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-[#1E2621]">
                      Psychological Perspective
                    </p>
                    <p className="text-sm text-[#526056] mt-1 leading-relaxed">
                      {activeMatcher.clinicalInsight}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E4DFD7]/80">
                  <p className="text-xs text-[#526056]">Recommended Therapeutic Modalities</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#2F5D46]">
                    {activeMatcher.recommendedModalities.map((mod, idx) => (
                      <React.Fragment key={mod}>
                        {idx > 0 && <span className="text-[#526056]">·</span>}
                        <span>{mod}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
                    <span>How {content.counselorName} Helps You Heal</span>
                    <span>1-on-1 Online Video · Audio · Chat</span>
                  </div>
                  <h3 className="text-2xl font-editorial font-semibold text-[#1E2621]">
                    Tailored Integrative Roadmap for {activeMatcher.label}
                  </h3>
                  <p className="text-sm md:text-base text-[#526056] leading-relaxed">
                    {activeMatcher.chitraApproach}
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#526056]">
                      Begin with a safe, unhurried conversation
                    </p>
                    <p className="text-sm font-semibold text-[#1E2621] mt-0.5">
                      {activeMatcher.suggestedAction}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsChatOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white text-[#1E2621] border border-[#E4DFD7] hover:border-[#2F5D46] text-xs font-medium rounded-lg transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#2F5D46]" />
                      <span>Chat First</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingWith(
                          activeMatcher.recommendedPackageId,
                          `Seeking support for: ${activeMatcher.label} — ${activeMatcher.feelingStatement}`
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
                    >
                      <span>Book This Focus Area</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* 5. Asymmetric Bento-Grid of Counselling Specializations (Completely Responsive, Fixed Button Layout) */}
        {vis.specializations && (
        <section
          id="specializations"
          className="py-16 md:py-24 bg-[#F3EFEA]/40 border-b border-[#E4DFD7]"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs text-[#526056]">
                  Specialized Online Counselling & Therapy Programs
                </p>
                <h2
                  className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] mt-2"
                  style={{ textWrap: 'balance' }}
                >
                  Structured psychological care tailored to what you are navigating.
                </h2>
              </div>

              {/* Interactive Filter Controls */}
              <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F3EFEA] rounded-xl border border-[#E4DFD7] w-fit">
                {(
                  [
                    { id: 'all', label: 'All Areas' },
                    { id: 'clinical', label: 'Anxiety & Stress' },
                    { id: 'emotional', label: 'Mood & Transitions' },
                    { id: 'relationships', label: 'Relationships' },
                    { id: 'holistic', label: 'Mind-Body Holistic' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSpecFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      specFilter === tab.id
                        ? 'bg-[#2F5D46] text-white shadow-xs'
                        : 'text-[#526056] hover:text-[#1E2621] hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Responsive Bento Grid — overflow-hidden + flex-wrap footer guarantees zero button overflow on any screen */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpecializations.map((spec) => {
                const isWide = spec.featured && specFilter === 'all';
                return (
                  <div
                    key={spec.id}
                    className={`group rounded-2xl bg-white border border-[#E4DFD7] p-5 sm:p-7 flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#2F5D46]/60 ${
                      isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                    }`}
                  >
                    <div className="space-y-3.5">
                      {/* Quiet 1-line text kicker with · separator */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
                        <span className="font-medium text-[#2F5D46]">{spec.index}</span>
                        <span className="font-tabular">{spec.sessionDuration}</span>
                      </div>

                      <h3
                        onClick={() => setSelectedSpecDetail(spec)}
                        className="text-xl sm:text-2xl font-editorial font-semibold text-[#1E2621] group-hover:text-[#2F5D46] transition-colors cursor-pointer"
                      >
                        {spec.title}
                      </h3>

                      <p className="text-xs text-[#526056]">{spec.subtitle}</p>

                      <p className="text-sm text-[#526056] leading-relaxed">
                        {spec.description}
                      </p>

                      <div className="pt-2 space-y-1.5">
                        <p className="text-xs font-semibold text-[#1E2621]">
                          Key Therapeutic Outcomes:
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#526056]">
                          {spec.outcomes.map((outcome, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-0.5" />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Responsive Card Footer: flex-wrap ensures Book Session button never crosses card border */}
                    <div className="mt-6 pt-4 border-t border-[#E4DFD7] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedSpecDetail(spec)}
                        className="text-xs font-medium text-[#526056] hover:text-[#2F5D46] underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        View Clinical Approach
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openBookingWith(
                            'individual-session',
                            `Consultation for: ${spec.title}`
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#F3EFEA] group-hover:bg-[#2F5D46] text-[#1E2621] group-hover:text-white text-xs font-medium rounded-lg transition-all duration-150 cursor-pointer"
                      >
                        <span>Book Session</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Visual Bento Sanctuary Card */}
              {specFilter === 'all' && (
                <div className="lg:col-span-1 rounded-2xl overflow-hidden border border-[#E4DFD7] bg-[#F3EFEA] flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#2F5D46]/60">
                  <div className="relative h-52 w-full bg-[#E4DFD7] overflow-hidden">
                    {!imgErrors.bento ? (
                      <img
                        src={IMAGES.mindfulnessBento}
                        alt="Mindful journaling and herbal tea still life"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, bento: true }))}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center">
                        <Sparkles className="w-8 h-8 text-[#2F5D46]" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <p className="text-xs text-[#526056]">Between-Session Care</p>
                      <h3 className="text-xl font-editorial font-semibold text-[#1E2621]">
                        Guided Reflection, Breathwork & Chat Check-Ins
                      </h3>
                      <p className="text-xs text-[#526056] leading-relaxed">
                        Every consultation includes personalized CBT reflection prompts and gentle yogic mindfulness exercises so your healing continues peacefully between sessions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBookingWith('holistic-package')}
                      className="w-full py-2.5 px-4 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-all cursor-pointer"
                    >
                      Explore 4-Session Holistic Plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* 6. How Online Counselling Works (Video · Audio · Chat) + Consultation Packages Section */}
        {(vis.consultationModes || vis.packages) && (
        <section id="packages" className="py-16 md:py-24 border-b border-[#E4DFD7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-20">
            {/* Part A: 3 Interactive Ways to Connect (Video, Audio, Chat) */}
            {vis.consultationModes && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <p className="text-xs text-[#526056]">
                  Effortless, Private & Accessible · Connect on Your Terms
                </p>
                <h2
                  className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621]"
                  style={{ textWrap: 'balance' }}
                >
                  Choose how you want to connect with {content.counselorName}: Video, Audio, or Live Chat.
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  {(
                    [
                      {
                        mode: 'Video Call' as const,
                        icon: Video,
                        title: '01. Video Session',
                        tag: 'Face-to-Face Connection',
                        desc: 'Ideal for deeper therapeutic presence, non-verbal warmth, and guided breathwork from your quiet room.',
                        actionLabel: 'Book Video Session',
                      },
                      {
                        mode: 'Audio Call' as const,
                        icon: Phone,
                        title: '02. Voice Audio Call',
                        tag: 'Camera-Off Comfort',
                        desc: 'Speak freely and comfortably without camera self-consciousness—perfect when you want to relax and just talk.',
                        actionLabel: 'Book Audio Session',
                      },
                      {
                        mode: 'Live Chat' as const,
                        icon: MessageSquare,
                        title: '03. Live Text Chat',
                        tag: 'Silent & Private Texting',
                        desc: 'Express your thoughts in writing in real-time with Ms. Chitra Kadu—ideal when you need complete acoustic privacy.',
                        actionLabel: 'Start or Book Chat',
                      },
                    ]
                  ).map((m) => {
                    const Icon = m.icon;
                    return (
                      <div
                        key={m.mode}
                        className="p-5 rounded-xl bg-[#F3EFEA]/70 border border-[#E4DFD7] flex flex-col justify-between space-y-4 transition-all duration-200 hover:-translate-y-1 hover:bg-white hover:shadow-sm hover:border-[#2F5D46]/60"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="w-8 h-8 rounded-lg bg-[#2F5D46]/10 text-[#2F5D46] flex items-center justify-center">
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] text-[#526056]">{m.tag}</span>
                          </div>
                          <h3 className="text-lg font-editorial font-semibold text-[#1E2621]">
                            {m.title}
                          </h3>
                          <p className="text-xs text-[#526056] leading-relaxed">{m.desc}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (m.mode === 'Live Chat') {
                              setIsChatOpen(true);
                            } else {
                              openBookingWith('individual-session', undefined, m.mode);
                            }
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-white border border-[#E4DFD7] hover:bg-[#2F5D46] hover:text-white hover:border-[#2F5D46] text-xs font-medium text-[#1E2621] transition-colors cursor-pointer"
                        >
                          {m.actionLabel}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-[#E4DFD7] bg-[#F3EFEA] shadow-xs">
                  <div className="aspect-[4/3] relative overflow-hidden">
                    {!imgErrors.online ? (
                      <img
                        src={IMAGES.onlineSession}
                        alt="Private online counselling setup at home"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, online: true }))}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-8">
                        <Video className="w-10 h-10 text-[#2F5D46]" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 bg-white flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#1E2621]">
                        Zero Commute · 100% Confidential
                      </p>
                      <p className="text-xs text-[#526056] mt-0.5">
                        Available across India & globally via Video, Audio & Chat
                      </p>
                    </div>
                    <ShieldCheck className="w-5 h-5 text-[#2F5D46] shrink-0" />
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Part B: Transparent Session Packages */}
            {vis.packages && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526056]">
                    Transparent Consultation Plans · Direct Booking with {content.counselorName}
                  </p>
                  <h2
                    className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] mt-1"
                    style={{ textWrap: 'balance' }}
                  >
                    Select a consultation plan that fits your journey.
                  </h2>
                </div>
                <p className="text-xs text-[#526056] font-tabular">
                  {content.consultationHours}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {content.sessionPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="rounded-2xl p-6 sm:p-8 flex flex-col justify-between border bg-white border-[#E4DFD7] hover:border-[#2F5D46]/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056]">
                        <span>{pkg.subtitle}</span>
                      </div>

                      <h3 className="text-2xl font-editorial font-semibold text-[#1E2621]">
                        {pkg.name}
                      </h3>

                      <div className="flex flex-wrap items-baseline gap-2 pt-1">
                        <span className="text-3xl font-tabular font-semibold text-[#1E2621]">
                          {pkg.priceINR}
                        </span>
                        <span className="text-xs font-tabular text-[#526056]">
                          / {pkg.duration} · {pkg.format}
                        </span>
                      </div>

                      <p className="text-sm text-[#526056] leading-relaxed">
                        {pkg.description}
                      </p>

                      {pkg.includes.length > 0 && (
                        <div className="pt-3 border-t border-[#E4DFD7]">
                          <ul className="space-y-2 text-xs text-[#526056]">
                            {pkg.includes.map((inc, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-0.5" />
                                <span>{inc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 pt-4 space-y-2">
                      <button
                        type="button"
                        onClick={() => openBookingWith(pkg.id)}
                        className="w-full py-3 px-4 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer bg-[#1E2621] text-white hover:bg-[#2F5D46]"
                      >
                        Schedule {pkg.name}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
        </section>
        )}

        {/* 7. Proof of Impact / Client Stories Section */}
        {vis.clientStories && (
        <section id="stories" className="py-16 md:py-24 bg-[#F3EFEA]/50 border-b border-[#E4DFD7]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs text-[#526056]">
                Client Reflections & Therapeutic Outcomes · {content.brandName}
              </p>
              <h2
                className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] mt-2"
                style={{ textWrap: 'balance' }}
              >
                Real stories of calm, clarity, and emotional restoration.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {content.clientStories.map((story) => (
                <div
                  key={story.id}
                  className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col justify-between space-y-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#2F5D46]/50"
                >
                  <div className="space-y-4">
                    <div className="text-xs text-[#526056] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[#2F5D46]">{story.therapyType}</span>
                      <span>{story.location}</span>
                    </div>

                    <p className="text-base font-editorial italic text-[#1E2621] leading-relaxed">
                      “{story.quote}”
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E4DFD7] space-y-3">
                    <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7]/80 text-xs space-y-1">
                      <p className="text-[#526056]">
                        <strong className="text-[#1E2621] font-medium">Before:</strong>{' '}
                        {story.beforeContext}
                      </p>
                      <p className="text-[#2F5D46] font-medium">
                        <strong className="text-[#1E2621]">Outcome:</strong> {story.outcomeMetric}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1E2621]">{story.clientName}</span>
                      <span className="text-[#526056]">{story.clientRole}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* 8. FAQ Section */}
        {vis.faq && (
        <section id="faq" className="py-16 md:py-24 border-b border-[#E4DFD7]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs text-[#526056]">Common Questions Answered</p>
                <h2
                  className="text-3xl md:text-4xl font-editorial font-semibold text-[#1E2621] mt-2"
                  style={{ textWrap: 'balance' }}
                >
                  Everything you need to know before your first consultation.
                </h2>
              </div>

              <div className="divide-y divide-[#E4DFD7] border-t border-b border-[#E4DFD7]">
                {content.faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full flex items-center justify-between gap-4 text-left py-1 group cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="text-base md:text-lg font-editorial font-semibold text-[#1E2621] group-hover:text-[#2F5D46] transition-colors">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#526056] shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-[#2F5D46]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="text-sm text-[#526056] leading-relaxed mt-2.5 pr-4">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
        )}
      </main>

      {/* 9. Contact Us & Quiet Sanctuary Footer with Enrich My Health Logo */}
      <footer id="contact" className="bg-[#F3EFEA] border-t border-[#E4DFD7] py-12 md:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E4DFD7]">
            <div className="md:col-span-5 space-y-3">
              {!imgErrors.logo ? (
                <img
                  src={IMAGES.brandLogo}
                  alt={`${content.brandName} — ${content.brandTagline}`}
                  referrerPolicy="no-referrer"
                  className="h-14 sm:h-16 w-auto object-contain select-none"
                />
              ) : (
                <p className="text-2xl font-editorial font-semibold text-[#1E2621]">
                  {content.brandName}
                </p>
              )}
              <p className="text-sm font-medium text-[#1E2621]">
                Lead Psychologist: {content.counselorName}
              </p>
              <p className="text-xs text-[#526056]">{content.credentialsSummary}</p>
              <p className="text-xs text-[#526056] max-w-sm leading-relaxed">
                Dedicated holistic health, counselling, psychotherapy, yoga therapy and naturopathy platform offering 1-on-1 Video, Audio, and Live Chat consultations.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold text-[#1E2621]">Quick Links</p>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-2 text-xs text-[#526056]">
                <li>
                  <a href="#top" className="hover:text-[#2F5D46] transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#2F5D46] transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#health-concerns" className="hover:text-[#2F5D46] transition-colors">
                    Health Concerns We Support
                  </a>
                </li>
                <li>
                  <a href="#our-therapies" className="hover:text-[#2F5D46] transition-colors">
                    Our Therapies
                  </a>
                </li>
                <li>
                  <a href="#line-of-treatment" className="hover:text-[#2F5D46] transition-colors">
                    Line of Treatment
                  </a>
                </li>
                <li>
                  <a href="#stories" className="hover:text-[#2F5D46] transition-colors">
                    Testimonials
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#2F5D46] transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(true)}
                    className="text-[#2F5D46] font-medium hover:underline underline-offset-4 cursor-pointer"
                  >
                    Help Chat
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsCustomizerOpen(true)}
                    className="text-[#526056] hover:text-[#1E2621] underline underline-offset-4 cursor-pointer"
                  >
                    Customize Website Material
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#1E2621]">Practice Contact & Hours</p>
              <div className="space-y-2 text-xs text-[#526056]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-0.5" />
                  <span>{content.practiceAddress}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#2F5D46] shrink-0" />
                  <span>{content.contactEmail}</span>
                </p>
                <p className="flex items-center gap-2 font-tabular">
                  <Phone className="w-3.5 h-3.5 text-[#2F5D46] shrink-0" />
                  <span>{content.contactPhone}</span>
                </p>
                <p className="flex items-center gap-2 font-tabular">
                  <Clock className="w-3.5 h-3.5 text-[#2F5D46] shrink-0" />
                  <span>{content.consultationHours}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 w-full text-center text-xs text-[#526056]">
            <p className="w-full">
              © {new Date().getFullYear()} {content.brandName} ({content.counselorName}). All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Interactive Chat Trigger Button (Bottom Right) */}
      {vis.floatingChat && (
      <button
        type="button"
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#2F5D46] text-white text-xs font-medium shadow-lg hover:bg-[#244836] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 cursor-pointer"
        aria-label="Open Help Chat"
      >
        <MessageSquare className="w-4 h-4" />
        <span>Help Chat</span>
      </button>
      )}

      {/* Specialization Detail Modal */}
      {selectedSpecDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2621]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FAF8F5] border border-[#E4DFD7] rounded-2xl p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#2F5D46] font-medium">
                  {selectedSpecDetail.index} · {selectedSpecDetail.sessionDuration}
                </p>
                <h3 className="text-2xl font-editorial font-semibold text-[#1E2621] mt-1">
                  {selectedSpecDetail.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpecDetail(null)}
                className="p-1.5 text-[#526056] hover:text-[#1E2621] rounded-lg cursor-pointer"
                aria-label="Close specialization details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#526056]">{selectedSpecDetail.modalities}</p>

            <p className="text-sm text-[#1E2621] leading-relaxed">
              {selectedSpecDetail.description}
            </p>

            <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E4DFD7] space-y-2">
              <p className="text-xs font-semibold text-[#1E2621]">
                What We Work On Together in Session:
              </p>
              <ul className="space-y-1.5 text-xs text-[#526056]">
                {selectedSpecDetail.outcomes.map((o, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedSpecDetail(null)}
                className="px-4 py-2 text-xs font-medium text-[#526056] hover:text-[#1E2621] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedSpecDetail.title;
                  setSelectedSpecDetail(null);
                  openBookingWith('individual-session', `Consultation focus: ${title}`);
                }}
                className="px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-colors cursor-pointer"
              >
                Book Session for This Area
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive 1-on-1 Booking Modal (Video, Audio, Chat) */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        content={content}
        initialPackageId={bookingPackageId}
        initialMedium={bookingMedium}
        initialTimeSlot={bookingTimeSlot}
        initialConcernText={bookingConcernText}
        onOpenLiveChat={() => setIsChatOpen(true)}
      />

      {/* Interactive Live Chat Consultation Drawer */}
      <ChatConsultationDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        content={content}
        onBookFromChat={(pkgId, medium, concern) => {
          openBookingWith(pkgId, concern, medium);
        }}
      />

      {/* Interactive Content & Material Studio Drawer */}
      <ContentCustomizerDrawer
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        content={content}
        onSave={handleSaveCustomContent}
        onReset={handleResetCustomContent}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  RotateCcw,
  Check,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  LogIn,
  LogOut,
  Calendar,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { PracticeContent, SectionVisibility } from '../data/defaultContent';
import {
  auth,
  isAuthorizedOwner,
  signInOwnerWithGoogle,
  signOutOwner,
  saveGlobalSiteContent,
  fetchAdminBookings,
  updateBookingPaymentStatus,
  releaseBookedSlot,
  AdminBookingRecord,
} from '../lib/firebase';
import { HolisticEditorTabs } from './HolisticEditorTabs';

interface ContentCustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  content: PracticeContent;
  onSave: (updated: PracticeContent) => void;
  onReset: () => void;
}

type StudioTab =
  | 'sections'
  | 'hero'
  | 'homeHolistic'
  | 'about'
  | 'aboutHolistic'
  | 'healthConcerns'
  | 'ourTherapies'
  | 'lineOfTreatment'
  | 'modalities'
  | 'matcher'
  | 'specializations'
  | 'packages'
  | 'process'
  | 'stories'
  | 'faqs'
  | 'payments'
  | 'contact'
  | 'bookings';

const SECTION_LABELS: Array<{ key: keyof SectionVisibility; title: string; desc: string }> = [
  { key: 'heroPlanner', title: 'Hero Quick Consultation Planner', desc: 'Right-hand Video/Audio/Chat slot card in the hero banner.' },
  { key: 'trustBar', title: 'Credentials & Trust Strip', desc: 'Experience, sessions completed, satisfaction, and languages bar.' },
  { key: 'homeHolistic', title: 'Home Holistic Introduction', desc: 'Taglines, 2,000+ People Guided stat, and 8 reflective questions.' },
  { key: 'about', title: 'About Ms. Chitra Kadu', desc: 'Portrait, personal letter, and qualifications list.' },
  { key: 'aboutHolistic', title: 'About Enrich My Health & Team', desc: 'WHO philosophy, 6 wellness dimensions, vision, mission, and team of experts.' },
  { key: 'modalities', title: 'Therapeutic Modalities', desc: 'CBT, ACT, Behavioral Interventions, and Yogic Mindfulness cards.' },
  { key: 'healthConcerns', title: 'Health Concerns We Support', desc: '5 tabbed categories plus medical disclaimers & safety notice.' },
  { key: 'ourTherapies', title: 'Our Therapies', desc: '5-pillar showcase with accordions and commitment strip.' },
  { key: 'lineOfTreatment', title: 'Line of Treatment', desc: '4 dimensions, 6 awareness pillars, and 4-step WHOQOL procedure.' },
  { key: 'wellnessMatcher', title: 'Interactive Wellness Matcher', desc: '"How are you feeling right now?" selector tool.' },
  { key: 'specializations', title: 'Therapy Areas & Specializations', desc: 'Filterable therapy focus cards and detail modals.' },
  { key: 'consultationModes', title: 'Consultation Modes Strip', desc: 'Video, Voice Audio, and Live Text Chat overview.' },
  { key: 'process', title: 'How Online Therapy Works', desc: '3-step consultation journey section.' },
  { key: 'packages', title: 'Session Packages & Fees', desc: 'Consultation plans, durations, pricing, and included bullets.' },
  { key: 'clientStories', title: 'Testimonials / Client Stories', desc: 'Client reflections and outcome metrics section.' },
  { key: 'faq', title: 'Frequently Asked Questions', desc: 'Expandable FAQ accordion section.' },
  { key: 'floatingChat', title: 'Floating Help Chat Button', desc: 'Bottom-right Help Chat drawer button across the site.' },
];

export const ContentCustomizerDrawer: React.FC<ContentCustomizerDrawerProps> = ({
  isOpen,
  onClose,
  content,
  onSave,
  onReset,
}) => {
  const [draft, setDraft] = useState<PracticeContent>(content);
  const [activeTab, setActiveTab] = useState<StudioTab>('packages');
  const [savedNotice, setSavedNotice] = useState<string>('');
  const [saveError, setSaveError] = useState<string>('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [isSavingGlobal, setIsSavingGlobal] = useState(false);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authError, setAuthError] = useState('');

  // Admin Bookings Manager state
  const [adminBookings, setAdminBookings] = useState<AdminBookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setDraft(content);
  }, [content, isOpen]);

  const ownerSignedIn = isAuthorizedOwner(user);

  const loadBookings = async () => {
    if (!ownerSignedIn) return;
    setLoadingBookings(true);
    setBookingsError('');
    try {
      const list = await fetchAdminBookings();
      setAdminBookings(list);
    } catch {
      setBookingsError('Could not load bookings from database.');
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'bookings' && ownerSignedIn) {
      void loadBookings();
    }
  }, [isOpen, activeTab, ownerSignedIn]);

  if (!isOpen) return null;

  const handleOwnerSignIn = async () => {
    setAuthError('');
    try {
      const signedIn = await signInOwnerWithGoogle();
      if (!isAuthorizedOwner(signedIn)) {
        await signOutOwner();
        setAuthError('This Google account does not have admin access.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSavedNotice('');

    if (!ownerSignedIn) {
      setSaveError('Admin sign-in is required to edit and publish website material globally.');
      return;
    }

    setIsSavingGlobal(true);
    try {
      await saveGlobalSiteContent(draft);
      onSave(draft);
      setSavedNotice('Published globally for all visitors');
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Failed to publish changes globally. Please check your connection and try again.'
      );
    } finally {
      setIsSavingGlobal(false);
    }

    setTimeout(() => setSavedNotice(''), 4000);
  };

  const handleCopyJson = async () => {
    if (!ownerSignedIn) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const tabs: Array<{ id: StudioTab; label: string }> = [
    { id: 'sections', label: 'Keep / Hide Sections' },
    { id: 'hero', label: 'Brand & Hero' },
    { id: 'homeHolistic', label: 'Home Holistic' },
    { id: 'about', label: 'About Chitra' },
    { id: 'aboutHolistic', label: 'About Centre & Team' },
    { id: 'healthConcerns', label: 'Health Concerns' },
    { id: 'ourTherapies', label: 'Our Therapies' },
    { id: 'lineOfTreatment', label: 'Line of Treatment' },
    { id: 'packages', label: 'Packages & Bullets' },
    { id: 'specializations', label: 'Therapy Areas' },
    { id: 'modalities', label: 'Modalities' },
    { id: 'matcher', label: 'Wellness Matcher' },
    { id: 'process', label: 'Process Steps' },
    { id: 'stories', label: 'Testimonials' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'payments', label: 'Payments & QR' },
    { id: 'contact', label: 'Contact & Hours' },
    { id: 'bookings', label: 'Booked Slots (Admin)' },
  ];

  const inputCls =
    'w-full px-3 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621] focus:outline-none focus:border-[#2F5D46]';
  const cardCls = 'p-4 rounded-xl bg-white border border-[#E4DFD7] space-y-3';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2621]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div className="relative w-full max-w-2xl bg-[#FAF8F5] border-l border-[#E4DFD7] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#F3EFEA] border-b border-[#E4DFD7] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-[#526056]">
              Full Website Content Studio · Edit, Keep, or Remove Any Item
            </p>
            <h2
              id="customizer-title"
              className="text-lg sm:text-xl font-editorial font-semibold text-[#1E2621] truncate"
            >
              Customize Practice Material &amp; Layout
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {ownerSignedIn && (
              <button
                type="button"
                onClick={handleCopyJson}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E4DFD7] rounded-lg text-[11px] font-medium text-[#1E2621] hover:border-[#2F5D46] transition-colors cursor-pointer"
                title="Copy entire content JSON to share or back up"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2F5D46]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#526056]" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#526056] hover:text-[#1E2621] rounded-lg hover:bg-[#E4DFD7]/50 transition-colors cursor-pointer"
              aria-label="Close content editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Owner Global Publish Bar */}
        <div className="px-5 sm:px-6 py-2.5 bg-white border-b border-[#E4DFD7] flex flex-wrap items-center justify-between gap-2 text-xs">
          {ownerSignedIn ? (
            <div className="flex items-center gap-2 text-[#2F5D46]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                Admin verified — edits publish globally for all visitors.
              </span>
            </div>
          ) : (
            <span className="text-[#526056]">
              Admin access required to edit website material globally.
            </span>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E4DFD7] text-[11px] font-medium text-[#526056] hover:text-[#1E2621] hover:bg-[#F3EFEA] cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleOwnerSignIn()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2F5D46] text-white text-[11px] font-medium hover:bg-[#244836] cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3 h-3" />
              <span>Owner Sign In</span>
            </button>
          )}
        </div>

        {authError && (
          <div className="px-6 py-2 bg-[#9E3B33]/10 border-b border-[#9E3B33]/25 text-[11px] text-[#9E3B33]">
            {authError}
          </div>
        )}

        {/* Gate the entire editor strictly behind verified Admin Sign-In */}
        {!ownerSignedIn ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl bg-white border border-[#E4DFD7] p-7 text-center space-y-5 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#2F5D46]/10 text-[#2F5D46] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold text-[#1E2621]">
                  Admin Sign-In Required
                </h3>
                <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
                  Only verified administrators can edit, hide, or publish website material globally for all visitors.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleOwnerSignIn()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2F5D46] text-white text-xs sm:text-sm font-medium hover:bg-[#244836] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google</span>
              </button>
            </div>
          </div>
        ) : (
        <>
        {/* Section Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#FAF8F5] border-b border-[#E4DFD7] flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#2F5D46] text-white'
                  : 'text-[#526056] hover:text-[#1E2621] hover:bg-[#F3EFEA]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* NEW HOLISTIC PDF TABS */}
          {(activeTab === 'homeHolistic' ||
            activeTab === 'aboutHolistic' ||
            activeTab === 'healthConcerns' ||
            activeTab === 'ourTherapies' ||
            activeTab === 'lineOfTreatment') && (
            <HolisticEditorTabs
              tab={activeTab}
              draft={draft}
              setDraft={setDraft}
              inputCls={inputCls}
              cardCls={cardCls}
            />
          )}

          {/* KEEP / HIDE SECTIONS */}
          {activeTab === 'sections' && (
            <div className="space-y-2.5">
              <p className="text-xs text-[#526056]">
                Toggle any section between <strong>Keep</strong> and <strong>Remove</strong> from the live website.
              </p>
              {SECTION_LABELS.map((sec) => {
                const isVisible = draft.sectionVisibility[sec.key];
                return (
                  <div
                    key={sec.key}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      isVisible ? 'bg-white border-[#E4DFD7]' : 'bg-[#F3EFEA]/60 border-[#E4DFD7]/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold ${isVisible ? 'text-[#1E2621]' : 'text-[#526056] line-through'}`}>
                        {sec.title}
                      </p>
                      <p className="text-[11px] text-[#526056] mt-0.5">{sec.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          sectionVisibility: {
                            ...draft.sectionVisibility,
                            [sec.key]: !isVisible,
                          },
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition-colors ${
                        isVisible
                          ? 'bg-[#2F5D46]/10 text-[#2F5D46] hover:bg-[#2F5D46]/20'
                          : 'bg-[#9E3B33]/10 text-[#9E3B33] hover:bg-[#9E3B33]/20'
                      }`}
                    >
                      {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isVisible ? 'Keep' : 'Hidden'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* BRAND & HERO */}
          {activeTab === 'hero' && (
            <div className={cardCls}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={draft.brandName}
                    onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Brand Tagline</label>
                  <input
                    type="text"
                    value={draft.brandTagline}
                    onChange={(e) => setDraft({ ...draft, brandTagline: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Hero Kicker (Top Small Line)</label>
                <input
                  type="text"
                  value={draft.heroKicker}
                  onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Hero Main Headline</label>
                <textarea
                  rows={2}
                  value={draft.heroHeadline}
                  onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Hero Subheadline</label>
                <textarea
                  rows={3}
                  value={draft.heroSubheadline}
                  onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Hero Quote</label>
                <textarea
                  rows={2}
                  value={draft.heroQuote}
                  onChange={(e) => setDraft({ ...draft, heroQuote: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E4DFD7]/70">
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Experience Stat</label>
                  <input
                    type="text"
                    value={draft.experienceYears}
                    onChange={(e) => setDraft({ ...draft, experienceYears: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Sessions Stat</label>
                  <input
                    type="text"
                    value={draft.sessionsCompleted}
                    onChange={(e) => setDraft({ ...draft, sessionsCompleted: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Satisfaction Stat</label>
                  <input
                    type="text"
                    value={draft.clientSatisfaction}
                    onChange={(e) => setDraft({ ...draft, clientSatisfaction: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Location &amp; Mode Summary</label>
                <input
                  type="text"
                  value={draft.locationAndMode}
                  onChange={(e) => setDraft({ ...draft, locationAndMode: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {/* ABOUT & QUALIFICATIONS */}
          {activeTab === 'about' && (
            <div className="space-y-4">
              <div className={cardCls}>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Counselor Full Name &amp; Title</label>
                  <input
                    type="text"
                    value={draft.counselorName}
                    onChange={(e) => setDraft({ ...draft, counselorName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Credentials Line</label>
                  <input
                    type="text"
                    value={draft.credentialsSummary}
                    onChange={(e) => setDraft({ ...draft, credentialsSummary: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">About Section Heading</label>
                  <input
                    type="text"
                    value={draft.aboutHeading}
                    onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Lead Statement</label>
                  <textarea
                    rows={2}
                    value={draft.aboutLead}
                    onChange={(e) => setDraft({ ...draft, aboutLead: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Biography Paragraph 1</label>
                  <textarea
                    rows={3}
                    value={draft.aboutBioParagraph1}
                    onChange={(e) => setDraft({ ...draft, aboutBioParagraph1: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Biography Paragraph 2</label>
                  <textarea
                    rows={3}
                    value={draft.aboutBioParagraph2}
                    onChange={(e) => setDraft({ ...draft, aboutBioParagraph2: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className={cardCls}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#2F5D46]">Qualifications Bullets</p>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        qualifications: [...draft.qualifications, 'New qualification'],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2F5D46] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
                {draft.qualifications.map((q, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={q}
                      onChange={(e) => {
                        const next = [...draft.qualifications];
                        next[idx] = e.target.value;
                        setDraft({ ...draft, qualifications: next });
                      }}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          qualifications: draft.qualifications.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                      aria-label="Remove qualification"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SESSION PACKAGES & EVERY BULLET */}
          {activeTab === 'packages' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#526056]">
                  Edit every heading, subtitle (e.g., <em>First-Time Clients · 30 Minutes</em>), price, format, and bullet point — or remove anything you don't want.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      sessionPackages: [
                        ...draft.sessionPackages,
                        {
                          id: `pkg-${Date.now()}`,
                          name: 'New Consultation Plan',
                          subtitle: '1-on-1 Session · 45 Minutes',
                          duration: '45 min',
                          priceINR: '₹1,500',
                          format: 'Video · Audio · Live Chat',
                          description: 'Describe what this consultation covers.',
                          includes: ['1-on-1 private session'],
                          recommended: false,
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#2F5D46] text-white text-[11px] font-medium rounded-lg shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Package
                </button>
              </div>

              {draft.sessionPackages.map((pkg, idx) => (
                <div key={pkg.id} className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2F5D46]">Package {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 text-[11px] text-[#526056] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(pkg.recommended)}
                          onChange={(e) => {
                            const next = [...draft.sessionPackages];
                            next[idx] = { ...pkg, recommended: e.target.checked };
                            setDraft({ ...draft, sessionPackages: next });
                          }}
                          className="accent-[#2F5D46]"
                        />
                        Recommended
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            sessionPackages: draft.sessionPackages.filter((_, i) => i !== idx),
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Package Title</label>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, name: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">
                        Subtitle (e.g., First-Time Clients · 30 Minutes)
                      </label>
                      <input
                        type="text"
                        value={pkg.subtitle}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, subtitle: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Fee</label>
                      <input
                        type="text"
                        value={pkg.priceINR}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, priceINR: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className={`${inputCls} font-tabular`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Duration</label>
                      <input
                        type="text"
                        value={pkg.duration}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, duration: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className={`${inputCls} font-tabular`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Format Text</label>
                      <input
                        type="text"
                        value={pkg.format}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, format: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#526056] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={pkg.description}
                      onChange={(e) => {
                        const next = [...draft.sessionPackages];
                        next[idx] = { ...pkg, description: e.target.value };
                        setDraft({ ...draft, sessionPackages: next });
                      }}
                      className={inputCls}
                    />
                  </div>

                  <div className="pt-2 border-t border-[#E4DFD7]/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-medium text-[#1E2621]">
                        Included Bullets (Keep / Edit / Remove each line)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, includes: [...pkg.includes, 'New included feature'] };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add bullet
                      </button>
                    </div>
                    {pkg.includes.map((inc, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={inc}
                          onChange={(e) => {
                            const next = [...draft.sessionPackages];
                            const nextIncludes = [...pkg.includes];
                            nextIncludes[bIdx] = e.target.value;
                            next[idx] = { ...pkg, includes: nextIncludes };
                            setDraft({ ...draft, sessionPackages: next });
                          }}
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.sessionPackages];
                            next[idx] = {
                              ...pkg,
                              includes: pkg.includes.filter((_, i) => i !== bIdx),
                            };
                            setDraft({ ...draft, sessionPackages: next });
                          }}
                          className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                          aria-label="Remove bullet"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* THERAPY AREAS / SPECIALIZATIONS */}
          {activeTab === 'specializations' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      specializations: [
                        ...draft.specializations,
                        {
                          id: `spec-${Date.now()}`,
                          index: `0${draft.specializations.length + 1}. Focus Area`,
                          title: 'New Therapy Area',
                          category: 'emotional',
                          subtitle: 'Support · Evidence-Based Care',
                          description: 'Describe who this therapy focus supports.',
                          modalities: 'CBT · Mindfulness',
                          sessionDuration: '50 min · Video / Audio / Chat',
                          outcomes: ['Expected outcome bullet'],
                          featured: false,
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#2F5D46] text-white text-[11px] font-medium rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Therapy Area
                </button>
              </div>
              {draft.specializations.map((spec, idx) => (
                <div key={spec.id} className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2F5D46]">{spec.index}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          specializations: draft.specializations.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove Card
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Index Label</label>
                      <input
                        type="text"
                        value={spec.index}
                        onChange={(e) => {
                          const next = [...draft.specializations];
                          next[idx] = { ...spec, index: e.target.value };
                          setDraft({ ...draft, specializations: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Category</label>
                      <select
                        value={spec.category}
                        onChange={(e) => {
                          const next = [...draft.specializations];
                          next[idx] = {
                            ...spec,
                            category: e.target.value as typeof spec.category,
                          };
                          setDraft({ ...draft, specializations: next });
                        }}
                        className={inputCls}
                      >
                        <option value="clinical">Clinical</option>
                        <option value="emotional">Emotional</option>
                        <option value="relationships">Relationships</option>
                        <option value="holistic">Holistic</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#526056] mb-1">Title</label>
                    <input
                      type="text"
                      value={spec.title}
                      onChange={(e) => {
                        const next = [...draft.specializations];
                        next[idx] = { ...spec, title: e.target.value };
                        setDraft({ ...draft, specializations: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#526056] mb-1">Subtitle / Tags</label>
                    <input
                      type="text"
                      value={spec.subtitle}
                      onChange={(e) => {
                        const next = [...draft.specializations];
                        next[idx] = { ...spec, subtitle: e.target.value };
                        setDraft({ ...draft, specializations: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Modalities Line</label>
                      <input
                        type="text"
                        value={spec.modalities}
                        onChange={(e) => {
                          const next = [...draft.specializations];
                          next[idx] = { ...spec, modalities: e.target.value };
                          setDraft({ ...draft, specializations: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#526056] mb-1">Session Duration Line</label>
                      <input
                        type="text"
                        value={spec.sessionDuration}
                        onChange={(e) => {
                          const next = [...draft.specializations];
                          next[idx] = { ...spec, sessionDuration: e.target.value };
                          setDraft({ ...draft, specializations: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#526056] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={spec.description}
                      onChange={(e) => {
                        const next = [...draft.specializations];
                        next[idx] = { ...spec, description: e.target.value };
                        setDraft({ ...draft, specializations: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-[#E4DFD7]/70">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-medium text-[#1E2621]">Outcome Bullets</label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.specializations];
                          next[idx] = { ...spec, outcomes: [...spec.outcomes, 'New outcome'] };
                          setDraft({ ...draft, specializations: next });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add outcome
                      </button>
                    </div>
                    {spec.outcomes.map((o, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={o}
                          onChange={(e) => {
                            const next = [...draft.specializations];
                            const nextOut = [...spec.outcomes];
                            nextOut[oIdx] = e.target.value;
                            next[idx] = { ...spec, outcomes: nextOut };
                            setDraft({ ...draft, specializations: next });
                          }}
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.specializations];
                            next[idx] = {
                              ...spec,
                              outcomes: spec.outcomes.filter((_, i) => i !== oIdx),
                            };
                            setDraft({ ...draft, specializations: next });
                          }}
                          className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MODALITIES */}
          {activeTab === 'modalities' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      therapeuticModalities: [
                        ...draft.therapeuticModalities,
                        {
                          index: `0${draft.therapeuticModalities.length + 1}.`,
                          name: 'New Modality',
                          summary: 'Short explanation of this approach.',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#2F5D46] text-white text-[11px] font-medium rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Modality
                </button>
              </div>
              {draft.therapeuticModalities.map((m, idx) => (
                <div key={idx} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5D46]">Modality {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          therapeuticModalities: draft.therapeuticModalities.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#9E3B33] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={m.index}
                      onChange={(e) => {
                        const next = [...draft.therapeuticModalities];
                        next[idx] = { ...m, index: e.target.value };
                        setDraft({ ...draft, therapeuticModalities: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => {
                        const next = [...draft.therapeuticModalities];
                        next[idx] = { ...m, name: e.target.value };
                        setDraft({ ...draft, therapeuticModalities: next });
                      }}
                      className={`${inputCls} col-span-3`}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={m.summary}
                    onChange={(e) => {
                      const next = [...draft.therapeuticModalities];
                      next[idx] = { ...m, summary: e.target.value };
                      setDraft({ ...draft, therapeuticModalities: next });
                    }}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          )}

          {/* WELLNESS MATCHER */}
          {activeTab === 'matcher' && (
            <div className="space-y-4">
              {draft.wellnessMatcher.map((item, idx) => (
                <div key={item.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5D46]">{item.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          wellnessMatcher: draft.wellnessMatcher.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#9E3B33] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...draft.wellnessMatcher];
                      next[idx] = { ...item, label: e.target.value };
                      setDraft({ ...draft, wellnessMatcher: next });
                    }}
                    className={inputCls}
                    placeholder="Button label"
                  />
                  <textarea
                    rows={2}
                    value={item.feelingStatement}
                    onChange={(e) => {
                      const next = [...draft.wellnessMatcher];
                      next[idx] = { ...item, feelingStatement: e.target.value };
                      setDraft({ ...draft, wellnessMatcher: next });
                    }}
                    className={inputCls}
                    placeholder="Feeling quote"
                  />
                  <textarea
                    rows={2}
                    value={item.clinicalInsight}
                    onChange={(e) => {
                      const next = [...draft.wellnessMatcher];
                      next[idx] = { ...item, clinicalInsight: e.target.value };
                      setDraft({ ...draft, wellnessMatcher: next });
                    }}
                    className={inputCls}
                    placeholder="Insight paragraph"
                  />
                  <textarea
                    rows={2}
                    value={item.chitraApproach}
                    onChange={(e) => {
                      const next = [...draft.wellnessMatcher];
                      next[idx] = { ...item, chitraApproach: e.target.value };
                      setDraft({ ...draft, wellnessMatcher: next });
                    }}
                    className={inputCls}
                    placeholder="Counselor approach"
                  />
                  <input
                    type="text"
                    value={item.suggestedAction}
                    onChange={(e) => {
                      const next = [...draft.wellnessMatcher];
                      next[idx] = { ...item, suggestedAction: e.target.value };
                      setDraft({ ...draft, wellnessMatcher: next });
                    }}
                    className={inputCls}
                    placeholder="Button text"
                  />
                </div>
              ))}
            </div>
          )}

          {/* PROCESS STEPS */}
          {activeTab === 'process' && (
            <div className="space-y-4">
              {draft.processSteps.map((step, idx) => (
                <div key={idx} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5D46]">Step {step.stepNumber}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          processSteps: draft.processSteps.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#9E3B33] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const next = [...draft.processSteps];
                        next[idx] = { ...step, title: e.target.value };
                        setDraft({ ...draft, processSteps: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={step.durationLabel}
                      onChange={(e) => {
                        const next = [...draft.processSteps];
                        next[idx] = { ...step, durationLabel: e.target.value };
                        setDraft({ ...draft, processSteps: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) => {
                      const next = [...draft.processSteps];
                      next[idx] = { ...step, description: e.target.value };
                      setDraft({ ...draft, processSteps: next });
                    }}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          )}

          {/* CLIENT STORIES */}
          {activeTab === 'stories' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      clientStories: [
                        ...draft.clientStories,
                        {
                          id: `story-${Date.now()}`,
                          quote: 'Add client reflection here.',
                          beforeContext: 'Initial concern',
                          outcomeMetric: 'Outcome achieved',
                          clientName: 'Client Name',
                          clientRole: 'Role / Profession',
                          location: 'City (Online)',
                          therapyType: 'Individual Counselling',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#2F5D46] text-white text-[11px] font-medium rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Story
                </button>
              </div>
              {draft.clientStories.map((story, idx) => (
                <div key={story.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5D46]">{story.clientName}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          clientStories: draft.clientStories.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#9E3B33] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={story.quote}
                    onChange={(e) => {
                      const next = [...draft.clientStories];
                      next[idx] = { ...story, quote: e.target.value };
                      setDraft({ ...draft, clientStories: next });
                    }}
                    className={inputCls}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={story.clientName}
                      onChange={(e) => {
                        const next = [...draft.clientStories];
                        next[idx] = { ...story, clientName: e.target.value };
                        setDraft({ ...draft, clientStories: next });
                      }}
                      className={inputCls}
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={story.location}
                      onChange={(e) => {
                        const next = [...draft.clientStories];
                        next[idx] = { ...story, location: e.target.value };
                        setDraft({ ...draft, clientStories: next });
                      }}
                      className={inputCls}
                      placeholder="Location / Format"
                    />
                    <input
                      type="text"
                      value={story.outcomeMetric}
                      onChange={(e) => {
                        const next = [...draft.clientStories];
                        next[idx] = { ...story, outcomeMetric: e.target.value };
                        setDraft({ ...draft, clientStories: next });
                      }}
                      className={inputCls}
                      placeholder="Outcome highlight"
                    />
                    <input
                      type="text"
                      value={story.therapyType}
                      onChange={(e) => {
                        const next = [...draft.clientStories];
                        next[idx] = { ...story, therapyType: e.target.value };
                        setDraft({ ...draft, clientStories: next });
                      }}
                      className={inputCls}
                      placeholder="Therapy type"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      faqs: [
                        ...draft.faqs,
                        { id: `faq-${Date.now()}`, question: 'New question?', answer: 'Clear answer here.' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#2F5D46] text-white text-[11px] font-medium rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
              </div>
              {draft.faqs.map((faq, idx) => (
                <div key={faq.id} className={cardCls}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2F5D46]">FAQ {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          faqs: draft.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#9E3B33] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, answer: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          )}

          {/* PAYMENTS & QR */}
          {activeTab === 'payments' && (
            <div className="space-y-4">
              <div className={cardCls}>
                <p className="text-xs font-semibold text-[#2F5D46]">Confirmation Email &amp; QR Amount</p>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Owner Notification Email</label>
                  <input
                    type="email"
                    value={draft.paymentSettings.ownerNotificationEmail}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        paymentSettings: {
                          ...draft.paymentSettings,
                          ownerNotificationEmail: e.target.value,
                        },
                      })
                    }
                    placeholder="enrichmyhealth@gmail.com"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">QR Payment Amount</label>
                  <div className="px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] text-[11px] text-[#526056]">
                    Automatically matches the selected package price (edit prices in <strong className="text-[#1E2621]">Packages &amp; Bullets</strong>).
                  </div>
                </div>
              </div>

              <div className={cardCls}>
                <p className="text-xs font-semibold text-[#2F5D46]">UPI Details (Works on Paytm, GPay, PhonePe &amp; BHIM)</p>
                <input
                  type="text"
                  value={draft.paymentSettings.gpayAccountName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentSettings: {
                        ...draft.paymentSettings,
                        gpayAccountName: e.target.value,
                      },
                    })
                  }
                  className={inputCls}
                  placeholder="Account / Payee Name"
                />
                <input
                  type="text"
                  value={draft.paymentSettings.paytmUpiId}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentSettings: {
                        ...draft.paymentSettings,
                        paytmUpiId: e.target.value,
                        gpayUpiId: e.target.value,
                      },
                    })
                  }
                  className={`${inputCls} font-tabular`}
                  placeholder="UPI ID (e.g., 9482146334@ptaxis)"
                />
                <input
                  type="text"
                  value={draft.paymentSettings.paytmNumber}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentSettings: {
                        ...draft.paymentSettings,
                        paytmNumber: e.target.value,
                      },
                    })
                  }
                  className={`${inputCls} font-tabular`}
                  placeholder="Paytm Mobile Number"
                />
              </div>

              <div className={cardCls}>
                <p className="text-xs font-semibold text-[#2F5D46]">PayPal (International Clients)</p>
                <input
                  type="email"
                  value={draft.paymentSettings.paypalEmail}
                  placeholder="PayPal Email"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentSettings: {
                        ...draft.paymentSettings,
                        paypalEmail: e.target.value,
                      },
                    })
                  }
                  className={inputCls}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="url"
                    value={draft.paymentSettings.paypalMeUrl}
                    placeholder="https://paypal.me/..."
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        paymentSettings: {
                          ...draft.paymentSettings,
                          paypalMeUrl: e.target.value,
                        },
                      })
                    }
                    className={inputCls}
                  />
                  <input
                    type="number"
                    min={1}
                    value={draft.paymentSettings.inrPerUsd}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        paymentSettings: {
                          ...draft.paymentSettings,
                          inrPerUsd: Number(e.target.value) || 84,
                        },
                      })
                    }
                    className={`${inputCls} font-tabular`}
                    placeholder="INR per USD"
                  />
                </div>
              </div>
            </div>
          )}

          {/* CONTACT & HOURS */}
          {activeTab === 'contact' && (
            <div className={cardCls}>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Practice Email</label>
                <input
                  type="text"
                  value={draft.contactEmail}
                  onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  value={draft.contactPhone}
                  onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                  className={`${inputCls} font-tabular`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Practice Address &amp; Mode</label>
                <input
                  type="text"
                  value={draft.practiceAddress}
                  onChange={(e) => setDraft({ ...draft, practiceAddress: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Consultation Hours</label>
                <input
                  type="text"
                  value={draft.consultationHours}
                  onChange={(e) => setDraft({ ...draft, consultationHours: e.target.value })}
                  className={`${inputCls} font-tabular`}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Languages Spoken</label>
                <input
                  type="text"
                  value={draft.languagesSpoken}
                  onChange={(e) => setDraft({ ...draft, languagesSpoken: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {/* OWNER BOOKINGS MANAGER */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              {!ownerSignedIn ? (
                <div className={`${cardCls} text-center py-8`}>
                  <Calendar className="w-7 h-7 text-[#2F5D46] mx-auto" />
                  <p className="text-sm font-semibold text-[#1E2621]">
                    Owner Sign-In Required
                  </p>
                  <p className="text-xs text-[#526056] max-w-sm mx-auto">
                    Client names, emails, phones, and booked slots are kept strictly private. Sign in with the owner Google account above to view bookings, verify payments, or free up cancelled slots.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleOwnerSignIn()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In as Owner</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#526056]">
                      Showing latest bookings stored in Firestore ({adminBookings.length})
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadBookings()}
                      disabled={loadingBookings}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#E4DFD7] rounded-lg text-[11px] font-medium text-[#1E2621] hover:border-[#2F5D46] cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingBookings ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {bookingsError && (
                    <div className="p-3 rounded-lg bg-[#9E3B33]/10 text-xs text-[#9E3B33]">
                      {bookingsError}
                    </div>
                  )}

                  {adminBookings.length === 0 && !loadingBookings ? (
                    <div className={`${cardCls} text-center text-xs text-[#526056] py-6`}>
                      No bookings recorded in the database yet.
                    </div>
                  ) : (
                    adminBookings.map((b) => (
                      <div key={b.bookingId} className={cardCls}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#1E2621]">
                              {b.clientName} · <span className="font-tabular text-[#2F5D46]">{b.bookingId}</span>
                            </p>
                            <p className="text-[11px] font-tabular text-[#526056]">
                              {b.dateLabel} at {b.timeSlot} · {b.medium} ({b.language})
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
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
                        <p className="text-[11px] text-[#526056]">
                          {b.clientEmail} · {b.clientPhone} · Paid {b.priceINR} via {b.paymentMethod}
                        </p>
                        {b.paymentReference && (
                          <p className="text-[11px] text-[#1E2621]">Note: {b.paymentReference}</p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E4DFD7]/70">
                          {b.paymentStatus !== 'Verified' && b.paymentStatus !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateBookingPaymentStatus(b.bookingId, 'Verified');
                                await loadBookings();
                              }}
                              className="px-2.5 py-1 bg-[#2F5D46] text-white text-[11px] rounded-md cursor-pointer"
                            >
                              Mark Verified
                            </button>
                          )}
                          {b.paymentStatus !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await releaseBookedSlot(b.bookingId, b.slotKey);
                                await loadBookings();
                              }}
                              className="px-2.5 py-1 border border-[#9E3B33]/40 text-[#9E3B33] text-[11px] rounded-md hover:bg-[#9E3B33]/10 cursor-pointer"
                            >
                              Cancel &amp; Release Slot
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          )}

          {/* Save Status Banners */}
          {saveError && (
            <div className="p-3 rounded-lg bg-[#9E3B33]/10 border border-[#9E3B33]/30 text-xs text-[#9E3B33]">
              {saveError}
            </div>
          )}

          {/* Footer Bar (hidden on Bookings tab) */}
          {activeTab !== 'bookings' && (
            <div className="pt-4 border-t border-[#E4DFD7] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setSavedNotice('Reset to default content');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#526056] hover:text-[#9E3B33] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#2F5D46] font-medium">
                    <Check className="w-3.5 h-3.5" />
                    {savedNotice}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSavingGlobal}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>
                    {isSavingGlobal
                      ? 'Publishing...'
                      : 'Publish Globally to All Visitors'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </form>
        </>
        )}
      </div>
    </div>
  );
};

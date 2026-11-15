import React, { useState, useEffect } from 'react';
import { X, Save, RotateCcw, Check } from 'lucide-react';
import { PracticeContent } from '../data/defaultContent';

interface ContentCustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  content: PracticeContent;
  onSave: (updated: PracticeContent) => void;
  onReset: () => void;
}

export const ContentCustomizerDrawer: React.FC<ContentCustomizerDrawerProps> = ({
  isOpen,
  onClose,
  content,
  onSave,
  onReset,
}) => {
  const [draft, setDraft] = useState<PracticeContent>(content);
  const [activeTab, setActiveTab] = useState<'profile' | 'packages' | 'specializations' | 'contact'>('profile');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(content);
  }, [content, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2621]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div className="relative w-full max-w-xl bg-[#FAF8F5] border-l border-[#E4DFD7] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 bg-[#F3EFEA] border-b border-[#E4DFD7] flex items-center justify-between">
          <div>
            <p className="text-xs text-[#526056]">Live Website Content Studio</p>
            <h2 id="customizer-title" className="text-xl font-editorial font-semibold text-[#1E2621]">
              Customize Practice Material & Copy
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#526056] hover:text-[#1E2621] rounded-lg hover:bg-[#E4DFD7]/50 transition-colors cursor-pointer"
            aria-label="Close content editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-6 py-2.5 bg-[#FAF8F5] border-b border-[#E4DFD7] flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'profile', label: 'Hero & Bio' },
              { id: 'packages', label: 'Session Fees' },
              { id: 'specializations', label: 'Therapy Areas' },
              { id: 'contact', label: 'Contact & Hours' },
            ] as const
          ).map((t) => (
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
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Counselor Full Name & Title
                </label>
                <input
                  type="text"
                  value={draft.counselorName}
                  onChange={(e) => setDraft({ ...draft, counselorName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Credentials Line (separated with ·)
                </label>
                <input
                  type="text"
                  value={draft.credentialsSummary}
                  onChange={(e) => setDraft({ ...draft, credentialsSummary: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Hero Headline
                </label>
                <textarea
                  rows={2}
                  value={draft.heroHeadline}
                  onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Hero Subheadline
                </label>
                <textarea
                  rows={3}
                  value={draft.heroSubheadline}
                  onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  About Section Lead Statement
                </label>
                <textarea
                  rows={2}
                  value={draft.aboutLead}
                  onChange={(e) => setDraft({ ...draft, aboutLead: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Biography Paragraph 1
                </label>
                <textarea
                  rows={4}
                  value={draft.aboutBioParagraph1}
                  onChange={(e) => setDraft({ ...draft, aboutBioParagraph1: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Biography Paragraph 2
                </label>
                <textarea
                  rows={4}
                  value={draft.aboutBioParagraph2}
                  onChange={(e) => setDraft({ ...draft, aboutBioParagraph2: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">
                  Qualifications List (one per line)
                </label>
                <textarea
                  rows={5}
                  value={draft.qualifications.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      qualifications: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="space-y-5">
              {draft.sessionPackages.map((pkg, idx) => (
                <div key={pkg.id} className="p-4 rounded-xl bg-white border border-[#E4DFD7] space-y-3">
                  <p className="text-xs font-semibold text-[#2F5D46]">Package {idx + 1}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#526056] mb-1">Session Title</label>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => {
                          const next = [...draft.sessionPackages];
                          next[idx] = { ...pkg, name: e.target.value };
                          setDraft({ ...draft, sessionPackages: next });
                        }}
                        className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-[#526056] mb-1">Fee</label>
                        <input
                          type="text"
                          value={pkg.priceINR}
                          onChange={(e) => {
                            const next = [...draft.sessionPackages];
                            next[idx] = { ...pkg, priceINR: e.target.value };
                            setDraft({ ...draft, sessionPackages: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs font-tabular text-[#1E2621]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#526056] mb-1">Duration</label>
                        <input
                          type="text"
                          value={pkg.duration}
                          onChange={(e) => {
                            const next = [...draft.sessionPackages];
                            next[idx] = { ...pkg, duration: e.target.value };
                            setDraft({ ...draft, sessionPackages: next });
                          }}
                          className="w-full px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs font-tabular text-[#1E2621]"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#526056] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={pkg.description}
                      onChange={(e) => {
                        const next = [...draft.sessionPackages];
                        next[idx] = { ...pkg, description: e.target.value };
                        setDraft({ ...draft, sessionPackages: next });
                      }}
                      className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'specializations' && (
            <div className="space-y-4">
              {draft.specializations.map((spec, idx) => (
                <div key={spec.id} className="p-4 rounded-xl bg-white border border-[#E4DFD7] space-y-2.5">
                  <p className="text-xs font-semibold text-[#2F5D46]">{spec.index}</p>
                  <div>
                    <label className="block text-xs text-[#526056] mb-1">Title</label>
                    <input
                      type="text"
                      value={spec.title}
                      onChange={(e) => {
                        const next = [...draft.specializations];
                        next[idx] = { ...spec, title: e.target.value };
                        setDraft({ ...draft, specializations: next });
                      }}
                      className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#526056] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={spec.description}
                      onChange={(e) => {
                        const next = [...draft.specializations];
                        next[idx] = { ...spec, description: e.target.value };
                        setDraft({ ...draft, specializations: next });
                      }}
                      className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">Practice Email</label>
                <input
                  type="text"
                  value={draft.contactEmail}
                  onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  value={draft.contactPhone}
                  onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm font-tabular text-[#1E2621]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">Practice Location & Mode</label>
                <input
                  type="text"
                  value={draft.practiceAddress}
                  onChange={(e) => setDraft({ ...draft, practiceAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">Consultation Hours</label>
                <input
                  type="text"
                  value={draft.consultationHours}
                  onChange={(e) => setDraft({ ...draft, consultationHours: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm font-tabular text-[#1E2621]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E2621] mb-1">Languages Spoken</label>
                <input
                  type="text"
                  value={draft.languagesSpoken}
                  onChange={(e) => setDraft({ ...draft, languagesSpoken: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#E4DFD7] rounded-lg text-sm text-[#1E2621]"
                />
              </div>
            </div>
          )}

          {/* Footer Bar */}
          <div className="pt-4 border-t border-[#E4DFD7] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onReset();
                setSavedNotice(false);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#526056] hover:text-[#9E3B33] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>

            <div className="flex items-center gap-2">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs text-[#2F5D46] font-medium">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Website Material</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

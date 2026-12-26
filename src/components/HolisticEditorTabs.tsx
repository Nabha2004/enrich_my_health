import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PracticeContent } from '../data/defaultContent';

interface HolisticEditorTabsProps {
  tab: 'homeHolistic' | 'aboutHolistic' | 'healthConcerns' | 'ourTherapies' | 'lineOfTreatment';
  draft: PracticeContent;
  setDraft: React.Dispatch<React.SetStateAction<PracticeContent>>;
  inputCls: string;
  cardCls: string;
}

export const HolisticEditorTabs: React.FC<HolisticEditorTabsProps> = ({
  tab,
  draft,
  setDraft,
  inputCls,
  cardCls,
}) => {
  const [selectedConcernIdx, setSelectedConcernIdx] = useState(0);
  const [selectedPillarIdx, setSelectedPillarIdx] = useState(0);

  if (tab === 'homeHolistic') {
    const h = draft.homeHolistic;
    const updateHome = (patch: Partial<typeof h>) =>
      setDraft({ ...draft, homeHolistic: { ...h, ...patch } });

    return (
      <div className="space-y-4">
        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Home Taglines &amp; Impact Stat</p>
          {h.taglines.map((line, i) => (
            <div key={i}>
              <label className="block text-[11px] text-[#526056] mb-1">Tagline {i + 1}</label>
              <input
                type="text"
                value={line}
                onChange={(e) => {
                  const next = [...h.taglines];
                  next[i] = e.target.value;
                  updateHome({ taglines: next });
                }}
                className={inputCls}
              />
            </div>
          ))}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4DFD7]/70">
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Impact Highlight</label>
              <input
                type="text"
                value={h.impactStat}
                onChange={(e) => updateHome({ impactStat: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Closing Motto</label>
              <input
                type="text"
                value={h.closingMotto}
                onChange={(e) => updateHome({ closingMotto: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Impact Description</label>
            <textarea
              rows={2}
              value={h.impactDescription}
              onChange={(e) => updateHome({ impactDescription: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#2F5D46]">Reflective Questions (“Do You Want to Know?”)</p>
            <button
              type="button"
              onClick={() =>
                updateHome({
                  reflectiveQuestions: [
                    ...h.reflectiveQuestions,
                    {
                      index: String(h.reflectiveQuestions.length + 1).padStart(2, '0'),
                      question: 'New reflective question?',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2F5D46] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Questions Heading</label>
              <input
                type="text"
                value={h.questionsHeading}
                onChange={(e) => updateHome({ questionsHeading: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Questions Subheading</label>
              <input
                type="text"
                value={h.questionsSubheading}
                onChange={(e) => updateHome({ questionsSubheading: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div className="space-y-2 pt-1">
            {h.reflectiveQuestions.map((q, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={q.index}
                  onChange={(e) => {
                    const next = [...h.reflectiveQuestions];
                    next[idx] = { ...q, index: e.target.value };
                    updateHome({ reflectiveQuestions: next });
                  }}
                  className={`${inputCls} w-14 font-tabular`}
                />
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const next = [...h.reflectiveQuestions];
                    next[idx] = { ...q, question: e.target.value };
                    updateHome({ reflectiveQuestions: next });
                  }}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateHome({
                      reflectiveQuestions: h.reflectiveQuestions.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                  aria-label="Remove question"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Journey Summary Block</p>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Journey Heading</label>
            <input
              type="text"
              value={h.journeyHeading}
              onChange={(e) => updateHome({ journeyHeading: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Paragraph 1</label>
            <textarea
              rows={2}
              value={h.journeyParagraph1}
              onChange={(e) => updateHome({ journeyParagraph1: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Paragraph 2</label>
            <textarea
              rows={2}
              value={h.journeyParagraph2}
              onChange={(e) => updateHome({ journeyParagraph2: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'aboutHolistic') {
    const a = draft.aboutHolistic;
    const updateAbout = (patch: Partial<typeof a>) =>
      setDraft({ ...draft, aboutHolistic: { ...a, ...patch } });

    return (
      <div className="space-y-4">
        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Centre Overview &amp; WHO Philosophy</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Heading</label>
              <input
                type="text"
                value={a.heading}
                onChange={(e) => updateAbout({ heading: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">Tagline</label>
              <input
                type="text"
                value={a.tagline}
                onChange={(e) => updateAbout({ tagline: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          {a.introParagraphs.map((para, idx) => (
            <div key={idx}>
              <label className="block text-[11px] text-[#526056] mb-1">Intro Paragraph {idx + 1}</label>
              <textarea
                rows={2}
                value={para}
                onChange={(e) => {
                  const next = [...a.introParagraphs];
                  next[idx] = e.target.value;
                  updateAbout({ introParagraphs: next });
                }}
                className={inputCls}
              />
            </div>
          ))}
          <div className="pt-2 border-t border-[#E4DFD7]/70 space-y-2">
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">WHO Quote</label>
              <textarea
                rows={2}
                value={a.whoQuote}
                onChange={(e) => updateAbout({ whoQuote: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Quote Source</label>
                <input
                  type="text"
                  value={a.whoSource}
                  onChange={(e) => updateAbout({ whoSource: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Closing Line</label>
                <input
                  type="text"
                  value={a.closingLine}
                  onChange={(e) => updateAbout({ closingLine: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-[#526056] mb-1">WHO Note</label>
              <textarea
                rows={2}
                value={a.whoNote}
                onChange={(e) => updateAbout({ whoNote: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">6 Dimensions of Wellness</p>
          {a.dimensions.map((dim, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 first:pt-0 border-t first:border-t-0 border-[#E4DFD7]/60">
              <input
                type="text"
                value={dim.index}
                onChange={(e) => {
                  const next = [...a.dimensions];
                  next[idx] = { ...dim, index: e.target.value };
                  updateAbout({ dimensions: next });
                }}
                className={`${inputCls} sm:col-span-2 font-tabular`}
              />
              <input
                type="text"
                value={dim.title}
                onChange={(e) => {
                  const next = [...a.dimensions];
                  next[idx] = { ...dim, title: e.target.value };
                  updateAbout({ dimensions: next });
                }}
                className={`${inputCls} sm:col-span-4`}
              />
              <input
                type="text"
                value={dim.description}
                onChange={(e) => {
                  const next = [...a.dimensions];
                  next[idx] = { ...dim, description: e.target.value };
                  updateAbout({ dimensions: next });
                }}
                className={`${inputCls} sm:col-span-6`}
              />
            </div>
          ))}
        </div>

        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Vision &amp; Mission Objectives</p>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Vision Title</label>
            <input
              type="text"
              value={a.visionTitle}
              onChange={(e) => updateAbout({ visionTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Vision Statement</label>
            <textarea
              rows={2}
              value={a.visionText}
              onChange={(e) => updateAbout({ visionText: e.target.value })}
              className={inputCls}
            />
          </div>
          {a.missionObjectives.map((obj, idx) => (
            <div key={idx} className="space-y-1.5 pt-2 border-t border-[#E4DFD7]/60">
              <input
                type="text"
                value={obj.title}
                onChange={(e) => {
                  const next = [...a.missionObjectives];
                  next[idx] = { ...obj, title: e.target.value };
                  updateAbout({ missionObjectives: next });
                }}
                className={inputCls}
              />
              <textarea
                rows={2}
                value={obj.description}
                onChange={(e) => {
                  const next = [...a.missionObjectives];
                  next[idx] = { ...obj, description: e.target.value };
                  updateAbout({ missionObjectives: next });
                }}
                className={inputCls}
              />
            </div>
          ))}
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#2F5D46]">Why Choose Enrich My Health</p>
            <button
              type="button"
              onClick={() => updateAbout({ whyChoose: [...a.whyChoose, 'New point'] })}
              className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {a.whyChoose.map((pt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={pt}
                onChange={(e) => {
                  const next = [...a.whyChoose];
                  next[idx] = e.target.value;
                  updateAbout({ whyChoose: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  updateAbout({ whyChoose: a.whyChoose.filter((_, i) => i !== idx) })
                }
                className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#2F5D46]">Team of Experts</p>
            <button
              type="button"
              onClick={() =>
                updateAbout({
                  team: [
                    ...a.team,
                    { name: 'New Expert', role: 'Wellness Specialist', initials: 'NE' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Member
            </button>
          </div>
          <textarea
            rows={2}
            value={a.teamIntro}
            onChange={(e) => updateAbout({ teamIntro: e.target.value })}
            className={inputCls}
          />
          {a.team.map((member, idx) => (
            <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-[#E4DFD7]/60">
              <input
                type="text"
                value={member.initials}
                onChange={(e) => {
                  const next = [...a.team];
                  next[idx] = { ...member, initials: e.target.value.slice(0, 3) };
                  updateAbout({ team: next });
                }}
                className={`${inputCls} w-14`}
                placeholder="IN"
              />
              <input
                type="text"
                value={member.name}
                onChange={(e) => {
                  const next = [...a.team];
                  next[idx] = { ...member, name: e.target.value };
                  updateAbout({ team: next });
                }}
                className={inputCls}
                placeholder="Full Name"
              />
              <input
                type="text"
                value={member.role}
                onChange={(e) => {
                  const next = [...a.team];
                  next[idx] = { ...member, role: e.target.value };
                  updateAbout({ team: next });
                }}
                className={inputCls}
                placeholder="Role"
              />
              <button
                type="button"
                onClick={() => updateAbout({ team: a.team.filter((_, i) => i !== idx) })}
                className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'healthConcerns') {
    const meta = draft.healthConcernsMeta;
    const categories = draft.healthConcernCategories;
    const safeIdx = Math.min(selectedConcernIdx, Math.max(0, categories.length - 1));
    const cat = categories[safeIdx];

    const updateMeta = (patch: Partial<typeof meta>) =>
      setDraft({ ...draft, healthConcernsMeta: { ...meta, ...patch } });

    const updateCat = (patch: Partial<typeof cat>) => {
      const next = [...categories];
      next[safeIdx] = { ...cat, ...patch };
      setDraft({ ...draft, healthConcernCategories: next });
    };

    return (
      <div className="space-y-4">
        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Section Intro &amp; Safety Notices</p>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Intro Paragraph</label>
            <textarea
              rows={3}
              value={meta.intro}
              onChange={(e) => updateMeta({ intro: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#526056] mb-1">Encouragement Line</label>
            <input
              type="text"
              value={meta.rememberLine}
              onChange={(e) => updateMeta({ rememberLine: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="pt-2 border-t border-[#E4DFD7]/70 space-y-2">
            <label className="block text-[11px] font-medium text-[#1E2621]">
              Specialised Medical Care Notice
            </label>
            <input
              type="text"
              value={meta.safetyNoticeTitle}
              onChange={(e) => updateMeta({ safetyNoticeTitle: e.target.value })}
              className={inputCls}
            />
            <textarea
              rows={2}
              value={meta.safetyNoticeLead}
              onChange={(e) => updateMeta({ safetyNoticeLead: e.target.value })}
              className={inputCls}
            />
            {meta.safetyNoticeItems.map((sItem, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  value={sItem}
                  onChange={(e) => {
                    const next = [...meta.safetyNoticeItems];
                    next[i] = e.target.value;
                    updateMeta({ safetyNoticeItems: next });
                  }}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateMeta({
                      safetyNoticeItems: meta.safetyNoticeItems.filter((_, idx) => idx !== i),
                    })
                  }
                  className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <textarea
              rows={2}
              value={meta.safetyNoticeFooter}
              onChange={(e) => updateMeta({ safetyNoticeFooter: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className={cardCls}>
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedConcernIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                  idx === safeIdx
                    ? 'bg-[#2F5D46] text-white'
                    : 'bg-[#F3EFEA] text-[#526056] hover:text-[#1E2621]'
                }`}
              >
                {c.index}. {c.shortLabel}
              </button>
            ))}
          </div>

          {cat && (
            <div className="space-y-3 pt-2 border-t border-[#E4DFD7]/70">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Tab Label</label>
                  <input
                    type="text"
                    value={cat.shortLabel}
                    onChange={(e) => updateCat({ shortLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Full Title</label>
                  <input
                    type="text"
                    value={cat.title}
                    onChange={(e) => updateCat({ title: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={cat.description}
                  onChange={(e) => updateCat({ description: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">
                  Optional Medical Disclaimer (leave blank to hide)
                </label>
                <textarea
                  rows={2}
                  value={cat.disclaimer || ''}
                  onChange={(e) => updateCat({ disclaimer: e.target.value || undefined })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-2 pt-2 border-t border-[#E4DFD7]/70">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium text-[#1E2621]">
                    Support Areas ({cat.items.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => updateCat({ items: [...cat.items, 'New support area'] })}
                    className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>
                {cat.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const next = [...cat.items];
                        next[i] = e.target.value;
                        updateCat({ items: next });
                      }}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCat({ items: cat.items.filter((_, idx) => idx !== i) })
                      }
                      className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'ourTherapies') {
    const pillars = draft.therapyPillars;
    const commitment = draft.therapiesCommitment;
    const safeIdx = Math.min(selectedPillarIdx, Math.max(0, pillars.length - 1));
    const pillar = pillars[safeIdx];

    const updatePillar = (patch: Partial<typeof pillar>) => {
      const next = [...pillars];
      next[safeIdx] = { ...pillar, ...patch };
      setDraft({ ...draft, therapyPillars: next });
    };

    const updateCommitment = (patch: Partial<typeof commitment>) =>
      setDraft({ ...draft, therapiesCommitment: { ...commitment, ...patch } });

    return (
      <div className="space-y-4">
        <div className={cardCls}>
          <div className="flex flex-wrap items-center gap-1.5">
            {pillars.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPillarIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                  idx === safeIdx
                    ? 'bg-[#2F5D46] text-white'
                    : 'bg-[#F3EFEA] text-[#526056] hover:text-[#1E2621]'
                }`}
              >
                {p.index}. {p.shortLabel}
              </button>
            ))}
          </div>

          {pillar && (
            <div className="space-y-3 pt-2 border-t border-[#E4DFD7]/70">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Tab Label</label>
                  <input
                    type="text"
                    value={pillar.shortLabel}
                    onChange={(e) => updatePillar({ shortLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#526056] mb-1">Full Title</label>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => updatePillar({ title: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Tagline</label>
                <input
                  type="text"
                  value={pillar.tagline}
                  onChange={(e) => updatePillar({ tagline: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#526056] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={pillar.description}
                  onChange={(e) => updatePillar({ description: e.target.value })}
                  className={inputCls}
                />
              </div>

              {pillar.simpleItems && (
                <div className="space-y-2 pt-2 border-t border-[#E4DFD7]/70">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-medium text-[#1E2621]">Practices List</label>
                    <button
                      type="button"
                      onClick={() =>
                        updatePillar({ simpleItems: [...(pillar.simpleItems || []), 'New practice'] })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {pillar.simpleItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...(pillar.simpleItems || [])];
                          next[i] = e.target.value;
                          updatePillar({ simpleItems: next });
                        }}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updatePillar({
                            simpleItems: (pillar.simpleItems || []).filter((_, idx) => idx !== i),
                          })
                        }
                        className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {pillar.subgroups && (
                <div className="space-y-3 pt-2 border-t border-[#E4DFD7]/70">
                  {pillar.subgroups.map((group, gIdx) => (
                    <div key={group.label} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] space-y-2">
                      <div className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={group.label}
                          onChange={(e) => {
                            const nextGroups = [...(pillar.subgroups || [])];
                            nextGroups[gIdx] = { ...group, label: e.target.value };
                            updatePillar({ subgroups: nextGroups });
                          }}
                          className={`${inputCls} col-span-2`}
                        />
                        <input
                          type="text"
                          value={group.title}
                          onChange={(e) => {
                            const nextGroups = [...(pillar.subgroups || [])];
                            nextGroups[gIdx] = { ...group, title: e.target.value };
                            updatePillar({ subgroups: nextGroups });
                          }}
                          className={`${inputCls} col-span-10`}
                        />
                      </div>
                      <input
                        type="text"
                        value={group.description || ''}
                        onChange={(e) => {
                          const nextGroups = [...(pillar.subgroups || [])];
                          nextGroups[gIdx] = { ...group, description: e.target.value };
                          updatePillar({ subgroups: nextGroups });
                        }}
                        placeholder="Optional subgroup description"
                        className={inputCls}
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-[#526056]">
                          Practices ({group.items.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextGroups = [...(pillar.subgroups || [])];
                            nextGroups[gIdx] = { ...group, items: [...group.items, 'New practice'] };
                            updatePillar({ subgroups: nextGroups });
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-[#2F5D46] hover:underline cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Practice
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {group.items.map((item, iIdx) => (
                          <div key={iIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) => {
                                const nextGroups = [...(pillar.subgroups || [])];
                                const nextItems = [...group.items];
                                nextItems[iIdx] = e.target.value;
                                nextGroups[gIdx] = { ...group, items: nextItems };
                                updatePillar({ subgroups: nextGroups });
                              }}
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const nextGroups = [...(pillar.subgroups || [])];
                                nextGroups[gIdx] = {
                                  ...group,
                                  items: group.items.filter((_, idx) => idx !== iIdx),
                                };
                                updatePillar({ subgroups: nextGroups });
                              }}
                              className="p-1 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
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
            </div>
          )}
        </div>

        <div className={cardCls}>
          <p className="text-xs font-semibold text-[#2F5D46]">Our Commitment Strip</p>
          <input
            type="text"
            value={commitment.heading}
            onChange={(e) => updateCommitment({ heading: e.target.value })}
            className={inputCls}
          />
          <textarea
            rows={2}
            value={commitment.intro}
            onChange={(e) => updateCommitment({ intro: e.target.value })}
            className={inputCls}
          />
          {commitment.outcomes.map((o, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={o}
                onChange={(e) => {
                  const next = [...commitment.outcomes];
                  next[idx] = e.target.value;
                  updateCommitment({ outcomes: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  updateCommitment({ outcomes: commitment.outcomes.filter((_, i) => i !== idx) })
                }
                className="p-1.5 text-[#9E3B33] hover:bg-[#9E3B33]/10 rounded-md cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E4DFD7]/60">
            <input
              type="text"
              value={commitment.ctaHeading}
              onChange={(e) => updateCommitment({ ctaHeading: e.target.value })}
              className={inputCls}
            />
            <input
              type="text"
              value={commitment.ctaText}
              onChange={(e) => updateCommitment({ ctaText: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>
    );
  }

  // lineOfTreatment
  const lot = draft.lineOfTreatment;
  const updateLot = (patch: Partial<typeof lot>) =>
    setDraft({ ...draft, lineOfTreatment: { ...lot, ...patch } });

  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <p className="text-xs font-semibold text-[#2F5D46]">Section Heading &amp; Closing Motto</p>
        <input
          type="text"
          value={lot.heading}
          onChange={(e) => updateLot({ heading: e.target.value })}
          className={inputCls}
        />
        {lot.intro.map((p, idx) => (
          <textarea
            key={idx}
            rows={2}
            value={p}
            onChange={(e) => {
              const next = [...lot.intro];
              next[idx] = e.target.value;
              updateLot({ intro: next });
            }}
            className={inputCls}
          />
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E4DFD7]/60">
          <input
            type="text"
            value={lot.closingTagline}
            onChange={(e) => updateLot({ closingTagline: e.target.value })}
            className={inputCls}
          />
          <input
            type="text"
            value={lot.closingSubtext}
            onChange={(e) => updateLot({ closingSubtext: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>

      <div className={cardCls}>
        <p className="text-xs font-semibold text-[#2F5D46]">4 Holistic Dimensions</p>
        {lot.dimensions.map((dim, idx) => (
          <div key={dim.index} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={dim.title}
                onChange={(e) => {
                  const next = [...lot.dimensions];
                  next[idx] = { ...dim, title: e.target.value };
                  updateLot({ dimensions: next });
                }}
                className={inputCls}
              />
              <input
                type="text"
                value={dim.subtitle}
                onChange={(e) => {
                  const next = [...lot.dimensions];
                  next[idx] = { ...dim, subtitle: e.target.value };
                  updateLot({ dimensions: next });
                }}
                className={inputCls}
              />
            </div>
            <textarea
              rows={2}
              value={dim.description}
              onChange={(e) => {
                const next = [...lot.dimensions];
                next[idx] = { ...dim, description: e.target.value };
                updateLot({ dimensions: next });
              }}
              className={inputCls}
            />
          </div>
        ))}
      </div>

      <div className={cardCls}>
        <p className="text-xs font-semibold text-[#2F5D46]">4-Step Treatment Procedure</p>
        {lot.procedureSteps.map((step, idx) => (
          <div key={step.step} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E4DFD7] space-y-2">
            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={step.step}
                onChange={(e) => {
                  const next = [...lot.procedureSteps];
                  next[idx] = { ...step, step: e.target.value };
                  updateLot({ procedureSteps: next });
                }}
                className={`${inputCls} col-span-3`}
              />
              <input
                type="text"
                value={step.title}
                onChange={(e) => {
                  const next = [...lot.procedureSteps];
                  next[idx] = { ...step, title: e.target.value };
                  updateLot({ procedureSteps: next });
                }}
                className={`${inputCls} col-span-9`}
              />
            </div>
            <textarea
              rows={2}
              value={step.description}
              onChange={(e) => {
                const next = [...lot.procedureSteps];
                next[idx] = { ...step, description: e.target.value };
                updateLot({ procedureSteps: next });
              }}
              className={inputCls}
            />
            {step.note !== undefined && (
              <input
                type="text"
                value={step.note}
                onChange={(e) => {
                  const next = [...lot.procedureSteps];
                  next[idx] = { ...step, note: e.target.value };
                  updateLot({ procedureSteps: next });
                }}
                placeholder="Footer note"
                className={inputCls}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

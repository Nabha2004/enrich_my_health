import React, { useState } from 'react';
import { Check, ChevronDown, ArrowRight } from 'lucide-react';
import {
  TherapyPillar,
  THERAPIES_COMMITMENT,
} from '../data/holisticContent';

interface OurTherapiesSectionProps {
  pillars: TherapyPillar[];
  commitment: typeof THERAPIES_COMMITMENT;
  onBookConsultation: (concernText?: string) => void;
}

export function OurTherapiesSection({
  pillars,
  commitment,
  onBookConsultation,
}: OurTherapiesSectionProps) {
  const [activePillarId, setActivePillarId] = useState<string>(pillars[0]?.id || 'problem-awareness');
  const [openSubgroupKey, setOpenSubgroupKey] = useState<string>('A');

  const activePillar =
    pillars.find((p) => p.id === activePillarId) || pillars[0];

  if (!activePillar) return null;

  const handleSelectPillar = (id: string) => {
    setActivePillarId(id);
    setOpenSubgroupKey('A');
  };

  return (
    <section
      id="our-therapies"
      className="py-16 md:py-24 bg-[#FAF8F5] border-b border-[#E4DFD7]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-[#2F5D46]">
            Our Therapies · Integrated Holistic Care
          </p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#1E2621] tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            An integrated approach to physical, mental, emotional and spiritual well-being.
          </h2>
          <p className="text-sm text-[#526056] leading-relaxed">
            Every individual has unique health needs. Our therapies span problem awareness, yoga therapy, naturopathy and natural wellness, psychological and relationship therapies, and spiritual self-development.
          </p>
        </div>

        {/* 5-Pillar Interactive Tabs */}
        <div
          role="tablist"
          aria-label="Our therapy pillars"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          {pillars.map((pillar) => {
            const isActive = pillar.id === activePillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectPillar(pillar.id)}
                className={`p-4 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-xs'
                    : 'bg-[#F3EFEA]/60 text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:bg-white'
                }`}
              >
                <span
                  className={`block text-[11px] font-tabular ${
                    isActive ? 'text-white/80' : 'text-[#526056]'
                  }`}
                >
                  {pillar.index}
                </span>
                <span className="block text-sm font-semibold mt-0.5 leading-snug">
                  {pillar.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Pillar Showcase */}
        <div className="rounded-2xl bg-white border border-[#E4DFD7] p-6 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4DFD7]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#2F5D46]">
                {activePillar.index} · {activePillar.tagline}
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1E2621]">
                {activePillar.title}
              </h3>
              <p className="text-sm text-[#526056] leading-relaxed">
                {activePillar.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onBookConsultation(`Interested in: ${activePillar.title}`)
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-xl hover:bg-[#244836] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Consult on This Therapy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Simple list view (Problem Awareness & Spiritual Awareness) */}
          {activePillar.simpleItems && (
            <div className="space-y-4">
              {activePillar.simpleItemsHeading && (
                <p className="text-xs font-semibold text-[#1E2621]">
                  {activePillar.simpleItemsHeading}
                </p>
              )}
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-[#1E2621]/90">
                {activePillar.simpleItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 py-1.5 border-b border-[#E4DFD7]/55"
                  >
                    <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
              {activePillar.closingPhilosophy && (
                <p className="text-sm font-medium italic text-[#1E2621] pt-3">
                  {activePillar.closingPhilosophy}
                </p>
              )}
              {activePillar.simpleItemsFooter && (
                <p className="text-xs text-[#526056] pt-2 leading-relaxed">
                  {activePillar.simpleItemsFooter}
                </p>
              )}
            </div>
          )}

          {/* Structured Accordion Subgroups (Yoga, Naturopathy, Psychological) */}
          {activePillar.subgroups && (
            <div className="divide-y divide-[#E4DFD7] border-b border-[#E4DFD7]">
              {activePillar.subgroups.map((group) => {
                const isOpen = openSubgroupKey === group.label;
                return (
                  <div key={group.label} className="py-4">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSubgroupKey(isOpen ? '' : group.label)
                      }
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer group"
                    >
                      <div className="space-y-0.5">
                        <h4 className="text-base sm:text-lg font-semibold text-[#1E2621] group-hover:text-[#2F5D46] transition-colors">
                          <span className="text-[#2F5D46] mr-2 font-tabular">
                            {group.label}.
                          </span>
                          {group.title}
                        </h4>
                        {group.description && (
                          <p className="text-xs text-[#526056]">
                            {group.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline text-xs font-tabular text-[#526056]">
                          {group.items.length}{' '}
                          {group.items.length === 1 ? 'practice' : 'practices'}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#526056] transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-[#2F5D46]' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <ul className="mt-4 pt-3 border-t border-[#E4DFD7]/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#1E2621]/90">
                        {group.items.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Our Commitment Strip */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#F3EFEA]/75 border border-[#E4DFD7] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-medium text-[#2F5D46]">
              {commitment.heading}
            </p>
            <p className="text-sm text-[#526056] leading-relaxed">
              {commitment.intro}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm text-[#1E2621]">
              {commitment.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 space-y-3 lg:pl-6 lg:border-l lg:border-[#E4DFD7]">
            <h3 className="text-lg font-semibold text-[#1E2621]">
              {commitment.ctaHeading}
            </h3>
            <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
              {commitment.ctaText}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onBookConsultation()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-xl hover:bg-[#244836] transition-colors cursor-pointer"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="#line-of-treatment"
                className="inline-flex items-center px-4 py-2.5 bg-white text-[#1E2621] border border-[#E4DFD7] hover:border-[#2F5D46] text-xs font-medium rounded-xl transition-colors"
              >
                See Line of Treatment
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { Check, AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import {
  HealthConcernCategory,
  HEALTH_CONCERNS_META,
} from '../data/holisticContent';

interface HealthConcernsSectionProps {
  categories: HealthConcernCategory[];
  meta: typeof HEALTH_CONCERNS_META;
  onBookConsultation: (concernText?: string) => void;
}

export function HealthConcernsSection({
  categories,
  meta,
  onBookConsultation,
}: HealthConcernsSectionProps) {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id || 'physical');
  const activeCategory =
    categories.find((c) => c.id === activeId) || categories[0];

  if (!activeCategory) return null;

  return (
    <section
      id="health-concerns"
      className="py-16 md:py-24 bg-[#F3EFEA]/45 border-b border-[#E4DFD7]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-[#2F5D46]">
            Health Concerns We Support · Body, Mind, Relationships & Spirit
          </p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#1E2621] tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Comprehensive guidance for your physical, psychological, social and spiritual well-being.
          </h2>
          <p className="text-sm text-[#526056] leading-relaxed">
            {meta.intro}
          </p>
          <p className="text-sm font-medium text-[#1E2621] italic pt-1">
            {meta.rememberLine}
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Health concern categories"
          className="flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const isActive = category.id === activeCategory.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(category.id)}
                className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2F5D46] text-white border-[#2F5D46] shadow-xs'
                    : 'bg-white text-[#1E2621] border-[#E4DFD7] hover:border-[#2F5D46]/60 hover:text-[#2F5D46]'
                }`}
              >
                <span className="font-tabular mr-1.5 opacity-80">{category.index}.</span>
                {category.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Category Details Panel */}
        <div className="rounded-2xl bg-white border border-[#E4DFD7] p-6 sm:p-8 md:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4DFD7]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-tabular font-medium text-[#2F5D46]">
                Category {activeCategory.index} of 05
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1E2621]">
                {activeCategory.title}
              </h3>
              <p className="text-sm text-[#526056] leading-relaxed">
                {activeCategory.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onBookConsultation(`Seeking guidance for: ${activeCategory.title}`)
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2F5D46] text-white text-xs font-medium rounded-xl hover:bg-[#244836] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Book Consultation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#1E2621]">
              Areas of support include:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 text-xs sm:text-sm text-[#526056]">
              {activeCategory.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 py-1 border-b border-[#E4DFD7]/55">
                  <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                  <span className="leading-snug text-[#1E2621]/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {activeCategory.disclaimer && (
            <div className="pt-4">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7] text-xs text-[#526056] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                <p>{activeCategory.disclaimer}</p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom 2-Column Strip: Holistic Approach & Specialised Medical Care Notice */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border border-[#E4DFD7] space-y-4">
            <p className="text-xs font-medium text-[#2F5D46]">
              Our Approach — Understanding You as a Whole
            </p>
            <p className="text-sm text-[#526056] leading-relaxed">
              We recognise that physical, psychological, social and spiritual dimensions of health are interconnected. Depending on your needs, our guidance may include:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#1E2621]">
              {meta.approachItems.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border border-[#E4DFD7] space-y-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#1E2621] shrink-0 mt-0.5" />
              <h3 className="text-sm font-semibold text-[#1E2621]">
                {meta.safetyNoticeTitle}
              </h3>
            </div>
            <p className="text-xs text-[#526056] leading-relaxed">
              {meta.safetyNoticeLead}
            </p>
            <ul className="space-y-1.5 text-xs text-[#1E2621]">
              {meta.safetyNoticeItems.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-[#526056]" aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#526056] leading-relaxed pt-1 border-t border-[#E4DFD7]">
              {meta.safetyNoticeFooter}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

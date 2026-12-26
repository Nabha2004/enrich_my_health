import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { LINE_OF_TREATMENT } from '../data/holisticContent';

interface LineOfTreatmentSectionProps {
  data: typeof LINE_OF_TREATMENT;
  onBookConsultation: (concernText?: string) => void;
}

export function LineOfTreatmentSection({
  data,
  onBookConsultation,
}: LineOfTreatmentSectionProps) {
  return (
    <section
      id="line-of-treatment"
      className="py-16 md:py-24 bg-[#F3EFEA]/45 border-b border-[#E4DFD7]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-16">
        {/* Intro Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-[#2F5D46]">
            Line of Treatment · Philosophy & Clinical Procedure
          </p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#1E2621] tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {data.heading}
          </h2>
          <div className="space-y-2.5 pt-1">
            {data.intro.map((para, i) => (
              <p key={i} className="text-sm text-[#526056] leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* 4 Dimensions of Holistic Wellness */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.dimensions.map((dim) => (
            <div
              key={dim.index}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-tabular font-semibold text-[#2F5D46]">
                    {dim.index}
                  </span>
                  <span className="text-[#526056]">{dim.subtitle}</span>
                </div>
                <h3 className="text-xl font-semibold text-[#1E2621]">
                  {dim.title}
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  {dim.description}
                </p>

                <div className="pt-2 space-y-2">
                  {dim.highlightsTitle && (
                    <p className="text-xs font-semibold text-[#1E2621]">
                      {dim.highlightsTitle}:
                    </p>
                  )}
                  <ul className="space-y-2 text-xs sm:text-sm text-[#1E2621]/90">
                    {dim.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                        <span>
                          {h.label ? (
                            <>
                              <strong className="font-semibold text-[#1E2621]">
                                {h.label}:
                              </strong>{' '}
                              <span className="text-[#526056]">{h.text}</span>
                            </>
                          ) : (
                            h.text
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {dim.footerNote && (
                <p className="text-xs italic text-[#526056] pt-4 border-t border-[#E4DFD7] leading-relaxed">
                  {dim.footerNote}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Daily Awareness Pillars + Person-First Approach */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#2F5D46]">Our Philosophy</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1E2621]">
                {data.awarenessHeading}
              </h3>
              <p className="text-sm text-[#526056]">
                Small and consistent changes in our daily routines make a meaningful difference to overall well-being:
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.awarenessPillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7] space-y-1"
                >
                  <p className="text-xs font-tabular font-medium text-[#2F5D46]">
                    0{idx + 1}
                  </p>
                  <h4 className="text-sm font-semibold text-[#1E2621]">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-[#526056] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DFD7] space-y-4">
            <p className="text-xs font-medium text-[#2F5D46]">Personalised Care</p>
            <h3 className="text-lg sm:text-xl font-semibold text-[#1E2621]">
              {data.personFirstHeading}
            </h3>
            <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
              Based on an individual’s health history, needs and professional assessment, we may recommend a tailored combination of:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-[#1E2621]">
              {data.personFirstRecommendations.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#2F5D46] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#526056] leading-relaxed pt-3 border-t border-[#E4DFD7]">
              {data.personFirstNote}
            </p>
          </div>
        </div>

        {/* 4-Step Structured Treatment Procedure */}
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-[#2F5D46]">
              Our Treatment Procedure
            </p>
            <h3 className="text-2xl sm:text-3xl font-semibold text-[#1E2621]">
              A structured and individualised journey towards better health.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.procedureSteps.map((step) => (
              <div
                key={step.step}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DFD7] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <span className="inline-block text-xs font-tabular font-semibold text-[#2F5D46]">
                    {step.step}
                  </span>
                  <h4 className="text-lg sm:text-xl font-semibold text-[#1E2621]">
                    {step.title}
                  </h4>
                  <p className="text-sm text-[#526056] leading-relaxed">
                    {step.description}
                  </p>

                  {step.items && (
                    <ul className="space-y-1.5 pt-2 text-xs sm:text-sm text-[#1E2621]/90">
                      {step.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#2F5D46] shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {step.domainItems && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {step.domainItems.map((domain) => (
                        <div
                          key={domain.label}
                          className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E4DFD7]/80"
                        >
                          <p className="text-xs font-semibold text-[#1E2621]">
                            {domain.label}
                          </p>
                          <p className="text-xs text-[#526056] mt-0.5 leading-snug">
                            {domain.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {step.note && (
                  <p className="text-xs text-[#526056] leading-relaxed pt-3 border-t border-[#E4DFD7]">
                    {step.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Closing Motto Strip */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border border-[#E4DFD7] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-lg sm:text-xl font-semibold text-[#1E2621]">
              {data.closingTagline}
            </p>
            <p className="text-xs sm:text-sm text-[#526056] leading-relaxed">
              {data.closingSubtext}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onBookConsultation('Starting with Case History & Wellness Assessment')
            }
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#2F5D46] text-white text-xs sm:text-sm font-medium rounded-xl hover:bg-[#244836] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <span>Begin Your Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

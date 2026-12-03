import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Package, FileText, Compass, Scissors, CheckCircle2 } from "lucide-react";

import type { JourneyStage } from "@/data/homeData";

const icons = { Package, FileText, Compass, Scissors, CheckCircle2 };

export function ServiceJourneyStrip({ stages }: { stages: JourneyStage[] }) {
  return (
    <SectionContainer bg="blush" padding="md" className="border-b border-rose-soft/40">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-[10px] font-sans font-bold tracking-[0.25em] text-rose uppercase block mb-1">
            THE TAILORING PROCESS
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mb-2">
            Our Tailoring Process
          </h2>
          <p className="font-sans text-xs sm:text-sm text-charcoal-light leading-relaxed">
            Every garment follows a structured tailoring process from unstitched yardage to final handover.
          </p>
        </div>

        {/* Desktop 5-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {stages.map((step, index) => {
            const Icon = icons[step.iconName as keyof typeof icons] ?? Scissors;
            return (
            <div
              key={step.step + "-" + index}
              className="bg-white rounded-xl p-4 sm:p-5 border border-rose-soft/70 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-serif text-xl font-bold text-wine">
                    {step.step}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-cream border border-wine/15 flex items-center justify-center text-wine">
                    <Icon className="size-5" />
                  </div>
                </div>

                <h3 className="font-serif text-sm font-bold text-charcoal mb-1.5 leading-snug">
                  {step.title}
                </h3>
              </div>

              <p className="text-[11px] text-charcoal-muted leading-relaxed font-sans pt-2 border-t border-rose-soft/40">
                {step.description}
              </p>
            </div>
            );
          })}
        </div>
      </div>
    </SectionContainer>
  );
}

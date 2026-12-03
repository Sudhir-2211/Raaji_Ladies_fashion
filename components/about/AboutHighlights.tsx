import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import type { AboutHighlight } from "@/data/aboutData";
import { Reveal } from "@/components/ui/Reveal";

export const AboutHighlights = ({ highlights }: { highlights: AboutHighlight[] }) => {
  return (
    <SectionContainer bg="white" padding="sm" className="border-b border-rose-soft/40">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-8">
          {highlights.map((item, index) => (
            <Reveal key={item.num} delay={index * 100}>
              <div
                className="h-full border-t border-rose-soft pt-3 sm:pt-4"
              >
                <div>
                  <div className="mb-1 font-serif text-xl font-medium tracking-tight text-wine sm:text-3xl">
                    {item.metric}
                  </div>
                  <div className="font-sans text-xs leading-relaxed font-medium text-charcoal-muted sm:text-sm">
                    {item.label}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionContainer>
  );
};

import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { contentDefaults } from "@/data/editorial";
import { Ruler, Scissors, Sparkles, Tag } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  Ruler: <Ruler className="w-6 h-6 text-wine" />,
  Scissors: <Scissors className="w-6 h-6 text-wine" />,
  Sparkles: <Sparkles className="w-6 h-6 text-wine" />,
  Tag: <Tag className="w-6 h-6 text-wine" />,
};

export const WhyChooseSection = ({ home }: { home: typeof contentDefaults.home }) => {
  return (
    <SectionContainer bg="cream" padding="md" className="border-b border-rose-soft/40">
      <Reveal delay={0}>
        <SectionHeading
          eyebrow="OUR TAILORING STANDARDS"
          title={home.benefitsHeading}
          description={home.benefitsDescription}
          align="center"
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {home.whyChooseCards.map((item, index) => (
          <Reveal key={item.id} delay={index * 100}>
            <article className="flex h-full flex-col justify-between border-t border-rose-soft pt-5">
              <div>
                <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-blush">
                  {iconMap[item.iconName]}
                </div>

                <h3 className="font-serif text-xl font-bold text-charcoal mb-3">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-charcoal-light leading-relaxed font-sans mb-6">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-rose-soft/40">
                <Badge variant="rose" size="sm">
                  {item.tag}
                </Badge>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </SectionContainer>
  );
};

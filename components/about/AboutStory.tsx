import { contentDefaults } from "@/data/editorial";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Reveal } from "@/components/ui/Reveal";

export const AboutStory = ({ about, year }: { about: typeof contentDefaults.about; year: string }) => {
  return (
    <SectionContainer id="our-story" bg="cream" padding="md" className="scroll-mt-32 border-b border-rose-soft/40">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-12 lg:gap-20">
        <Reveal delay={0}>
          <div className="max-w-lg">
            <span className="text-[11px] font-sans font-bold tracking-[0.25em] text-rose uppercase block mb-2">
              ESTABLISHED {year}
            </span>
            <h2 className="font-serif text-3xl leading-tight font-medium text-charcoal sm:text-4xl lg:text-5xl">
              {about.storyTitle}
            </h2>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="space-y-5 border-t border-rose-soft pt-5 text-base leading-relaxed text-charcoal-light md:border-t-0 md:border-l md:pt-0 md:pl-8 lg:pl-10">
            {about.storyParagraphs.map((text, index) => <p key={index}>{text}</p>)}
          </div>
        </Reveal>
      </div>
    </SectionContainer>
  );
};

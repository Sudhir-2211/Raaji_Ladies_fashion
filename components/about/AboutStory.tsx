import { contentDefaults } from "@/data/editorial";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Reveal } from "@/components/ui/Reveal";

export const AboutStory = ({ about, year }: { about: typeof contentDefaults.about; year: string }) => {
  return (
    <SectionContainer bg="cream" padding="md" className="border-b border-rose-soft/40">
      <div className="max-w-4xl mx-auto">
        <Reveal delay={0}>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-sans font-bold tracking-[0.25em] text-rose uppercase block mb-2">
              ESTABLISHED {year}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-4">
              {about.storyTitle}
            </h2>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="bg-white rounded-2xl p-8 sm:p-12 border border-rose-soft/70 shadow-xs space-y-6 text-sm sm:text-base text-charcoal-light font-sans leading-relaxed transition-all duration-300 hover:shadow-card">
            {about.storyParagraphs.map((text, index) => <p key={index}>{text}</p>)}
          </div>
        </Reveal>
      </div>
    </SectionContainer>
  );
};

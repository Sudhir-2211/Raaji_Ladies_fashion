import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import Link from "next/link";
import { contentDefaults } from "@/data/editorial";
import { ArrowRight, Scissors, CheckCircle2, Ruler, Sparkles } from "lucide-react";

export const HeroSection = ({ home, business }: { home: typeof contentDefaults.home; business: typeof contentDefaults.site_config }) => {
  return (
    <SectionContainer bg="cream" padding="lg" className="border-b border-rose-soft/40 relative overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        
        {/* Left Column: Positioning Copy & CTAs */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <Reveal delay={0}>
            <Badge variant="gold" className="mb-4">
              {home.heroEyebrow}
            </Badge>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-medium leading-[1.12] text-charcoal mb-4">
              {business.tagline}
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="font-serif text-base sm:text-xl text-rose font-medium mb-4 italic tracking-wide">
              {business.subtitle}
            </p>
          </Reveal>

          <Reveal delay={300}>
            <p className="font-sans text-sm sm:text-base text-charcoal-light leading-relaxed mb-8 max-w-xl">
              {home.heroIntroduction}
            </p>
          </Reveal>

          <Reveal delay={400} className="w-full sm:w-auto">
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <Button
                href="/services"
                variant="primary"
                size="lg"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                {home.servicesButton}
              </Button>
              <Button href="/gallery" variant="secondary" size="lg">
                {home.galleryButton}
              </Button>
            </div>
          </Reveal>

          {/* Factual Trust Indicators Strip */}
          <Reveal delay={500} className="w-full">
            <div className="flex flex-wrap items-center gap-6 mt-10 pt-6 border-t border-rose-soft/60 text-xs font-medium text-charcoal-muted w-full">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-wine shrink-0" />
                <span>{home.fabricLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-wine shrink-0" />
                <span>{home.measurementLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-wine shrink-0" />
                <span>{home.patternLabel}</span>
              </div>
              <span>Established {business.since} · {business.customerCount} happy customers</span>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Tailoring Workshop Graphic Card */}
        <div className="lg:col-span-5 relative w-full flex justify-center">
          <Reveal delay={600} direction="left" className="w-full flex justify-center">
            <div className="relative w-full max-w-md bg-white rounded-2xl p-4 shadow-2xl border border-rose-soft/80 overflow-hidden group">
              {/* Tailoring Image Frame */}
              <div className="relative rounded-xl overflow-hidden flex flex-col bg-cream border border-rose-soft/30">
                {/* Top Image Section */}
                <div className="relative w-full h-56 sm:h-64 bg-charcoal/5 overflow-hidden">
                  <Image src={home.heroImage} alt={home.heroImageAlt} fill priority sizes="(max-width: 1023px) 90vw, 420px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-charcoal/90 text-gold text-[10px] font-sans font-bold tracking-widest uppercase px-3 py-1.5 rounded-full border border-gold/30 shadow-sm backdrop-blur-md">
                      {home.imageLabel}
                    </span>
                  </div>
                </div>

                {/* Bottom Content Section */}
                <div className="flex flex-col items-center p-6 sm:p-8 text-center bg-gradient-to-b from-white to-blush/20 relative">
                  <div className="w-14 h-14 rounded-full bg-white shadow-md border border-rose-soft flex items-center justify-center text-wine mb-4 -mt-14 relative z-10">
                    <Scissors className="w-6 h-6" />
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal mb-2">
                    {home.cardTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal-light font-sans max-w-xs leading-relaxed mb-6">
                    {home.cardDescription}
                  </p>

                  <div className="pt-5 border-t border-rose-soft/60 w-full text-center">
                    <Link href="/about#branches" aria-label="Visit our branches in Korattur, Chennai" className="text-[11px] font-sans font-semibold text-wine tracking-wider uppercase block underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-wine">
                      KORATTUR, CHENNAI
                    </Link>
                    <span className="text-[10px] text-charcoal-muted block mt-1.5">
                      {home.cardCaption}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

      </div>
    </SectionContainer>
  );
};

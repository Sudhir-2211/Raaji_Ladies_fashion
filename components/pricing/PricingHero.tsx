import React from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { Scissors, Sparkles, CheckCircle2 } from "lucide-react";

export const PricingHero = ({ title, introduction, jumpLinks }: { title: string; introduction: string; jumpLinks: { label: string; href: string }[] }) => {
  return (
    <SectionContainer bg="cream" padding="md" className="border-b border-rose-soft/40">
      <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
        <Badge variant="wine" className="mb-4">
          TRANSPARENT TAILORING SPECIFICATIONS • KORATTUR, CHENNAI
        </Badge>

        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-medium leading-tight text-charcoal mb-4">
          {title}
        </h1>

        <p className="font-sans text-sm sm:text-base md:text-lg text-charcoal-light max-w-2xl leading-relaxed mb-8">
          {introduction}
        </p>

        {/* Quick Category Jump Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {jumpLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 rounded-full text-xs font-medium text-charcoal bg-white border border-rose-soft/80 hover:border-wine hover:text-wine hover:bg-blush/40 transition-colors shadow-xs"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Tailoring Principles Strip */}
        <div className="inline-flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-4 border-t border-rose-soft/60 text-xs font-medium text-charcoal-muted">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-wine" />
            <span>Customer-Supplied Fabrics</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-wine" />
            <span>Individual Paper Pattern Drafting</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-wine" />
            <span>In-Shop Design & Estimate Discussion</span>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
};

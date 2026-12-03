"use client";

import React, { useState } from "react";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "./CategoryCard";
import type { CategoryItem } from "@/data/homeData";
import { Reveal } from "@/components/ui/Reveal";

export const FourCategoriesSection = ({ categoriesToUse, heading, description }: { categoriesToUse: CategoryItem[]; heading: string; description: string }) => {

  const [activeCategoryId, setActiveCategoryId] = useState<string>(categoriesToUse[0]?.id || "blouses");

  if (!categoriesToUse.length) return null;

  return (
    <SectionContainer bg="cream" padding="lg">
      <Reveal delay={0}>
        <SectionHeading
          eyebrow="ARTISANAL SPECIALTIES"
          title={heading}
          description={description}
          align="center"
        />
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categoriesToUse.map((category, index: number) => (
          <Reveal key={category.id} delay={index * 100}>
            <CategoryCard
              category={category}
              isExpanded={activeCategoryId === category.id}
              onHover={() => setActiveCategoryId(category.id)}
            />
          </Reveal>
        ))}
      </div>
    </SectionContainer>
  );
};

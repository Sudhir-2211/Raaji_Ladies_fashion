"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GalleryItem } from "@/data/galleryData";
import { GalleryCard } from "./GalleryCard";
import { GalleryFilterBar } from "./GalleryFilterBar";
import { StitchingDetailsModal } from "./StitchingDetailsModal";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { Reveal } from "@/components/ui/Reveal";
import { Scissors } from "lucide-react";
import { setAnalyticsGalleryCategory, trackAnalytics } from "@/lib/analytics";

export const GalleryGrid = ({ dbItems }: { dbItems: GalleryItem[] }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const itemsToUse = dbItems;

  // Read initial category from URL query or default to 'all'
  const categoryParam = searchParams.get("category");
  const initialCategory = categoryParam || "all";

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedFabric, setSelectedFabric] = useState<string>("all");
  const [selectedOccasion, setSelectedOccasion] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedItemForModal, setSelectedItemForModal] = useState<GalleryItem | null>(null);

  // Sync state if URL search param changes
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    } else {
      setSelectedCategory("all");
    }
  }, [categoryParam]);

  // Handle category change and reflect in URL query
  const handleSelectCategory = (cat: string) => {
    setVisibleCount(24);
    setSelectedCategory(cat);
    if (cat === "all") {
      router.push("/gallery", { scroll: false });
    } else {
      router.push(`/gallery?category=${encodeURIComponent(cat)}`, { scroll: false });
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setVisibleCount(24);
    setSelectedFabric("all");
    setSelectedOccasion("all");
    router.push("/gallery", { scroll: false });
  };

  const categories = useMemo(() => {
    const options = new Map<string, { id: string; label: string; count: number }>();
    for (const item of itemsToUse) {
      if (!item.category) continue;
      const current = options.get(item.category);
      if (current) current.count++;
      else options.set(item.category, { id: item.category, label: item.categoryLabel, count: 1 });
    }
    return [{ id: "all", label: "All Works", count: itemsToUse.length }, ...options.values()];
  }, [itemsToUse]);

  const cataloguedCategory = itemsToUse.find(({ category }) => category === categoryParam);
  const categoryId = cataloguedCategory?.categoryId ?? cataloguedCategory?.category;
  useEffect(() => {
    setAnalyticsGalleryCategory(categoryParam, !categoryParam || categoryParam === "all" ? "all" : categoryId);
  }, [categoryId, categoryParam]);
  useEffect(() => () => setAnalyticsGalleryCategory(null), []);

  const fabrics = [...new Set(itemsToUse.map(({ fabric }) => fabric).filter(Boolean))].sort();
  const occasions = [...new Set(itemsToUse.map(({ occasion }) => occasion).filter(Boolean))].sort();

  // Filtered items logic
  const filteredItems = useMemo(() => {
    return itemsToUse.filter((item) => {
      const matchCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchFabric =
        selectedFabric === "all" || item.fabric === selectedFabric;
      const matchOccasion =
        selectedOccasion === "all" || item.occasion === selectedOccasion;

      return matchCategory && matchFabric && matchOccasion;
    });
  }, [selectedCategory, selectedFabric, selectedOccasion, itemsToUse]);

  const isFiltered =
    selectedCategory !== "all" ||
    selectedFabric !== "all" ||
    selectedOccasion !== "all";

  return (
    <SectionContainer bg="cream" padding="md" className="min-h-screen">
      {/* Filter and Control Bar */}
      <GalleryFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        selectedFabric={selectedFabric}
        onSelectFabric={(value) => { setSelectedFabric(value); setVisibleCount(24); }}
        selectedOccasion={selectedOccasion}
        onSelectOccasion={(value) => { setSelectedOccasion(value); setVisibleCount(24); }}
        onResetFilters={handleResetFilters}
        isFiltered={isFiltered}
        categories={categories} fabrics={fabrics} occasions={occasions}
      />

      {/* Grid of Design Cards */}
      <div className="py-6 sm:py-8">
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {filteredItems.slice(0, visibleCount).map((item, index) => (
              <Reveal key={item.id} delay={(index % 3) * 55}>
                <GalleryCard
                  item={item}
                  onOpenDetails={(selected) => {
                    setSelectedItemForModal(selected);
                    trackAnalytics({ name: 'gallery_view', categoryId: selected.categoryId ?? selected.category, action: 'details' });
                  }}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          /* Empty Filter State */
          <div className="py-16 text-center max-w-md mx-auto flex flex-col items-center motion-safe:animate-page-enter">
            <div className="w-14 h-14 rounded-full bg-blush border border-wine/20 flex items-center justify-center text-wine mb-4">
              <Scissors className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-xl font-bold text-charcoal mb-2">
              No Matching Portfolio Patterns Found
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-light font-sans leading-relaxed mb-6">
              There are currently no pattern references matching your selected filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-lg bg-wine text-white text-xs font-semibold hover:bg-wine-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-wine"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {filteredItems.length > visibleCount && (
        <div className="mb-8 text-center">
          <button type="button" onClick={() => setVisibleCount((count) => count + 24)} className="rounded-lg border border-wine px-5 py-2.5 text-sm font-semibold text-wine">Load more designs</button>
        </div>
      )}

      {/* Stitching Details Modal */}
      <StitchingDetailsModal
        item={selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
      />
    </SectionContainer>
  );
};

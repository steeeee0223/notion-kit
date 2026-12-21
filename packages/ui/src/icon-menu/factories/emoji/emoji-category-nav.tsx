import { Button, TooltipPreset } from "@/primitives";

import { CATEGORIES, type EmojiCategoryList } from "./constants";

interface EmojiCategoryNavProps {
  categories: EmojiCategoryList[];
  activeSectionId: string | null;
  scrollToSection: (sectionId: string) => void;
}

export function EmojiCategoryNav({
  categories,
  activeSectionId,
  scrollToSection,
}: EmojiCategoryNavProps) {
  return (
    <div className="flex items-center gap-0.5 border-t px-3 py-1">
      {categories.map((catId) => {
        const cat = CATEGORIES[catId];
        return (
          <TooltipPreset key={catId} description={cat.label}>
            <Button
              variant="ghost"
              size="icon-md"
              aria-pressed={activeSectionId === catId}
              onClick={() => scrollToSection(catId)}
            >
              {cat.icon}
            </Button>
          </TooltipPreset>
        );
      })}
    </div>
  );
}

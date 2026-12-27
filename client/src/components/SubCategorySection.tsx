import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import WeaponCard from "./WeaponCard";
import { type Weapon, subCategoryColors, type SubCategory } from "@shared/weaponSchema";

interface SubCategorySectionProps {
  subCategory: SubCategory;
  weapons: Weapon[];
  onToggleSelect: (weaponId: string) => void;
  onRemove: (weaponId: string) => void;
  onEdit: (weaponId: string, name: string, rank: number | null, killCount: number | null) => void;
  onSetKillCount?: (weapon: Weapon) => void;
  onSelectAll: () => void;
  onUnselectAll: () => void;
  onRemoveAll: () => void;
  currentRank?: number | null;
  unlockedWeapons?: Set<string>;
  onUnlock?: (weaponId: string) => void;
  isFiltered?: boolean;
}

export default function SubCategorySection({
  subCategory,
  weapons,
  onToggleSelect,
  onRemove,
  onEdit,
  onSetKillCount,
  onSelectAll,
  onUnselectAll,
  onRemoveAll,
  currentRank = null,
  unlockedWeapons = new Set(),
  onUnlock,
  isFiltered = false,
}: SubCategorySectionProps) {
  const [isExpanded, setIsExpanded] = useState(() => {
    const stored = localStorage.getItem(`subcategory-expanded-${subCategory}`);
    return stored !== null ? JSON.parse(stored) : true;
  });

  useEffect(() => {
    localStorage.setItem(`subcategory-expanded-${subCategory}`, JSON.stringify(isExpanded));
  }, [isExpanded, subCategory]);

  const color = subCategoryColors[subCategory] || "hsl(220 80% 60%)";
  const allSelected = weapons.length > 0 && weapons.every((w) => w.isSelected);

  const isWeaponLocked = (weapon: Weapon) => {
    if (weapon.exclusive) return false; // [E.U.] is never locked by rank
    if (currentRank === null) return false;
    if (weapon.rank === null) return false;
    if (unlockedWeapons.has(weapon.id)) return false;
    return weapon.rank > currentRank;
  };

  const shouldShow = isExpanded || (isFiltered && weapons.length > 0);

  return (
    <div className="rounded-lg border border-border p-4 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 hover-elevate active-elevate-2 px-2 py-1 rounded flex-1"
          data-testid={`button-toggle-${subCategory}`}
        >
          <h3
            className="font-rajdhani font-bold text-sm tracking-widest uppercase"
            style={{ color }}
          >
            {subCategory}
          </h3>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={allSelected ? onUnselectAll : onSelectAll}
            data-testid={`button-selectall-${subCategory}`}
          >
            {allSelected ? "Unselect All" : "Select All"}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={onRemoveAll}
            data-testid={`button-removeall-${subCategory}`}
          >
            Remove All
          </Button>
        </div>
      </div>

      {shouldShow && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {weapons.map((weapon) => (
            <WeaponCard
              key={weapon.id}
              weapon={weapon}
              isLocked={isWeaponLocked(weapon)}
              onToggleSelect={onToggleSelect}
              onRemove={onRemove}
              onEdit={onEdit}
              onSetKillCount={onSetKillCount}
              onUnlock={onUnlock}
            />
          ))}
        </div>
      )}

      {shouldShow && weapons.length === 0 && (
        <p className="text-muted-foreground text-center py-4">
          {isFiltered ? "No matches in this sub-category" : "No weapons in this category"}
        </p>
      )}
    </div>
  );
}

import { useState } from "react";
import { Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type Weapon, subCategoryColors, categories, subCategories } from "@shared/weaponSchema";

interface RankFilterProps {
  currentRank: number | null;
  onRankChange: (rank: number | null) => void;
  weapons: Weapon[];
}

export default function RankFilter({ currentRank, onRankChange, weapons }: RankFilterProps) {
  const [rankInput, setRankInput] = useState(currentRank?.toString() || "");

  const handleRankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rank = rankInput === "" ? null : parseInt(rankInput);
    if (rank !== null && !isNaN(rank)) {
      onRankChange(rank);
    } else {
      onRankChange(null);
    }
  };

  const getWeaponsUnlockedAt = (rank: number) => {
    return weapons.filter((w) => w.rank === rank && w.isSelected);
  };

  const getNextUnlockRank = (rank: number) => {
    const nextRanks = weapons
      .filter((w) => w.rank !== null && w.rank > rank && w.isSelected)
      .map((w) => w.rank as number)
      .sort((a, b) => a - b);
    return nextRanks.length > 0 ? nextRanks[0] : null;
  };

  const groupWeaponsByCategory = (weaponList: Weapon[]) => {
    const grouped: Record<string, Record<string, Weapon[]>> = {};
    
    categories.forEach((category) => {
      grouped[category] = {};
      const subs = subCategories[category];
      subs.forEach((sub) => {
        grouped[category][sub] = weaponList.filter(
          (w) => w.category === category && w.subCategory === sub
        );
      });
    });
    
    return grouped;
  };

  const unlockedWeapons = currentRank !== null ? getWeaponsUnlockedAt(currentRank) : [];
  const nextRank = currentRank !== null ? getNextUnlockRank(currentRank) : null;
  const nextWeapons = nextRank !== null ? getWeaponsUnlockedAt(nextRank) : [];

  const unlockedGrouped = groupWeaponsByCategory(unlockedWeapons);
  const nextGrouped = groupWeaponsByCategory(nextWeapons);

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
        <h2 className="font-rajdhani font-bold text-xl" style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}>Rank Filter</h2>
      </div>

      <form onSubmit={handleRankSubmit} className="space-y-4">
        <div>
          <Input
            type="number"
            placeholder="Enter rank (leave empty for No Rank)"
            value={rankInput}
            onChange={(e) => setRankInput(e.target.value)}
            className="w-full"
            min="0"
            data-testid="input-rank"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1" data-testid="button-apply-rank">
            Apply Filter
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRankInput("");
              onRankChange(null);
            }}
            data-testid="button-clear-rank"
          >
            Clear
          </Button>
        </div>
      </form>

      {currentRank !== null && (
        <div className="space-y-6">
          <div>
            <h3 className="font-rajdhani font-semibold text-lg mb-4">
              Weapons Unlocked On: <span className="text-primary">{currentRank}</span>
            </h3>
            {unlockedWeapons.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {categories.map((category) => {
                  const categoryWeapons = Object.entries(unlockedGrouped[category] || {})
                    .filter(([_, weapons]) => weapons.length > 0);
                  
                  if (categoryWeapons.length === 0) return null;
                  
                  return (
                    <div key={category} className="space-y-2">
                      <h4 className="font-rajdhani font-semibold text-sm text-muted-foreground">
                        {category}
                      </h4>
                      {categoryWeapons.map(([subCat, weapons]) => (
                        <div key={subCat} className="text-xs">
                          <div
                            className="font-semibold tracking-wide uppercase"
                            style={{ color: subCategoryColors[subCat] }}
                          >
                            {subCat}
                          </div>
                          <div className="ml-2">
                            {weapons.map((w, i) => (
                              <span key={w.id}>
                                <span style={{ color: subCategoryColors[subCat] }}>
                                  {w.name}
                                </span>
                                {i < weapons.length - 1 && ", "}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No weapons unlock at this rank</p>
            )}
          </div>

          {nextRank !== null && (
            <div>
              <h3 className="font-rajdhani font-semibold text-lg mb-4">
                Weapons To Be Unlocked Next: <span className="text-primary">{nextRank}</span>
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {categories.map((category) => {
                  const categoryWeapons = Object.entries(nextGrouped[category] || {})
                    .filter(([_, weapons]) => weapons.length > 0);
                  
                  if (categoryWeapons.length === 0) return null;
                  
                  return (
                    <div key={category} className="space-y-2">
                      <h4 className="font-rajdhani font-semibold text-sm text-muted-foreground">
                        {category}
                      </h4>
                      {categoryWeapons.map(([subCat, weapons]) => (
                        <div key={subCat} className="text-xs">
                          <div
                            className="font-semibold tracking-wide uppercase"
                            style={{ color: subCategoryColors[subCat] }}
                          >
                            {subCat}
                          </div>
                          <div className="ml-2">
                            {weapons.map((w, i) => (
                              <span key={w.id}>
                                <span style={{ color: subCategoryColors[subCat] }}>
                                  {w.name}
                                </span>
                                {i < weapons.length - 1 && ", "}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

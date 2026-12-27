import { useState, useEffect, useRef } from "react";
import { Dices, Sparkles, Square, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { type Weapon, type Category, categories, subCategories, subCategoryColors } from "@shared/weaponSchema";

interface GenerateLoadoutProps {
  weapons: Weapon[];
  currentRank: number | null;
  unlockedWeapons: Set<string>;
  onSelectWeapon?: (weapon: Weapon) => void;
}

interface AnimatingWeapon {
  category: Category | null;
  subCategory: string | null;
  name: string | null;
  rank: number | null;
  killCount?: number | null;
  exclusive?: boolean;
}

const LS_CURRENT_LOADOUT = "currentLoadout";

function saveCurrentLoadout(weapons: Weapon[]) {
  localStorage.setItem(LS_CURRENT_LOADOUT, JSON.stringify(weapons));
}

function saveToHistory(weapons: Weapon[]) {
  const historyEntry = { id: Date.now().toString(), timestamp: Date.now(), weapons };
  const stored = localStorage.getItem("loadoutHistory");
  const history = stored ? JSON.parse(stored) : [];
  history.unshift(historyEntry);
  localStorage.setItem("loadoutHistory", JSON.stringify(history.slice(0, 20)));
  window.dispatchEvent(new Event("loadoutHistoryUpdated"));
}

export default function GenerateLoadout({ weapons, currentRank, unlockedWeapons, onSelectWeapon }: GenerateLoadoutProps) {
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set<Category>(["Primary", "Secondary", "Melee", "Grenade"])
  );
  const [generatedWeapons, setGeneratedWeapons] = useState<Weapon[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatingWeapons, setAnimatingWeapons] = useState<AnimatingWeapon[]>([]);
  const [generateByLowestKills, setGenerateByLowestKills] = useState(false);

  const stopRef         = useRef(false);
  const targetResultRef = useRef<Weapon[]>([]);

  // Load persisted settings and last loadout on mount
  useEffect(() => {
    const savedCategories = localStorage.getItem("generateLoadout_selectedCategories");
    if (savedCategories) {
      setSelectedCategories(new Set(JSON.parse(savedCategories) as Category[]));
    }
    const savedLowestKills = localStorage.getItem("generateLoadout_byLowestKills");
    if (savedLowestKills !== null) {
      setGenerateByLowestKills(savedLowestKills === "true");
    }
    const savedLoadout = localStorage.getItem(LS_CURRENT_LOADOUT);
    if (savedLoadout) {
      try {
        const parsed: Weapon[] = JSON.parse(savedLoadout);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGeneratedWeapons(parsed);
        }
      } catch { /* ignore */ }
    }
  }, []);

  // Persist settings whenever they change
  useEffect(() => {
    localStorage.setItem("generateLoadout_selectedCategories", JSON.stringify(Array.from(selectedCategories)));
  }, [selectedCategories]);

  useEffect(() => {
    localStorage.setItem("generateLoadout_byLowestKills", String(generateByLowestKills));
  }, [generateByLowestKills]);

  const toggleCategory = (category: Category) => {
    const newSet = new Set(selectedCategories);
    if (newSet.has(category)) newSet.delete(category);
    else newSet.add(category);
    setSelectedCategories(newSet);
  };

  const isLocked = (w: Weapon) =>
    !w.exclusive && currentRank !== null && w.rank !== null && w.rank > currentRank && !unlockedWeapons.has(w.id);

  const getRandomWeapon = (category?: Category, exclude?: string): Weapon | null => {
    let pool = weapons.filter((w) => w.isSelected && !isLocked(w));
    if (category) pool = pool.filter((w) => w.category === category);
    if (exclude && pool.length > 1) pool = pool.filter((w) => w.id !== exclude);
    if (pool.length === 0) return null;
    if (generateByLowestKills) {
      // A weapon with no kill count yet is treated as having 0 kills
      const minKills = Math.min(...pool.map((w) => w.killCount ?? 0));
      const ties = pool.filter((w) => (w.killCount ?? 0) === minKills);
      return ties[Math.floor(Math.random() * ties.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const animateWeapon = async (
    index: number,
    targetWeapon: Weapon,
    updateAnimating: (fn: (prev: AnimatingWeapon[]) => AnimatingWeapon[]) => void
  ) => {
    const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
    const categoryPool = categories;
    const subCategoryPool = subCategories[targetWeapon.category];

    for (let i = 0; i < 30; i++) {
      if (stopRef.current) break;
      updateAnimating((prev) => {
        const a = [...prev];
        a[index] = { ...a[index], category: categoryPool[Math.floor(Math.random() * categoryPool.length)] };
        return a;
      });
      await delay(50 + i * 3);
    }
    updateAnimating((prev) => {
      const a = [...prev]; a[index] = { ...a[index], category: targetWeapon.category }; return a;
    });
    if (!stopRef.current) await delay(500);

    for (let i = 0; i < 30; i++) {
      if (stopRef.current) break;
      updateAnimating((prev) => {
        const a = [...prev];
        a[index] = { ...a[index], subCategory: subCategoryPool[Math.floor(Math.random() * subCategoryPool.length)] };
        return a;
      });
      await delay(50 + i * 3);
    }
    updateAnimating((prev) => {
      const a = [...prev]; a[index] = { ...a[index], subCategory: targetWeapon.subCategory }; return a;
    });
    if (!stopRef.current) await delay(500);

    let namePool = weapons
      .filter((w) => w.category === targetWeapon.category && w.subCategory === targetWeapon.subCategory)
      .map((w) => w.name);
    if (namePool.length === 0) namePool = weapons.filter((w) => w.category === targetWeapon.category).map((w) => w.name);
    if (namePool.length === 0) namePool = [targetWeapon.name];

    for (let i = 0; i < 30; i++) {
      if (stopRef.current) break;
      updateAnimating((prev) => {
        const a = [...prev];
        a[index] = {
          ...a[index],
          name: namePool[Math.floor(Math.random() * namePool.length)],
          rank: Math.floor(Math.random() * 100),
        };
        return a;
      });
      await delay(50 + i * 3);
    }

    // Always land on the correct final values
    updateAnimating((prev) => {
      const a = [...prev];
      a[index] = {
        category: targetWeapon.category,
        subCategory: targetWeapon.subCategory,
        name: targetWeapon.name,
        rank: targetWeapon.rank,
        killCount: targetWeapon.killCount,
        exclusive: targetWeapon.exclusive,
      };
      return a;
    });
  };

  const handleStop = () => {
    stopRef.current = true;
    const results = targetResultRef.current;
    setGeneratedWeapons(results);
    setIsAnimating(false);
    setAnimatingWeapons([]);
    saveCurrentLoadout(results);
    saveToHistory(results);
  };

  const handleRandomize = async () => {
    const selected = Array.from(selectedCategories);
    if (selected.length === 0) return;
    stopRef.current = false;

    const results: Weapon[] = [];
    const initialAnimating: AnimatingWeapon[] = [];
    for (const category of selected) {
      const weapon = getRandomWeapon(category);
      if (weapon) {
        results.push(weapon);
        initialAnimating.push({ category: null, subCategory: null, name: null, rank: null });
      }
    }
    targetResultRef.current = results;

    setIsAnimating(true);
    setAnimatingWeapons(initialAnimating);
    setGeneratedWeapons([]);

    await Promise.all(results.map((weapon, i) => animateWeapon(i, weapon, setAnimatingWeapons)));

    if (!stopRef.current) {
      setGeneratedWeapons(results);
      setIsAnimating(false);
      setAnimatingWeapons([]);
      saveCurrentLoadout(results);
      saveToHistory(results);
    }
    stopRef.current = false;
  };

  const handleSurpriseMe = async () => {
    const selected = Array.from(selectedCategories);
    if (selected.length === 0) return;
    stopRef.current = false;

    let weapon: Weapon | null = null;
    if (generateByLowestKills) {
      const pool = weapons.filter((w) => w.isSelected && !isLocked(w) && selectedCategories.has(w.category as Category));
      // A weapon with no kill count yet is treated as having 0 kills
      const minKills = Math.min(...pool.map((w) => w.killCount ?? 0));
      const ties = pool.filter((w) => (w.killCount ?? 0) === minKills);
      weapon = ties.length > 0 ? ties[Math.floor(Math.random() * ties.length)] : null;
    } else {
      const randomCategory = selected[Math.floor(Math.random() * selected.length)];
      weapon = getRandomWeapon(randomCategory);
    }
    if (!weapon) { setIsAnimating(false); return; }

    targetResultRef.current = [weapon];
    setIsAnimating(true);
    setAnimatingWeapons([{ category: null, subCategory: null, name: null, rank: null }]);
    setGeneratedWeapons([]);

    await animateWeapon(0, weapon, setAnimatingWeapons);

    if (!stopRef.current) {
      setGeneratedWeapons([weapon]);
      setIsAnimating(false);
      setAnimatingWeapons([]);
      saveCurrentLoadout([weapon]);
      saveToHistory([weapon]);
    }
    stopRef.current = false;
  };

  const handleReroll = async (index: number) => {
    if (isAnimating) return;
    const category = generatedWeapons[index]?.category as Category;
    const currentId = generatedWeapons[index]?.id;
    const newWeapon = getRandomWeapon(category, currentId);
    if (!newWeapon) return;

    stopRef.current = false;

    // Show all current weapons as static animating entries, blank out the rerolling slot
    const currentAsAnimating: AnimatingWeapon[] = generatedWeapons.map((w, i) =>
      i === index
        ? { category: null, subCategory: null, name: null, rank: null }
        : { category: w.category, subCategory: w.subCategory, name: w.name, rank: w.rank, killCount: w.killCount, exclusive: w.exclusive }
    );
    setIsAnimating(true);
    setAnimatingWeapons(currentAsAnimating);

    await animateWeapon(index, newWeapon, setAnimatingWeapons);

    const newWeapons = [...generatedWeapons];
    newWeapons[index] = newWeapon;
    setGeneratedWeapons(newWeapons);
    setIsAnimating(false);
    setAnimatingWeapons([]);
    saveCurrentLoadout(newWeapons);
  };

  const displayList: AnimatingWeapon[] = isAnimating
    ? animatingWeapons
    : generatedWeapons.map((w) => ({
        category: w.category,
        subCategory: w.subCategory,
        name: w.name,
        rank: w.rank,
        killCount: w.killCount,
        exclusive: w.exclusive,
      }));

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Dices className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
        <h2
          className="font-rajdhani font-bold text-xl"
          style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}
        >
          Generate Loadout
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <div key={category} className="flex items-center space-x-2">
            <Checkbox
              id={`category-${category}`}
              checked={selectedCategories.has(category)}
              onCheckedChange={() => toggleCategory(category)}
              data-testid={`checkbox-${category.toLowerCase()}`}
            />
            <Label htmlFor={`category-${category}`} className="font-rajdhani">
              {category}
            </Label>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="lowest-kills-switch">Generate by Lowest Kill Count</Label>
          <Switch
            id="lowest-kills-switch"
            checked={generateByLowestKills}
            onCheckedChange={setGenerateByLowestKills}
            data-testid="switch-lowest-kills"
          />
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleRandomize}
            disabled={isAnimating || selectedCategories.size === 0}
            className="flex-1"
            data-testid="button-randomize"
          >
            <Dices className="w-4 h-4 mr-2" />
            Randomize!
          </Button>
          <Button
            onClick={handleSurpriseMe}
            disabled={isAnimating || selectedCategories.size === 0}
            variant="secondary"
            className="flex-1"
            data-testid="button-surprise"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Surprise Me!
          </Button>
          {isAnimating && (
            <Button
              onClick={handleStop}
              variant="destructive"
              data-testid="button-stop-rolling"
            >
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>
          )}
        </div>
      </div>

      {displayList.length > 0 && (
        <div className="rounded-lg border-2 border-primary/50 p-8">
          <div className="flex flex-wrap items-start justify-center gap-6 w-full">
            {displayList.map((weapon, index) => {
              const color = weapon.subCategory
                ? subCategoryColors[weapon.subCategory] || "hsl(220 80% 60%)"
                : "hsl(220 80% 60%)";
              const matchedWeapon = !isAnimating ? generatedWeapons[index] : null;

              return (
                <div key={index} className="flex flex-col items-center gap-2">
                  {/* Weapon card */}
                  <div
                    className="rounded-lg border-2 p-6 space-y-4 text-center w-64 transition-transform duration-150"
                    style={{
                      borderColor: color,
                      boxShadow: `0 0 20px ${color}40`,
                      cursor: !isAnimating && onSelectWeapon ? "pointer" : "default",
                    }}
                    onClick={() => {
                      if (!isAnimating && matchedWeapon && onSelectWeapon) onSelectWeapon(matchedWeapon);
                    }}
                    title={!isAnimating ? "Click to fill Set Kill Count" : undefined}
                    data-testid={`card-generated-${index}`}
                  >
                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                        Category
                      </div>
                      <div className="font-rajdhani font-semibold text-lg">{weapon.category || "???"}</div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                        Sub-category
                      </div>
                      <div className="font-rajdhani font-bold text-sm uppercase tracking-wide" style={{ color }}>
                        {weapon.subCategory || "???"}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                        Weapon
                      </div>
                      <div
                        className="font-rajdhani font-bold text-xl"
                        style={{ color, textShadow: `0 0 10px ${color}` }}
                      >
                        {weapon.name || "???"}
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-2">
                      <div
                        className="w-12 h-12 rounded-full border-2 flex items-center justify-center"
                        style={{ borderColor: color, boxShadow: `0 0 10px ${color}40` }}
                      >
                        <span className={`font-rajdhani font-bold ${weapon.exclusive ? "text-xs" : "text-lg"}`} style={{ color }}>
                          {weapon.exclusive ? "E.U." : weapon.rank !== null ? weapon.rank : "-"}
                        </span>
                      </div>
                      {weapon.killCount != null && (
                        <div
                          className="w-12 h-12 rounded-md border-2 flex items-center justify-center"
                          style={{ borderColor: color, boxShadow: `0 0 10px ${color}40` }}
                        >
                          <span className="font-rajdhani font-bold text-sm" style={{ color }}>
                            {weapon.killCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reroll button — shown when not animating and there's a real weapon here */}
                  {!isAnimating && matchedWeapon && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReroll(index)}
                      className="w-full max-w-64"
                      data-testid={`button-reroll-${index}`}
                    >
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                      Reroll
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

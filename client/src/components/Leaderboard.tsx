import { useState } from "react";
import { Trophy, ArrowUpDown, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { type Weapon, subCategoryColors, categories, subCategories } from "@shared/weaponSchema";

interface LeaderboardProps {
  weapons: Weapon[];
}

type SortMode = "kills" | "rank";
type CategoryFilter = { category: string; subCategory: string | null } | null;

const MEDAL_COLORS = ["hsl(45 95% 55%)", "hsl(210 15% 70%)", "hsl(25 80% 50%)"];
const MEDAL_LABELS = ["1ST", "2ND", "3RD"];

function WeaponRow({
  weapon,
  index,
  maxKills,
}: {
  weapon: Weapon;
  index: number;
  maxKills: number;
}) {
  const color = subCategoryColors[weapon.subCategory] || "hsl(220 80% 60%)";
  const barPct = Math.max(4, Math.round(((weapon.killCount ?? 0) / maxKills) * 100));
  const medalColor = MEDAL_COLORS[index];
  const isMedal = index < 3;

  return (
    <div
      className="group relative flex items-center gap-3 rounded-xl p-3 transition-all duration-200 hover-elevate"
      style={{
        border: `1px solid ${isMedal ? `${medalColor}45` : `${color}28`}`,
        background: isMedal
          ? `linear-gradient(90deg, ${medalColor}12, transparent 70%)`
          : `linear-gradient(90deg, ${color}08, transparent 70%)`,
      }}
      data-testid={`row-leaderboard-${weapon.id}`}
    >
      <div
        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full opacity-70"
        style={{ backgroundColor: isMedal ? medalColor : color }}
      />
      <div
        className="flex-shrink-0 ml-1 w-9 h-9 flex items-center justify-center rounded-full border font-rajdhani font-bold text-xs"
        style={{
          borderColor: isMedal ? medalColor : `${color}50`,
          color: isMedal ? medalColor : "hsl(var(--muted-foreground))",
          backgroundColor: isMedal ? `${medalColor}10` : `${color}08`,
          boxShadow: isMedal ? `0 0 12px ${medalColor}35` : "none",
        }}
      >
        <span style={{ filter: isMedal ? `drop-shadow(0 0 4px ${medalColor})` : undefined }}>
          {isMedal ? MEDAL_LABELS[index] : index + 1}
        </span>
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-rajdhani font-bold text-[15px] truncate"
            style={{ color, textShadow: `0 0 8px ${color}60` }}
          >
            {weapon.name}
          </span>
          <span
            className="font-rajdhani text-[10px] uppercase tracking-wider text-muted-foreground truncate ml-auto"
            style={{ color: `${color}90` }}
          >
            {weapon.subCategory}
          </span>
        </div>
        <div
          className="h-1 rounded-full overflow-hidden"
          style={{ backgroundColor: `${color}18` }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${barPct}%`,
              backgroundColor: isMedal ? medalColor : color,
              boxShadow: `0 0 6px ${isMedal ? medalColor : color}`,
            }}
          />
        </div>
      </div>

      <div className="flex-shrink-0 min-w-[3.75rem] text-right">
        <div>
          <span
            className="font-rajdhani font-bold text-xl tabular-nums"
            style={{
              color: isMedal ? medalColor : color,
              textShadow: isMedal ? `0 0 12px ${medalColor}` : `0 0 8px ${color}60`,
            }}
            data-testid={`text-leaderboard-kills-${weapon.id}`}
          >
            {(weapon.killCount ?? 0).toLocaleString()}
          </span>
          <div className="font-rajdhani text-[10px] text-muted-foreground uppercase tracking-wider">
            kills
          </div>
        </div>
      </div>
    </div>
  );
}

function applyFiltersAndSort(
  weapons: Weapon[],
  sortMode: SortMode,
  categoryFilter: CategoryFilter,
): Weapon[] {
  let list = [...weapons];

  // Apply category/sub-category filter
  if (categoryFilter) {
    list = list.filter((w) => {
      if (categoryFilter.subCategory) return w.subCategory === categoryFilter.subCategory;
      return w.category === categoryFilter.category;
    });
  }

  // Sort
  if (sortMode === "kills") {
    list.sort((a, b) => (b.killCount ?? 0) - (a.killCount ?? 0));
  } else {
    list.sort((a, b) => {
      if (a.rank === null && b.rank === null) return 0;
      if (a.rank === null) return 1;
      if (b.rank === null) return -1;
      return a.rank - b.rank;
    });
  }

  return list;
}

/** Returns a human-readable label for the active sort/filter */
function sortLabel(sortMode: SortMode, categoryFilter: CategoryFilter): string {
  if (categoryFilter) {
    return categoryFilter.subCategory ?? categoryFilter.category;
  }
  return sortMode === "kills" ? "Kill Count" : "Weapon Rank";
}

function SortFilterMenu({
  sortMode,
  setSortMode,
  categoryFilter,
  setCategoryFilter,
}: {
  sortMode: SortMode;
  setSortMode: (m: SortMode) => void;
  categoryFilter: CategoryFilter;
  setCategoryFilter: (f: CategoryFilter) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 font-rajdhani text-sm"
          data-testid="button-leaderboard-sort"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          {sortLabel(sortMode, categoryFilter)}
          <ChevronDown className="w-3.5 h-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onSelect={() => { setSortMode("kills"); setCategoryFilter(null); }}
          className="font-rajdhani"
        >
          {sortMode === "kills" && !categoryFilter && <span className="mr-2">✓</span>}
          Kill Count
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => { setSortMode("rank"); setCategoryFilter(null); }}
          className="font-rajdhani"
        >
          {sortMode === "rank" && !categoryFilter && <span className="mr-2">✓</span>}
          Weapon Rank
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Category → Sub-category two-level hover menu */}
        {categories.map((cat) => (
          <DropdownMenuSub key={cat}>
            <DropdownMenuSubTrigger className="font-rajdhani">{cat}</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-52">
              {/* "All [Category]" option */}
              <DropdownMenuItem
                onSelect={() => { setSortMode("kills"); setCategoryFilter({ category: cat, subCategory: null }); }}
                className="font-rajdhani"
              >
                {categoryFilter?.category === cat && !categoryFilter.subCategory && <span className="mr-2">✓</span>}
                All {cat}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {subCategories[cat as keyof typeof subCategories].map((sub) => (
                <DropdownMenuItem
                  key={sub}
                  onSelect={() => { setSortMode("kills"); setCategoryFilter({ category: cat, subCategory: sub }); }}
                  className="font-rajdhani text-xs"
                >
                  {categoryFilter?.subCategory === sub && <span className="mr-2">✓</span>}
                  {sub}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Leaderboard({ weapons }: LeaderboardProps) {
  const [dialogOpen, setDialogOpen]         = useState(false);
  const [sortMode, setSortMode]             = useState<SortMode>("kills");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(null);

  // Only weapons that actually have kills are ranked (0-kill weapons are left out)
  const tracked = weapons.filter((w) => (w.killCount ?? 0) > 0);
  const ranked  = applyFiltersAndSort(tracked, sortMode, categoryFilter);
  const top     = ranked.slice(0, 5);
  const rest    = ranked.slice(5);
  const maxKills = Math.max(1, ...tracked.map((w) => w.killCount ?? 0));

  return (
    <>
      <Card className="overflow-hidden p-0">
        <div
          className="border-b border-border/60 p-5"
          style={{
            background:
              "linear-gradient(135deg, hsl(var(--card)), rgba(111, 56, 180, 0.12))",
          }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-yellow-400/30 bg-yellow-400/10">
              <Trophy
                className="h-5 w-5 text-yellow-400"
                style={{ filter: "drop-shadow(0 0 6px hsl(45 95% 55%))" }}
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className="font-rajdhani text-xl font-bold"
                  style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}
                >
                  Kill Count Leaderboard
                </h2>
                <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-rajdhani text-[10px] uppercase tracking-wider text-primary">
                  Live
                </span>
              </div>
              <p className="mt-1 font-rajdhani text-xs text-muted-foreground">
                Track your climb across every weapon category
              </p>
            </div>
            <span className="ml-auto flex-shrink-0 font-rajdhani text-xs uppercase tracking-wider text-muted-foreground">
              {ranked.length} tracked
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5">

        {/* Sort / filter control */}
        {tracked.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-rajdhani text-xs uppercase tracking-wider text-muted-foreground">View</span>
            <SortFilterMenu
              sortMode={sortMode}
              setSortMode={setSortMode}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
            />
            {categoryFilter && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground font-rajdhani"
                onClick={() => setCategoryFilter(null)}
              >
                Clear ✕
              </Button>
            )}
          </div>
        )}

        {top.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Trophy className="w-12 h-12 mx-auto text-muted-foreground/30" />
            <p className="font-rajdhani text-muted-foreground text-lg">
              {categoryFilter ? "No weapons in this filter." : "No kill counts recorded yet."}
            </p>
            {!categoryFilter && (
              <p className="text-sm text-muted-foreground">
                Set kill counts on your weapons to see them ranked here.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {top.map((weapon, index) => (
              <WeaponRow key={weapon.id} weapon={weapon} index={index} maxKills={maxKills} />
            ))}

            {rest.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 font-rajdhani"
                onClick={() => setDialogOpen(true)}
                data-testid="button-show-more-leaderboard"
              >
                +{rest.length} more weapon{rest.length !== 1 ? "s" : ""} not shown
              </Button>
            )}
          </div>
        )}
        </div>
      </Card>

      {/* Full leaderboard dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-3">
              <DialogTitle className="font-rajdhani font-bold text-xl flex items-center gap-2">
                <Trophy
                  className="w-5 h-5 text-yellow-400"
                  style={{ filter: "drop-shadow(0 0 6px hsl(45 95% 55%))" }}
                />
                Full Leaderboard — {ranked.length} Weapons
              </DialogTitle>
              <div className="ml-auto">
                <SortFilterMenu
                  sortMode={sortMode}
                  setSortMode={setSortMode}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                />
              </div>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 space-y-2 pr-1">
            {ranked.map((weapon, index) => (
              <WeaponRow key={weapon.id} weapon={weapon} index={index} maxKills={maxKills} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

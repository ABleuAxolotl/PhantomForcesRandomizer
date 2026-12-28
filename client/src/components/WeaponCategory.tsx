import { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import SubCategorySection from "./SubCategorySection";
import { type Weapon, type Category, categories, subCategories } from "@shared/weaponSchema";

type SortField = "rank" | "name" | "killCount";
type SortDir = "asc" | "desc";

interface WeaponCategoryProps {
  weapons: Weapon[];
  onToggleSelect: (weaponId: string) => void;
  onRemove: (weaponId: string) => void;
  onSelectAllSubCategory: (category: Category, subCategory: string) => void;
  onUnselectAllSubCategory: (category: Category, subCategory: string) => void;
  onRemoveAllSubCategory: (category: Category, subCategory: string) => void;
  onEdit: (weaponId: string, name: string, rank: number | null, killCount: number | null) => void;
  onSetKillCount?: (weapon: Weapon) => void;
  currentRank?: number | null;
  unlockedWeapons?: Set<string>;
  onUnlock?: (weaponId: string) => void;
}

const sortLabels: Record<SortField, string> = {
  rank: "Rank",
  name: "Name",
  killCount: "Kill Count",
};

export default function WeaponCategory({
  weapons,
  onToggleSelect,
  onRemove,
  onSelectAllSubCategory,
  onUnselectAllSubCategory,
  onRemoveAllSubCategory,
  onEdit,
  onSetKillCount,
  currentRank = null,
  unlockedWeapons = new Set(),
  onUnlock,
}: WeaponCategoryProps) {
  const [activeTab, setActiveTab] = useState<Category>("Primary");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const getWeaponsBySubCategory = (category: Category, subCategory: string): Weapon[] => {
    let pool = weapons.filter(
      (w) => w.category === category && w.subCategory === subCategory
    );

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      pool = pool.filter((w) => w.name.toLowerCase().includes(q));
    }

    pool = [...pool].sort((a, b) => {
      let valA: number | string;
      let valB: number | string;

      if (sortField === "rank") {
        // [E.U.] weapons keep their original place in the list (sorted like rank 0)
        valA = a.exclusive ? 0 : a.rank ?? -1;
        valB = b.exclusive ? 0 : b.rank ?? -1;
      } else if (sortField === "name") {
        valA = a.name.toLowerCase();
        valB = b.name.toLowerCase();
      } else {
        valA = a.killCount ?? -1;
        valB = b.killCount ?? -1;
      }

      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return pool;
  };

  const matchCount = weapons.filter(
    (w) => w.category === activeTab && search.trim()
      ? w.name.toLowerCase().includes(search.trim().toLowerCase())
      : true
  ).length;

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="font-rajdhani font-bold text-xl" style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}>
          Weapon Category
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search weapons…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 w-48"
              data-testid="input-weapon-search"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-sort-weapons">
                <ArrowUpDown className="w-3.5 h-3.5" />
                Sort: {sortLabels[sortField]} {sortDir === "asc" ? "↑" : "↓"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(["rank", "name", "killCount"] as SortField[]).map((f) => (
                <DropdownMenuItem key={f} onClick={() => toggleSort(f)}>
                  {sortLabels[f]}
                  {sortField === f && (sortDir === "asc" ? " ↑" : " ↓")}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as Category)}>
        <TabsList className="grid w-full grid-cols-4 mb-6">
          {categories.map((category) => (
            <TabsTrigger
              key={category}
              value={category}
              className="font-rajdhani"
              data-testid={`tab-${category.toLowerCase()}`}
            >
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {search.trim() && (
          <p className="text-sm text-muted-foreground mb-4">
            {matchCount} weapon{matchCount !== 1 ? "s" : ""} match "{search}"
          </p>
        )}

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="space-y-4">
            {subCategories[category].map((subCat) => {
              const subCatWeapons = getWeaponsBySubCategory(category, subCat);
              return (
                <SubCategorySection
                  key={subCat}
                  subCategory={subCat}
                  weapons={subCatWeapons}
                  onToggleSelect={onToggleSelect}
                  onRemove={onRemove}
                  onEdit={onEdit}
                  onSetKillCount={onSetKillCount}
                  onSelectAll={() => onSelectAllSubCategory(category, subCat)}
                  onUnselectAll={() => onUnselectAllSubCategory(category, subCat)}
                  onRemoveAll={() => onRemoveAllSubCategory(category, subCat)}
                  currentRank={currentRank}
                  unlockedWeapons={unlockedWeapons}
                  onUnlock={onUnlock}
                  isFiltered={search.trim().length > 0}
                />
              );
            })}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  );
}

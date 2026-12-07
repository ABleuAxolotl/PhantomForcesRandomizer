import { useState, useEffect, useRef } from "react";
import { Zap, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categories, subCategories, type Category, type SubCategory, type Weapon } from "@shared/weaponSchema";
import { useToast } from "@/hooks/use-toast";

interface KillCountProps {
  weapons: Weapon[];
  prefill?: { weapon: Weapon; ts: number } | null;
  onAddKillCount: (weapon: {
    name: string;
    category: Category;
    subCategory: SubCategory;
    killCount: number | null;
  }) => void;
  onResetAllKills: () => void;
}

interface KillCountForm {
  category: Category;
  subCategory: SubCategory;
  weaponName: string;
  killCount: string;
}

export default function KillCount({ weapons, prefill, onAddKillCount, onResetAllKills }: KillCountProps) {
  const [form, setForm] = useState<KillCountForm>({
    category: "Primary",
    subCategory: "ASSAULT RIFLE",
    weaponName: "",
    killCount: "",
  });
  const [allowNoKillCount, setAllowNoKillCount] = useState(true);
  const [isPrefillHighlighted, setIsPrefillHighlighted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const killCountInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { category, subCategory, weaponName, killCount } = form;

  // Restore persisted form state on mount
  useEffect(() => {
    const savedCategory        = localStorage.getItem("killCountCategory");
    const savedSubCategory     = localStorage.getItem("killCountSubCategory");
    const savedAllowNoKillCount = localStorage.getItem("killCountAllowNo");
    const savedWeaponName      = localStorage.getItem("killCountWeaponName");
    const savedKillCount       = localStorage.getItem("killCountKillCount");

    setForm((current) => ({
      ...current,
      category: savedCategory ? savedCategory as Category : current.category,
      subCategory: savedSubCategory ? savedSubCategory as SubCategory : current.subCategory,
      weaponName: savedWeaponName ?? current.weaponName,
      killCount: savedKillCount ?? current.killCount,
    }));
    if (savedAllowNoKillCount !== null) setAllowNoKillCount(savedAllowNoKillCount === "true");
  }, []);

  // Persist selections whenever they change (outside of submit)
  useEffect(() => {
    localStorage.setItem("killCountCategory", category);
    localStorage.setItem("killCountSubCategory", subCategory);
    if (weaponName) localStorage.setItem("killCountWeaponName", weaponName);
    else localStorage.removeItem("killCountWeaponName");
    if (killCount) localStorage.setItem("killCountKillCount", killCount);
    else localStorage.removeItem("killCountKillCount");
  }, [category, subCategory, weaponName, killCount]);

  useEffect(() => {
    localStorage.setItem("killCountAllowNo", allowNoKillCount.toString());
  }, [allowNoKillCount]);

  // Prefill from weapon cards, history, or generated loadouts
  useEffect(() => {
    if (!prefill) return;
    const w = prefill.weapon;
    setForm({
      category: w.category,
      subCategory: w.subCategory as SubCategory,
      weaponName: w.name,
      killCount: w.killCount != null ? String(w.killCount) : "",
    });
    setIsPrefillHighlighted(true);

    const focusTimer = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      killCountInputRef.current?.focus({ preventScroll: true });
    }, 50);
    const highlightTimer = window.setTimeout(() => setIsPrefillHighlighted(false), 1400);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(highlightTimer);
    };
  }, [prefill]);

  const filteredWeapons = weapons.filter(
    (w) => w.category === category && w.subCategory === subCategory
  );

  const handleCategoryChange = (newCategory: Category) => {
    const firstSub = subCategories[newCategory][0];
    setForm((current) => ({
      ...current,
      category: newCategory,
      subCategory: firstSub,
      weaponName: "",
      killCount: "",
    }));
  };

  const handleSubCategoryChange = (newSub: SubCategory) => {
    setForm((current) => ({ ...current, subCategory: newSub, weaponName: "", killCount: "" }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.weaponName) {
      toast({ title: "Error", description: "Please select a weapon", variant: "destructive" });
      return;
    }

    const killCountValue = form.killCount === "" ? null : parseInt(form.killCount);

    if (!allowNoKillCount && killCountValue === null) {
      toast({ title: "Error", description: "No Kill Count weapons are disabled", variant: "destructive" });
      return;
    }

    if (killCountValue !== null && isNaN(killCountValue)) {
      toast({ title: "Error", description: "Please enter a valid kill count", variant: "destructive" });
      return;
    }

    onAddKillCount({
      name: form.weaponName,
      category: form.category,
      subCategory: form.subCategory,
      killCount: killCountValue,
    });

    toast({
      title: "Success",
      description: `${form.weaponName} updated — ${killCountValue !== null ? `${killCountValue} kills` : "No Kill Count"}`,
    });

    setForm((current) => ({ ...current, weaponName: "", killCount: "" }));
  };

  const handleResetAll = () => {
    onResetAllKills();
    toast({ title: "Reset", description: "All kill counts have been reset to 0." });
  };

  return (
    <Card
      ref={cardRef}
      className={`p-6 space-y-6 transition-all duration-300 ${isPrefillHighlighted ? "ring-2 ring-primary/70 ring-offset-2 ring-offset-background" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
          <h2 className="font-rajdhani font-bold text-xl" style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}>
            Set Kill Count
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleResetAll}
          className="gap-1.5 text-destructive border-destructive/40"
          data-testid="button-reset-all-kills"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All to 0
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={handleCategoryChange}>
            <SelectTrigger data-testid="select-kill-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Sub-category</Label>
          <Select key={category} value={subCategory} onValueChange={(v) => handleSubCategoryChange(v as SubCategory)}>
            <SelectTrigger data-testid="select-kill-subcategory">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {subCategories[category].map((sub) => (
                <SelectItem key={sub} value={sub}>{sub}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Weapon</Label>
          <Select
            key={`${category}-${subCategory}`}
            value={weaponName}
            onValueChange={(value) => setForm((current) => ({ ...current, weaponName: value }))}
            disabled={filteredWeapons.length === 0}
          >
            <SelectTrigger data-testid="select-kill-weapon-name">
              <SelectValue placeholder={filteredWeapons.length === 0 ? "No weapons in this sub-category" : "Select a weapon…"} />
            </SelectTrigger>
            <SelectContent>
              {filteredWeapons.map((w) => (
                <SelectItem key={w.id} value={w.name}>
                  <span className="font-rajdhani font-semibold">{w.name}</span>
                  {w.killCount !== null && w.killCount !== undefined && (
                    <span className="ml-2 text-muted-foreground text-xs">({w.killCount} kills)</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Kill Count (leave empty for No Kill Count)</Label>
          <Input
            type="number"
            placeholder="Enter kill count"
            value={killCount}
            ref={killCountInputRef}
            onChange={(e) => setForm((current) => ({ ...current, killCount: e.target.value }))}
            min="0"
            data-testid="input-kill-count"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="no-kill-switch">Allow No Kill Count Weapons</Label>
          <Switch
            id="no-kill-switch"
            checked={allowNoKillCount}
            onCheckedChange={setAllowNoKillCount}
            data-testid="switch-allow-no-kill"
          />
        </div>

        <Button type="submit" className="w-full" disabled={filteredWeapons.length === 0} data-testid="button-add-kill-count">
          <Zap className="w-4 h-4 mr-2" />
          Set Kill Count
        </Button>
      </form>
    </Card>
  );
}

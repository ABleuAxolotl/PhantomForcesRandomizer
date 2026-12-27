import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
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
import { categories, subCategories, type Category, type SubCategory } from "@shared/weaponSchema";
import { useToast } from "@/hooks/use-toast";

interface CreateCustomWeaponProps {
  onAddWeapon: (weapon: {
    name: string;
    category: Category;
    subCategory: SubCategory;
    rank: number | null;
    killCount: number | null;
    exclusive: boolean;
  }) => void;
}

export default function CreateCustomWeapon({ onAddWeapon }: CreateCustomWeaponProps) {
  const [category, setCategory] = useState<Category>("Primary");
  const [subCategory, setSubCategory] = useState<SubCategory>("ASSAULT RIFLE");
  const [weaponName, setWeaponName] = useState("");
  const [rank, setRank] = useState("");
  const [killCount, setKillCount] = useState("");
  const [allowNoRank, setAllowNoRank] = useState(true);
  const [exclusive, setExclusive] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const savedCategory       = localStorage.getItem("customWeaponCategory");
    const savedSubCategory    = localStorage.getItem("customWeaponSubCategory");
    const savedAllowNoRank    = localStorage.getItem("customWeaponAllowNoRank");
    const savedExclusive      = localStorage.getItem("customWeaponExclusive");
    const savedWeaponName     = localStorage.getItem("customWeaponName");
    const savedRank           = localStorage.getItem("customWeaponRank");
    const savedKillCount      = localStorage.getItem("customWeaponKillCount");

    if (savedCategory)    setCategory(savedCategory as Category);
    if (savedSubCategory) setSubCategory(savedSubCategory as SubCategory);
    if (savedAllowNoRank !== null) setAllowNoRank(savedAllowNoRank === "true");
    if (savedExclusive !== null) setExclusive(savedExclusive === "true");
    if (savedWeaponName)  setWeaponName(savedWeaponName);
    if (savedRank)        setRank(savedRank);
    if (savedKillCount)   setKillCount(savedKillCount);
  }, []);

  const handleCategoryChange = (newCategory: Category) => {
    setCategory(newCategory);
    setSubCategory(subCategories[newCategory][0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!weaponName.trim()) {
      toast({ title: "Error", description: "Please enter a weapon name", variant: "destructive" });
      return;
    }

    // [E.U.] weapons come from cases, so they have no rank
    const rankValue = exclusive || rank === "" ? null : parseInt(rank);

    if (!exclusive && !allowNoRank && rankValue === null) {
      toast({ title: "Error", description: "No Rank weapons are disabled", variant: "destructive" });
      return;
    }

    if (rankValue !== null && isNaN(rankValue)) {
      toast({ title: "Error", description: "Please enter a valid rank", variant: "destructive" });
      return;
    }

    // Kill count defaults to 0 if left empty
    const killCountValue = killCount === "" ? 0 : parseInt(killCount);
    if (isNaN(killCountValue)) {
      toast({ title: "Error", description: "Please enter a valid kill count", variant: "destructive" });
      return;
    }

    onAddWeapon({ name: weaponName, category, subCategory, rank: rankValue, killCount: killCountValue, exclusive });

    // Persist current form state (keep fields populated)
    localStorage.setItem("customWeaponCategory",    category);
    localStorage.setItem("customWeaponSubCategory", subCategory);
    localStorage.setItem("customWeaponAllowNoRank", allowNoRank.toString());
    localStorage.setItem("customWeaponExclusive",   exclusive.toString());
    localStorage.setItem("customWeaponName",        weaponName);
    localStorage.setItem("customWeaponRank",        rank);
    localStorage.setItem("customWeaponKillCount",   killCount);

    toast({
      title: "Success",
      description: `${weaponName} ${exclusive ? "[E.U.]" : rankValue !== null ? `(Rank ${rankValue})` : "(No Rank)"} — ${killCountValue} kills — added!`,
    });

    setWeaponName("");
    setRank("");
    setKillCount("");
    localStorage.removeItem("customWeaponName");
    localStorage.removeItem("customWeaponRank");
    localStorage.removeItem("customWeaponKillCount");
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Plus className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
        <h2
          className="font-rajdhani font-bold text-xl"
          style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}
        >
          Create Custom Weapon
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={handleCategoryChange}>
            <SelectTrigger data-testid="select-category">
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
          <Select value={subCategory} onValueChange={(v) => setSubCategory(v as SubCategory)}>
            <SelectTrigger data-testid="select-subcategory">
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
          <Label>Weapon Name</Label>
          <Input
            placeholder="Enter weapon name"
            value={weaponName}
            onChange={(e) => setWeaponName(e.target.value)}
            data-testid="input-weapon-name"
          />
        </div>

        <div className="space-y-2">
          <Label>Rank (leave empty for No Rank)</Label>
          <Input
            type="number"
            placeholder={exclusive ? "E.U. weapons have no rank" : "Enter rank"}
            disabled={exclusive}
            value={rank}
            onChange={(e) => setRank(e.target.value)}
            min="0"
            data-testid="input-weapon-rank"
          />
        </div>

        <div className="space-y-2">
          <Label>Kill Count (defaults to 0)</Label>
          <Input
            type="number"
            placeholder="0"
            value={killCount}
            onChange={(e) => setKillCount(e.target.value)}
            min="0"
            data-testid="input-weapon-kill-count"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="no-rank-switch">Allow No Rank Weapons</Label>
          <Switch
            id="no-rank-switch"
            checked={allowNoRank}
            onCheckedChange={setAllowNoRank}
            data-testid="switch-allow-no-rank"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="exclusive-switch">Exclusive Unlock [E.U.]</Label>
            <p className="text-xs text-muted-foreground">Case-only weapon, never locked by rank</p>
          </div>
          <Switch
            id="exclusive-switch"
            checked={exclusive}
            onCheckedChange={(v) => {
              setExclusive(v);
              if (v) setRank("");
            }}
            data-testid="switch-exclusive-unlock"
          />
        </div>

        <Button type="submit" className="w-full" data-testid="button-add-weapon">
          <Plus className="w-4 h-4 mr-2" />
          Add Weapon
        </Button>
      </form>
    </Card>
  );
}

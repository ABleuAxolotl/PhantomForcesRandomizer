import { z } from "zod";

export const categories = ["Primary", "Secondary", "Melee", "Grenade"] as const;
export type Category = typeof categories[number];

export const subCategories = {
  Primary: ["ASSAULT RIFLE", "BATTLE RIFLE", "CARBINE", "SHOTGUN", "PDW", "DMR", "LMG", "SNIPER RIFLE"],
  Secondary: ["PISTOL", "MACHINE PISTOL", "REVOLVER", "OTHER"],
  Melee: ["ONE HAND BLADE", "TWO HAND BLADE", "ONE HAND BLUNT", "TWO HAND BLUNT"],
  Grenade: ["FRAGMENTATION", "HIGH EXPLOSIVE", "IMPACT"],
} as const;

export type SubCategory = 
  | typeof subCategories.Primary[number]
  | typeof subCategories.Secondary[number]
  | typeof subCategories.Melee[number]
  | typeof subCategories.Grenade[number];

export const subCategoryColors: Record<string, string> = {
  "ASSAULT RIFLE": "hsl(0 85% 60%)",
  "BATTLE RIFLE": "hsl(25 90% 55%)",
  "CARBINE": "hsl(50 90% 55%)",
  "SHOTGUN": "hsl(120 70% 50%)",
  "PDW": "hsl(180 85% 55%)",
  "DMR": "hsl(220 80% 60%)",
  "LMG": "hsl(280 75% 60%)",
  "SNIPER RIFLE": "hsl(320 85% 65%)",
  "PISTOL": "hsl(0 85% 60%)",
  "MACHINE PISTOL": "hsl(50 90% 55%)",
  "REVOLVER": "hsl(120 70% 50%)",
  "OTHER": "hsl(220 80% 60%)",
  "ONE HAND BLADE": "hsl(0 85% 60%)",
  "TWO HAND BLADE": "hsl(50 90% 55%)",
  "ONE HAND BLUNT": "hsl(120 70% 50%)",
  "TWO HAND BLUNT": "hsl(220 80% 60%)",
  "FRAGMENTATION": "hsl(0 85% 60%)",
  "HIGH EXPLOSIVE": "hsl(50 90% 55%)",
  "IMPACT": "hsl(220 80% 60%)",
};

export interface Weapon {
  id: string;
  name: string;
  category: Category;
  subCategory: SubCategory;
  rank: number | null;
  killCount?: number | null;
  killCountGoal?: number | null;
  isCustom?: boolean;
  isSelected?: boolean;
  /** Exclusive Unlock [E.U.]: only obtainable from cases, so it is never locked by rank */
  exclusive?: boolean;
}

export const weaponSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(categories),
  subCategory: z.string(),
  rank: z.number().nullable(),
  killCount: z.number().nullable().optional(),
  killCountGoal: z.number().nullable().optional(),
  isCustom: z.boolean().optional(),
  isSelected: z.boolean().optional(),
  exclusive: z.boolean().optional(),
});

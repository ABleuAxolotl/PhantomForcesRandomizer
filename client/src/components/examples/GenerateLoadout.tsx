import GenerateLoadout from "../GenerateLoadout";

export default function GenerateLoadoutExample() {
  const weapons = [
    {
      id: "1",
      name: "M4A1",
      category: "Primary" as const,
      subCategory: "ASSAULT RIFLE" as const,
      rank: 0,
      isSelected: true,
    },
    {
      id: "2",
      name: "AK47",
      category: "Primary" as const,
      subCategory: "ASSAULT RIFLE" as const,
      rank: 12,
      isSelected: true,
    },
    {
      id: "3",
      name: "M9",
      category: "Secondary" as const,
      subCategory: "PISTOL" as const,
      rank: 0,
      isSelected: true,
    },
    {
      id: "4",
      name: "Knife",
      category: "Melee" as const,
      subCategory: "ONE HAND BLADE" as const,
      rank: null,
      isSelected: true,
    },
    {
      id: "5",
      name: "Frag Grenade",
      category: "Grenade" as const,
      subCategory: "FRAGMENTATION" as const,
      rank: null,
      isSelected: true,
    },
  ];

  return (
    <div className="p-8 bg-background">
      <GenerateLoadout weapons={weapons} />
    </div>
  );
}

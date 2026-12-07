import WeaponCategory from "../WeaponCategory";

export default function WeaponCategoryExample() {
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
      isSelected: false,
    },
    {
      id: "3",
      name: "SCAR-H",
      category: "Primary" as const,
      subCategory: "BATTLE RIFLE" as const,
      rank: 40,
      isSelected: true,
    },
    {
      id: "4",
      name: "M9",
      category: "Secondary" as const,
      subCategory: "PISTOL" as const,
      rank: 0,
      isSelected: true,
    },
  ];

  return (
    <div className="p-8 bg-background">
      <WeaponCategory
        weapons={weapons}
        onToggleSelect={(id) => console.log("Toggle:", id)}
        onRemove={(id) => console.log("Remove:", id)}
        onSelectAllSubCategory={(cat, sub) => console.log("Select all:", cat, sub)}
        onUnselectAllSubCategory={(cat, sub) => console.log("Unselect all:", cat, sub)}
        onRemoveAllSubCategory={(cat, sub) => console.log("Remove all:", cat, sub)}
      />
    </div>
  );
}

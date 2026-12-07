import SubCategorySection from "../SubCategorySection";

export default function SubCategorySectionExample() {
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
      name: "SCAR-L",
      category: "Primary" as const,
      subCategory: "ASSAULT RIFLE" as const,
      rank: 16,
      isSelected: true,
    },
  ];

  return (
    <div className="p-8 bg-background">
      <SubCategorySection
        subCategory="ASSAULT RIFLE"
        weapons={weapons}
        onToggleSelect={(id) => console.log("Toggle:", id)}
        onRemove={(id) => console.log("Remove:", id)}
        onSelectAll={() => console.log("Select all")}
        onUnselectAll={() => console.log("Unselect all")}
        onRemoveAll={() => console.log("Remove all")}
      />
    </div>
  );
}

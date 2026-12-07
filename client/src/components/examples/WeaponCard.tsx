import WeaponCard from "../WeaponCard";

export default function WeaponCardExample() {
  return (
    <div className="space-y-4 p-8 bg-background">
      <WeaponCard
        weapon={{
          id: "1",
          name: "M4A1",
          category: "Primary",
          subCategory: "ASSAULT RIFLE",
          rank: 0,
          isSelected: false,
        }}
        onToggleSelect={(id) => console.log("Toggle select:", id)}
        onRemove={(id) => console.log("Remove:", id)}
      />
      <WeaponCard
        weapon={{
          id: "2",
          name: "AK47",
          category: "Primary",
          subCategory: "ASSAULT RIFLE",
          rank: 12,
          isSelected: true,
        }}
        onToggleSelect={(id) => console.log("Toggle select:", id)}
        onRemove={(id) => console.log("Remove:", id)}
      />
      <WeaponCard
        weapon={{
          id: "3",
          name: "BFG 50",
          category: "Primary",
          subCategory: "SNIPER RIFLE",
          rank: 65,
          isSelected: false,
        }}
        isLocked={true}
        onUnlock={(id) => console.log("Unlock:", id)}
        onRemove={(id) => console.log("Remove:", id)}
      />
    </div>
  );
}

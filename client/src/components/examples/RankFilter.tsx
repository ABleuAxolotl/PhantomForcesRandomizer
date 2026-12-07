import { useState } from "react";
import RankFilter from "../RankFilter";

export default function RankFilterExample() {
  const [currentRank, setCurrentRank] = useState<number | null>(12);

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
      name: "SCAR-L",
      category: "Primary" as const,
      subCategory: "ASSAULT RIFLE" as const,
      rank: 16,
      isSelected: true,
    },
  ];

  return (
    <div className="p-8 bg-background max-w-4xl">
      <RankFilter
        currentRank={currentRank}
        onRankChange={setCurrentRank}
        weapons={weapons}
      />
    </div>
  );
}

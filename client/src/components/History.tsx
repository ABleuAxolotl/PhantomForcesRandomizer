import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History as HistoryIcon, Trash2, Zap } from "lucide-react";
import { type Weapon, subCategoryColors } from "@shared/weaponSchema";

interface HistoryEntry {
  id: string;
  timestamp: number;
  weapons: Weapon[];
}

interface HistoryProps {
  onSelectWeapon?: (weapon: Weapon) => void;
}

export default function History({ onSelectWeapon }: HistoryProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const loadHistory = () => {
      const stored = localStorage.getItem("loadoutHistory");
      if (stored) {
        try {
          setHistory(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse history:", e);
        }
      }
    };
    loadHistory();
    // GenerateLoadout fires this event whenever it saves a new roll
    window.addEventListener("loadoutHistoryUpdated", loadHistory);
    return () => window.removeEventListener("loadoutHistoryUpdated", loadHistory);
  }, []);

  const handleClearAll = () => {
    setHistory([]);
    localStorage.setItem("loadoutHistory", JSON.stringify([]));
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
          <h2
            className="font-rajdhani font-bold text-xl"
            style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}
          >
            History
          </h2>
        </div>
        {history.length > 0 && (
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearAll}
            data-testid="button-clear-history"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="font-rajdhani text-lg">No loadout history yet</p>
          <p className="text-sm mt-2">Generate loadouts to see them here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-primary/30 p-4 space-y-3"
              data-testid={`history-entry-${entry.id}`}
            >
              <div className="text-xs text-muted-foreground font-rajdhani">
                {formatDate(entry.timestamp)}
              </div>
              <div className="flex flex-wrap gap-4 justify-center">
                {entry.weapons.map((weapon, index) => {
                  const color = weapon.subCategory
                    ? subCategoryColors[weapon.subCategory] || "hsl(220 80% 60%)"
                    : "hsl(220 80% 60%)";

                  return (
                    <div
                      key={index}
                      className="rounded-lg border-2 p-4 space-y-3 text-center w-52"
                      style={{
                        borderColor: color,
                        boxShadow: `0 0 15px ${color}40`,
                      }}
                      data-testid={`history-weapon-${entry.id}-${index}`}
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                          Category
                        </div>
                        <div className="font-rajdhani font-bold text-base">
                          {weapon.category}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                          Sub-Category
                        </div>
                        <div
                          className="font-rajdhani font-bold text-sm uppercase tracking-wide"
                          style={{ color }}
                        >
                          {weapon.subCategory}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
                          Weapon
                        </div>
                        <div
                          className="font-rajdhani font-bold text-lg"
                          style={{ color }}
                        >
                          {weapon.name}
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <div
                          className="flex items-center justify-center w-10 h-10 rounded-full border-2"
                          style={{
                            borderColor: color,
                            backgroundColor: "black",
                            boxShadow: `0 0 10px ${color}40`,
                          }}
                        >
                          <span className={`font-rajdhani font-bold ${weapon.exclusive ? "text-[10px]" : "text-base"}`} style={{ color }}>
                            {weapon.exclusive ? "E.U." : weapon.rank !== null ? weapon.rank : "-"}
                          </span>
                        </div>
                      </div>

                      {/* Set Kill Count button — only shown when callback is provided */}
                      {onSelectWeapon && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full gap-1.5 font-rajdhani text-xs"
                          style={{
                            borderColor: `${color}60`,
                            color,
                          }}
                          onClick={() => onSelectWeapon(weapon)}
                          data-testid={`history-weapon-set-kill-${entry.id}-${index}`}
                        >
                          <Zap className="w-3 h-3" />
                          Set Kill Count
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

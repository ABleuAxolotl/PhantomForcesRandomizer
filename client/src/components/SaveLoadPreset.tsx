import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Upload, Trash2 } from "lucide-react";
import { type Weapon } from "@shared/weaponSchema";
import { useToast } from "@/hooks/use-toast";

interface SaveLoadPresetProps {
  weapons: Weapon[];
  onLoadPreset: (weaponSelections: Record<string, boolean>) => void;
}

interface Preset {
  id: string;
  name: string;
  timestamp: number;
  selections: Record<string, boolean>;
}

export default function SaveLoadPreset({ weapons, onLoadPreset }: SaveLoadPresetProps) {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetName, setPresetName] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const stored = localStorage.getItem("weaponPresets");
    if (stored) {
      try {
        setPresets(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse presets:", e);
      }
    }
  }, []);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a preset name",
        variant: "destructive",
      });
      return;
    }

    const selections: Record<string, boolean> = {};
    weapons.forEach((weapon) => {
      selections[weapon.id] = weapon.isSelected ?? true;
    });

    const newPreset: Preset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      timestamp: Date.now(),
      selections,
    };

    const updated = [...presets, newPreset];
    setPresets(updated);
    localStorage.setItem("weaponPresets", JSON.stringify(updated));

    toast({
      title: "Success",
      description: `Preset "${presetName}" has been saved!`,
    });

    setPresetName("");
  };

  const handleLoadPreset = (preset: Preset) => {
    onLoadPreset(preset.selections);
    toast({
      title: "Success",
      description: `Preset "${preset.name}" has been loaded!`,
    });
  };

  const handleDeletePreset = (presetId: string) => {
    const updated = presets.filter((p) => p.id !== presetId);
    setPresets(updated);
    localStorage.setItem("weaponPresets", JSON.stringify(updated));
    toast({
      title: "Success",
      description: "Preset has been deleted",
    });
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Save className="w-5 h-5" style={{ filter: "drop-shadow(0 0 4px currentColor)" }} />
        <h2 className="font-rajdhani font-bold text-xl" style={{ textShadow: "0 0 10px rgba(147, 51, 234, 0.5)" }}>
          Save/Load Preset
        </h2>
      </div>

      <form onSubmit={handleSavePreset} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="preset-name">Preset Name</Label>
          <Input
            id="preset-name"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Enter preset name..."
            data-testid="input-preset-name"
          />
        </div>
        <Button type="submit" className="w-full" data-testid="button-save-preset">
          <Save className="w-4 h-4 mr-2" />
          Save Current Selections
        </Button>
      </form>

      <div className="border-t pt-4">
        <h3 className="font-rajdhani font-semibold text-lg mb-4">Saved Presets</h3>
        {presets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="font-rajdhani">No saved presets yet</p>
            <p className="text-sm mt-2">Save your weapon selections to quickly load them later</p>
          </div>
        ) : (
          <div className="space-y-3">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="flex items-center justify-between p-3 rounded-lg border border-primary/30 hover-elevate"
                data-testid={`preset-${preset.id}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-rajdhani font-semibold truncate">{preset.name}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(preset.timestamp)}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {Object.values(preset.selections).filter(Boolean).length} weapons selected
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleLoadPreset(preset)}
                    data-testid={`button-load-${preset.id}`}
                  >
                    <Upload className="w-4 h-4 mr-1" />
                    Load
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeletePreset(preset.id)}
                    data-testid={`button-delete-${preset.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

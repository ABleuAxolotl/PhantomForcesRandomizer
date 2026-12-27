import { Trash2, Lock, LockOpen, Pencil, Check, X, Zap } from "lucide-react";
import { useState } from "react";
import { type Weapon, subCategoryColors } from "@shared/weaponSchema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WeaponCardProps {
  weapon: Weapon;
  isLocked?: boolean;
  onToggleSelect?: (weaponId: string) => void;
  onRemove?: (weaponId: string) => void;
  onUnlock?: (weaponId: string) => void;
  onEdit?: (weaponId: string, name: string, rank: number | null, killCount: number | null) => void;
  onSetKillCount?: (weapon: Weapon) => void;
  disabled?: boolean;
}

export default function WeaponCard({
  weapon,
  isLocked = false,
  onToggleSelect,
  onRemove,
  onUnlock,
  onEdit,
  onSetKillCount,
  disabled = false,
}: WeaponCardProps) {
  const [isHoveringLock, setIsHoveringLock] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(weapon.name);
  const [editRank, setEditRank] = useState(weapon.rank !== null ? String(weapon.rank) : "");
  const [editKillCount, setEditKillCount] = useState(weapon.killCount != null ? String(weapon.killCount) : "");

  const color = subCategoryColors[weapon.subCategory] || "hsl(220 80% 60%)";
  const isSelected = weapon.isSelected ?? false;

  const handleCardClick = () => {
    if (!disabled && !isLocked && !isEditing && onToggleSelect) {
      onToggleSelect(weapon.id);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemove) onRemove(weapon.id);
  };

  const handleUnlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUnlock) onUnlock(weapon.id);
  };

  const handleSetKillCount = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSetKillCount?.(weapon);
  };

  const handleEditStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditName(weapon.name);
    setEditRank(weapon.rank !== null ? String(weapon.rank) : "");
    setEditKillCount(weapon.killCount != null ? String(weapon.killCount) : "");
    setIsEditing(true);
  };

  const handleEditConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    const trimmed = editName.trim();
    if (!trimmed) return;
    const rankVal = editRank === "" ? null : parseInt(editRank);
    if (rankVal !== null && isNaN(rankVal)) return;
    const killVal = editKillCount === "" ? null : parseInt(editKillCount);
    if (killVal !== null && (isNaN(killVal) || killVal < 0)) return;
    if (onEdit) onEdit(weapon.id, trimmed, rankVal, killVal);
    setIsEditing(false);
  };

  const handleEditCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(false);
  };

  return (
    <div
      className={`relative rounded-lg border-2 p-4 transition-all duration-200 ${
        disabled ? "opacity-50 cursor-not-allowed" : isEditing ? "cursor-default" : "cursor-pointer"
      } ${isLocked && !isHoveringLock ? "blur-sm" : ""} ${
        !isLocked && !isEditing ? "hover:scale-105" : ""
      }`}
      style={{
        backgroundColor: isSelected && !isLocked ? color : "transparent",
        borderColor: isSelected && !isLocked ? color : color,
        boxShadow: `0 0 15px ${color}40`,
      }}
      onClick={handleCardClick}
      data-testid={`card-weapon-${weapon.id}`}
    >
      {isEditing ? (
        <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Weapon name"
            className="h-8 text-sm font-rajdhani font-bold"
            autoFocus
            data-testid={`input-edit-name-${weapon.id}`}
          />
          <Input
            type="number"
            value={editRank}
            onChange={(e) => setEditRank(e.target.value)}
            placeholder="Rank (empty = no rank)"
            className="h-8 text-sm"
            min="0"
            data-testid={`input-edit-rank-${weapon.id}`}
          />
          <Input
            type="number"
            value={editKillCount}
            onChange={(e) => setEditKillCount(e.target.value)}
            placeholder="Kill count (empty = none)"
            className="h-8 text-sm"
            min="0"
            data-testid={`input-edit-killcount-${weapon.id}`}
          />
          <div className="flex gap-2 justify-end">
            <Button size="icon" variant="ghost" onClick={handleEditConfirm} data-testid={`button-confirm-edit-${weapon.id}`}>
              <Check className="w-4 h-4 text-green-500" />
            </Button>
            <Button size="icon" variant="ghost" onClick={handleEditCancel} data-testid={`button-cancel-edit-${weapon.id}`}>
              <X className="w-4 h-4 text-red-400" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <div className="relative z-20 flex gap-2 flex-shrink-0">
            <div
              className="flex items-center justify-center w-10 h-10 rounded-full border-2"
              style={{
                borderColor: color,
                backgroundColor: isSelected && !isLocked ? "black" : "transparent",
                boxShadow: `0 0 10px ${color}40`,
              }}
              data-testid={`text-rank-${weapon.id}`}
            >
              <span className={`font-rajdhani font-bold ${weapon.exclusive ? "text-[10px]" : "text-base"}`} style={{ color }}>
                {weapon.exclusive ? "E.U." : weapon.rank !== null ? weapon.rank : "-"}
              </span>
            </div>
            {weapon.killCount !== undefined && weapon.killCount !== null && (
              onSetKillCount ? (
                <button
                  type="button"
                  className="flex items-center justify-center w-10 h-10 rounded-md border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  style={{
                    borderColor: color,
                    backgroundColor: isSelected && !isLocked ? "black" : "transparent",
                    boxShadow: `0 0 10px ${color}40`,
                  }}
                  onClick={handleSetKillCount}
                  aria-label={`Set kill count for ${weapon.name}`}
                  title="Set kill count"
                  data-testid={`text-kills-${weapon.id}`}
                >
                  <span className="font-rajdhani font-bold text-xs" style={{ color }}>
                    {weapon.killCount}
                  </span>
                </button>
              ) : (
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-md border-2"
                  style={{
                    borderColor: color,
                    backgroundColor: isSelected && !isLocked ? "black" : "transparent",
                    boxShadow: `0 0 10px ${color}40`,
                  }}
                  data-testid={`text-kills-${weapon.id}`}
                >
                  <span className="font-rajdhani font-bold text-xs" style={{ color }}>
                    {weapon.killCount}
                  </span>
                </div>
              )
            )}
          </div>

          <div className="flex-1 text-center min-w-0">
            <h3
              className="font-rajdhani font-bold text-lg truncate"
              style={{
                color: isSelected && !isLocked ? "black" : color,
                textShadow: !isSelected || isLocked ? `0 0 10px ${color}` : "none",
              }}
              data-testid={`text-name-${weapon.id}`}
            >
              {weapon.name}
            </h3>
          </div>

          <div className="relative z-20 flex gap-1 flex-shrink-0">
            {onSetKillCount && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleSetKillCount}
                disabled={disabled}
                className="h-8 gap-1 px-2 text-xs"
                aria-label={`Set kills for ${weapon.name}`}
                title="Set kills"
                data-testid={`button-set-kills-${weapon.id}`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Set kills</span>
              </Button>
            )}
            {onEdit && (
              <Button
                size="icon"
                variant="ghost"
                onClick={handleEditStart}
                disabled={disabled || isLocked}
                data-testid={`button-edit-${weapon.id}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={handleRemove}
              disabled={disabled || isLocked}
              data-testid={`button-remove-${weapon.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {isLocked && (
        <div
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <button
            type="button"
            className="pointer-events-auto rounded-full bg-background/80 p-2"
            onMouseEnter={() => setIsHoveringLock(true)}
            onMouseLeave={() => setIsHoveringLock(false)}
            onClick={handleUnlock}
            aria-label={`Unlock ${weapon.name}`}
            data-testid={`button-lock-${weapon.id}`}
          >
            {isHoveringLock ? (
              <LockOpen className="w-10 h-10 text-green-500" />
            ) : (
              <Lock className="w-10 h-10 text-red-500" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}

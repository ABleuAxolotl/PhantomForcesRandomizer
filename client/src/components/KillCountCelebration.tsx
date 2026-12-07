import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, LayoutGroup, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { Trophy, Zap, ArrowUp } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { type Weapon, subCategoryColors } from "@shared/weaponSchema";

export interface KillCountUpdate {
  weapon: Weapon;
  oldKills: number | null;
  newKills: number | null;
}

interface Props {
  weapons: Weapon[];
  update: KillCountUpdate | null;
  onClose: () => void;
}

const MEDAL_COLORS = ["hsl(45 95% 55%)", "hsl(210 15% 70%)", "hsl(25 80% 50%)"];
const ITEM_H = 52;
const GAP = 5;
const ROW = ITEM_H + GAP;
const VISIBLE = 7;
const COUNT_MS = 2500;
const REDUCED_COUNT_MS = 600;
const HOLD_MS = 1250;
const MIN_SWAP_MS = 80;
const MAX_SWAP_MS = 250;
const MIN_RESTART_MS = 160;
const DROPPED_FRAME_MS = 125;
const FADE_MS = 150;
const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

type Phase = "counting" | "settled";

type RankedItem = {
  id: string;
  name: string;
  subCategory: string;
  kills: number;
  isMain: boolean;
  tieOffset?: number;
};

interface AnimationRun {
  update: KillCountUpdate | null;
  durationMs: number;
  key: number;
}

interface LeaderboardRowProps {
  id: string;
  name: string;
  subCategory: string;
  kills: number;
  rankNumber: number;
  position: number;
  rowColor: string;
  medalColor: string | null;
  isMain: boolean;
  isRising: boolean;
  pulseVersion: number;
  swapDurationMs: number;
  waveDelay: number;
  animatedKills: number;
  maxKills: number;
  fallbackMode: boolean;
}

function withAlpha(color: string, alpha: number) {
  return color.startsWith("hsl(") ? color.replace(")", " / " + alpha + ")") : color;
}

function countEase(progress: number) {
  if (progress < 0.1) {
    const t = progress / 0.1;
    return 0.05 * t * t;
  }
  if (progress < 0.9) return 0.05 + 0.9 * ((progress - 0.1) / 0.8);
  const t = (progress - 0.9) / 0.1;
  return 0.95 + 0.05 * (2 * t - t * t);
}

function rankWeapons(items: RankedItem[]) {
  // Stable offsets let equal-kill items pass one at a time as the live count rises.
  const groups = new Map<number, RankedItem[]>();
  items.filter((item) => !item.isMain).forEach((item) => {
    const group = groups.get(item.kills) ?? [];
    group.push(item);
    groups.set(item.kills, group);
  });

  const prepared = items.map((item) => {
    if (item.isMain) return { ...item, tieOffset: 0 };
    const group = groups.get(item.kills) ?? [];
    const order = [...group]
      .sort((a, b) => a.id.localeCompare(b.id))
      .findIndex((groupItem) => groupItem.id === item.id);
    const step = Math.min(0.16, 0.8 / Math.max(1, group.length));
    return { ...item, tieOffset: (order + 1) * step };
  });

  return prepared.sort((a, b) => {
    const aScore = a.kills + (a.tieOffset ?? 0);
    const bScore = b.kills + (b.tieOffset ?? 0);
    if (bScore !== aScore) return bScore - aScore;
    return a.id.localeCompare(b.id);
  });
}

function moveMainToRank(items: RankedItem[], rank: number) {
  const currentRank = items.findIndex((item) => item.isMain);
  if (currentRank < 0 || currentRank === rank) return items;

  const moved = [...items];
  const [mainItem] = moved.splice(currentRank, 1);
  moved.splice(rank, 0, mainItem);
  return moved;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

const LeaderboardRow = memo(function LeaderboardRow({
  id,
  name,
  subCategory,
  kills,
  rankNumber,
  position,
  rowColor,
  medalColor,
  isMain,
  isRising,
  pulseVersion,
  swapDurationMs,
  waveDelay,
  animatedKills,
  maxKills,
  fallbackMode,
}: LeaderboardRowProps) {
  const controls = useAnimationControls();
  const wasMainRef = useRef(isMain);
  const lastPulseRef = useRef(pulseVersion);

  useEffect(() => {
    if (pulseVersion < lastPulseRef.current) lastPulseRef.current = pulseVersion;

    const becameMain = !wasMainRef.current && isMain;
    if (becameMain) {
      controls.set({ scale: 1, y: 0 });
      lastPulseRef.current = pulseVersion;
    } else if (isMain && pulseVersion > lastPulseRef.current && !fallbackMode) {
      lastPulseRef.current = pulseVersion;
      controls.start({
        scale: [1, 1.07, 1],
        y: [0, -5, 0],
        transition: {
          duration: swapDurationMs / 1000,
          times: [0, 0.2, 1],
          ease: "easeOut",
        },
      });
    } else if (!isMain || fallbackMode) {
      controls.set({ scale: 1, y: 0 });
      lastPulseRef.current = pulseVersion;
    }

    wasMainRef.current = isMain;
  }, [controls, fallbackMode, isMain, pulseVersion, swapDurationMs]);

  const displayedKills = isMain ? animatedKills : kills;
  const progressFraction = Math.max(0.03, Math.min(1, displayedKills / maxKills));
  const rowStyle: CSSProperties = {
    position: "absolute",
    top: position * ROW,
    left: 0,
    right: 0,
    height: ITEM_H,
    zIndex: isMain && isRising ? 30 : 1,
  };
  const layoutSeconds = swapDurationMs / 1000;

  return (
    <motion.div
      layout={fallbackMode ? false : "position"}
      layoutId={fallbackMode ? undefined : `kill-count-row-${id}`}
      initial={false}
      animate={controls}
      transition={{
        layout: {
          duration: fallbackMode ? 0 : layoutSeconds,
          ease: MOTION_EASE,
          delay: fallbackMode ? 0 : waveDelay,
        },
      }}
      style={rowStyle}
      data-testid={`row-celebration-${id}`}
    >
      <div
        className="flex items-center gap-3 rounded-lg px-3 h-full"
        style={isMain
          ? { border: "1px solid hsl(var(--border))", backgroundColor: withAlpha(rowColor, 0.08) }
          : { border: "1px solid " + withAlpha(rowColor, 0.15), backgroundColor: medalColor ? withAlpha(rowColor, 0.05) : "transparent" }}
      >
        <div
          className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full border font-rajdhani font-bold text-xs"
          style={{
            borderColor: medalColor ?? withAlpha(rowColor, 0.3),
            color: medalColor ?? "hsl(var(--muted-foreground))",
            boxShadow: medalColor && !isMain ? "0 0 8px " + withAlpha(medalColor, 0.4) : undefined,
          }}
        >
          {rankNumber}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-rajdhani font-bold text-sm truncate" style={{ color: rowColor }}>
              {name}
            </span>
            {isMain && (
              <span
                className="font-rajdhani text-[10px] px-1.5 rounded"
                style={{ color: rowColor, backgroundColor: withAlpha(rowColor, 0.1) }}
              >
                YOU
              </span>
            )}
            <span className="font-rajdhani text-[10px] uppercase tracking-wider text-muted-foreground ml-auto">
              {subCategory}
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: withAlpha(rowColor, 0.12) }}>
            <div
              className="h-full rounded-full"
              style={{
                width: "100%",
                transform: `scaleX(${progressFraction})`,
                transformOrigin: "left center",
                backgroundColor: medalColor ?? rowColor,
                boxShadow: isMain ? undefined : "0 0 5px " + (medalColor ?? rowColor),
              }}
            />
          </div>
        </div>

        <div
          className="flex-shrink-0 min-w-[3.5rem] text-right font-rajdhani font-bold text-lg tabular-nums"
          style={{ color: medalColor ?? rowColor }}
        >
          {displayedKills.toLocaleString()}
        </div>
      </div>
    </motion.div>
  );
});

export default function KillCountCelebration({ weapons, update, onClose }: Props) {
  const prefersReducedMotion = useReducedMotion() === true;
  const [animation, setAnimation] = useState<AnimationRun>({ update, durationMs: COUNT_MS, key: 0 });
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("counting");
  const [windowStart, setWindowStart] = useState(0);
  const [displayRank, setDisplayRank] = useState(0);
  const [swapDurationMs, setSwapDurationMs] = useState(160);
  const [rankPulseVersion, setRankPulseVersion] = useState(0);
  const [isMainRising, setIsMainRising] = useState(false);
  const [didDropFrames, setDidDropFrames] = useState(false);

  const frameRef = useRef<number | null>(null);
  const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const riseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCloseRef = useRef(onClose);
  const phaseRef = useRef<Phase>("counting");
  const lastIncomingUpdateRef = useRef(update);
  const activeUpdateRef = useRef(update);
  const animationStartedAtRef = useRef(0);
  const animatedKillsRef = useRef(update?.oldKills ?? 0);
  const trackedUpdateRef = useRef<KillCountUpdate | null>(null);
  const lastDisplayRankRef = useRef<number | null>(null);
  const lastSwapRankRef = useRef<number | null>(null);
  const targetRankRef = useRef(0);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (update === lastIncomingUpdateRef.current) return;
    lastIncomingUpdateRef.current = update;

    if (!update) {
      activeUpdateRef.current = null;
      animationStartedAtRef.current = 0;
      setAnimation((current) => ({ ...current, update: null }));
      return;
    }

    const previous = activeUpdateRef.current;
    const mergeRepeat = previous?.weapon.id === update.weapon.id && phaseRef.current === "counting";
    const baseDuration = prefersReducedMotion ? REDUCED_COUNT_MS : COUNT_MS;
    const nextUpdate = mergeRepeat
      ? { ...update, oldKills: animatedKillsRef.current }
      : update;
    const durationMs = mergeRepeat
      ? Math.max(MIN_RESTART_MS, baseDuration - (performance.now() - animationStartedAtRef.current))
      : baseDuration;

    if (!mergeRepeat) animationStartedAtRef.current = performance.now();
    activeUpdateRef.current = nextUpdate;
    setAnimation((current) => ({ update: nextUpdate, durationMs, key: current.key + 1 }));
  }, [prefersReducedMotion, update]);

  const activeUpdate = animation.update;
  const otherTracked = useMemo(
    () => weapons.filter((weapon) => weapon.killCount != null && weapon.id !== activeUpdate?.weapon.id),
    [weapons, activeUpdate?.weapon.id],
  );
  const oldKills = activeUpdate?.oldKills ?? 0;
  const newKills = activeUpdate?.newKills ?? 0;

  const startItems = useMemo(() => rankWeapons([
    ...otherTracked.map((weapon) => ({
      id: weapon.id,
      name: weapon.name,
      subCategory: weapon.subCategory,
      kills: weapon.killCount ?? 0,
      isMain: false,
    })),
    ...(activeUpdate ? [{
      id: activeUpdate.weapon.id,
      name: activeUpdate.weapon.name,
      subCategory: activeUpdate.weapon.subCategory,
      kills: oldKills,
      isMain: true,
    }] : []),
  ]), [otherTracked, activeUpdate, oldKills]);

  const finalItems = useMemo(() => rankWeapons([
    ...otherTracked.map((weapon) => ({
      id: weapon.id,
      name: weapon.name,
      subCategory: weapon.subCategory,
      kills: weapon.killCount ?? 0,
      isMain: false,
    })),
    ...(activeUpdate ? [{
      id: activeUpdate.weapon.id,
      name: activeUpdate.weapon.name,
      subCategory: activeUpdate.weapon.subCategory,
      kills: newKills,
      isMain: true,
    }] : []),
  ]), [otherTracked, activeUpdate, newKills]);

  const startRank = Math.max(0, startItems.findIndex((item) => item.isMain));
  const finalRank = Math.max(0, finalItems.findIndex((item) => item.isMain));
  const total = finalItems.length;
  const maxKills = Math.max(1, ...finalItems.map((item) => item.kills), oldKills);
  const easedProgress = countEase(progress);
  const animatedKillsExact = oldKills + (newKills - oldKills) * easedProgress;
  const animatedKills = Math.round(animatedKillsExact);
  const liveItems = useMemo(() => rankWeapons([
    ...otherTracked.map((weapon) => ({
      id: weapon.id,
      name: weapon.name,
      subCategory: weapon.subCategory,
      kills: weapon.killCount ?? 0,
      isMain: false,
    })),
    ...(activeUpdate ? [{
      id: activeUpdate.weapon.id,
      name: activeUpdate.weapon.name,
      subCategory: activeUpdate.weapon.subCategory,
      kills: animatedKillsExact,
      isMain: true,
    }] : []),
  ]), [otherTracked, activeUpdate, animatedKillsExact]);

  const liveRank = clamp(liveItems.findIndex((item) => item.isMain), 0, Math.max(0, total - 1));
  targetRankRef.current = liveRank;
  animatedKillsRef.current = animatedKills;

  const maxWindowStart = Math.max(0, total - VISIBLE);
  const isLargeJump = Math.abs(finalRank - startRank) > 8;
  const fallbackMode = prefersReducedMotion || didDropFrames;
  const displayedItems = useMemo(
    () => moveMainToRank(didDropFrames ? finalItems : liveItems, displayRank),
    [didDropFrames, displayRank, finalItems, liveItems],
  );
  const layerKey = didDropFrames
    ? `dropped-${animation.key}`
    : prefersReducedMotion
      ? `reduced-${animation.key}-${displayRank}`
      : "live";
  const color = subCategoryColors[activeUpdate?.weapon.subCategory ?? ""] || "hsl(220 80% 60%)";
  const improving = finalRank < startRank;

  useLayoutEffect(() => {
    if (!activeUpdate) {
      trackedUpdateRef.current = null;
      lastDisplayRankRef.current = null;
      return;
    }
    if (trackedUpdateRef.current === activeUpdate) return;

    trackedUpdateRef.current = activeUpdate;
    lastDisplayRankRef.current = startRank;
    lastSwapRankRef.current = null;
    setDisplayRank(startRank);
    setWindowStart(clamp(startRank - Math.floor(VISIBLE / 2), 0, maxWindowStart));
    setRankPulseVersion(0);
    setIsMainRising(false);
    if (stepRef.current) clearTimeout(stepRef.current);
    if (riseRef.current) clearTimeout(riseRef.current);
  }, [activeUpdate, maxWindowStart, startRank]);

  useLayoutEffect(() => {
    if (!activeUpdate) return;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (holdRef.current) clearTimeout(holdRef.current);

    setProgress(0);
    setPhase("counting");
    phaseRef.current = "counting";
    setDidDropFrames(false);

    const startedAt = performance.now();
    if (animationStartedAtRef.current === 0) animationStartedAtRef.current = startedAt;
    const duration = Math.max(1, animation.durationMs);
    let lastFrameAt = startedAt;

    const finish = () => {
      frameRef.current = null;
      setProgress(1);
      phaseRef.current = "settled";
      setPhase("settled");
      holdRef.current = setTimeout(() => onCloseRef.current(), HOLD_MS);
    };

    const tick = (now: number) => {
      const frameGap = now - lastFrameAt;
      lastFrameAt = now;
      if (!prefersReducedMotion && frameGap > DROPPED_FRAME_MS) {
        setDidDropFrames(true);
        finish();
        return;
      }

      const next = Math.min(1, (now - startedAt) / duration);
      setProgress(next);
      if (next < 1) frameRef.current = requestAnimationFrame(tick);
      else finish();
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      if (holdRef.current) clearTimeout(holdRef.current);
    };
  }, [activeUpdate, animation.durationMs, prefersReducedMotion]);

  useEffect(() => {
    if (!activeUpdate) return;

    if (fallbackMode || isLargeJump) {
      if (stepRef.current) {
        clearTimeout(stepRef.current);
        stepRef.current = null;
      }
      if (lastSwapRankRef.current !== liveRank) {
        lastSwapRankRef.current = liveRank;
        const remainingSteps = Math.max(1, Math.abs(finalRank - liveRank));
        const remainingMs = animation.durationMs * (1 - progress);
        const nextDuration = clamp(remainingMs / remainingSteps, MIN_SWAP_MS, MAX_SWAP_MS);
        setSwapDurationMs((current) => current === nextDuration ? current : nextDuration);
      }
      setDisplayRank(liveRank);
      return;
    }

    if (displayRank === liveRank) {
      if (stepRef.current) {
        clearTimeout(stepRef.current);
        stepRef.current = null;
      }
      return;
    }
    if (stepRef.current) return;

    const remainingSteps = Math.max(1, Math.abs(finalRank - displayRank));
    const remainingMs = animation.durationMs * (1 - progress);
    const stepMs = clamp(remainingMs / remainingSteps, MIN_SWAP_MS, MAX_SWAP_MS);
    lastSwapRankRef.current = liveRank;
    setSwapDurationMs((current) => current === stepMs ? current : stepMs);
    stepRef.current = setTimeout(() => {
      stepRef.current = null;
      setDisplayRank((current) => {
        const target = targetRankRef.current;
        if (current === target) return current;
        return clamp(current + Math.sign(target - current), 0, Math.max(0, total - 1));
      });
    }, stepMs);
  }, [activeUpdate, animation.durationMs, displayRank, fallbackMode, finalRank, isLargeJump, liveRank, progress, total]);

  useEffect(() => {
    if (!activeUpdate || lastDisplayRankRef.current === null || displayRank === lastDisplayRankRef.current) return;
    lastDisplayRankRef.current = displayRank;
    if (fallbackMode) return;

    setRankPulseVersion((version) => version + 1);
    setIsMainRising(true);
    if (riseRef.current) clearTimeout(riseRef.current);
    riseRef.current = setTimeout(() => setIsMainRising(false), swapDurationMs + 60);
  }, [activeUpdate, displayRank, fallbackMode, swapDurationMs]);

  const maxWindow = Math.max(0, total - VISIBLE);
  useEffect(() => {
    if (!activeUpdate) return;
    setWindowStart((current) => {
      const currentStart = clamp(current, 0, maxWindow);
      const topBuffer = 2;
      const bottomBuffer = VISIBLE - 3;

      if (displayRank < currentStart + topBuffer) {
        return clamp(displayRank - topBuffer, 0, maxWindow);
      }
      if (displayRank > currentStart + bottomBuffer) {
        return clamp(displayRank - bottomBuffer, 0, maxWindow);
      }
      return currentStart;
    });
  }, [activeUpdate, displayRank, maxWindow]);

  if (!activeUpdate) return null;

  const trackHeight = Math.min(total, VISIBLE) * ROW;
  const countValue = animatedKills.toLocaleString();
  const finalPositionReached = displayRank === finalRank;

  return (
    <Dialog open={!!update} onOpenChange={(open) => !open && onCloseRef.current()}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-none">
        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid " + withAlpha(color, 0.2) }}>
          <div
            className="p-5 text-center space-y-2"
            style={{
              background: "radial-gradient(ellipse at 50% 0%, " + withAlpha(color, 0.15) + " 0%, hsl(var(--card)) 72%)",
              borderTop: "1px solid " + withAlpha(color, 0.2),
            }}
          >
            <div className="flex items-center justify-center gap-2">
              <Zap className="w-4 h-4" style={{ color }} />
              <span className="font-rajdhani text-xs uppercase tracking-widest text-muted-foreground">Kill Count Updated</span>
              <Zap className="w-4 h-4" style={{ color }} />
            </div>
            <div className="font-rajdhani font-bold text-2xl" style={{ color, textShadow: "0 0 14px " + withAlpha(color, 0.55) }}>
              {activeUpdate.weapon.name}
            </div>
            <div className="font-rajdhani text-xs uppercase tracking-wider text-muted-foreground">
              {activeUpdate.weapon.subCategory}
            </div>
            <div className="flex items-end justify-center gap-2 pt-1">
              {oldKills !== newKills && (
                <span className="font-rajdhani font-bold text-2xl tabular-nums line-through opacity-35" style={{ color }}>
                  {oldKills.toLocaleString()}
                </span>
              )}
              <span
                className="font-rajdhani font-bold tabular-nums"
                style={{ color, textShadow: "0 0 18px " + withAlpha(color, 0.6), fontSize: "3.75rem", lineHeight: 1 }}
                data-testid="celebration-count"
              >
                {countValue}
              </span>
              <span className="font-rajdhani text-sm text-muted-foreground pb-2 uppercase tracking-wider">kills</span>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              {improving && phase === "counting" && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ backgroundColor: withAlpha(color, 0.1) }}>
                  <ArrowUp className="w-3 h-3" style={{ color }} />
                  <span className="font-rajdhani text-xs font-bold" style={{ color }}>RANK UP</span>
                </span>
              )}
              {phase === "settled" && finalPositionReached && (
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" style={{ color: displayRank < 3 ? MEDAL_COLORS[displayRank] : "hsl(var(--muted-foreground))" }} />
                  <span className="font-rajdhani font-bold text-sm" style={{ color: displayRank < 3 ? MEDAL_COLORS[displayRank] : "hsl(var(--muted-foreground))" }}>
                    #{displayRank + 1} on the leaderboard
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4" style={{ background: "hsl(var(--card))" }}>
            <div className="rounded-lg p-3 mb-3" style={{ background: withAlpha(color, 0.06), border: "1px solid " + withAlpha(color, 0.12) }}>
              <div className="flex items-center justify-between font-rajdhani text-xs uppercase tracking-wider text-muted-foreground">
                <span>Live position <b className="text-foreground">#{displayRank + 1}</b></span>
                <span>{total} weapons tracked</span>
              </div>
              <div className="h-1.5 rounded-full mt-2 overflow-hidden" style={{ background: withAlpha(color, 0.12) }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: (total > 1 ? ((total - displayRank) / total) * 100 : 100) + "%",
                    background: "linear-gradient(90deg, " + withAlpha(color, 0.4) + ", " + color + ")",
                  }}
                />
              </div>
              <div className="flex items-center justify-between mt-2 font-rajdhani text-[10px] uppercase tracking-wider">
                <span className="text-muted-foreground">Start <b className="text-foreground">#{startRank + 1}</b></span>
                <span className="text-muted-foreground">
                  {improving ? "Overtaking " + (startRank - finalRank) + " weapons" : "Position locked"}
                </span>
                <span className="text-muted-foreground">Now <b className="text-foreground">#{displayRank + 1}</b></span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 mb-3">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              <span className="font-rajdhani text-xs text-muted-foreground uppercase tracking-wider">Live rankings</span>
              <span className="ml-auto font-rajdhani text-xs text-muted-foreground">#{displayRank + 1} / {total}</span>
            </div>

            <LayoutGroup id="kill-count-leaderboard">
              <div className="relative" style={{ overflow: "hidden", height: trackHeight + 10 }}>
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={layerKey}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: fallbackMode ? FADE_MS / 1000 : 0 }}
                    style={{ position: "absolute", inset: 0 }}
                  >
                    <motion.div
                      animate={{ y: -windowStart * ROW }}
                      transition={{ duration: fallbackMode ? 0 : swapDurationMs / 1000, ease: MOTION_EASE }}
                      style={{ position: "relative", height: total * ROW, margin: "5px 4px 0" }}
                    >
                      {displayedItems.map((item, rankIndex) => {
                        const isMain = item.isMain;
                        const rowColor = isMain
                          ? color
                          : subCategoryColors[item.subCategory] || "hsl(220 80% 60%)";
                        const medalColor = rankIndex < 3 ? MEDAL_COLORS[rankIndex] : null;
                        const startIndex = startItems.findIndex((startItem) => startItem.id === item.id);
                        const waveDelay = isLargeJump && !isMain
                          ? Math.min(0.05, Math.abs(startIndex - startRank) * 0.006)
                          : 0;

                        return (
                          <LeaderboardRow
                            key={item.id}
                            id={item.id}
                            name={item.name}
                            subCategory={item.subCategory}
                            kills={item.kills}
                            rankNumber={rankIndex + 1}
                            position={rankIndex}
                            rowColor={rowColor}
                            medalColor={medalColor}
                            isMain={isMain}
                            isRising={isMainRising}
                            pulseVersion={rankPulseVersion}
                            swapDurationMs={swapDurationMs}
                            waveDelay={waveDelay}
                            animatedKills={isMain ? animatedKills : 0}
                            maxKills={maxKills}
                            fallbackMode={fallbackMode}
                          />
                        );
                      })}
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </LayoutGroup>

            <div className="flex items-center justify-between border-t mt-3 pt-3 font-rajdhani text-[10px] uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Rank follows count
              </span>
              <span>{phase === "settled" && finalPositionReached ? "Settled" : "Counting"}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

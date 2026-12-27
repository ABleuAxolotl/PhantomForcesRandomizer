import { useState, useEffect, useRef } from "react";
import { Activity, Crosshair, Dices, Download, Gauge, RefreshCw, SlidersHorizontal, Target, Upload } from "lucide-react";
import RankFilter from "@/components/RankFilter";
import CreateCustomWeapon from "@/components/CreateCustomWeapon";
import KillCount from "@/components/KillCount";
import GenerateLoadout from "@/components/GenerateLoadout";
import WeaponCategory from "@/components/WeaponCategory";
import History from "@/components/History";
import SaveLoadPreset from "@/components/SaveLoadPreset";
import Leaderboard from "@/components/Leaderboard";
import KillCountCelebration, { type KillCountUpdate } from "@/components/KillCountCelebration";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type Weapon, type Category, type SubCategory, subCategories } from "@shared/weaponSchema";
import { initialWeapons, mergeDefaultWeapons } from "@/lib/weaponData";

// Every weapon starts at 0 kills (never "no kill count")
const withZeroKills = (list: Weapon[]): Weapon[] =>
  list.map((w) => ({ ...w, killCount: w.killCount ?? 0 }));

type MainTab = "play" | "weapons" | "setup";
const MAIN_TABS: MainTab[] = ["play", "weapons", "setup"];

export default function Home() {
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [currentRank, setCurrentRank] = useState<number | null>(null);
  const [unlockedWeapons, setUnlockedWeapons] = useState<Set<string>>(new Set());
  const [killCountPrefill, setKillCountPrefill] = useState<{ weapon: Weapon; ts: number } | null>(null);
  const [killCountUpdate, setKillCountUpdate] = useState<KillCountUpdate | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const [mainTab, setMainTab] = useState<MainTab>(() => {
    try {
      const saved = localStorage.getItem("mainTab") as MainTab | null;
      return saved && MAIN_TABS.includes(saved) ? saved : "play";
    } catch {
      return "play";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("mainTab", mainTab);
    } catch {
      /* ignore */
    }
  }, [mainTab]);

  useEffect(() => {
    const saved = localStorage.getItem("weapons");
    if (saved) {
      const parsed: Weapon[] = JSON.parse(saved);
      const sanitized = parsed.map((w) => {
        if (!w.subCategory) {
          const fallback = subCategories[w.category]?.[0] as SubCategory;
          return { ...w, subCategory: fallback };
        }
        return w;
      });
      setWeapons(withZeroKills(mergeDefaultWeapons(sanitized)));
    } else {
      setWeapons(withZeroKills(initialWeapons));
    }

    const savedRank = localStorage.getItem("currentRank");
    if (savedRank) setCurrentRank(parseInt(savedRank));

    const savedUnlocked = localStorage.getItem("unlockedWeapons");
    if (savedUnlocked) setUnlockedWeapons(new Set(JSON.parse(savedUnlocked)));
  }, []);

  useEffect(() => {
    if (weapons.length > 0) localStorage.setItem("weapons", JSON.stringify(weapons));
  }, [weapons]);

  useEffect(() => {
    if (currentRank !== null) {
      localStorage.setItem("currentRank", currentRank.toString());
    } else {
      localStorage.removeItem("currentRank");
    }
  }, [currentRank]);

  useEffect(() => {
    localStorage.setItem("unlockedWeapons", JSON.stringify(Array.from(unlockedWeapons)));
  }, [unlockedWeapons]);

  // --- Stats ---
  const selectedCount = weapons.filter((w) => w.isSelected).length;
  const weaponsWithKills = weapons.filter((w) => (w.killCount ?? 0) > 0);
  const totalKills = weaponsWithKills.reduce((sum, w) => sum + (w.killCount ?? 0), 0);
  const avgKills = weaponsWithKills.length > 0 ? Math.round(totalKills / weaponsWithKills.length) : 0;

  // --- Handlers ---
  const handleToggleSelect = (weaponId: string) => {
    setWeapons((prev) => prev.map((w) => w.id === weaponId ? { ...w, isSelected: !w.isSelected } : w));
  };

  const handleRemove = (weaponId: string) => {
    setWeapons((prev) => prev.filter((w) => w.id !== weaponId));
  };

  const handleEditWeapon = (weaponId: string, name: string, rank: number | null, killCount: number | null) => {
    setWeapons((prev) =>
      prev.map((w) => w.id === weaponId ? { ...w, name, rank, killCount: killCount ?? 0 } : w)
    );
  };

  const handleSelectAllSubCategory = (category: Category, subCategory: string) => {
    setWeapons((prev) =>
      prev.map((w) =>
        w.category === category && w.subCategory === subCategory ? { ...w, isSelected: true } : w
      )
    );
  };

  const handleUnselectAllSubCategory = (category: Category, subCategory: string) => {
    setWeapons((prev) =>
      prev.map((w) =>
        w.category === category && w.subCategory === subCategory ? { ...w, isSelected: false } : w
      )
    );
  };

  const handleRemoveAllSubCategory = (category: Category, subCategory: string) => {
    setWeapons((prev) => prev.filter((w) => !(w.category === category && w.subCategory === subCategory)));
  };

  const handleAddWeapon = (newWeapon: {
    name: string;
    category: Category;
    subCategory: string;
    rank: number | null;
    killCount: number | null;
    exclusive?: boolean;
  }) => {
    const weapon: Weapon = {
      id: Date.now().toString(),
      name: newWeapon.name,
      category: newWeapon.category,
      subCategory: newWeapon.subCategory as any,
      rank: newWeapon.exclusive ? null : newWeapon.rank,
      exclusive: newWeapon.exclusive ? true : undefined,
      isCustom: true,
      isSelected: true,
      killCount: newWeapon.killCount ?? 0,
    };
    setWeapons((prev) => {
      const updated = [...prev, weapon];
      return updated.sort((a, b) => {
        if (a.rank === null && b.rank === null) return 0;
        if (a.rank === null) return -1;
        if (b.rank === null) return 1;
        return a.rank - b.rank;
      });
    });
  };

  const handleRankChange = (rank: number | null) => {
    setCurrentRank(rank);
    setUnlockedWeapons(new Set());
  };

  const handleUnlock = (weaponId: string) => {
    setUnlockedWeapons((prev) => new Set([...Array.from(prev), weaponId]));
  };

  const handleLoadPreset = (selections: Record<string, boolean>) => {
    setWeapons((prev) => prev.map((w) => ({ ...w, isSelected: selections[w.id] ?? true })));
  };

  const handleSelectGeneratedWeapon = (weapon: Weapon) => {
    // The kill count form lives on the Play tab, so jump to it
    setMainTab("play");
    setKillCountPrefill({ weapon, ts: Date.now() });
  };

  const handleAddKillCount = (newWeapon: {
    name: string;
    category: Category;
    subCategory: string;
    killCount: number | null;
  }) => {
    // Capture the existing weapon before updating so we know the old kill count
    const existing = weapons.find(
      (w) =>
        w.name === newWeapon.name &&
        w.category === newWeapon.category &&
        w.subCategory === (newWeapon.subCategory as any)
    );

    setWeapons((prev) =>
      prev.map((w) =>
        w.name === newWeapon.name &&
        w.category === newWeapon.category &&
        w.subCategory === (newWeapon.subCategory as any)
          ? { ...w, killCount: newWeapon.killCount ?? 0 }
          : w
      )
    );

    // Only show celebration when a numeric kill count is being set
    if (existing && newWeapon.killCount !== null) {
      setKillCountUpdate({
        weapon: { ...existing, killCount: newWeapon.killCount },
        oldKills: existing.killCount ?? 0,
        newKills: newWeapon.killCount,
      });
    }
  };

  const handleResetAllKills = () => {
    setWeapons((prev) =>
      prev.map((w) => ({ ...w, killCount: 0 }))
    );
  };

  const handleLoadDefaults = () => {
    const defaults = withZeroKills(initialWeapons);
    setWeapons(defaults);
    localStorage.setItem("weapons", JSON.stringify(defaults));
  };

  // --- Export ---
  const handleExport = () => {
    const data = JSON.stringify(weapons, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "phantom-forces-weapons.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Import ---
  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed: Weapon[] = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(parsed)) throw new Error("Not an array");
        const sanitized = parsed.map((w) => ({
          ...w,
          subCategory: w.subCategory || (subCategories[w.category]?.[0] as SubCategory),
        }));
        setWeapons(withZeroKills(sanitized));
      } catch {
        alert("Invalid file — could not import weapons.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const stats = [
    { label: "Total Weapons", value: weapons.length, icon: Crosshair, tone: "cyan" },
    { label: "In Pool", value: selectedCount, icon: Target, tone: "violet" },
    { label: "Total Kills", value: totalKills.toLocaleString(), icon: Activity, tone: "pink" },
    { label: "Avg Kills", value: weaponsWithKills.length > 0 ? avgKills.toLocaleString() : "—", icon: Gauge, tone: "amber" },
  ];

  return (
    <main className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="brand-lockup">
            <div className="brand-mark"><Crosshair className="h-6 w-6" /></div>
            <div>
              <div className="eyebrow"><span className="status-dot" /> PERSONAL LOADOUT LAB</div>
              <h1 className="brand-title">PHANTOM <span>FORCES</span></h1>
              <p className="brand-subtitle">WEAPON RANDOMIZER <span className="brand-divider">/</span> COMMAND CENTER</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="header-status"><Activity className="h-3.5 w-3.5" /> LOCAL PROFILE <b>ONLINE</b></div>
            <div className="action-buttons">
              <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5" data-testid="button-export">
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
              <Button variant="outline" size="sm" onClick={handleImportClick} className="gap-1.5" data-testid="button-import">
                <Upload className="w-3.5 h-3.5" /> Import
              </Button>
            </div>
            <input ref={importInputRef} type="file" accept=".json" className="hidden" onChange={handleImportFile} />
          </div>
        </header>

        <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as MainTab)} className="w-full">
          <TabsList className="main-tabs primary-tabs grid w-full grid-cols-3">
            <TabsTrigger value="play" className="gap-2" data-testid="tab-main-play">
              <Dices className="hidden h-4 w-4 sm:block" /> Play
            </TabsTrigger>
            <TabsTrigger value="weapons" className="gap-2" data-testid="tab-main-weapons">
              <Crosshair className="hidden h-4 w-4 sm:block" /> Weapons
            </TabsTrigger>
            <TabsTrigger value="setup" className="gap-2" data-testid="tab-main-setup">
              <SlidersHorizontal className="hidden h-4 w-4 sm:block" /> Setup
            </TabsTrigger>
          </TabsList>

          {weapons.length > 0 && (
            <section className="stats-grid main-stats" aria-label="Arsenal overview">
              {stats.map((s) => {
                const StatIcon = s.icon;
                return (
                  <Card key={s.label} className={"stat-card stat-" + s.tone}>
                    <div className="stat-icon"><StatIcon className="h-4 w-4" /></div>
                    <div className="stat-copy">
                      <div className="stat-value">{s.value}</div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                    <span className="stat-sheen" />
                  </Card>
                );
              })}
            </section>
          )}

          {weapons.length === 0 && (
            <Card className="empty-state">
              <div className="empty-icon"><Crosshair className="h-7 w-7" /></div>
              <div><p className="font-rajdhani text-xl font-semibold">No weapons loaded yet.</p><p className="mt-1 text-sm text-muted-foreground">Start with the default Phantom Forces arsenal.</p></div>
              <Button onClick={handleLoadDefaults} className="gap-2" data-testid="button-load-defaults"><RefreshCw className="w-4 h-4" /> Load Defaults</Button>
            </Card>
          )}

          {/* ---------- PLAY (generate + tracking) ---------- */}
          <TabsContent value="play" forceMount className="main-panel data-[state=inactive]:hidden">
            <section className="page-section">
              <div className="section-heading">
                <div><span className="section-kicker">TACTICAL LOADOUT SYSTEM <span>01</span></span><h2>Build your next match.</h2></div>
                <p>Roll a loadout from your pool.</p>
              </div>
              <div data-testid="section-generate-loadout"><GenerateLoadout weapons={weapons} currentRank={currentRank} unlockedWeapons={unlockedWeapons} onSelectWeapon={handleSelectGeneratedWeapon} /></div>
            </section>

            <section className="page-section">
              <div className="section-heading">
                <div><span className="section-kicker">LIVE TRACKING <span>02</span></span><h2>Keep your run moving</h2></div>
                <p>Update kills and watch your real rank settle into place.</p>
              </div>
              <div className="surface-grid">
                <div data-testid="section-kill-count"><KillCount weapons={weapons} onAddKillCount={handleAddKillCount} prefill={killCountPrefill} onResetAllKills={handleResetAllKills} /></div>
                <div data-testid="section-leaderboard"><Leaderboard weapons={weapons} /></div>
              </div>
            </section>

            <section className="page-section">
              <div data-testid="section-history"><History onSelectWeapon={handleSelectGeneratedWeapon} /></div>
            </section>
          </TabsContent>

          {/* ---------- WEAPONS ---------- */}
          <TabsContent value="weapons" forceMount className="main-panel data-[state=inactive]:hidden">
            <section className="page-section">
              <div className="section-heading">
                <div><span className="section-kicker">ARSENAL MANAGEMENT <span>03</span></span><h2>Manage your arsenal</h2></div>
                <p>Select, edit, unlock, and tune every weapon in your pool.</p>
              </div>
              <div data-testid="section-weapon-category">
                <WeaponCategory weapons={weapons} onToggleSelect={handleToggleSelect} onRemove={handleRemove} onEdit={handleEditWeapon} onSetKillCount={handleSelectGeneratedWeapon} onSelectAllSubCategory={handleSelectAllSubCategory} onUnselectAllSubCategory={handleUnselectAllSubCategory} onRemoveAllSubCategory={handleRemoveAllSubCategory} currentRank={currentRank} unlockedWeapons={unlockedWeapons} onUnlock={handleUnlock} />
              </div>
            </section>
          </TabsContent>

          {/* ---------- SETUP ---------- */}
          <TabsContent value="setup" forceMount className="main-panel data-[state=inactive]:hidden">
            <section className="page-section">
              <div className="section-heading">
                <div><span className="section-kicker">SETUP <span>04</span></span><h2>Shape your pool</h2></div>
                <p>Set your unlock rank, add custom weapons, and save selection presets.</p>
              </div>
              <div className="surface-grid">
                <div className="stack-gap">
                  <div data-testid="section-rank-filter"><RankFilter currentRank={currentRank} onRankChange={handleRankChange} weapons={weapons} /></div>
                  <div data-testid="section-preset"><SaveLoadPreset weapons={weapons} onLoadPreset={handleLoadPreset} /></div>
                </div>
                <div data-testid="section-create-custom"><CreateCustomWeapon onAddWeapon={handleAddWeapon} /></div>
              </div>
            </section>
          </TabsContent>
        </Tabs>

        <footer className="app-footer"><span><span className="pulse-dot" /> SYSTEM READY</span><span>PHANTOM FORCES / LOCAL LOADOUT DATA</span></footer>
        <KillCountCelebration weapons={weapons} update={killCountUpdate} onClose={() => setKillCountUpdate(null)} />
      </div>
    </main>
  );
}

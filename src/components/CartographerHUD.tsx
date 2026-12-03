import {
  Compass,
  Download,
  Hand,
  Mountain,
  Maximize2,
  ScrollText,
  Sparkles,
  Waves,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArcaneSlider } from "./controls/ArcaneSlider";
import { useWorldStore, type ToolTab } from "@/store/useWorldStore";
import { mapEngine } from "@/engine/MapEngine";

const RAIL_ITEMS: { id: ToolTab; label: string; icon: typeof Compass }[] = [
  { id: "genesis", label: "World Genesis", icon: Sparkles },
  { id: "sculpt", label: "Terraforming", icon: Mountain },
  { id: "atlas", label: "Atlas & Export", icon: ScrollText },
];

export function CartographerHUD() {
  const store = useWorldStore();

  return (
    <>
      {/* Top-Center Engraved Title Banner */}
      <header className="grimoire-panel pointer-events-auto fixed top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border px-5 py-2 backdrop-blur-md select-none">
        <Compass className="h-4 w-4 text-primary" />
        <h1 className="font-display text-sm font-semibold tracking-[0.2em] text-foreground uppercase">
          Contour Arcana
        </h1>
        <span className="rounded bg-primary/15 px-2 py-0.5 font-mono text-[11px] text-primary">
          Seed #{store.seed}
        </span>
      </header>

      {/* Left Floating Rail + Expandable Grimoire Drawer */}
      <div className="fixed top-4 left-4 z-20 flex items-start gap-2.5 select-none">
        {/* Icon Rail */}
        <nav className="grimoire-panel flex flex-col gap-1.5 rounded-xl border border-border p-1.5 backdrop-blur-md">
          {RAIL_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = store.activeTab === id;
            return (
              <Button
                key={id}
                variant={active ? "default" : "ghost"}
                size="icon"
                title={label}
                onClick={() => store.setActiveTab(id)}
                className={
                  active
                    ? "h-9 w-9 bg-primary text-primary-foreground shadow-[0_0_15px_rgba(245,158,11,0.35)]"
                    : "h-9 w-9 text-muted-foreground hover:text-primary"
                }
              >
                <Icon className="h-4 w-4" />
              </Button>
            );
          })}
        </nav>

        {/* Active Chapter Panel */}
        {store.activeTab && (
          <aside className="grimoire-panel flex max-h-[calc(100vh-2rem)] w-80 flex-col overflow-hidden rounded-xl border border-border backdrop-blur-md">
            {/* Chapter Header */}
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                {RAIL_ITEMS.find((i) => i.id === store.activeTab)?.label}
              </h2>
            </div>

            {/* Chapter Body */}
            <div className="flex flex-col gap-4 overflow-y-auto p-4">
              {store.activeTab === "genesis" && (
                <>
                  <Button
                    onClick={() => store.forgeNewWorld()}
                    className="w-full gap-2 font-display text-xs font-semibold tracking-widest uppercase shadow-[0_0_20px_rgba(245,158,11,0.25)]"
                  >
                    <WandSparkles className="h-4 w-4" />
                    Forge New Realm
                  </Button>

                  <Separator className="bg-border" />

                  <ArcaneSlider
                    label="Abyssal Tide (Sea Level)"
                    value={store.seaLevel}
                    min={0.1}
                    max={0.8}
                    step={0.01}
                    onChange={store.setSeaLevel}
                  />

                  <ArcaneSlider
                    label="Continent Scale"
                    value={store.frequency}
                    min={0.001}
                    max={0.02}
                    step={0.001}
                    formatValue={(v) => v.toFixed(3)}
                    onChange={store.setFrequency}
                  />

                  <ArcaneSlider
                    label="Coastline Fractals"
                    value={store.octaves}
                    min={1}
                    max={8}
                    step={1}
                    formatValue={(v) => `${v} oct`}
                    onChange={store.setOctaves}
                  />

                  <ArcaneSlider
                    label="Archipelago Falloff"
                    value={store.falloff}
                    min={0.0}
                    max={2.0}
                    step={0.05}
                    onChange={store.setFalloff}
                  />
                </>
              )}

              {store.activeTab === "sculpt" && (
                <>
                  {/* Mode Switcher */}
                  <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-border bg-background/60 p-1">
                    <Button
                      size="sm"
                      variant={store.brushMode === "raise" ? "default" : "ghost"}
                      onClick={() => store.setBrushMode("raise")}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Mountain className="h-3.5 w-3.5" /> Raise
                    </Button>
                    <Button
                      size="sm"
                      variant={store.brushMode === "lower" ? "default" : "ghost"}
                      onClick={() => store.setBrushMode("lower")}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Waves className="h-3.5 w-3.5" /> Carve
                    </Button>
                    <Button
                      size="sm"
                      variant={store.brushMode === "pan" ? "default" : "ghost"}
                      onClick={() => store.setBrushMode("pan")}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Hand className="h-3.5 w-3.5" /> Pan
                    </Button>
                  </div>

                  <Separator className="bg-border" />

                  <ArcaneSlider
                    label="Sigil Radius"
                    value={store.brushRadius}
                    min={5}
                    max={80}
                    step={1}
                    formatValue={(v) => `${v}px`}
                    onChange={store.setBrushRadius}
                  />

                  <ArcaneSlider
                    label="Earthshaker Force"
                    value={store.brushStrength}
                    min={0.01}
                    max={0.15}
                    step={0.01}
                    onChange={store.setBrushStrength}
                  />

                  <p className="rounded-md border border-border/60 bg-background/50 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                    Tip: Hold <kbd className="text-primary">Shift</kbd> while sculpting to invert
                    Raise/Carve, or middle-click drag to pan across the realm.
                  </p>
                </>
              )}

              {store.activeTab === "atlas" && (
                <>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-foreground/85">Realm Dimensions</span>
                    <Select
                      value={String(store.mapSize)}
                      onValueChange={(val) => {
                        if (val) store.setMapSize(Number(val));
                      }}
                    >
                      <SelectTrigger className="border-border bg-background/80 font-mono text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="512">512 × 512 (Skirmish)</SelectItem>
                        <SelectItem value="700">700 × 700 (Province)</SelectItem>
                        <SelectItem value="1024">1024 × 1024 (Kingdom)</SelectItem>
                        <SelectItem value="1400">1400 × 1400 (Continent)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator className="bg-border" />

                  <Button
                    variant="secondary"
                    onClick={() => mapEngine.exportPng(store.seed)}
                    className="w-full gap-2 border border-border font-display text-xs tracking-wider uppercase hover:border-primary/60"
                  >
                    <Download className="h-4 w-4 text-primary" />
                    Inscribe Parchment (PNG)
                  </Button>
                </>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom-Right Viewport Controls */}
      <div className="grimoire-panel fixed right-4 bottom-4 z-20 flex items-center gap-1 rounded-lg border border-border p-1 backdrop-blur-md">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => mapEngine.resetView()}
          title="Fit Realm to Screen"
          className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-primary"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Recenter
        </Button>
      </div>
    </>
  );
}

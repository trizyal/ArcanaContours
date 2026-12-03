import { create } from "zustand";
import { mapEngine } from "@/engine/MapEngine";

export type ToolTab = "genesis" | "sculpt" | "atlas";
export type BrushMode = "raise" | "lower" | "pan";

interface WorldState {
  activeTab: ToolTab | null; // null = collapsed grimoire drawer
  seed: number;
  mapSize: number;
  seaLevel: number;
  frequency: number;
  octaves: number;
  falloff: number;
  brushMode: BrushMode;
  brushRadius: number;
  brushStrength: number;

  setActiveTab: (tab: ToolTab | null) => void;
  forgeNewWorld: (customSeed?: number) => void;
  setMapSize: (size: number) => void;
  setSeaLevel: (val: number) => void;
  setFrequency: (val: number) => void;
  setOctaves: (val: number) => void;
  setFalloff: (val: number) => void;
  setBrushMode: (mode: BrushMode) => void;
  setBrushRadius: (val: number) => void;
  setBrushStrength: (val: number) => void;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  activeTab: "genesis",
  seed: Math.floor(Math.random() * 100_000),
  mapSize: 700,
  seaLevel: 0.45,
  frequency: 0.005,
  octaves: 5,
  falloff: 1.0,
  brushMode: "raise",
  brushRadius: 26,
  brushStrength: 0.03,

  setActiveTab: (tab) => set((s) => ({ activeTab: s.activeTab === tab ? null : tab })),

  forgeNewWorld: (customSeed) => {
    const seed = customSeed ?? Math.floor(Math.random() * 100_000);
    set({ seed });
    mapEngine.generate(seed);
  },

  setMapSize: (mapSize) => {
    const { seed, seaLevel } = get();
    set({ mapSize });
    mapEngine.resize(mapSize, seed, seaLevel);
  },

  setSeaLevel: (seaLevel) => {
    set({ seaLevel });
    mapEngine.setSeaLevel(seaLevel);
  },

  setFrequency: (frequency) => {
    const { octaves, falloff } = get();
    set({ frequency });
    mapEngine.setTerrainParams(frequency, octaves, falloff);
  },

  setOctaves: (octaves) => {
    const { frequency, falloff } = get();
    set({ octaves });
    mapEngine.setTerrainParams(frequency, octaves, falloff);
  },

  setFalloff: (falloff) => {
    const { frequency, octaves } = get();
    set({ falloff });
    mapEngine.setTerrainParams(frequency, octaves, falloff);
  },

  setBrushMode: (brushMode) => set({ brushMode }),
  setBrushRadius: (brushRadius) => set({ brushRadius }),
  setBrushStrength: (brushStrength) => set({ brushStrength }),
}));

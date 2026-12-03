# Arcana Contours

A client-side procedural fantasy map generator and terrain sculpting tool powered by **Rust + WebAssembly** and **React + Tailwind CSS**.

All terrain math, biome coloring, and brush sculpting run locally in WebAssembly linear memory with zero-copy rendering to an HTML5 `<canvas>`—no backend server required.

![Arcana Contours Image](docs/ac-main.png)

## Features

- **World Genesis:** Procedural terrain generation using Fractal Brownian Motion (`Fbm<Perlin>`) with live controls for **Sea Level**, **Continent Scale** (frequency), **Coastline Fractals** (octaves), and **Archipelago Falloff**, plus one-click random seed generation.
- **Interactive Terraforming:** Soft-falloff circular sculpt brush to **Raise** land or **Carve** ocean in real time, with adjustable radius, strength, live cursor preview ring, and `Shift`-to-invert.
- **Smooth Viewport Navigation:** Fullscreen canvas with cursor-anchored scroll-wheel zoom (`0.5×`–`16×`), Pan mode (or middle-click drag), and one-click recentering.
- **Atlas & Export:** Dynamically resize map grids (`512×512`, `700×700`, `1024×1024`, `1400×1400`) and export high-resolution PNG maps directly from the browser.
- **Fantasy Grimoire UI:** Collapsible dark-mode HUD built with `shadcn/ui` (`@base-ui/react`) and Tailwind CSS v4.

## Tech Stack

| Layer               | Technologies                                                                                            |
| :------------------ | :------------------------------------------------------------------------------------------------------ |
| **Terrain Engine**  | Rust, `wasm-bindgen`, `noise` (Perlin Fbm), `wasm-pack`                                                 |
| **Frontend & UI**   | React 19, TypeScript, Vite, Tailwind CSS v4, `shadcn/ui`, Lucide Icons                                  |
| **State & Canvas**  | Zustand (`useWorldStore`), decoupled `MapEngine` (zero-copy `Uint8ClampedArray` + offscreen `<canvas>`) |
| **Package Manager** | `pnpm`                                                                                                  |

## Prerequisites

Make sure the following tools are installed before running the project:

- [Node.js](https://nodejs.org/) & [pnpm](https://pnpm.io/)
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- [wasm-pack](https://rustwasm.github.io/wasm-pack/installer/) (`cargo install wasm-pack`)
- [cargo-watch](https://crates.io/crates/cargo-watch) (`cargo install cargo-watch`) — used for automatic Wasm rebuilds during development

## Getting Started

1. **Install frontend dependencies:**

   ```bash
   pnpm install
   ```

2. **Start the development server:**

   ```bash
   pnpm dev
   ```

This compiles the Rust crate (`contour/`) to WebAssembly in dev mode, then runs `cargo-watch` and `vite` concurrently so edits to either Rust or TypeScript reload automatically.

## Scripts

| Command           | Description                                                                        |
| ----------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`        | Builds dev Wasm, then watches Rust (`contour/src`) and runs Vite                   |
| `pnpm build`      | Compiles release Wasm, type-checks with `tsc`, and bundles static files to `dist/` |
| `pnpm preview`    | Serves the production `dist/` build locally                                        |
| `pnpm wasm:dev`   | Compiles `contour/` to `src/pkg/` in debug mode                                    |
| `pnpm wasm:build` | Compiles `contour/` to `src/pkg/` with release optimizations                       |

## Project Structure

```text
ArcanaContours/
├── contour/                     # Rust WebAssembly terrain engine
│   └── src/
│       ├── lib.rs               # WorldMap struct, Perlin Fbm generation & brush sculpting
│       └── biomes.rs            # Elevation-to-RGB biome color mapping
├── src/
│   ├── pkg/                     # Auto-generated wasm-pack output
│   ├── engine/
│   │   └── MapEngine.ts         # Zero-copy Wasm bridge, offscreen canvas, zoom/pan & PNG export
│   ├── store/
│   │   └── useWorldStore.ts     # Zustand store for world parameters and active tools
│   ├── components/
│   │   ├── ViewportCanvas.tsx   # Fullscreen canvas & live brush preview ring
│   │   ├── CartographerHUD.tsx  # Floating title bar, icon rail & collapsible tool panels
│   │   ├── controls/
│   │   │   └── ArcaneSlider.tsx # Reusable slider + value badge
│   │   └── ui/                  # shadcn/ui primitives
│   ├── lib/
│   │   └── utils.ts             # Tailwind class-merging helper (cn)
│   ├── App.tsx
│   ├── main.tsx
│   └── style.css                # Tailwind v4 & Obsidian/Gold fantasy theme tokens
├── index.html
├── vite.config.ts
└── package.json

```

## Controls

- **Left-click + Drag:** Raise land (or Carve ocean when Carve mode is active)
- **`Shift` + Drag:** Temporarily invert Raise / Carve
- **Mouse Wheel:** Zoom in/out anchored to the cursor
- **Middle-click + Drag** _(or Pan mode)_: Pan across the map

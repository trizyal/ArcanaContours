import init, { type InitOutput, WorldMap } from "../pkg/contour.js";

export class MapEngine {
  private wasm: InitOutput | null = null;
  private world: WorldMap | null = null;
  private viewportCanvas: HTMLCanvasElement | null = null;
  private viewportCtx: CanvasRenderingContext2D | null = null;

  private mapCanvas = document.createElement("canvas");
  private mapCtx = this.mapCanvas.getContext("2d")!;

  public mapSize = 700;
  private viewW = window.innerWidth;
  private viewH = window.innerHeight;
  private fitZoom = 1;
  public userZoom = 1;
  public zoom = 1;
  public offsetX = 0;
  public offsetY = 0;

  private readonly MIN_ZOOM = 0.5;
  private readonly MAX_ZOOM = 16;

  async init(canvas: HTMLCanvasElement, initialSize: number, seed: number) {
    this.viewportCanvas = canvas;
    this.viewportCtx = canvas.getContext("2d")!;
    this.mapSize = initialSize;
    this.mapCanvas.width = initialSize;
    this.mapCanvas.height = initialSize;

    if (!this.wasm) {
      this.wasm = await init();
    }

    this.world = new WorldMap(initialSize, initialSize, seed);
    this.computeFitTransform();
    this.render();
  }

  computeFitTransform() {
    if (!this.viewportCanvas) return;
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.viewportCanvas.width = this.viewW;
    this.viewportCanvas.height = this.viewH;

    this.fitZoom = Math.min(this.viewW, this.viewH) / this.mapSize;
    this.zoom = this.fitZoom * this.userZoom;
    const drawSize = this.mapSize * this.zoom;
    this.offsetX = (this.viewW - drawSize) / 2;
    this.offsetY = (this.viewH - drawSize) / 2;
  }

  resetView() {
    this.userZoom = 1;
    this.computeFitTransform();
    this.paintViewport();
  }

  zoomAt(vx: number, vy: number, deltaY: number) {
    const mapX = (vx - this.offsetX) / this.zoom;
    const mapY = (vy - this.offsetY) / this.zoom;

    const factor = Math.exp(-deltaY * 0.0012);
    this.userZoom = Math.min(this.MAX_ZOOM, Math.max(this.MIN_ZOOM, this.userZoom * factor));
    this.zoom = this.fitZoom * this.userZoom;

    this.offsetX = vx - mapX * this.zoom;
    this.offsetY = vy - mapY * this.zoom;
    this.paintViewport();
  }

  panBy(dx: number, dy: number) {
    this.offsetX += dx;
    this.offsetY += dy;
    this.paintViewport();
  }

  screenToMap(vx: number, vy: number) {
    return {
      x: Math.floor((vx - this.offsetX) / this.zoom),
      y: Math.floor((vy - this.offsetY) / this.zoom),
    };
  }

  generate(seed: number) {
    if (!this.world) return;
    this.world.generate(seed);
    this.render();
  }

  resize(newSize: number, seed: number, seaLevel: number) {
    if (!this.world) return;
    this.mapSize = newSize;
    this.mapCanvas.width = newSize;
    this.mapCanvas.height = newSize;
    this.world.resize(newSize, newSize, seed);
    this.world.set_sea_level(seaLevel);
    this.userZoom = 1;
    this.computeFitTransform();
    this.render();
  }

  setSeaLevel(level: number) {
    if (!this.world) return;
    this.world.set_sea_level(level);
    this.render();
  }

  setTerrainParams(frequency: number, octaves: number, falloff: number) {
    if (!this.world) return;
    this.world.set_terrain_params(frequency, octaves, falloff);
    this.render();
  }

  sculptAt(vx: number, vy: number, radius: number, delta: number) {
    if (!this.world) return;
    const { x, y } = this.screenToMap(vx, vy);
    if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) return;
    this.world.sculpt(x, y, radius, delta);
    this.render();
  }

  render() {
    if (!this.wasm || !this.world) return;
    const pixels = new Uint8ClampedArray(
      this.wasm.memory.buffer,
      this.world.pixels_ptr(),
      this.mapSize * this.mapSize * 4,
    );
    this.mapCtx.putImageData(new ImageData(pixels, this.mapSize, this.mapSize), 0, 0);
    this.paintViewport();
  }

  paintViewport() {
    if (!this.viewportCtx) return;
    this.viewportCtx.clearRect(0, 0, this.viewW, this.viewH);
    this.viewportCtx.imageSmoothingEnabled = this.zoom < 1;
    this.viewportCtx.drawImage(
      this.mapCanvas,
      this.offsetX,
      this.offsetY,
      this.mapSize * this.zoom,
      this.mapSize * this.zoom,
    );
  }

  exportPng(seed: number) {
    const link = document.createElement("a");
    link.download = `contour-arcana-seed-${seed}.png`;
    link.href = this.mapCanvas.toDataURL("image/png");
    link.click();
  }
}

export const mapEngine = new MapEngine();

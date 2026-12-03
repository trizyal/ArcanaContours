// src/App.tsx
import { ViewportCanvas } from "@/components/ViewportCanvas";
import { CartographerHUD } from "@/components/CartographerHUD";

export default function App() {
  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      <ViewportCanvas />
      <CartographerHUD />
    </div>
  );
}

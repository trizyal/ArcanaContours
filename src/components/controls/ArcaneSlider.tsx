import { Slider } from "@/components/ui/slider";

interface ArcaneSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
}

export function ArcaneSlider({
  label,
  value,
  min,
  max,
  step,
  formatValue = (v) => v.toFixed(2),
  onChange,
}: ArcaneSliderProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-foreground/85">{label}</span>
        <span className="rounded border border-border bg-background/80 px-2 py-0.5 font-mono text-[11px] text-primary">
          {formatValue(value)}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(val) => onChange(Array.isArray(val) ? val[0] : val)}
        className="cursor-pointer"
      />
    </div>
  );
}

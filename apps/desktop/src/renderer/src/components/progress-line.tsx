/** Thin progress line of a whole test; moves smoothly and only animates `transform` [U-27]. */
export function ProgressLine({ value, max, label }: { value: number; max: number; label: string }) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-0.5 shrink-0 overflow-hidden bg-border"
    >
      <div
        className="progress-fill h-full origin-left bg-brand"
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}

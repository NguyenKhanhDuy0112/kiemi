/** "Passed": a circle with a tick that draws itself once when the step finishes [U-27, U-07]. */
export function DrawnCheck({ className, label }: { className?: string; label: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label={label}
    >
      <circle cx="12" cy="12" r="10" />
      <path className="tick-draw" d="m7.5 12.5 3 3 6-6.5" pathLength={1} />
    </svg>
  );
}

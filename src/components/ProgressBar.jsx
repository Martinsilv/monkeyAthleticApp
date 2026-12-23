export default function ProgressBar({ percent, label, className = '', height = 'h-2.5' }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className={`${height} overflow-hidden rounded-[2px] bg-line ${className}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full bg-accent transition-[width] duration-700" style={{ width: `${Math.max(2, value)}%` }} />
    </div>
  );
}

// Signature element: a sun whose rays light up to show progress (0 to 1).
export default function Sun({ value = 1, size = 220, children }) {
  const n = 24, lit = Math.round(Math.min(1, Math.max(0, value)) * n);
  return (
    <div className="sun" style={{ width: size, height: size }}>
      <svg viewBox="-110 -110 220 220" aria-hidden="true">
        <defs>
          <radialGradient id="sunfill" cx="40%" cy="35%"><stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#ff8a5b" /></radialGradient>
        </defs>
        {Array.from({ length: n }, (_, i) => (
          <line key={i} x1="0" y1="-80" x2="0" y2="-100" transform={`rotate(${(i / n) * 360})`}
            className={i < lit ? 'ray on' : 'ray'} style={{ transitionDelay: `${i * 40}ms` }} />
        ))}
        <circle r="64" fill="url(#sunfill)" />
      </svg>
      <div className="sun-in">{children}</div>
    </div>
  );
}

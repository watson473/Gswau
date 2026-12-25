// The three small moving pictures above "what members get". Decoration only.
const beats = [
  30, 54, 78, 44, 90, 62, 36, 72, 96, 58, 40, 84, 66, 30, 74, 92, 50, 34, 68, 46, 80, 38,
];
const steps = [26, 38, 50, 64, 80, 96];

export function SoundBars() {
  return (
    <div aria-hidden="true" className="flex h-24 items-center gap-[5px]">
      {beats.map((h, i) => (
        <span
          key={i}
          className="home-beat block w-1.5 rounded-full bg-foreground"
          style={{ height: h, animationDelay: `${-((i * 37) % 11) / 10}s` }}
        />
      ))}
    </div>
  );
}

export function PlayRing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className="h-24 w-24">
      <circle cx="48" cy="48" r="40" fill="none" strokeWidth="7" className="stroke-border" />
      <circle
        cx="48"
        cy="48"
        r="40"
        fill="none"
        strokeWidth="7"
        strokeDasharray="251.3"
        transform="rotate(-90 48 48)"
        className="home-ring stroke-gold-fill"
      />
      <path d="M40 33L64 48L40 63Z" className="fill-foreground" />
    </svg>
  );
}

export function RisingPrices() {
  return (
    <div aria-hidden="true" className="flex h-24 items-end gap-2">
      {steps.map((h, i) => (
        <span
          key={h}
          className={`home-grow block w-6 ${i === steps.length - 1 ? "bg-gold-fill" : "bg-foreground"}`}
          style={{ height: h, animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </div>
  );
}

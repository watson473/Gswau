// The three small moving signs on the "what members get" photos. Decoration only.
const beats = [14, 24, 18, 28, 12];
const steps = [9, 15, 21, 28];

export function SoundBars() {
  return (
    <span aria-hidden="true" className="flex h-7 items-center gap-[3px]">
      {beats.map((h, i) => (
        <span
          key={i}
          className="home-beat block w-[3px] rounded-full bg-on-gold"
          style={{ height: h, animationDelay: `${-((i * 37) % 11) / 10}s` }}
        />
      ))}
    </span>
  );
}

export function PlayRing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" className="h-9 w-9">
      <circle
        cx="48"
        cy="48"
        r="40"
        fill="none"
        strokeWidth="6"
        className="stroke-on-gold opacity-25"
      />
      <circle
        cx="48"
        cy="48"
        r="40"
        fill="none"
        strokeWidth="6"
        strokeDasharray="251.3"
        transform="rotate(-90 48 48)"
        className="home-ring stroke-on-gold"
      />
      <path d="M39 31L67 48L39 65Z" className="fill-on-gold" />
    </svg>
  );
}

export function RisingPrices() {
  return (
    <span aria-hidden="true" className="flex h-7 items-end gap-[3px]">
      {steps.map((h, i) => (
        <span
          key={h}
          className="home-grow block w-[5px] rounded-[1px] bg-on-gold"
          style={{ height: h, animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  );
}

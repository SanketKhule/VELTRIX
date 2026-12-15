export function HeroHeadline() {
  return (
    <h1 className="mt-7 text-[clamp(2.7rem,6.6vw,5.9rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
      <span className="block overflow-hidden pb-[0.06em]">
        <span className="hero-line block">Engineering</span>
      </span>
      <span className="block overflow-hidden pb-[0.1em]">
        <span className="hero-line block [animation-delay:140ms]">
          the{" "}
          <span className="editorial aurora-text pr-[0.04em] text-[1.02em]">
            Extraordinary.
          </span>
        </span>
      </span>
    </h1>
  );
}

export function MarqueeStrip() {
  const phrase = "BESTSELLERS • FRESH DAILY • MADE TO ORDER • ";
  const repeatedPhrase = `${phrase}${phrase}${phrase}`;

  return (
    <div
      className="overflow-hidden border-y border-[#EAE3D8] bg-[#231F1D] py-2.5 text-[#FAF7F2]"
      aria-label="BESTSELLERS, FRESH DAILY, MADE TO ORDER"
    >
      <div className="marquee-track">
        <span className="whitespace-nowrap text-xs font-bold tracking-[0.14em] uppercase pr-2">
          {repeatedPhrase}
        </span>
        <span
          aria-hidden="true"
          className="whitespace-nowrap text-xs font-bold tracking-[0.14em] uppercase pr-2"
        >
          {repeatedPhrase}
        </span>
      </div>
    </div>
  );
}

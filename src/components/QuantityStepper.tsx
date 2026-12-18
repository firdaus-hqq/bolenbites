"use client";

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  onDecrement: () => void;
  onIncrement: () => void;
  itemLabel: string;
}

export function QuantityStepper({
  quantity,
  min = 1,
  onDecrement,
  onIncrement,
  itemLabel,
}: QuantityStepperProps) {
  const isAtMin = quantity <= min;

  return (
    <div
      className="inline-flex items-center gap-2"
      role="group"
      aria-label={`Atur jumlah ${itemLabel}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={isAtMin}
        aria-label={`Kurangi jumlah ${itemLabel}`}
        className={`h-11 w-11 inline-flex items-center justify-center rounded-[8px] border text-lg font-semibold leading-none transition-colors duration-100 ${
          isAtMin
            ? "border-[#EAE3D8] bg-[#FAF7F2] text-[#6E655E] opacity-55 cursor-not-allowed"
            : "border-[#8E8278] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#FAF7F2] active:bg-[#EAE3D8] cursor-pointer"
        }`}
      >
        -
      </button>

      <span
        className="min-w-[28px] text-center text-base font-bold text-[#231F1D] tabular-nums select-none"
        aria-live="polite"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Tambah jumlah ${itemLabel}`}
        className="h-11 w-11 inline-flex items-center justify-center rounded-[8px] border border-[#231F1D] bg-[#231F1D] text-lg font-semibold leading-none text-[#FFFFFF] hover:bg-[#3A3431] active:bg-[#231F1D] transition-colors duration-100 cursor-pointer"
      >
        +
      </button>
    </div>
  );
}

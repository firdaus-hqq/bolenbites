"use client";

interface HeaderBarProps {
  totalQuantity: number;
  onOpenCart: () => void;
}

export function HeaderBar({ totalQuantity, onOpenCart }: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2] border-b border-[#EAE3D8] px-4 py-2">
      <div className="flex items-center justify-between gap-2">
        <a
          href="#top"
          className="inline-flex min-h-[44px] items-center text-[16px] font-extrabold tracking-[-0.03em] text-[#231F1D] hover:text-[#8B4A2B] transition-colors"
        >
          BOLEN MINI-BITES
        </a>

        <nav aria-label="Navigasi utama" className="flex items-center gap-2">
          <a
            href="#katalog"
            className="inline-flex min-h-[44px] items-center px-2.5 text-sm font-semibold text-[#231F1D] hover:text-[#8B4A2B] rounded-[8px] transition-colors"
          >
            Menu
          </a>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang pesanan, ${totalQuantity} paket`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[#8E8278] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#231F1D] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
          >
            <span>Pesanan</span>
            <span className="inline-flex min-w-[22px] h-[22px] items-center justify-center rounded-[8px] bg-[#231F1D] px-1.5 text-xs font-bold text-[#FFFFFF] tabular-nums">
              {totalQuantity}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

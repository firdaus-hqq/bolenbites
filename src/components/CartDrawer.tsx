"use client";

import Image from "next/image";
import { useEffect } from "react";
import { CartItem, formatRupiah } from "@/lib/catalog";
import { QuantityStepper } from "./QuantityStepper";

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  subtotal,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#231F1D]/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-cart-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[440px] flex-col bg-[#FFFFFF] border-l border-[#EAE3D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAE3D8] px-4 py-3">
          <h2
            id="drawer-cart-title"
            className="text-base font-extrabold tracking-tight text-[#231F1D] uppercase"
          >
            Keranjang Pesanan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang pesanan"
            className="h-11 w-11 inline-flex items-center justify-center rounded-[8px] border border-[#8E8278] bg-[#FAF7F2] text-lg font-bold text-[#231F1D] hover:bg-[#EAE3D8] cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="rounded-[12px] border border-[#EAE3D8] bg-[#FAF7F2] p-5 text-center">
              <p className="text-sm font-semibold text-[#231F1D]">
                Keranjang pesanan masih kosong.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6E655E]">
                Pilih paket bolen dan varian rasa di katalog untuk memulai pre-order Batch 1.
              </p>
              <a
                href="#katalog"
                onClick={onClose}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#8B4A2B] px-4 text-sm font-bold text-[#FFFFFF] hover:bg-[#703A20]"
              >
                Lihat Paket Menu
              </a>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3 border-b border-[#EAE3D8] pb-4 last:border-b-0"
                >
                  <Image
                    src={item.imageSrc}
                    alt={item.productName}
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 shrink-0 rounded-[8px] border border-[#EAE3D8] bg-[#FAF7F2] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-snug text-[#231F1D]">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#6E655E]">
                      Varian: {item.flavor}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#231F1D] tabular-nums">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <QuantityStepper
                        quantity={item.quantity}
                        min={1}
                        onDecrement={() => onUpdateQuantity(item.key, -1)}
                        onIncrement={() => onUpdateQuantity(item.key, 1)}
                        itemLabel={`${item.productName} ${item.flavor}`}
                      />
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="min-h-[44px] px-2 text-xs font-semibold text-[#9E2A2B] underline hover:opacity-80 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-[#EAE3D8] bg-[#FAF7F2] p-4">
          <button
            type="button"
            onClick={onProceedToCheckout}
            disabled={items.length === 0}
            className={`min-h-[48px] w-full rounded-[12px] px-4 text-[15px] font-bold tabular-nums transition-colors ${
              items.length === 0
                ? "bg-[#EAE3D8] text-[#6E655E] cursor-not-allowed"
                : "bg-[#8B4A2B] text-[#FFFFFF] hover:bg-[#703A20] cursor-pointer"
            }`}
          >
            {items.length === 0
              ? "Pilih Paket Terlebih Dahulu"
              : `Lanjut ke Pengiriman • ${formatRupiah(subtotal)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
